const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.join(__dirname,'../daily-tools')
const fallback=fs.readFileSync(path.join(root,'_headers'),'utf8').split(/\r?\n\/\*\r?\n/).pop()
for(const rule of ['X-Content-Type-Options: nosniff','X-Frame-Options: DENY',"frame-ancestors 'none'","base-uri 'none'","object-src 'none'","script-src-attr 'none'"])assert(fallback.includes(rule),rule)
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
 assert.match(page.headers.get('Content-Security-Policy'),/googletagmanager/)
 const routes=['/tarot','/points','/kits/wedding','/live/waste','/en/extras/kana-converter','/ja/extras/holiday-cards.html','/extras/random-picker','/extras/%68oliday-cards']
 for(const f of fs.readdirSync(root,{recursive:true})){
   if(f.endsWith('.html') && /<input\b[^>]*\btype=["']?file\b/i.test(fs.readFileSync(path.join(root,f),'utf8')))routes.push('/'+f.split(path.sep).join('/').slice(0,-5))
 }
 for(const route of routes){
   const csp=(await load(route)).headers.get('Content-Security-Policy')
   assert.match(csp,/frame-ancestors 'none'/)
   assert.doesNotMatch(csp,/googletagmanager|google-analytics|analytics.google/,route)
 }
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
 // Offline response fixtures. Rejected or incomplete feeds must not be cached.
 const before=cache.size
 for(const [body,status] of [['{"unfinished":',200],['[]',206]]){
   global.fetch=async()=>new Response(body,{status})
   const rejected=await load('/api/weather?city=keelung')
   assert.equal(rejected.status,502)
   assert.equal(rejected.headers.get('Cache-Control'),'no-store')
   assert.equal(cache.size,before)
 }
 let cancelled=false
 global.fetch=async (_,options)=>{
   assert.equal(options.redirect,'manual')
   assert.ok(options.signal instanceof AbortSignal)
   return new Response(new ReadableStream({
     pull(c){c.enqueue(new Uint8Array(1024*1024))},
     cancel(){cancelled=true}
   }))
 }
 assert.equal((await load('/api/weather?city=keelung')).status,502)
 assert.ok(cancelled)
 global.fetch=async()=>new Response('[]',{headers:{'Content-Length':'8000001'}})
 assert.equal((await load('/api/weather?city=keelung')).status,502)
 global.fetch=async()=>new Response(JSON.stringify({ok:true}))
 assert.equal((await load('/api/weather?city=keelung')).status,200)
 await Promise.all(pending)
 assert.equal(cache.size,before+1)
 for(const file of ['live/live.js','live/live-map.js','offline-worker.js','return-tools.js']){
   new (require('node:vm').Script)(fs.readFileSync(path.join(root,file),'utf8'))
 }
 console.log('Static headers, API fixtures, cache and privacy checks passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
