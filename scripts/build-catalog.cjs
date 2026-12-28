// Run with Node 24. HTML pages are the source of titles and canonical routes.
const fs = require('node:fs')
const root = require('node:path').join(__dirname, '..', 'daily-tools')
const read = p => fs.readFileSync(root + '/' + p, 'utf8')
const write = (p, data) => fs.writeFileSync(root + '/' + p, data)
const catalog = require('./catalog.json')
const byId = new Map()
for (const [key, group] of Object.entries(catalog)) {
  for (const id of group.tools) {
    if (byId.has(id)) throw Error('Duplicate tool: ' + id)
    byId.set(id, key)
  }
}
const locales = [
  ['', '搜尋所有工具', '沒有符合的工具，請換個關鍵字。', '首頁','工具專區','教學'],
  ['en/', 'Search all tools', 'No tools found. Try another term.', 'Home','Tools','Guides'],
  ['ja/', 'ツールを検索', '該当するツールがありません。','ホーム','ツール','ガイド'],
  ['es/', 'Buscar herramientas', 'No se encontraron herramientas.','Inicio','Herramientas'],
  ['pt/', 'Buscar ferramentas', 'Nenhuma ferramenta encontrada.','Início','Ferramentas'],
  ['id/', 'Cari alat', 'Alat tidak ditemukan.','Beranda','Alat'],
  ['vi/', 'Tìm công cụ', 'Không tìm thấy công cụ.','Trang chủ','Công cụ'],
  ['th/', 'ค้นหาเครื่องมือ', 'ไม่พบเครื่องมือ','หน้าแรก','เครื่องมือ']
]
const kits = require('./build-kits.cjs')(root,catalog)
const live = require("./build-live.cjs")
kits.push(...live.build(root,catalog))
catalog.focus={labels:['遊戲、科技與生活專題'],tools:[]}
kits.push(...require('./gt-build.cjs')(root))
const seen = new Set()
const link = (url, text) => '<a href="' + url + '">' + text + '</a>'
for (const [i, [lang, prompt, empty, home, tools, guides]] of locales.entries()) {
  const prefix = '/' + lang
  const entries = []
  if (!lang) entries.push(['deals','/taiwan','台灣在地優惠碼與折扣'], ['deals','/travel','旅遊優惠碼與訂房折扣'])
  for (const file of fs.readdirSync(root+'/'+lang+'extras').sort()) {
    if (!file.endsWith('.html')) continue
    const id = file.slice(0,-5)
    const title = read(lang+'extras/'+file).match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]+>/g,'').trim()
    if (!title || !byId.has(id)) throw Error('Check title and catalog.json: '+file)
    entries.push([byId.get(id), prefix+'extras/'+id, title])
    seen.add(id)
  }
  if (!lang) entries.push(...kits)
  const input = '<label>⌕<input type="search" aria-label="'+prompt+'" placeholder="'+prompt+'"></label>'
  const nav = link(prefix,home) + link(prefix+'toolbox',tools) + (guides ? link(prefix+'guides',guides) : '') + (!lang ? link('/taiwan','優惠') : '')
  for (const name of guides ? ['index','toolbox','guides'] : ['index','toolbox']) {
    const path = lang + name + '.html'
    let s = read(path).replace(/<nav>.*?(?=<details class="locale-list">)/s,()=>'<nav>'+nav)
      .replace(/<!--auto-results-->.*?<!--end-results-->/s,'')
      .replace(/<script src="\/filter.js"><\/script>/g,'')
    if (name === 'toolbox' && i < 3) {
      const first = ['docs','markets','jp'][i]
      const keys = Object.keys(catalog).filter(k=>entries.some(([g])=>k===g))
        .sort((a,b)=>Number(b===first)-Number(a===first))
      const label = k => catalog[k].labels[i]
      const links = keys.map(k=>link('#'+k,label(k))).join('')
      const sections = keys.map(k=>{
        const cards = entries.filter(([g])=>g===k).map(([,url,t])=>link(url,t))
        const heading = k.startsWith('kit-') ? link('/kits/'+k.slice(4),label(k)+' ↗') : label(k)
        if(k==='today'&&!lang){
          const livePages={waste:'垃圾車定位與清運時刻',weather:'台灣天氣與生活預報',traffic:'交通路況與停車',fx:'即時匯率與旅費換算',facilities:'生活設施地圖'}
          cards.unshift(...Object.entries(livePages).map(([slug,title])=>link('/live/'+slug,title)))
        }
        return '<section class="catalog-section" id="'+k+'"><h2>'+heading+'</h2><div class="catalog-grid">\n'+cards.join('\n')+'\n</div></section>'
      })
      s = s.replace(/(<main><div class="hero">.*?<\/p>).*?<\/main>/s,(_,intro)=>intro+'</div>\n<div class="catalog-links">'+links+'</div>\n'+sections.join('\n')+'\n</main>')
    }
    if (!s.includes('type="search"')) s = s.replace(/(<div class="hero">.*?)<\/div>/s,(_,hero)=>hero+input+'</div>')
    if (name==='index' && i<3) s=s.replace(/(<input type="search" aria-label=")[^"]+"/,'$1'+prompt+'"')
    const cards = new Set([...s.matchAll(/<a [^>]*class="card[^"]*"[^>]*href="([^"]+)"/g)].map(m=>m[1]))
    let extra = ''
    if(name==='index') {
      const other = entries.filter(([,url])=>!cards.has(url)).map(([,url,t])=>link(url,t))
      if(other.length) extra='<section id="more-tools" hidden><h2>'+tools+'</h2><div class="catalog-grid">'+other.join('')+'</div></section>'
    }
    if(i>=3 && name==='toolbox') {
      // Keep locally written descriptions and add any newly registered tools.
      const missing=entries.filter(([,url])=>!cards.has(url)).map(([,url,t])=>link(url,t))
      if(missing.length) extra='<section class="catalog-section"><h2>'+tools+'</h2><div class="catalog-grid">'+missing.join('')+'</div></section>'
    }
    const message=s.includes('id="empty"')?'':'<p role="status" id="empty" hidden>'+empty+'</p>'
    if(extra || message) s=s.replace(/(<div class="hero">.*?<\/div>)/s,(_,hero)=>hero+'<!--auto-results-->'+message+extra+'<!--end-results-->')
    if(s.includes('class="tabs"')){
      const keys = ['all','finance','work','costs','health','dates']
      const cats = new Map()
      let n=0
      s=s.replace(/<button aria-pressed="(true|false)"(?: data-cat="[^"]+")?>([^<]+)<\/button>/g,(_,pressed,t)=>{
        const key=keys[n++]
        if(!key)throw Error('Unknown tab '+path)
        cats.set(t,key)
        return '<button aria-pressed="'+pressed+'" data-cat="'+key+'">'+t+'</button>'
      })
      s=s.replace(/<div class="group"(?: data-cat="[^"]+")?([^>]*)><h2>([^<]+)<\/h2>/g,(_,attrs,t)=>'<div class="group" data-cat="'+(cats.get(t)||'local')+'"'+attrs+'><h2>'+t+'</h2>')
      if(n!==keys.length)throw Error(path+' tabs '+n)
    }
    if(!s.includes('type="search"'))throw Error(path)
    write(path,s.replace('</body>','<script src="/filter.js"></script></body>'))
  }
}
for(const id of byId.keys()) if(!seen.has(id))throw Error('Orphan tool: '+id)

// Preserve image metadata and URL order when refreshing the sitemap.
const xml=read('sitemap.xml')
const routes=new Set(fs.readdirSync(root,{recursive:true}).filter(p=>p!=='404.html'&&p.endsWith('.html')).map(p=>
  'https://garbagetools.com/'+p.replaceAll('\\','/').replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'')))
const kept=xml.replace(/<url>.*?<\/url>/gs,block=>routes.delete(block.match(/<loc>([^<]+)<\/loc>/)[1])?block:'')
const added=[...routes].sort().map(url=>'<url><loc>'+url+'</loc></url>').join('')
write('sitemap.xml',kept.replace('</urlset>',added+'</urlset>'))
live.finish(root)
