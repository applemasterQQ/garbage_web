const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'../daily-tools')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:320,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 p.setDefaultTimeout(2500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const localOnly=async route=>{
 const u=new URL(route.request().url())
 if(u.hostname!=='garbagetools.com')return route.abort()
 const file=path.join(root,u.pathname+(u.pathname.endsWith('/')?'index.html':path.extname(u.pathname)?'':'.html'))
 if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file})
 return route.abort()
 }
 await p.route('**/*',localOnly)
 const checkHome=async page=>{
   assert(await page.locator('a[href]').count()<=60,'home link budget exceeded')
   assert.equal(await page.locator('.tabs,.group,.catalog-grid a').count(),0)
   for (const [selector,total] of [['.path-home a',4],['.focus-tools a.card',16]]) {
     const urls=await page.locator(selector+':visible').evaluateAll(a=>a.map(l=>l.getAttribute('href')))
     assert.equal(urls.length,total,selector)
     assert.equal(new Set(urls).size,total,selector+' duplicates')
     assert(urls.every(url=>url && url.startsWith('/')),selector+' needs internal links')
   }
   assert(await page.locator('a[href="/toolbox"]:visible').count()>0)
 }
 const plain=await browser.newPage({viewport:{width:320,height:844},javaScriptEnabled:false,serviceWorkers:'block'})
 await plain.route('**/*',localOnly)
 await plain.goto('https://garbagetools.com/')
 await checkHome(plain)
 await plain.locator('a[href="/toolbox"]:visible').first().click({timeout:3000})
 await plain.waitForURL('https://garbagetools.com/toolbox',{timeout:3000})
 assert(await plain.locator('.catalog-grid a:visible').count()>100,'directory should work without JavaScript')
 await plain.close()
 const go=async url=>{await p.goto('https://garbagetools.com/'+url)}

 const width=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
 await go('')
 await width()
 await checkHome(p)
 for(const [q,slug] of [['日本訂房','kana-converter'],['月票','tpass-compare'],['頭款','savings-target'],['mortgage','mortgage']]){
 await p.locator('.hero input').fill(q)
 assert(await p.locator('.catalog-grid a[href$="/'+slug+'"]:visible').count()>0,q)
 assert(!await p.locator('.path-home').isVisible())
 assert(!await p.locator('.focus-tools').isVisible())
 }
 await p.locator('.hero input').clear()
 await checkHome(p)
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
 const afterResult={
   '/extras/qingan':['/extras/rent-vs-buy','/area'],
   '/extras/kana-converter':['/extras/luggage-allowance','/extras/tax-refund']
 }
 for(let slug of ['flight','commute','money','rent']){
 await go('kits/'+slug+'#journey-guide')
 await width()
 let targets=await p.locator('.path-guide li a').evaluateAll(a=>a.map(l=>l.pathname))
 assert.equal(targets.length,4)
 assert.equal(new Set(targets).size,4)
 for(let target of targets){
   await go(target.slice(1));await width()
   const links=await p.locator('.path-next a').evaluateAll(a=>a.map(l=>l.getAttribute('href')))
   assert.equal(links.at(-1),'/kits/'+slug+'#journey-guide')
   if(!afterResult[target]){assert.equal(links.length,2);continue}
   assert.deepEqual(links.slice(0,-1),afterResult[target])
   for(const href of afterResult[target]){
     assert.equal(await p.locator('main a[href="'+href+'"]').count(),1)
     await p.locator('.path-next a[href="'+href+'"]').click()
     await p.waitForURL('https://garbagetools.com'+href)
     assert(await p.locator('main h1').first().isVisible())
     await go(target.slice(1))
   }
 }
 }
 await go('toolbox')
 await width()
 await p.locator('.hero input').fill('月票')
 assert(await p.locator('.catalog-grid a[href="/extras/tpass-compare"]').first().isVisible())
 assert.deepEqual(errors,[])
 console.log('PASS: search, local shortcuts, opt-out, four journeys, 16 destinations and four result links')
 }finally{await browser.close()}
})()
