const assert=require('node:assert/strict'),fs=require('node:fs')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:360,height:800}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f='daily-tools'+u.pathname
   return u.host==='local.test'&&fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.goto('https://local.test/extras/pdf-studio.html')
 const data=await p.evaluate(async()=>{
   const doc=await PDFLib.PDFDocument.create()
   for(const width of [301,302,303])doc.addPage([width,420])
   return Array.from(await doc.save({useObjectStreams:false}))
 })
 const file={name:'範例.pdf',mimeType:'application/pdf',buffer:Buffer.from(data)}
 await p.setInputFiles('#picker',[file,file])
 const ranges=p.locator('#files input')
 await ranges.first().fill('1-2')
 await ranges.last().fill('3')
 await p.waitForSelector('#merge:enabled')
 assert.match(await p.innerText('#summary'),/共 3 頁/)
 await fits()
 const first=p.waitForEvent('download')
 await p.click('#merge')
 const initial=await first
 assert.equal(initial.suggestedFilename(),'merged.pdf')
 await checkPages(initial,[301,302,303])
 await p.waitForSelector('#merge:enabled')
 // Intercept automatic requests to simulate a blocked download.
 await p.evaluate(()=>{
  const schedule=window.setTimeout
  window.setTimeout=(fn,ms,...args)=>{
   if(ms===120000)window.expireLink=fn
   return schedule(fn,ms,...args)
  }
  const click=HTMLAnchorElement.prototype.click
  window.exportCounts=[]
  window.gtMetric=name=>window.exportCounts.push(name)
  HTMLAnchorElement.prototype.click=function(){
   if(this.download && this.href.startsWith('blob:'))return
   return click.call(this)
  }
 })
 async function retry(id,name,expected){
  const a=p.locator('#'+id+' a')
  await a.waitFor()
  assert.equal(await a.getAttribute('download'),name)
  assert.match(await a.getAttribute('href'),/^blob:/)
  const downloaded=p.waitForEvent('download')
  await a.click()
  await checkPages(await downloaded,expected)
  await fits()
 }
 async function checkPages(download,expected){
  const bytes=fs.readFileSync(await download.path())
  const widths=await p.evaluate(async arr=>(await PDFLib.PDFDocument.load(Uint8Array.from(arr))).getPages().map(x=>x.getWidth()),Array.from(bytes))
  assert.deepEqual(widths,expected)
 }
 await p.click('#merge')
 await retry('mergeStatus','merged.pdf',[301,302,303])
 await p.setInputFiles('#single',file)
 await p.fill('#ranges','2-3')
 await p.click('#split')
 await retry('splitStatus','extracted-pages.pdf',[302,303])
 assert.equal(await p.evaluate(()=>window.exportCounts.filter(x=>x==='file_export').length),2)
 await p.fill('#ranges','3')
 assert.equal(await p.locator('#splitStatus a').count(),0)
 assert.equal(await p.locator('#mergeStatus a').count(),1)
 await p.click('#split')
 await p.waitForSelector('#splitStatus a')
 await p.setInputFiles('#single',file)
 assert.equal(await p.locator('#splitStatus a').count(),0)
 await p.click('#files .file:first-child [aria-label^="下移"]')
 assert.equal(await p.locator('#mergeStatus a').count(),0)
 assert.equal(await ranges.first().inputValue(),'3')
 for(const bad of ['4','2-1','1,1']){
   await ranges.first().fill(bad)
   assert(await p.isDisabled('#merge'))
 }
 await p.click('#split')
 await p.waitForSelector('#splitStatus a')
 const old=await p.locator('#splitStatus a').getAttribute('href')
 assert.equal(await p.evaluate(url=>fetch(url).then(r=>r.ok,()=>false),old),true)
 await p.evaluate(()=>window.expireLink())
 assert.match(await p.innerText('#splitStatus'),/到期/)
 assert.equal(await p.evaluate(url=>fetch(url).then(()=>true,()=>false),old),false)
 await p.click('#clear')
 assert(await p.isHidden('#summary'))
 const protectedBytes=file.buffer.toString('latin1').replace('trailer\n<<','trailer\n<< /Encrypt 1 0 R')
 await p.setInputFiles('#picker',{...file,buffer:Buffer.from(protectedBytes,'latin1')})
 await p.waitForSelector('#summary[data-error=true]')
 assert.match(await p.innerText('#files'),/密碼/)
 assert(await p.isDisabled('#merge'))
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
