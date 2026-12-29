const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'../daily-tools')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 p.setDefaultTimeout(2500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',async route=>{
 const u=new URL(route.request().url())
 if(u.hostname!=='garbagetools.com')return route.abort()
 const file=path.join(root,u.pathname+(u.pathname.endsWith('/')?'index.html':path.extname(u.pathname)?'':'.html'))
 if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file})
 return route.abort()
 })
 const go=async url=>{await p.goto('https://garbagetools.com/'+url)}
 const top=p.locator('#gt-top')
 const chips=p.locator('.catalog-links > a:visible')
 const more=p.locator('.gt-more')
 const pause=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
 for(const w of [320,390,768,1280]){
  await p.setViewportSize({width:w,height:800})
  for(const url of ['toolbox','en/toolbox','ja/toolbox']){
   await go(url)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url+' overflow '+w)
   const total=await p.locator('.catalog-links > a').count()
   assert.equal(await chips.count(),w<=760?6:total)
   if(w<=760)assert((await p.locator('header nav summary').boundingBox()).height>=44)
   if(w<=760){
    await more.click()
    assert.equal(await chips.count(),total)
    await more.click()
    assert.equal(await chips.count(),6)
   }
   const search=p.locator('.hero input[type=search]')
   await search.fill('kana')
   assert.equal(await more.isVisible(),false)
   assert(await chips.count()>0,url+' search failed')
   await search.fill('')
   const menu=p.locator('details.locale-list')
   await menu.locator('summary').click()
   await p.keyboard.press('Escape')
   assert.equal(await menu.getAttribute('open'),null)
   await menu.locator('summary').click()
   await p.mouse.click(3,215)
   assert.equal(await menu.getAttribute('open'),null)
  }
 }
 await p.setViewportSize({width:390,height:844})
 for(const url of ['toolbox','en/toolbox','ja/toolbox','es/toolbox','pt/toolbox','vi/toolbox','th/toolbox','id/toolbox','','blog/booking-kana','extras/kana-converter','extras/qingan','extras/holiday-cards','tarot']){
  await go(url)
  assert.equal(await top.count(),1,url)
  assert.equal(await top.isVisible(),false)
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await pause()
  assert.equal(await top.isVisible(),true,url)
  const rect=await top.boundingBox()
  assert(rect.width>=44&&rect.height>=44&&rect.x+rect.width<=390,url)
  assert(await top.getAttribute('aria-label'))
  assert(await p.evaluate(()=>{
    const r=document.querySelector('#gt-top').getBoundingClientRect()
    return [...document.querySelectorAll('#gt-privacy button')].every(b=>{
      const a=b.getBoundingClientRect()
      return a.bottom<=r.top||a.right<=r.left||a.left>=r.right||a.top>=r.bottom
    })
  }),url+' privacy buttons')
  await top.tap()
  await p.waitForFunction(()=>scrollY===0)
  await pause()
  assert.equal(await top.isVisible(),false)
  await p.emulateMedia({reducedMotion:'reduce'})
 }
 await go('extras/kana-converter')
 await p.locator('#tool-form textarea').fill('sakura')
 await p.evaluate(()=>scrollTo(0,1000))
 await pause()
 assert.equal(await top.isVisible(),false)
 await p.locator('#tool-form textarea').blur()
 await pause()
 await top.focus()
 await p.keyboard.press('Enter')
 await pause()
 assert.equal(await p.evaluate(()=>scrollY),0)
 assert.equal(await p.locator('#tool-form textarea').inputValue(),'sakura')
 assert.deepEqual(errors,[])
 console.log('PASS 4 widths, 8 locales, catalog toggle, filters, focus, motion, touch and keyboard')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
