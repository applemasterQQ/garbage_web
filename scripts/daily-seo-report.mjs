import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const SITE_URL = process.env.GSC_SITE_URL || 'sc-domain:garbagetools.com'
const TZ = 'Asia/Taipei'

function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

async function getGoogleAccessToken(saJson) {
  const sa = JSON.parse(saJson)
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + 3600
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = base64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat,
    exp
  }))
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(`${header}.${claim}`)
  const sig = signer.sign(sa.private_key, 'base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
  const assertion = `${header}.${claim}.${sig}`

  const res = await request('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    })
  })
  if (!res.ok) throw new Error(`Google OAuth failed: ${res.status}`)
  const data = await res.json()
  return data.access_token
}

async function queryGSC(token, body) {
  const encoded = encodeURIComponent(SITE_URL)
  const res = await request(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`GSC query failed: ${res.status}`)
  return res.json()
}
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const request=(url,opt)=>fetch(url,{...opt,redirect:'error',signal:AbortSignal.timeout(18000)})
const day=zone=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(new Date())
const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
const range=(endDate,n=7)=>({startDate:shift(endDate,1-n),endDate})
const periods=end=>[range(end),range(shift(end,-7))]
const events='tool_start tool_complete tool_error coupon_copy card_download file_export article_to_tool affiliate_click search_no_result'.split(' ')
function metrics(x={}){
 const {clicks=0,impressions=0,position}=x
 return [clicks,impressions,impressions?+(100*clicks/impressions).toFixed(3):null,impressions?+position.toFixed(2):null]
}
const rows=x=>x.rows||[]
const top=(x,n)=>rows(x).sort((a,b)=>b.impressions-a.impressions).slice(0,n).map(r=>[...r.keys.map(k=>k.replace('https://garbagetools.com/','/')),...metrics(r)])
async function search(token){
 const today=day('America/Los_Angeles')
 const q=(type,dates,dimensions=[],rowLimit=1000,dataState='final')=>queryGSC(token,{...dates,type,dimensions,rowLimit,dataState})
 const out={units:'clicks,impressions,ctr%,position',zone:'America/Los_Angeles'}
 for(const type of ['web','image']){
  const probe=await q(type,range(today,14),['date'],20,'all')
  const first=probe.metadata?.first_incomplete_date||probe.metadata?.firstIncompleteDate
  const last=first?shift(first,-1):rows(await q(type,range(shift(today,-1),14),['date'])).at(-1)?.keys[0]
  if(!last || last>=today || last<shift(today,-6))throw Error('unconfirmed cutoff')
  const dates=periods(last)
  out[type]={dates,stats:await Promise.all(dates.map(async d=>metrics(rows(await q(type,d))[0])))}
  if(type==='image')continue
  const [countries,devices,pages,queries,days]=await Promise.all([['country'],['device'],['page'],['page','query'],['date']].map(d=>q(type,dates[0],d,5000)))
  const lang={}
  for(const x of rows(pages)){
   const k=x.keys[0].match(/^https:\/\/garbagetools\.com\/(ja|en|es|pt|id|vi|th)\//)?.[1]||'other'
   lang[k]=(lang[k]||0)+x.impressions
  }
  const visible=rows(queries).filter(x=>!/[@?]|\d{8}/.test(x.keys[1])&&!x.keys[0].includes('?'))
  Object.assign(out,{lang,countries:top(countries,5),devices:top(devices,5),pages:top(pages,8),queries:top({rows:visible},10),daily:rows(days).map(r=>r.impressions)})
 }
 return out
}
async function analytics(token){
 const id=process.env.GA4_PROPERTY_ID
 if(!/^\d+$/.test(id||''))throw Error('missing GA4 property')
 const dates=periods(shift(day(TZ),-1))
 async function read(d,names,dimensions=[],filter){
  const r=await request('https://analyticsdata.googleapis.com/v1beta/properties/'+id+':runReport',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({dateRanges:[d],metrics:names.map(name=>({name})),dimensions:dimensions.map(name=>({name})),dimensionFilter:filter})})
  const data=await r.json()
  if(!r.ok)throw Error('GA4 '+r.status+' '+(data.error?.details?.[0]?.reason||''))
  if(data.metadata?.timeZone!==TZ)throw Error('GA4 timezone')
  return rows(data).map(x=>[...(x.dimensionValues||[]).map(v=>v.value),...x.metricValues.map(v=>Number(v.value))])
 }
 const result=[]
 for(const d of dates){
  const [totals]=await read(d,['sessions','activeUsers','engagementRate','eventCount'])
  if(!totals)throw Error('GA4 empty')
  const channels=await read(d,['sessions'],['sessionDefaultChannelGroup'])
  const ev=await read(d,['eventCount'],['eventName'])
  result.push({...d,totals,organicSessions:channels.find(x=>x[0]==='Organic Search')?.[1]??0,events:ev.filter(x=>events.includes(x[0]))})
 }
 return result
}
if(process.argv.includes('--test')){
 assert.equal(periods('2026-01-02')[1].startDate,'2025-12-20')
 assert.deepEqual(metrics({clicks:1,impressions:832,position:25.8}),[1,832,0.12,25.8])
 assert.deepEqual(metrics(),[0,0,null,null])
 console.log('Offline checks OK')
}else if(process.argv.includes('--audit')){
 const root=fileURLToPath(new URL('../',import.meta.url))
 const run=(cmd,args)=>execFileSync(cmd,args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
 const sha=run('git',['rev-parse','HEAD'])
 const dirty=run('git',['status','--porcelain','--','daily-tools','scripts'])
 const cache=path.join(os.homedir(),'Documents','Codex','GarbageTools-Daily','cache')
 fs.mkdirSync(cache,{recursive:true})
 const file=path.join(cache,'site-check.json')
 const today=day(TZ),previous=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{}
 if(!dirty&&previous.sha===sha&&previous.ok&&shift(previous.day,7)>today){
  console.log(JSON.stringify({...previous,cached:true}))
 }else{
  const report={day:today,sha,ok:true,dirty:!!dirty,checks:{}}
  for(const name of ['check-formulas','audit-site']){
   try{report.checks[name]=run(process.execPath,['scripts/'+name+'.cjs']).slice(-155)}
   catch(e){report.ok=false;report.checks[name]=String(e.stderr||e.stdout||'failed').slice(-320)}
  }
  if(!dirty)fs.writeFileSync(file,JSON.stringify(report))
  console.log(JSON.stringify(report))
 }
}else if(process.argv.includes('--google')){
 const cache=path.join(os.homedir(),'Documents','Codex','GarbageTools-Daily','cache')
 fs.mkdirSync(cache,{recursive:true})
 const file=path.join(cache,day(TZ)+'.json')
 if(fs.existsSync(file)&&!process.argv.includes('--refresh')){
  const data=JSON.parse(fs.readFileSync(file,'utf8'))
  if(data.gsc?.web&&data.ga4?.length){console.log(JSON.stringify(data));process.exit(0)}
 }
 const data={date:day(TZ)}
 try{
  const dir=path.join(os.homedir(),'garbage_web','ga')
  const files=fs.readdirSync(dir).filter(n=>n.endsWith('.json'))
  const key=process.env.GOOGLE_APPLICATION_CREDENTIALS||(files.length===1?path.join(dir,files[0]):null)
  if(!key)throw Error('key unavailable')
  const token=await getGoogleAccessToken(fs.readFileSync(key,'utf8'))
  for(const [k,run] of [['gsc',search],['ga4',analytics]])try{data[k]=await run(token)}catch(e){data[k]={fallback:/^(GSC query failed: \d+|GA4 \d+ \w*)$/.test(e.message)?e.message:'use Wizard'}}
 }catch{data.fallback='use Wizard'}
 if(!data.gsc?.web&&!data.ga4?.length)process.exitCode=2
 else fs.writeFileSync(file,JSON.stringify(data),{mode:0o600})
 console.log(JSON.stringify(data))
}
else console.log('Use --audit (local checks), --test (offline), or --google (opt-in local Google APIs).')
