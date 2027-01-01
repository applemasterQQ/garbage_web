const assert=require('node:assert/strict'),fs=require('node:fs')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f='daily-tools'+u.pathname
   return u.host==='local.test'&&fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
 })
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const cases=[
   ['mortgage','800','750'],
   ['extras/qingan','1000','900'],
   ['extras/nhi-premium','30000','31000'],
   ['extras/rent-vs-buy','12000000','11000000'],
   ['extras/annual-leave','1','2']
 ]
 for(const [width,height] of [[320,568],[360,800],[390,844],[1280,900]]){
   await p.setViewportSize({width,height})
   for(const [route,initial,value] of cases){
     await p.goto('https://local.test/'+route+'.html')
     const form=p.locator('main form').first()
     const control=route==='extras/qingan'?form.locator('#balance'):form.locator('input').first()
     const output=p.locator('main output').first()
     await output.waitFor()
     const first=await form.locator('input').first().boundingBox()
     const bottom=Math.ceil(first.y+first.height)
     assert(bottom<=height,route+' first input below fold '+bottom)
     if(width<=390)assert(first.height>=44)
     if(route==='extras/qingan'&&width===360){
       const second=await form.locator('#asof').boundingBox()
       assert(second.y+second.height<=height)
     }
     const before=await output.innerText()
     assert(before.trim()&&!/NaN|Infinity/.test(before))
     assert.equal(await control.inputValue(),initial)
     await fits()
     await control.fill(value)
     if(route==='extras/qingan')await form.locator('[type=submit]').click()
     const after=await output.innerText()
     assert(after.trim()&&after!==before&&!/NaN|Infinity/.test(after),route)
     await fits()
     console.log(width,route,bottom)
   }
 }
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
