const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path')
const root=path.resolve(__dirname,'../daily-tools'), site='https://garbagetools.com'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',route=>{
   const u=new URL(route.request().url())
   const file=path.join(root,u.pathname+(path.extname(u.pathname)?'':'.html'))
   if(u.origin!==site||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
   return route.fulfill({path:file})
  })
  for(const dir of ['','en/','ja/']){
   const url=site+'/'+dir+'extras/holiday-cards'
   await p.goto(url)
   await p.waitForSelector('#saveHelp:enabled')
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),url)
   for(const [lang,prefix] of Object.entries({'zh-Hant-TW':'',en:'en/',ja:'ja/','x-default':''})){
    assert.equal(await p.locator('link[hreflang="'+lang+'"]').getAttribute('href'),site+'/'+prefix+'extras/holiday-cards')
   }
   for(const id of ['headline','greeting','signature','photo','removePhoto']){
    assert.ok(await p.evaluate(id=>{
     const el=document.getElementById(id)
     el.scrollIntoView({block:'start'})
     return el.getBoundingClientRect().top >= document.querySelector('.preview').getBoundingClientRect().bottom
    },id),dir+id)
   }
   await p.click('#saveHelp')
   await p.waitForFunction(()=>saveDialog.open && saveImage.naturalWidth>0)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    saveImage.src===document.querySelector('#card').toDataURL() && saveDialog.scrollWidth<=saveDialog.clientWidth))
   await p.click('#saveDialog button')
   await p.waitForFunction(()=>!saveImage.hasAttribute('src'))
   await p.evaluate(()=>{
    window.calls=[]
    Object.defineProperties(navigator,{
     canShare:{value:()=>!window.unsupported},
     share:{value:async ({files})=>{
      calls.push(files[0].type)
      if(calls.length===1)throw new DOMException('cancel','AbortError')
      if(calls.length===3)throw new DOMException('blocked','NotAllowedError')
     }}
    })
    HTMLAnchorElement.prototype.click=function(){calls.push('download')}
   })
   for(let i=1;i<=3;i++){
    await p.click('#share')
    await p.waitForFunction(n=>calls.length>=n,i)
    assert.deepEqual(await p.evaluate(()=>calls),Array(i).fill('image/png'))
    assert.equal(await p.evaluate(()=>saveDialog.open),i===3)
   }
   await p.click('#saveDialog button')
   await p.evaluate(()=>{window.unsupported=true})
   await p.click('#share')
   await p.waitForFunction(()=>calls.length===4)
   assert.equal(await p.evaluate(()=>calls[3]),'download')
   await p.evaluate(()=>{
    const c=document.querySelector('#card')
    c.toBlob=callback=>{window.finish=()=>callback(new Blob(['stale']))}
    document.querySelector('#share').click()
    document.querySelector('#removePhoto').click()
    finish()
   })
   assert.equal(await p.evaluate(()=>calls.length),4)
   console.log('PASS',dir||'zh','alternates, PNG, close, cancellation, retry, blocked share, download fallback, stale export')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
