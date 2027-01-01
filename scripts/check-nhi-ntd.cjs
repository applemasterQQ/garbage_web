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
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}))
 for(const prefix of ['','en/','ja/']){
   await p.goto('https://local.test/'+prefix+'extras/nhi-premium.html')
   const selects=p.locator('#tool-form select')
   for(const [amount,year,mode,fee] of [[30900,1,1,652],[35000,1,1,739],[29500,0,1,622],[30899,1,1,0],[20000,1,0,422],[10500000,1,0,211000]]){
     await selects.first().selectOption({index:mode})
     await selects.nth(1).selectOption({index:year})
     await p.locator('#tool-form input').first().fill(String(amount))
     const results=await p.locator('#tool-results strong').allTextContents()
     const numbers=results.map(n=>Number(n.replaceAll(',','')))
     assert.equal(numbers[0],fee)
     assert.equal(numbers[2],amount-fee)
     await p.click('.extra-actions button:first-child')
     assert.equal(await p.evaluate(()=>window.copied),(await p.locator('#tool-results span').allTextContents()).join('\n'))
   }
   await fits()
 }
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
