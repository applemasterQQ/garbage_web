const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
;(async()=>{
 const b=await chromium.launch(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})
 try{
 const p=await b.newPage()
 p.setDefaultTimeout(4000)
 const root=path.join(__dirname,'../daily-tools'),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const u=new URL(r.request().url()),file=path.join(root,u.pathname+(u.pathname.endsWith('/')?'index.html':u.pathname.includes('.')?'':'.html'))
   if(u.hostname!=='local.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort()
   return r.fulfill({path:file})
 })
 for(const lang of ['vi','th']){
   const vi=lang==='vi'
   await p.goto('https://local.test/'+lang+'/')
   await p.click('a.all-local')
   const result=p.locator('#settle li')
   assert.match(await result.innerText(),vi?/3 chuyển cho Người 1.*300\.000/:/3 โอนให้ คนที่ 1.*600/)
   for(const width of [320,390,1280]){
     await p.setViewportSize({width,height:800})
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   const fields=p.locator('#settle input')
   await p.selectOption('#settle select','6')
   assert.equal(await p.locator('#settle input:visible').count(),6)
   await fields.nth(0).fill(vi?'10':'0.10')
   await fields.nth(1).fill('0')
   assert.equal(await result.count(),5)
   await fields.nth(0).fill(vi?'1.5':'0.005')
   assert.equal(await result.count(),0)
   await fields.nth(0).fill('0')
   assert.match(await result.innerText(),vi?/Không ai/:/ไม่ต้อง/)
   await p.click('#settle button')
   await p.waitForFunction(()=>document.querySelector('#settle li').innerText.includes('3'))
   await p.fill('input[type=search]','zzzz-no-match')
   assert(await p.isVisible('#empty'))
 }
 await p.goto('https://local.test/toolbox')
 assert.equal(await p.locator('a[href^="/kits/"]:not([href*="#"])').count(),13)
 assert.equal(await p.locator('a[href^="/live/"]:not([href*="#"])').count(),5)
 assert.deepEqual(errors,[])
 console.log('PASS 2 locales, 3 sizes, settlement examples, rounding, reset, search, 18 direct links')
 }finally{await b.close()}
})()
