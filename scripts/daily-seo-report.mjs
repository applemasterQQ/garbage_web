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
const config=path.join(os.homedir(),'Documents','Codex','GarbageTools-Daily','ga4-property-id.txt')
const property=process.env.GA4_PROPERTY_ID||(process.argv.includes('--google')&&fs.existsSync(config)?fs.readFileSync(config,'utf8').trim():'')
const monday=d=>new Date(d+'T00:00:00Z').getUTCDay()===1
const reason=e=>/^(GSC query failed: \d+|GA4 \d+ \w*|Google OAuth failed: \d+|key unavailable|missing GA4 property|unconfirmed cutoff|GA4 timezone)$/.test(e.message)?e.message:'request failed'
// Aggregate the two complete windows before applying the display limits.
// Search Console may withhold anonymous queries even after pagination.
function fixedPages(text){
 const paths=text.split(/\r?\n/).slice(1).filter(x=>x.trim()).map(line=>line.match(/^"\d+","(\/[a-zA-Z0-9_/-]+)",/)?.[1])
 if(paths.length!==20||new Set(paths).size!==20||paths.includes(undefined))throw Error('invalid cohort')
 return new Set(paths.map(p=>'https://garbagetools.com'+p))
}
async function coverage(load,cohort){
 const seen=new Set()
 let impressions=0,clicks=0,truncated=false
 const counts={}
 for(const dim of ['page','query']){
  seen.clear()
  for(let start=0;start<50000;start+=5000){
   const list=rows(await load(dim,start))
   for(const row of list){
    const k=row.keys[0]
    if(!k||row.impressions<=0)continue
    if(seen.has(k)){truncated=true;continue}
    seen.add(k)
    if(dim==='page'&&cohort?.has(k)){impressions+=row.impressions;clicks+=row.clicks}
   }
   if(list.length<5000)break
   if(start===45000)truncated=true
  }
  counts[dim]=seen.size
 }
 return {exposedPages:counts.page,visibleQueries:counts.query,truncated,fixed20:cohort&&counts.page&&!truncated?{impressions,clicks}:null}
}
// Scope is a report filter, not an OAuth permission. Never infer AI traffic from referrals.
function aiNumbers(row){
 if(!row)return null
 const {clicks,impressions}=row
 return {clicks,impressions,ctr:impressions?+(100*clicks/impressions).toFixed(3):null}
}
function countryRank(list){
 return list.filter(r=>/^[a-z]{3}$/i.test(r.keys[0])).sort((a,b)=>b.clicks-a.clicks||b.impressions-a.impressions).map(r=>({key:r.keys[0],...aiNumbers(r)}))
}
async function generativeReport(token,endDate){
 const first='2026-05-18'
 const q=async (d,dimensions=[],ai=true)=>rows(await queryGSC(token,{type:'web',...(ai?{scope:'generativeAi'}:{}),...d,dimensions,rowLimit:5000,dataState:'final'}))
 const result={zone:'America/Los_Angeles',startDate:first,endDate,windows:[]}
 const trial=await q({startDate:first,endDate},['date'])
 if(trial.some(r=>typeof r.position==='number'&&r.position>0))throw Error('unverified scope')
 result.days=trial.map(r=>({date:r.keys[0],...aiNumbers(r)}))
 result.status=trial.length?'available':'no rows'
 const allDays=await q({startDate:first,endDate},['date'],false)
 const sum=(list,d)=>{
  const selected=list.filter(r=>r.keys[0]>=d.startDate&&r.keys[0]<=d.endDate)
  return selected.length?aiNumbers(selected.reduce((s,r)=>({clicks:s.clicks+r.clicks,impressions:s.impressions+r.impressions}),{clicks:0,impressions:0})):null
 }
 function compare(d){
  const ai=sum(trial,d),web=sum(allDays,d)
  return {...d,ai,web,clickShare:ai&&web?.clicks?+(ai.clicks*100/web.clicks).toFixed(2):null}
 }
 result.months=[]
 for(let m=first;m<=endDate;){
  const next=new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),1)).toISOString().slice(0,10)
  result.months.push(compare({startDate:m,endDate:next>endDate?endDate:shift(next,-1)}))
  m=next
 }
 for(const n of [7,28])for(const last of [endDate,shift(endDate,-n)]){
  const d=range(last,n),entry=compare(d)
  result.windows.push(entry)
  try{
   const webPages=await q(d,['page'],false)
   const webCountries=await q(d,['country'],false)
   entry.webCountries=countryRank(webCountries).slice(0,12)
   if(!entry.ai)continue
   const [pages,countries,devices]=await Promise.all(['page','country','device'].map(k=>q(d,[k])))
   entry.countries=countryRank(countries)
   entry.devices=devices.map(r=>({key:r.keys[0],...aiNumbers(r)}))
   const byPage=new Map(webPages.map(r=>[r.keys[0],r]))
   entry.pages=pages.filter(r=>/^https:\/\/garbagetools\.com\/[a-zA-Z0-9_./-]*$/.test(r.keys[0])).map(r=>({
    path:r.keys[0].slice('https://garbagetools.com'.length),...aiNumbers(r),web:aiNumbers(byPage.get(r.keys[0]))
   })).sort((a,b)=>b.clicks-a.clicks||b.impressions-a.impressions)
   entry.limitReached=pages.length>=5000||webPages.length>=5000
  }catch(e){entry.error=reason(e)}
 }
 return result
}
async function search(token){
 const today=day('America/Los_Angeles')
 const q=(type,dates,dimensions=[],rowLimit=1000,dataState='final')=>queryGSC(token,{...dates,type,dimensions,rowLimit,dataState})
 const out={units:'clicks,impressions,ctr%,position',zone:'America/Los_Angeles'}
 for(const type of ['web','image'])try{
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
  let cohort=null
  try{cohort=fixedPages(fs.readFileSync(path.join(path.dirname(config),'SEO-top20.csv'),'utf8'))}catch{out.cohortUnavailable=true}
  out.coverage=[]
  for(const d of dates){
   try{
    const load=(dim,startRow)=>d===dates[0]&&dim==='page'&&!startRow?pages:queryGSC(token,{...d,type,dimensions:[dim],startRow,rowLimit:5000,dataState:'final'})
    out.coverage.push({...d,...await coverage(load,cohort)})
   }catch(e){out.coverage.push({...d,error:reason(e)})}
  }
  const visible=rows(queries).filter(x=>!/[@?]|\d{8}/.test(x.keys[1])&&!x.keys[0].includes('?'))
  Object.assign(out,{lang,countries:top(countries,5),devices:top(devices,5),pages:top(pages,8),queries:top({rows:visible},10),daily:rows(days).map(r=>r.impressions)})
 }catch(e){out[type]??={};out[type].error=reason(e)}
 try{if(out.web?.dates)out.generativeAi=await generativeReport(token,out.web.dates[0].endDate)}catch(e){out.generativeAi={error:e.message==='unverified scope'?e.message:reason(e)}}

 return out
}
async function analytics(token){
 const id=property
 if(!/^\d+$/.test(id||''))throw Error('missing GA4 property')
 let zone
 async function read(d,names,dimensions=[],filter){
  const r=await request('https://analyticsdata.googleapis.com/v1beta/properties/'+id+':runReport',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({dateRanges:[d],metrics:names.map(name=>({name})),dimensions:dimensions.map(name=>({name})),dimensionFilter:filter})})
  const data=await r.json()
  if(!r.ok)throw Error('GA4 '+r.status+' '+(data.error?.details?.[0]?.reason||''))
  zone??=data.metadata?.timeZone
  if(!zone||data.metadata?.timeZone!==zone)throw Error('GA4 timezone')
  return rows(data).map(x=>[...(x.dimensionValues||[]).map(v=>v.value),...x.metricValues.map(v=>Number(v.value))])
 }
 const recent=await read({startDate:'30daysAgo',endDate:'yesterday'},['sessions'],['date'])
 const dates=periods(shift(day(zone),-1))
 const result={zone,lastSessionDate:recent.filter(x=>x[1]>0).map(x=>x[0]).sort().at(-1)||null,periods:[]}
 if(process.argv.includes('--check-stream')){
  try{
   const r=await request('https://analyticsadmin.googleapis.com/v1beta/properties/'+id+'/dataStreams',{headers:{Authorization:'Bearer '+token}})
   const streams=(await r.json()).dataStreams||[]
   const local=fs.readFileSync(new URL('../daily-tools/gt-consent.js',import.meta.url),'utf8').match(/G-[A-Z0-9]{6,}/)?.[0]
   result.streamCheck=!r.ok?'unavailable '+r.status:!local?'unknown':streams.some(s=>s.webStreamData?.measurementId===local)?'match':'not matched'
  }catch{result.streamCheck='unknown'}
 }
 for(const d of dates){
  const item={...d}
  result.periods.push(item)
  try{
   const [totals]=await read(d,['sessions','activeUsers','engagementRate','eventCount'])
   if(!totals){item.status='no rows';continue}
   item.totals=totals
   const channels=await read(d,['sessions'],['sessionDefaultChannelGroup'])
   item.organicSessions=channels.find(x=>x[0]==='Organic Search')?.[1]??0
   const ev=await read(d,['eventCount'],['eventName'])
   item.events=ev.filter(x=>events.includes(x[0]))
   try{
    const campaigns=await read(d,['sessions'],['sessionSource','sessionMedium','sessionCampaignName'])
    item.muse=campaigns.filter(([source,medium,campaign])=>source==='threads'&&medium==='social'&&/^(tpass|qingan|nhi|countdown|deals|travel|geo)_2027$/.test(campaign)).map(([, ,name,count])=>[name,count])
   }catch{item.muse=null}
   const sources=await read(d,['sessions'],['sessionSource'])
   item.ai=sources.filter(([name])=>/^(?:www\.)?(?:chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/i.test(name))
   if(monday(day(TZ))){
    item.rank={}
    for(const value of ['tool_complete','card_download','file_export','coupon_copy','affiliate_click']){
     try{
      const pages=await read(d,['activeUsers'],['pagePath'],{filter:{fieldName:'eventName',stringFilter:{matchType:'EXACT',value,caseSensitive:true}}})
      item.rank[value]=pages.filter(([p])=>/^\/[\w./-]*$/.test(p)).sort((a,b)=>b[1]-a[1]).slice(0,5)
     }catch(e){item.rank[value]={error:reason(e)}}
    }
   }
  }catch(e){item.error=reason(e)}
 }
 return result
}
if(process.argv.includes('--test')){
 assert.equal(periods('2026-01-02')[1].startDate,'2025-12-20')
 assert.deepEqual(metrics({clicks:1,impressions:832,position:25.8}),[1,832,0.12,25.8])
 assert.deepEqual(metrics(),[0,0,null,null])
 assert(monday('2026-12-28')&&!monday('2026-12-27'))
 assert.equal(reason(Error('private')),'request failed')
 const sample=await coverage(dim=>({rows:[{keys:[dim],impressions:4,clicks:1}]}),new Set(['page']))
 assert.deepEqual(sample,{exposedPages:1,visibleQueries:1,truncated:false,fixed20:{impressions:4,clicks:1}})
 assert.equal((await coverage(()=>({}),null)).fixed20,null)
 assert.equal((await coverage((dim,i)=>({rows:dim==='page'&&!i?Array.from({length:5000},(_,n)=>({keys:[String(n)],impressions:1,clicks:0})):[]}),null)).truncated,false)
 assert.throws(()=>fixedPages('bad'))
 assert.equal(aiNumbers(null),null)
 assert.deepEqual(aiNumbers({clicks:1,impressions:8}),{clicks:1,impressions:8,ctr:12.5})
 assert.equal(aiNumbers({clicks:0,impressions:0}).ctr,null)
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
 const tag=crypto.createHash('sha256').update(SITE_URL+'|'+property).digest('hex').slice(0,12)
 const file=path.join(cache,day(TZ)+'-'+tag+'.json')
 if(fs.existsSync(file)&&!process.argv.includes('--refresh')){
  const data=JSON.parse(fs.readFileSync(file,'utf8'))
  if(!process.argv.includes('--check-stream')&&data.gsc?.generativeAi?.status&&data.gsc?.web?.stats&&data.gsc?.image?.stats&&data.ga4?.periods?.every(x=>!x.error)){console.log(JSON.stringify(data));process.exit(0)}
 }
 const data={date:day(TZ)}
 try{
  const dir=path.join(os.homedir(),'garbage_web','ga')
  const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(n=>n.endsWith('.json')):[]
  const key=process.env.GOOGLE_APPLICATION_CREDENTIALS||(files.length===1?path.join(dir,files[0]):null)
  if(!key)throw Error('key unavailable')
  const token=await getGoogleAccessToken(fs.readFileSync(key,'utf8'))
  await Promise.all([['gsc',search],['ga4',analytics]].map(async ([k,run])=>{
   try{data[k]=await run(token)}catch(e){data[k]={error:reason(e)}}
  }))
 }catch(e){data.error=reason(e)}
 if(!data.gsc?.web?.stats&&!data.gsc?.image?.stats&&!data.ga4?.periods?.some(x=>x.totals))process.exitCode=2
 else fs.writeFileSync(file,JSON.stringify(data),{mode:0o600})
 if(data.gsc?.generativeAi?.status && SITE_URL==='sc-domain:garbagetools.com'){
  const dir=path.dirname(config)
  const ai=data.gsc.generativeAi
  const compact={date:data.date,ai,coverage:data.gsc.coverage,last:data.ga4?.lastSessionDate,ga:data.ga4?.periods?.map(({startDate,endDate,status,totals,muse,ai,events})=>({startDate,endDate,status,totals,muse,ai,events}))}
  fs.writeFileSync(path.join(dir,'GEO-snapshot-'+data.date+'.json'),JSON.stringify(compact))
  const template=path.join(dir,'GEO-dashboard.template.html')
  if(fs.existsSync(template))fs.writeFileSync(path.join(dir,'GEO-dashboard.html'),fs.readFileSync(template,'utf8').replace('/*SNAPSHOT*/null',()=>JSON.stringify(compact).replaceAll('<','\\u003c')))
 }
 console.log(JSON.stringify(data))
}
else console.log('Use --audit (local checks), --test (offline), or --google (opt-in local Google APIs).')
