const feeds = {
  oil:'https://vipmbr.cpc.com.tw/opendata/mainprodlistprice',
  road:'https://tisvcloud.freeway.gov.tw/history/motc20/LiveTraffic.xml',
  section:'https://tisvcloud.freeway.gov.tw/history/motc20/Section.xml',
  "bikes": "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json",
  "available": "https://tcgbusfs.blob.core.windows.net/blobtcmsv/TCMSV_allavailable.xml",
  "desc": "https://tcgbusfs.blob.core.windows.net/blobtcmsv/TCMSV_alldesc.xml",
  "routes": "https://data.taipei/api/v1/dataset/a6e90031-7ec4-4089-afb5-361a4efe7202?scope=resourceAquire&limit=1000&offset=0",
  "trucks": "https://data.ntpc.gov.tw/api/datasets/28ab4122-60e1-4065-98e5-abccb69aaca6/json?page=0&size=1000",
  "toilets": "https://data.ntpc.gov.tw/api/datasets/3a43d9d0-bc7f-4f8f-9940-080005f6ac8c/json?page=0&size=10000",
  "aed": "https://data.ntpc.gov.tw/api/datasets/61b29f27-219a-4394-9722-af97a5707598/json?page=0&size=10000",
  "fx": "https://api.frankfurter.dev/v2/rates?base=TWD&quotes=JPY,USD,EUR,KRW,HKD,CNY,THB,GBP,AUD,CAD",
  "weather": "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=25.04&lon=121.56",
  "wifi": "https://data.ntpc.gov.tw/api/datasets/04958686-1b92-4b74-889d-9f34409b272b/json?page=0&size=10000"
}
const cities = {taipei:[25.04,121.56],newtaipei:[25.01,121.46],keelung:[25.13,121.74],taoyuan:[24.99,121.30],hsinchu:[24.80,120.97],miaoli:[24.56,120.82],taichung:[24.14,120.68],changhua:[24.08,120.54],nantou:[23.91,120.69],yunlin:[23.71,120.54],chiayi:[23.48,120.45],tainan:[22.99,120.21],kaohsiung:[22.63,120.30],pingtung:[22.67,120.49],yilan:[24.75,121.75],hualien:[23.99,121.60],taitung:[22.76,121.15],penghu:[23.57,119.57],kinmen:[24.43,118.32],matsu:[26.16,119.95]}
const ttl = {oil:3600,road:60,section:86400,bikes:60,trucks:120,available:120,desc:3600,routes:21600,toilets:21600,aed:21600,wifi:21600,weather:1800,fx:3600,history:21600}
const inline = {"/age":"'sha256-/zUvx1cILYucr4rD4Vlc3CfvwICDvwHQecHyH+oNMPw='","/amount":"'sha256-KCUKI7jcHacyJ6rozK+lNfTTrk1O2o5w7WezLxsGwks='","/area":"'sha256-9d3RdvvAyICYEx0sWSegeYS0LIrng87WKE6sNxCV0fc=' 'sha256-PxQfK2Y/7o6PO8ow2l45wxt2dMu8cG6ZUyljW72MhlE='","/compound":"'sha256-8YYXlFbkKJxFkxmfmAUjNFdPTLe74kj/Qwb3I/1fKgI='","/cycle":"'sha256-IUS+YV3n/MRoz9RRjxEhUux2GoI/aQ53ter4A0CAuI8='","/deposit":"'sha256-DpBtVvtBghTi0b8hEod1Z8m6mzXX7ktZkEOxkSOdRPQ='","/due":"'sha256-UnWA4QHXFCHo3+9bqVBaHHtw9QYCKyYNvEGdbthe4y0='","/en/age":"'sha256-/zUvx1cILYucr4rD4Vlc3CfvwICDvwHQecHyH+oNMPw='","/en/amount":"'sha256-KCUKI7jcHacyJ6rozK+lNfTTrk1O2o5w7WezLxsGwks='","/en/area":"'sha256-JjCEVEL9owAoe68aLGxdFpCuyoLQMPukWvfMUzdchV8=' 'sha256-PxQfK2Y/7o6PO8ow2l45wxt2dMu8cG6ZUyljW72MhlE='","/en/compound":"'sha256-8YYXlFbkKJxFkxmfmAUjNFdPTLe74kj/Qwb3I/1fKgI='","/en/cycle":"'sha256-IUS+YV3n/MRoz9RRjxEhUux2GoI/aQ53ter4A0CAuI8='","/en/deposit":"'sha256-DpBtVvtBghTi0b8hEod1Z8m6mzXX7ktZkEOxkSOdRPQ='","/en/due":"'sha256-UnWA4QHXFCHo3+9bqVBaHHtw9QYCKyYNvEGdbthe4y0='","/en/fuel":"'sha256-iHcoTMOKmsiPz0Q15dXK2t1XUQKuUGxyId2bYd/MQgs='","/en/health":"'sha256-MngjCfoaqVEuJBHRkappxJI0r8itjJxdXH248NfmZ2k='","/en/mortgage":"'sha256-YBGfTzLKduIWbePh43q5CGxjW5E2ScPMqu+yW45UpBc='","/en/overtime":"'sha256-xmPpyaXbuAmNHcmZURiNzwMisn3JKZTf+/15V1TC4vs='","/en/pet":"'sha256-Bq4sWSIn9C6tLuRVUUb7yyHHC3JGqyC7D99ZQsKHeOA='","/en/power":"'sha256-yJass1dr4GzTTSqTMfkbORr2ixenXdkNFt8gZ9YVHuc='","/en/roc":"'sha256-/7COGPFKLh8YnzinKED0iTYVWMZV7NOlDL1SN7wHIsY='","/en/salary":"'sha256-f6TnenELkUXEFUyVi++jrT2WJf2amtoN4nim/T4UPGM='","/en/sale":"'sha256-jCsndUB+s121KlgkcITgkUkEJ9b34p1zzLEPzkgj6Q8='","/en/saving":"'sha256-ves52tguKpW0zSz26l0R8gDpKMHBJ801Lk18I3mvZsE='","/en/stock":"'sha256-3mDx9wyoHQdA5cav6zW6LtsJ34mAbpjT2YuYKWU93sA='","/en/units":"'sha256-Djo5GbQWRyQXA1BYsHB2V3NAqtBYbx/spWY3kTqXj+o='","/en/vaccine":"'sha256-HTXUW8J6pZDx+3uSVlNfjslbNRwK5gKM7n3fcaKWl5w='","/en/workdays":"'sha256-vt28meS8OYHO0l0UA1hS/0TUqV6sW1A8NZaTK8ClZjo='","/fuel":"'sha256-iHcoTMOKmsiPz0Q15dXK2t1XUQKuUGxyId2bYd/MQgs='","/health":"'sha256-MngjCfoaqVEuJBHRkappxJI0r8itjJxdXH248NfmZ2k='","/ja/age":"'sha256-/zUvx1cILYucr4rD4Vlc3CfvwICDvwHQecHyH+oNMPw='","/ja/amount":"'sha256-KCUKI7jcHacyJ6rozK+lNfTTrk1O2o5w7WezLxsGwks='","/ja/area":"'sha256-6uN/YLpq5ExLzYQJTw6/WGPidDxogTThep/7z8r2gaw=' 'sha256-PxQfK2Y/7o6PO8ow2l45wxt2dMu8cG6ZUyljW72MhlE='","/ja/compound":"'sha256-8YYXlFbkKJxFkxmfmAUjNFdPTLe74kj/Qwb3I/1fKgI='","/ja/cycle":"'sha256-IUS+YV3n/MRoz9RRjxEhUux2GoI/aQ53ter4A0CAuI8='","/ja/deposit":"'sha256-DpBtVvtBghTi0b8hEod1Z8m6mzXX7ktZkEOxkSOdRPQ='","/ja/due":"'sha256-UnWA4QHXFCHo3+9bqVBaHHtw9QYCKyYNvEGdbthe4y0='","/ja/fuel":"'sha256-iHcoTMOKmsiPz0Q15dXK2t1XUQKuUGxyId2bYd/MQgs='","/ja/health":"'sha256-MngjCfoaqVEuJBHRkappxJI0r8itjJxdXH248NfmZ2k='","/ja/mortgage":"'sha256-YBGfTzLKduIWbePh43q5CGxjW5E2ScPMqu+yW45UpBc='","/ja/overtime":"'sha256-xmPpyaXbuAmNHcmZURiNzwMisn3JKZTf+/15V1TC4vs='","/ja/pet":"'sha256-Bq4sWSIn9C6tLuRVUUb7yyHHC3JGqyC7D99ZQsKHeOA='","/ja/power":"'sha256-yJass1dr4GzTTSqTMfkbORr2ixenXdkNFt8gZ9YVHuc='","/ja/roc":"'sha256-/7COGPFKLh8YnzinKED0iTYVWMZV7NOlDL1SN7wHIsY='","/ja/salary":"'sha256-f6TnenELkUXEFUyVi++jrT2WJf2amtoN4nim/T4UPGM='","/ja/sale":"'sha256-jCsndUB+s121KlgkcITgkUkEJ9b34p1zzLEPzkgj6Q8='","/ja/saving":"'sha256-ves52tguKpW0zSz26l0R8gDpKMHBJ801Lk18I3mvZsE='","/ja/stock":"'sha256-3mDx9wyoHQdA5cav6zW6LtsJ34mAbpjT2YuYKWU93sA='","/ja/units":"'sha256-Djo5GbQWRyQXA1BYsHB2V3NAqtBYbx/spWY3kTqXj+o='","/ja/vaccine":"'sha256-HTXUW8J6pZDx+3uSVlNfjslbNRwK5gKM7n3fcaKWl5w='","/ja/workdays":"'sha256-vt28meS8OYHO0l0UA1hS/0TUqV6sW1A8NZaTK8ClZjo='","/mortgage":"'sha256-YBGfTzLKduIWbePh43q5CGxjW5E2ScPMqu+yW45UpBc='","/overtime":"'sha256-xmPpyaXbuAmNHcmZURiNzwMisn3JKZTf+/15V1TC4vs='","/pet":"'sha256-Bq4sWSIn9C6tLuRVUUb7yyHHC3JGqyC7D99ZQsKHeOA='","/power":"'sha256-yJass1dr4GzTTSqTMfkbORr2ixenXdkNFt8gZ9YVHuc='","/roc":"'sha256-/7COGPFKLh8YnzinKED0iTYVWMZV7NOlDL1SN7wHIsY='","/salary":"'sha256-f6TnenELkUXEFUyVi++jrT2WJf2amtoN4nim/T4UPGM='","/sale":"'sha256-jCsndUB+s121KlgkcITgkUkEJ9b34p1zzLEPzkgj6Q8='","/saving":"'sha256-ves52tguKpW0zSz26l0R8gDpKMHBJ801Lk18I3mvZsE='","/stock":"'sha256-3mDx9wyoHQdA5cav6zW6LtsJ34mAbpjT2YuYKWU93sA='","/units":"'sha256-Djo5GbQWRyQXA1BYsHB2V3NAqtBYbx/spWY3kTqXj+o='","/vaccine":"'sha256-HTXUW8J6pZDx+3uSVlNfjslbNRwK5gKM7n3fcaKWl5w='","/workdays":"'sha256-vt28meS8OYHO0l0UA1hS/0TUqV6sW1A8NZaTK8ClZjo='"} // auto-hashes
function privateRoute(p){
  try{p=decodeURIComponent(p)}catch{return true}
  return /^\/(?:short-links|tarot|points|kits\/(?:digital|rent|seller|school|wedding)|extras\/(?:image-studio|pdf-studio|business-forms|batch-money|holiday-cards|kana-converter|random-picker)|live\/(?:waste|traffic|facilities))\/?$/.test(p.replace(/^\/(?:en|ja|es|pt|vi|id|th)\//,'/').replace(/\.html$/,''))
}
function protect(res, url) {
  const h = new Headers(res.headers)
  h.set('X-Content-Type-Options','nosniff')
  h.set('X-Frame-Options','DENY')
  h.set('Referrer-Policy','strict-origin')
  h.set('Permissions-Policy','camera=(), microphone=(), geolocation=(self), payment=()')
  if(h.get('Content-Type')?.includes('text/html')){
    const path = url.pathname.replace(/\.html$/,'')
    const hashes = inline[path] || ''
    const analytics = !privateRoute(url.pathname)
    const tags = analytics ? ' https://www.googletagmanager.com' : ''
    const stats = analytics ? ' https://*.google-analytics.com'+tags : ''
    h.set('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'"+tags+" "+hashes+"; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org"+stats+"; connect-src 'self' blob: data:"+stats+(analytics?' https://*.analytics.google.com':'')+"; worker-src 'self' blob:; font-src 'self' data:; upgrade-insecure-requests")
  }
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h})
}
function fail(status) {
  return Response.json({error:'Unavailable'},{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
}
// Apply the same decoded byte limit for fixed-size and chunked public feeds.
const feedLimit=8_000_000
async function readFeed(response){
  if(response.status!==200 || !response.body || Number(response.headers.get('Content-Length'))>feedLimit){
    if(response.body)await response.body.cancel()
    throw Error('unavailable feed')
  }
  const reader=response.body.getReader()
  const parts=[]
  let length=0
  try{
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      length+=value.byteLength
      if(length>feedLimit){
        await reader.cancel()
        throw Error('feed too large')
      }
      parts.push(value)
    }
  }finally{reader.releaseLock()}
  const bytes=new Uint8Array(length)
  let offset=0
  for(const part of parts){bytes.set(part,offset);offset+=part.length}
  return bytes
}
async function api(url,ctx){
  const id=url.pathname.slice(5)
  if(!Object.hasOwn(ttl,id))return fail(404)
  let target=feeds[id], variant=''
  if(id==='weather'){
    variant=url.searchParams.get('city')||'taipei'
    if(!Object.hasOwn(cities,variant))return fail(400)
    const [lat,lon]=cities[variant]
    target=target.split('?')[0]+'?lat='+lat+'&lon='+lon
  }else if(id==='history'){
    variant=url.searchParams.get('currency')
    if(!['JPY','USD','EUR','KRW','HKD','CNY','THB','GBP','AUD','CAD'].includes(variant))return fail(400)
    target='https://api.frankfurter.dev/v2/rates?base=TWD&quotes='+variant+'&from='+new Date(Date.now()-30*86400000).toISOString().slice(0,10)
  }else if(id==='routes'){
    variant=url.searchParams.get('page')||'0'
    if(!/^[0-9]$/.test(variant))return fail(400)
    target=target.replace('offset=0','offset='+variant+'000')
    if(variant==='0')target=feeds.routes
  }
  const key=new Request(url.origin+url.pathname+'?v=4&part='+variant)
  const cache=caches.default
  const hit=await cache.match(key)
  if(hit)return hit
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  try{
    const xml=["road","section","desc","available"].includes(id)
    const upstream=await fetch(target,{signal:controller.signal,redirect:'manual',headers:{Accept:xml?'application/xml':'application/json','User-Agent':'GarbageTools/1.0 https://garbagetools.com/about'}})
    const bytes=await readFeed(upstream).catch(()=>null)
    if(!bytes)return fail(controller.signal.aborted?504:502)
    if(!(xml?/^\s*<\?xml/:/^\s*[[{]/).test(new TextDecoder().decode(bytes.slice(0,64))))return fail(502)
    let body=bytes
    // Never cache incomplete JSON from an upstream service.
    let records
    if(!xml){
      try{records=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}
      catch{return fail(502)}
    }
    if(id==='aed'){
      if(!Array.isArray(records))return fail(502)
      body=JSON.stringify(records.map(({organizer,hosp_addr,location})=>({organizer,hosp_addr,location})))
    }
    const headers={'Content-Type':xml?'text/plain; charset=utf-8':'application/json; charset=utf-8','X-Robots-Tag':'noindex','Cache-Control':'public, max-age='+ttl[id],'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Cross-Origin-Resource-Policy':'same-origin','X-Data-Fetched':new Date().toISOString()}
    const res=new Response(body,{headers})
    const write=cache.put(key,res.clone()).catch(()=>{})
    if(ctx?.waitUntil)ctx.waitUntil(write);else await write
    return res
  }catch{return fail(controller.signal.aborted?504:503)}finally{clearTimeout(timer)}
}
// Public aliases are fixed. Never use a caller-provided URL or host for Location.
const shortLinks = new Map([
  ['/s/t','/tarot'], ['/s/p','/points'], ['/s/g','/games'],
  ['/s/e','/geo'], ['/s/m','/mortgage'], ['/s/h','/guides'],
  ['/s/b','/toolbox'], ['/s/w','/live/waste'], ['/s/q','/extras/qingan']
])
function shortLink(request, url) {
  const target=shortLinks.get(url.pathname)
  if(!target || url.search || url.hash)return fail(404)
  if(request.method!=='GET' && request.method!=='HEAD')return fail(405)
  return new Response(null,{status:302,headers:{
    Location:'https://garbagetools.com'+target,
    'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'
  }})
}
export default {
  async fetch(request, env, ctx) {
    const url=new URL(request.url)
    if(url.pathname==='/s'||url.pathname.startsWith('/s/'))return protect(shortLink(request,url),url)
    if(url.hostname==='daily-tools-tw.pages.dev'){
      url.protocol='https:'
      url.host='garbagetools.com'
      return Response.redirect(url.href,301)
    }
    if(url.pathname.startsWith('/api/'))return protect(request.method==='GET'?await api(url,ctx):fail(405),url)
    return protect(await env.ASSETS.fetch(request),url)
  }
}
