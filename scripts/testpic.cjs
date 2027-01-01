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
 await p.goto('https://local.test/extras/image-studio.html')
 await p.evaluate(async()=>{
   const c=document.createElement('canvas')
   c.width=c.height=1500
   const ctx=c.getContext('2d'),img=ctx.createImageData(1500,1500)
   for(let i=0;i<img.data.length;i+=4){
     for(let k=0;k<3;k++)img.data[i+k]=Math.floor(Math.random()*256)
     img.data[i+3]=255
   }
   ctx.putImageData(img,0,0)
   ctx.clearRect(0,0,300,300)
   const dt=new DataTransfer()
   for(const type of ['jpeg','png']){
     const blob=await new Promise(r=>c.toBlob(r,'image/'+type,.98))
     if(blob.size<1048576)throw Error('small sample')
     dt.items.add(new File([blob],'sample.'+type,{type:blob.type}))
   }
   const files=document.querySelector('#files')
   files.files=dt.files
   files.dispatchEvent(new Event('change'))
 })
 for(const [kb,format] of [[100,'jpeg'],[200,'png'],[150,'jpeg']]){
   if(kb===150)await p.fill('#targetKB','150')
   else await p.click('[data-limit="'+kb+'"]')
   await p.selectOption('#format','image/'+format)
   await p.click('#convert')
   await p.waitForSelector('#convert:enabled')
   assert.equal(await p.locator('#results a[download]').count(),2)
   await fits()
   const results=await p.locator('#results img').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{
     await img.decode()
     const ctx=document.createElement('canvas').getContext('2d')
     ctx.drawImage(img,0,0)
     return [(await (await fetch(img.src)).blob()).size,Array.from(ctx.getImageData(0,0,1,1).data)]
   })))
   for(const [n] of results){
     assert(n<=kb*1024)
     assert((await p.innerText('#results')).includes(n.toLocaleString('zh-TW')))
   }
   if(format==='png')assert.equal(results[1][1][3],0)
   else assert(results[1][1].every(x=>x>=250))
 }
 await p.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=(fn,type)=>fn(new Blob([new Uint8Array(200000)],{type}))})
 await p.click('#convert')
 await p.waitForSelector('#convert:enabled')
 assert.match(await p.innerText('#results'),/無法達到/)
 assert.equal(await p.locator('#results a[download]').count(),0)
 await fits()
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
