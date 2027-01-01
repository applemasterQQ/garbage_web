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
 await p.goto('https://local.test/mortgage.html')
 const input=p.locator('#mortgage input')
 const rows=p.locator('#term-check tbody tr')
 const nums=async i=>(await rows.nth(i).locator('td').allTextContents()).map(v=>Number(v.replaceAll(',','')))
 assert.equal(await rows.count(),3)
 await input.nth(3).fill('2')
 for(const [i,y] of [20,30,40].entries()){
   const r=.022/12,n=(y-2)*12
   const pm=8000000*r/(1-Math.pow(1+r,-n))
   assert.deepEqual(await nums(i),[Math.round(pm),Math.round(pm*n-8000000+8000000*r*24)])
 }
 await p.selectOption('#mortgage select',{index:1})
 assert.deepEqual(await nums(1),[Math.round(8000000/336+8000000*.022/12),Math.round(8000000*.022/12*(24+337/2))])
 await input.nth(1).fill('0')
 assert.deepEqual(await nums(1),[23810,0])
 await input.nth(3).fill('20')
 assert.match(await rows.first().innerText(),/過長/)
 await input.nth(3).fill('30')
 assert.equal(await rows.count(),0)
 await p.click('#mortgage button[type=reset]')
 await rows.first().waitFor()
 for(const rate of [1e-15,100]){
   await input.nth(1).fill(String(rate))
   const r=rate/1200,payment=8000000*r/-Math.expm1(-480*Math.log1p(r))
   assert.deepEqual(await nums(2),[Math.round(payment),Math.round(payment*480-8000000)])
 }
 for(const width of [320,360,390,1280]){
   await p.setViewportSize({width,height:800})
   await fits()
 }
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
