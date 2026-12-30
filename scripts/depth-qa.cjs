const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(3000)
 const errors=[],tags=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',async route=>{
 const u=new URL(route.request().url())
 if(u.hostname!=='garbagetools.com'){
 if(u.hostname==='www.googletagmanager.com')tags.push(u.pathname)
 return route.abort()
 }
 const file=path.join(__dirname,'../daily-tools',u.pathname+(path.extname(u.pathname)?'':'.html'))
 if(fs.existsSync(file))return route.fulfill({path:file})
 return route.abort()
 })
 const go=async url=>{await p.goto('https://garbagetools.com/'+url)}
 const result=()=>p.locator('#tool-results').innerText()
 const fit=async()=>{for(const width of [320,390,1280]){
 await p.setViewportSize({width,height:844})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url()+' overflow '+width)
 }}
 await go('ja/extras/jp-era')
 const year=p.locator('[name=year]'),direction=p.locator('[name=direction]'),era=p.locator('[name=era]')
 assert.equal(tags.length,0)
 for(const [v,expected] of [[2019,'4月30日まで平成31年、5月1日から令和元年'],[1989,'1月7日まで昭和64年'],[1926,'12月25日'],[2027,'令和9年']]){
 await year.fill(String(v));assert((await result()).includes(expected),await result());await fit()}
 assert.equal(await era.isVisible(),false)
 await direction.selectOption('1');assert.equal(await year.inputValue(),'9');assert.match(await result(),/2027/)
 await era.selectOption('1');await year.fill('32');assert.equal(await result(),'')
 await year.fill('31');assert.match(await result(),/2019/);await fit()
 await p.locator('button[type=reset]').click();await p.waitForFunction(()=>document.querySelector('[name=era]').disabled)
 await go('extras/number-to-chinese')
 const input=p.locator('#tool-form textarea'),status=p.locator('#tool-status')
 await input.fill('１０，００１');assert.match(await result(),/壹萬零壹元整/)
 await input.fill('12,34');assert.equal(await p.locator('#tool-results strong').innerText(),'-')
 await input.fill('12.35');assert.equal(await result(),'');assert.equal(await status.locator('a').getAttribute('href'),'/amount');await fit()
 await input.fill('0');assert.match(await result(),/零/);assert.equal(await status.innerText(),'')
 await p.locator('#gt-privacy button').last().click()
 await p.waitForFunction(()=>window.dataLayer?.some(item=>item[0]==='config'))
 await input.fill('1234567');await p.waitForFunction(()=>window.dataLayer.some(item=>item[1]==='tool_complete'))
 assert(!(await p.evaluate(()=>JSON.stringify(window.dataLayer))).includes('1234567'))
 await go('extras/kana-converter')
 const count=tags.length
 assert.equal(count,1)
 for(const [m,v] of [['romaji','sakura'],['kana','サクラ']]){
 await p.locator('#tool-form select').first().selectOption(m);await input.fill(v)
 assert.match(await result(),/さくら/);assert.match(await result(),/サクラ/);await fit()
 }
 await p.locator('#tool-form select').first().selectOption('dictionary');assert.deepEqual(await p.evaluate(()=>dictionaryConvert('𠀀',{}).unknown),['𠀀'])
 await input.fill('𰀀');assert.match(await status.innerText(),/本人確認/)
 assert.equal(tags.length,count);assert.deepEqual(errors,[])
 console.log('PASS mobile & desktop, era boundaries, reverse, reset, amounts, kana, consent and private page')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
