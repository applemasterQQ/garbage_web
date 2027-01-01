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
 for (const [prefix,label] of [['','不適用'],['en/','Not applicable'],['ja/','対象外']]){
   await p.goto('https://local.test/'+prefix+'extras/cny-leave-planner.html')
   const inputs=p.locator('#tool-form input')
   const values=p.locator('#tool-results strong')
   await inputs.first().fill('7')
   await inputs.nth(1).fill('0')
   assert.deepEqual(await values.allTextContents(),['7',label])
   await p.click('.extra-actions button:first-child')
   assert((await p.evaluate(()=>window.copied)).includes(label))
   await fits()
   await inputs.nth(1).fill('2')
   assert.deepEqual(await values.allTextContents(),['9','4.5'])
   await inputs.nth(1).fill('-1')
   assert.equal(await values.count(),0)
   await p.click('#tool-form button[type=reset]')
   await values.first().waitFor()
   assert.equal(await values.first().innerText(),'8')
 }
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
