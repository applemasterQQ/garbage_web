const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'../daily-tools')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:320,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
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

 const width=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
 await go('')
 await width()
 assert.equal(await p.locator('.path-cards a').count(),3)
 for(const [q,slug] of [['日本訂房','kana-converter'],['月票','tpass-compare'],['頭款','savings-target']]){
 await p.locator('.hero input').fill(q)
 assert(await p.locator('#more-tools a[href$="/'+slug+'"]').isVisible(),q)
 assert(!await p.locator('.path-home').isVisible())
 }
 await go('extras/kana-converter?input=test')
 await p.locator('#gt-return summary').click()
 await p.locator('#gt-return .gt-star').first().click()
 await p.locator('#gt-return input[type=checkbox]').check()
 await go('extras/tax-refund')
 await go('')
 await p.locator('#my-shortcuts a').first().waitFor()
 assert.equal(await p.locator('#my-shortcuts a').count(),2)
 assert.equal(await p.locator('#my-shortcuts a').first().getAttribute('href'),'/extras/kana-converter')
 await p.locator('#gt-return summary').click()
 await p.locator('#gt-return input[type=checkbox]').uncheck()
 assert.equal(await p.locator('#my-shortcuts a').count(),1)
 assert.equal(await p.evaluate(()=>localStorage.getItem('gt_visits')),null)
 for(let slug of ['flight','commute','money']){
 await go('kits/'+slug+'#journey-guide')
 await width()
 let targets=await p.locator('.path-guide li a').evaluateAll(a=>a.map(l=>l.pathname))
 assert.equal(targets.length,4)
 for(let target of targets){await go(target.slice(1));await width();assert.equal(await p.locator('.path-next a').count(),2)}
 }
 await go('toolbox')
 await width()
 await p.locator('.hero input').fill('月票')
 assert(await p.locator('.catalog-grid a[href="/extras/tpass-compare"]').first().isVisible())
 assert.deepEqual(errors,[])
 console.log('PASS: search, local shortcuts, opt-out, three journeys and 12 destinations')
 }finally{await browser.close()}
})()
