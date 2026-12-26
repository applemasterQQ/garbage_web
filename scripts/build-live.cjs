const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
const pages={
 waste:['垃圾車定位與清運時刻','mobility',['trucks','hsinchu','routes'],'垃圾車預定停靠 18:30，最後回報 18:24 並非實際到站時間。','新竹市查街道、清運時間與回收日，車輛位置請開啟市府動態圖。另提供新竹縣清運入口、新北車機回報與臺北預定停靠點。'],
 weather:['台灣天氣與生活預報','weatherfx',['weather'],'時段雨量以毫米計，相對濕度 80% 不等於降雨機率 80%。','先看時段雨量，再比較濕度與溫度。室外濕度不能代替室內讀值，請依家中濕度計和設備說明調整除濕時間。'],
 traffic:['YouBike、停車與交通查詢','mobility',['bikes','parking','charging','road','journey'],'借車看可借車輛，還車看可還空位，出發前先查目的地備用站。','規劃單車轉乘時，出發站和到達站各查一次。停車與充電請分開看，登記有充電設備不代表有空位。'],
 fx:['匯率走勢與海外購物','weatherfx',['fx'],'假設每日圓兌 0.22 台幣，一萬日圓約台幣 2,200 元，未含手續費。','試算日本購物時，先確認是日圓兌台幣還是台幣兌日圓，並把手續費和實際能退回的金額分開填。'],
 facilities:['公廁、AED 與生活設施','community',['toilets','aed','wifi','facilities'],'找設施先核對地址，再看樓層與出入口，出發前確認開放時間。','地址相同的設施可能分布在不同樓層，請核對出入口與開放時間。部分查詢會開啟外部地圖，不會自動傳送定位。']
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const link=(t,u)=>'<a href="'+escape(u)+'">'+escape(t)+'</a>'
function build(root,catalog){
 const read=p=>fs.readFileSync(root+'/'+p,'utf8')
 const data=new Map()
 for(const mod of ['weatherfx','mobility','community'])vm.runInNewContext(read('live/'+mod+'.js'),{registerLive:(k,v)=>data.set(k,v)})
 const header=read('kits/money.html').match(/<header>.*?<\/header>/s)[0]
 const entries=[]
 catalog.today={labels:['台灣生活查詢'],tools:[]}
 for(const [slug,[title,mod,ids,alt,summary]] of Object.entries(pages)){
  const route='/live/'+slug,url='https://garbagetools.com'+route
  const cards=ids.map(id=>{
    const {title,intro,links,source}=data.get(id)
    entries.push(['today',route+'#'+id,escape(title)])
    return '<article id="'+id+'"><h2>'+escape(title)+'</h2><p>'+escape(intro)+'</p><div class="workspace"></div><div class="refs">'+[...links,['資料來源',source]].map(([t,u])=>link(t,u)).join('')+'</div></article>'
  })
  const img='/live/live-'+slug+'.svg'
  const html='<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'｜GarbageTools</title><meta name="description" content="'+summary+'"><link rel="canonical" href="'+url+'"><meta property="og:image" content="https://garbagetools.com'+img+'"><link rel="icon" href="/mascot.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/kits/kit.css"><link rel="stylesheet" href="/live/live.css"><script defer src="/gt-consent.js"></script><script defer src="/live/live.js"></script><script defer src="/live/live-map.js"></script><script defer src="/live/'+mod+'.js"></script></head><body class="kits live">'+header+'<main><a href="/toolbox#today">台灣生活查詢</a><h1>'+title+'</h1><div class="jump">'+ids.map(id=>link(data.get(id).title,'#'+id)).join('')+'</div><noscript>啟用 JavaScript 才能查詢，亦可直接使用下方官方連結。</noscript>'+cards.join('\n')+'<figure><img width="840" height="456" src="'+img+'" alt="'+alt+'" loading="lazy"><figcaption>'+summary+'</figcaption></figure><p>資料以各來源發布時間為準，更新可能有延遲。政府資料依原機關授權再利用，介面由 GarbageTools 整理。'+link('政府資料開放授權條款','https://data.gov.tw/license')+'</p><div class="jump">'+Object.entries(pages).filter(([k])=>k!==slug).map(([k,[name]])=>link(name,'/live/'+k)).join('')+'</div></main><footer><a href="/toolbox">所有工具</a><a href="/privacy">隱私政策</a></footer></body></html>'
  fs.writeFileSync(root+route+'.html',html)
 }
 return entries
}
function finish(root){
 const hashes={}
 for(const f of fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.html')).sort()){
  const src=fs.readFileSync(root+'/'+f,'utf8').replaceAll('\r\n','\n')
  const codes=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'")
  if(codes.length)hashes['/'+f.replaceAll('\\','/').replace(/\.html$/,'')]=codes.join(' ')
 }
 const worker=root+'/_worker.js'
 fs.writeFileSync(worker,fs.readFileSync(worker,'utf8').replace(/^const inline = .* \/\/ auto-hashes/m,()=> 'const inline = '+JSON.stringify(hashes)+' // auto-hashes'))
 let file=root+'/sitemap.xml',xml=fs.readFileSync(file,'utf8')
 if(!xml.includes('xmlns:image='))xml=xml.replace('<urlset ','<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ')
 for(const slug of Object.keys(pages)){
  const loc='<loc>https://garbagetools.com/live/'+slug+'</loc>'
  xml=xml.replace(loc+'</url>',loc+'<image:image><image:loc>https://garbagetools.com/live/live-'+slug+'.svg</image:loc></image:image></url>')
 }
 fs.writeFileSync(file,xml)
}
module.exports={build,finish}
