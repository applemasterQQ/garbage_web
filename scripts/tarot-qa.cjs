// Run locally with Playwright. All page requests are fulfilled by this local test.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const base=path.resolve(__dirname,'../daily-tools')
async function test(){
 const browser=await chromium.launch(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})
 try{
  const t=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const failures=[]
  t.on('pageerror',e=>failures.push(e.message))
  t.on('dialog',dialog=>dialog.accept())
  t.setDefaultTimeout(4000)
  await t.route('**/*',r=>{
   const url=new URL(r.request().url())
   const file=path.join(base,url.pathname==='/'?'index.html':url.pathname==='/tarot'?'tarot.html':url.pathname)
   if(url.origin!=='https://garbagetools.test'||!file.startsWith(base+path.sep)||!fs.existsSync(file))return r.abort()
   return r.fulfill({path:file,headers:{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:"}})
  })
  await t.addInitScript(()=>{
   window.shared=[]
   Object.defineProperty(navigator,'share',{value:async data=>{window.shared.push(data)}})
   Object.defineProperty(navigator,'canShare',{value:()=>true})
  })
  await t.goto('https://garbagetools.test/')
  await t.fill('input[type="search"]','塔羅')
  await t.locator('a[href="/tarot"]:visible').first().click()
  const reject=t.getByText('拒絕分析',{exact:true})
  if(await reject.isVisible())await reject.click()
  const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
  const id='tarot-daily-v1'
  const state=()=>t.evaluate(k=>JSON.parse(localStorage.getItem(k)),id)
  const choose=async (d)=>{await t.evaluate(([key,value])=>localStorage.setItem(key,JSON.stringify(value)),[id,d]);await t.reload()}
  const value={cardId:'fool',reversed:false,revealed:true,note:'private-marker'}
  const digests=new Set()
  for(const skin of ['cat','classic'])for(const reversed of [false,true]){
   await choose({version:1,skin,draws:{[day]:{...value,reversed}}})
   await t.click('#cardShare')
   const fingerprint=()=>t.evaluate(async()=>{
    const {files,...fields}=window.shared.at(-1)
    if(files.length!==1||Object.keys(fields).length)throw Error('Unexpected share data')
    const pic=files[0]
    const picData=await createImageBitmap(pic)
    if(picData.width!==1080||picData.height!==1350||pic.type!=='image/png')throw Error('PNG format')
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await pic.arrayBuffer()))].join(',')
   })
   const hash=await fingerprint()
   digests.add(hash)
   await t.fill('#note','<em>Different private text</em>')
   await t.reload()
   await t.click('#cardShare')
   assert.equal(await fingerprint(),hash)
   const [dl]=await Promise.all([t.waitForEvent('download'),t.click('#cardDownload')])
   assert.equal(dl.suggestedFilename(),'daily-tarot.png')
  }
  assert.equal(digests.size,4)
  await t.getByText('私人備份與還原',{exact:true}).click()
  const [backup]=await Promise.all([t.waitForEvent('download'),t.click('#exportJournal')])
  const payload=JSON.parse(fs.readFileSync(await backup.path(),'utf8'))
  assert.deepEqual(payload,await state())
  const file=x=>t.setInputFiles('#restoreFile',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))})
  for(const draws of [{'2025-02-29':value},{'2024-02-29':{...value,note:'x'.repeat(2001)}},{'2025-02-28':{...value,reversed:1}},{'2099-01-01':value},{'2024-02-29':{...value,cardId:'missing'}},{'2025-01-01':{...value,other:2}}]){
   await file({version:1,draws})
   await t.waitForFunction(()=>document.querySelector('#backupInfo').textContent.includes('未寫入'))
   assert.deepEqual(await state(),payload)
  }
  await file({version:1,draws:{[day]:value,'2024-02-29':{...value,note:'<b>private</b>'}}})
  await t.waitForFunction(()=>document.querySelector('#backupInfo').textContent.includes('已匯入'))
  const merged=await state()
  assert.equal(merged.draws[day].note,payload.draws[day].note)
  await t.getByText('我的抽牌紀錄',{exact:true}).click()
  await t.selectOption('#journalMonth','2024-02')
  await t.click('#monthDays button')
  assert.equal(await t.locator('#list b').count(),0)
  assert.equal(await t.locator('#list details[open]').count(),1)
  assert.deepEqual(failures,[])
  console.log('PASS: homepage search, 4 PNG variants, note privacy, private export, invalid imports, merge, leap-day calendar')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
