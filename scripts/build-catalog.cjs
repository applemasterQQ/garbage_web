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
  if (!lang) {
    catalog.basics={labels:['常用計算機'],tools:[]}
    for(const tool of JSON.parse(read('tools.json')).tools){
      const url=new URL(tool.url).pathname
      if(/^\/[a-z-]+$/.test(url)) entries.push(['basics',url,tool.name])
    }
  }
  const input = '<label>⌕<input type="search" aria-label="'+prompt+'" placeholder="'+prompt+'"></label>'
  const nav = link(prefix,home) + link(prefix+'toolbox',tools) + (guides ? link(prefix+'guides',guides) : '') + (!lang ? link('/taiwan','優惠') : '')
  for (const name of guides ? ['index','toolbox','guides'] : ['index','toolbox']) {
    const path = lang + name + '.html'
    let s = read(path).replace(/<nav>.*?(?=<details class="locale-list">)/s,()=>'<nav>'+nav)
      .replace(/<!--auto-results-->.*?<!--end-results-->/s,'')
      .replace(/<script src="\/filter.js"><\/script>/g,'')
    if (!lang && name==='index') {
      s=s.replace(/<script src="\/(?:browse|home-search)\.js"><\/script>/g,'')
      const body=require('./home-focus.cjs')()
      const items=[...body.matchAll(/class="card" href="([^"]+)"><b>([^<]+)/g)]
      if(items.length!==16)throw Error('Missing featured tools')
      const schema={'@context':'https://schema.org','@type':'CollectionPage',url:'https://garbagetools.com/',name:'GarbageTools 垃圾工具箱',inLanguage:'zh-Hant-TW',mainEntity:{'@type':'ItemList',itemListElement:items.map(([,url,name],i)=>({'@type':'ListItem',position:i+1,url:'https://garbagetools.com'+url,name}))}}
      const searchIndex=new Map(entries.map(([,url,name])=>[url,name]))
      for(const [,url,name] of items)if(!searchIndex.has(url))searchIndex.set(url,name)
      for(const [slug,title] of Object.entries({waste:'垃圾車定位與清運時刻',weather:'台灣天氣與生活預報',traffic:'交通路況與停車',fx:'即時匯率與旅費換算',facilities:'生活設施地圖'}))searchIndex.set('/live/'+slug,title)
      write('home-search.js','const homeSearch = '+JSON.stringify([...searchIndex])+'\n')
      s=s.replace(/<script type="application\/ld\+json">.*?<\/script>/s,()=>'<script type="application/ld+json">'+JSON.stringify(schema)+'</script>')
        .replace(/(<main><div class="hero">.*?<\/div>).*?<\/main>/s,(_,hero)=>hero+'<p id="empty" role="status" hidden></p><section id="more-tools" hidden><h2>搜尋結果</h2><div class="catalog-grid"></div></section><div class="home-body"><div id="my-shortcuts" hidden></div>'+body+'</div></main>')
      if(!s.includes('home-body'))throw Error('Missing homepage template')
      if(!s.includes('/home-focus.css'))s=s.replace('</head>','<link rel="stylesheet" href="/home-focus.css"></head>')
      write(path,s.replace('</body>','<script src="/browse.js"></script><script src="/home-search.js"></script><script src="/filter.js"></script></body>'))
      continue
    }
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
// Submission policy only. Keep every page in the catalogue, search and language navigation.
for (const path of require('./sitemap-paused.json')) {
  if (!routes.delete('https://garbagetools.com'+path)) throw Error('Unknown or duplicate sitemap pause: '+path)
}
const kept=xml.replace(/(?:\r?\n[ \t]*)?<url>.*?<\/url>/gs,block=>routes.delete(block.match(/<loc>([^<]+)<\/loc>/)[1])?block:'')
const added=[...routes].sort().map(url=>'<url><loc>'+url+'</loc></url>').join('')
write('sitemap.xml',kept.replace('</urlset>',added+'</urlset>'))
live.finish(root)
// One source for the homepage, directory, guides and next steps.
const journeys = [
 ['flight','日本旅行','從訂房到退稅','護照姓名、行李與分帳，照旅行順序準備。',[
 ['extras/kana-converter','訂房姓名轉片假名','確認欄位要求的是拼音還是假名'],
 ['extras/luggage-allowance','換算行李重量與尺寸','拿機票上的限額對照行李秤'],
 ['extras/tax-refund','估算日本退稅','依收據分開輸入 8% 與 10% 金額'],
 ['extras/currency-split','換算台幣並分帳','依實際入帳金額和旅伴結算']]],
 ['commute','交通出行','通勤與返鄉','固定搭車先看月票，返鄉先查訂票日與班表。若改開車，到下方用來回里程加上停車費，再按共乘人數分攤。',[
 ['extras/tpass-compare','比較 TPASS 與單程票','用轉乘優惠後的實付金額比較'],
 ['extras/spring-rail','查春節訂票日','先選去程與回程日期'],
 ['blog/thsr-2027','看 2027 高鐵改點','對照新班表與五次增班時程'],
 ['live/traffic','查路況與停車','出門前確認路段方向與更新時間']]],
 ['rent','租屋搬家','從看房到入住','還在看房？先比較總成本與房間大小。已經選好房子，請到下方估算押金、分攤水電或準備退租點交。',[
 ['extras/rent-vs-buy','比較租屋與買房','用同一段居住年限試算兩種選擇'],
 ['area','換算房間坪數','使用房間實測面積，別把公設算進去'],
 ['extras/ac-extra','估算冷氣增加的電費','比較不同使用時數對帳單的影響'],
 ['extras/paint-flooring','估算油漆用量','先取得房東同意，再依實際施工面積估算']]],
 ['money','買房理財','從頭款到月付','算存款進度，對照不同貸款的月付變化。',[
 ['extras/savings-target','試算頭期款存多久','輸入存款目標和每月可存金額'],
 ['mortgage','算一般房貸','先確認貸款本金、年限和利率'],
 ['extras/qingan','比較新青安月付','依撥貸日查看補貼退場前後的差額'],
 ['extras/mortgage-grace','比較寬限期','核對開始還本後的每月負擔']]]
]
function journeyBlock(file,body,anchor){
 let s=read(file).replace(/<!--journey-->[\s\S]*?<!--journey-end-->/g,'')
 if(!s.includes(anchor))throw Error(file+' template changed')
 const css='<link rel="stylesheet" href="/journeys.css">'
 if(!s.includes(css))s=s.replace('</head>',css+'</head>')
 write(file,s.replace(anchor,()=> '<!--journey-->'+body+'<!--journey-end-->'+anchor))
}
journeyBlock('toolbox.html','<div class="path-strip"><strong>按情境找</strong>'+journeys.map(([id,label])=>link('/kits/'+id+'#journey-guide',label)).join('')+'</div>','<div class="catalog-links">')
for(const [id,label,title,desc,steps] of journeys){
 const hub='/kits/'+id+'#journey-guide'
 const cards=steps.map(([url,name,hint])=>'<li><a href="/'+url+'"><b>'+name+' →</b><small>'+hint+'</small></a></li>').join('')
 const hint=['rent','commute'].includes(id)?'<p>'+desc+'</p>':''
 journeyBlock('kits/'+id+'.html','<section class="path-guide" id="journey-guide"><h2>'+label+' · '+title+'</h2>'+hint+'<ol>'+cards+'</ol><a href="#topics">查看本頁所有工具 ↓</a></section>','<div id="topics"')
 steps.forEach(([url],i)=>{
  const next=steps[i+1],prev=steps[i-1]
  const related=next||prev
  const afterResult={
   'extras/qingan':['<article>', [['/extras/rent-vs-buy','比較租屋與買房'],['/area','換算房屋坪數']]],
   'extras/kana-converter':['<article class="panel">', [['/extras/luggage-allowance','核對行李尺寸與重量'],['/extras/tax-refund','估算日本購物退稅']]]
  }[url]
  const [anchor,actions]=afterResult||['</main>',[['/'+related[0],(next?'下一步，':'回頭核對，')+related[1]]]]
  journeyBlock(url+'.html','<div class="path-next"><strong>'+label+'</strong>'+actions.map(([href,name])=>link(href,name+' →')).join('')+link(hub,'查看完整流程')+'</div>',anchor)
 })
}

// The live pages are regenerated above. Keep the waste lookup metadata with its visible title.
{
  const file='live/waste.html'
  const html=read(file)
  const data={'@context':'https://schema.org','@type':'WebApplication',
    name:html.match(/<h1>(.*?)<\/h1>/)[1],url:'https://garbagetools.com/live/waste',
    description:html.match(/<meta name="description" content="([^"]+)/)[1],
    applicationCategory:'UtilitiesApplication',inLanguage:'zh-Hant-TW',operatingSystem:'Any',
    offers:{'@type':'Offer',price:'0',priceCurrency:'TWD'}}
  if(!html.includes('"WebApplication"'))write(file,html.replace('</head>','<script type="application/ld+json">'+JSON.stringify(data)+'</script></head>'))
}
