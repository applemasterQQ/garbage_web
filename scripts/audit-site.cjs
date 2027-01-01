const fs=require('fs'),vm=require('vm'),dir=process.argv[2]||require('path').join(__dirname,'..','daily-tools'),read=p=>fs.readFileSync(dir+'/'+p,'utf8'),files=fs.readdirSync(dir,{recursive:true,encoding:'utf8'}).map(p=>p.replaceAll('\\','/')),issues={},site='https://garbagetools.com',urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replace(site,'')),html=files.filter(p=>p!=='404.html'&&p.endsWith('.html')),pathToUrl=p=>'/'+p.replace(/(^|\/)index.html$/,'$1').replace(/\.html$/,''),index=new Map(html.map(p=>[pathToUrl(p),p])),refs=new Map(),graph=new Map(),cfgs=[],stats={},loads={}
const issue=(id,...args)=>(issues[id]??=[]).push(args)
for(let file of files.filter(x=>x.endsWith('.js')&&x!=='_worker.js'))try{new vm.Script(read(file))}catch(e){issue('js',file,e.message)}
const pausedPaths=require('./sitemap-paused.json'),paused=new Set(pausedPaths)
if(paused.size!==pausedPaths.length)issue('duplicatePause')
for(const path of paused){
 if(!index.has(path))issue('unknownPause',path)
 if(urls.includes(path))issue('pausedInMap',path)
}
for(const s of urls)if(!index.has(s))issue('urlMissing',s)
for(const file of html){
const s=read(file),url=pathToUrl(file),all=(r)=>[...s.matchAll(r)].map(m=>m[1]),attr=(tag,a)=>tag?.match(new RegExp(a+'=["\\x27]([^"\\x27]*)'))?.[1]
if((s.match(/<script\b[^>]*src="\/(?:en\/|ja\/)?gt-consent\.js"/g)||[]).length!==1)issue('analyticsConsent',file)
if(!urls.includes(url)&&!paused.has(url))issue('notMap',file)
let canon=attr(s.match(/<link [^>]*rel="canonical"[^>]*>/)?.[0],'href')
if(canon!==site+url)issue('canonical',file,canon)
if((s.match(/<h1\b/g)||[]).length!==1)issue('h1',file)
if(!s.includes('name="viewport"'))issue('viewport',file)
if(!s.includes('name="description"'))issue('description',file)
let ids=all(/\bid="([^"]+)"/g)
if(ids.length!==new Set(ids).size)issue('duplicates',file)
if(read('style.css').includes('.hero:before{content:')&&s.includes('style.css')&&s.includes('class="hero"')&&!s.includes('class="mascot"'))issue('emptyHero',file)
if(s.includes('<style'))stats.inline=(stats.inline||0)+1
const cfg=s.match(/id="tool-config">([^<]*)<\/script>/)?.[1]
if(cfg)try{cfgs.push([file,JSON.parse(cfg)])}catch(e){issue('config',file)}
for(let t of all(/<script type="application\/ld\+json">([^<]*)<\/script>/g))try{JSON.parse(t)}catch(e){issue('schema',file)}
for(let t of all(/<script>([\s\S]*?)<\/script>/g))try{new vm.Script(t)}catch(e){issue('inlinejs',file,e.message)}
const targets=graph.set(url,[]).get(url)
for(let tag of all(/(<(?:a|script|link|img)\b[^>]*>)/g)){
 const val=attr(tag,'href')||attr(tag,'src')
 if(!val||/^(mailto|data|tel):/.test(val))continue
 const u=new URL(val,site+url)
 if(u.origin!==site)continue
 const page=index.get(u.pathname)
 if(!page&&!files.includes(u.pathname.slice(1)))issue('broken',file,val)
 if(page&&u.hash&&!read(page).includes('id="'+u.hash.slice(1)+'"'))issue('fragment',file,val)
 if(page&&tag.startsWith('<a ')&&url!==u.pathname){targets.push(u.pathname);refs.set(u.pathname,(refs.get(u.pathname)||0)+1)}
 if(tag.startsWith('<script'))loads[u.pathname]=(loads[u.pathname]||0)+1
 if(page&&tag.includes('hreflang')&&!read(page).includes('href="'+site+url+'"'))issue('lang',file,val)
}
}
const visited=new Set(),visit=u=>{if(visited.has(u))return;visited.add(u);for(let v of graph.get(u)||[])visit(v)};visit('/')
for(let u of index.keys())if(!visited.has(u))issue('unreachable',u)
for(let l of ['','en/','ja/','es/','pt/','id/','vi/','th/']){
const main='/'+l,box=main+'toolbox',links=new Set(graph.get(box)),extra=[...index.keys()].filter(u=>u.startsWith(main+'extras/'))
stats[main]=[extra.length,extra.filter(u=>!links.has(u)).length];for(let u of extra)if(!links.has(u))issue('missingFromToolbox',u)}
const c={console};vm.createContext(c);vm.runInContext(read('extras-engine.js'),c)
for(let [f,x] of cfgs){
 if(['kana-converter','text-counter','full-half-width','number-to-chinese','meal-picker','random-picker'].includes(x.id))continue
 try{const data=x.fields.map(k=>k[1]==='today'?'2027-01-01':k[1]==='week'?'2027-01-08':k[1]);let r=c.calculate(x.id,data);if(!r||!Object.keys(r).length||Object.values(r).some(n=>typeof n==='number'&&!Number.isFinite(n)))issue('calc',f,r)}catch(e){issue('calc',f,e.message)}
}
const result={stats,html:html.length,js:files.filter(x=>x.endsWith('.js')).length,urls:urls.length,unique:new Set(urls).size,loads,configs:cfgs.length,issues}
console.log(stats,html.length,urls.length,cfgs.length);for(let [k,v]of Object.entries(issues))console.log(k,v.length,JSON.stringify(v.slice(0,2)).slice(0,160))



if(new Set(urls).size!==urls.length)issue('duplicateSitemap')
if(c.calculate('timezone-planner',[0,14,-12]).destHour!==22)issue('timezone')
// The compact Chinese homepage has no category tabs. Its dynamic results are
// exercised in journeys-qa and mobile-qa. Preserve static crawler access here.
const home = read('index.html')
for(const script of ['browse.js','home-search.js','filter.js']){
 if(home.split('src="/'+script+'"').length!==2)issue('home script missing or repeated',script)
}
const homeLinks = [...home.matchAll(/<a\b[^>]*\bhref=["'][^"']+["']/g)].length
if(homeLinks > 60)issue('home link budget',homeLinks)
if(!graph.get('/')?.includes('/toolbox'))issue('missing static home directory link')
if(!home.includes('focus-tools') || !home.includes('path-home'))issue('missing static home sections')
if(/class="(?:tabs|group)"/.test(home))issue('legacy home tabs')
for (const l of ['en/']) {
  const page = read(l+'index.html')
  const groups = [...page.matchAll(/<div class="group" data-cat="([^"]+)"[^>]*><h2>(.*?)<\/h2>(.*?)(?=<div class="group"|<\/main>|$)/gs)].map(([,cat,textContent,body])=>{
    const cards = [...body.matchAll(/<a [^>]*class="card[^"]*"[^>]*href="([^"]+)"/g)].map(([,pathname])=>({pathname,textContent:pathname}))
    return {dataset:{cat},cards,querySelectorAll:()=>cards,querySelector:q=>q==='h2'?{textContent}:cards.find(x=>!x.hidden)}
  })
  const buttons = [...page.matchAll(/<button aria-pressed="[^"]+" data-cat="([^"]+)">([^<]+)/g)].map(([,cat,textContent])=>({dataset:{cat},textContent,setAttribute(){}}))
  if(buttons.length!==6)issue('missing tabs',l)
  const input = {value:''}
  const document = {querySelectorAll:q=>q==='.group'?groups:q==='.tabs button'?buttons:[],querySelector:q=>q==='#empty'?{}:q.includes('input')?input:null}
  vm.runInNewContext(read(l+'browse.js')+'\n'+read('filter.js'),{document})
  const visible=()=>groups.filter(g=>!g.hidden).flatMap(g=>g.cards.filter(x=>!x.hidden))
  if(visible().length!==25)issue('initial cards',l,visible().length)
  input.value='mortgage';input.oninput()
  if(!visible().some(x=>x.pathname.endsWith('/mortgage')))issue('search',l)
  input.value=''
  for(const b of buttons){b.onclick();if(!visible().length)issue('category',l,b.textContent)}
}
if(Object.keys(issues).length){console.error(JSON.stringify(issues).slice(0,500));process.exitCode=1}
