const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.join(__dirname,'../daily-tools')
async function run(){
 const worker=(await import('../daily-tools/_worker.js')).default
 const pending=[]
 const ctx={waitUntil:p=>pending.push(p)}
 const cache=new Map()
 global.caches={default:{match:async k=>cache.get(k.url)?.clone(),put:async(k,r)=>cache.set(k.url,r)}}
 const origin='https://garbagetools.test'
 const env={ASSETS:{fetch:async()=>new Response('<main>ok</main>',{headers:{'content-type':'text/html'}})}}
 const load=p=>worker.fetch(new Request(origin+p),env,ctx)
 const page=await load('/age')
 assert.match(page.headers.get('Content-Security-Policy'),/sha256-/)
 assert.equal(page.headers.get('X-Frame-Options'),'DENY')
 let requests=0
 global.fetch=async url=>{
   requests++
   if(url.endsWith('.xml'))return new Response('<?xml version="1.0"?><DATA/>')
   assert.equal(new URL(url).protocol,'https:')
   return Response.json([{organizer:'公所',tel:'private',location:'二樓',hosp_addr:'市區'}])
 }
 assert.deepEqual(await (await load('/api/aed')).json(),[{organizer:'公所',location:'二樓',hosp_addr:'市區'}])
 await Promise.all(pending)
 assert.equal((await load('/api/aed')).status,200)
 assert.equal(requests,1)
 for(const p of ['weather?city=taipei','history?currency=JPY','fx','wifi','toilets','routes?page=1','available','desc','road','section','oil','bikes','trucks']){
   const res=await load('/api/'+p)
   assert.equal(res.status,200,p)
   assert.equal(res.headers.get('X-Robots-Tag'),'noindex')
 }
 for(const file of ['live/live.js','live/live-map.js','offline-worker.js','return-tools.js']){
   new (require('node:vm').Script)(fs.readFileSync(path.join(root,file),'utf8'))
 }
 console.log('Static headers, API fixtures, cache and privacy checks passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
