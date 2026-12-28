const fs=require('node:fs'),assert=require('node:assert/strict')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
module.exports=root=>{
 const read=p=>fs.readFileSync(root+'/'+p,'utf8')
 const save=(p,s)=>fs.writeFileSync(root+'/'+p,s)
 const sets={...require('./gt-tools.cjs'),...require('./gt-life.cjs')}
 const z=require('./gt-zelda.cjs'),tech=require('./gt-tech.cjs')
 const {articles:geo,tools:geoTools}=require('./gt-geo.cjs')
 const meta={
 games:['遊戲攻略與計算器','《時之笛》卡關時先查進度，再試算其他遊戲的練等、素材和體力。','/kits/games','抽卡機率、DPI、分隊與計分'],
 ai:['AI 成本計算器','用帳單上的 token 單價估算用量，或比較本機模型和雲端 GPU 的資源需求。金額請用同一幣別，預填數字只供練習。','/tech','AI 帳單與開發教學'],
 cars:['汽機車生活費試算','從實際支付的費用出發，比較養車和日常移動的成本。請依里程、使用習慣與報價調整範例。','/kits/commute','通勤與共乘工具'],
 entertainment:['演唱會與追星工具','從準備出門到分攤費用，先把同行條件和預算說清楚。數字為情境範例，活動規定以主辦單位為準。','/kits/concert','搶票、退票與行李檢查']
 }
 const cards=items=>'<div class="deck">'+items.map(([href,name,note])=>'<a href="'+esc(href)+'"><b>'+esc(name)+' ↗</b>'+(note?'<span>'+esc(note)+'</span>':'')+'</a>').join('')+'</div>'
 const note=x=>['/blog/'+x.slug,x.title,x.desc]
 const links=[],formulas=[],ids=new Set()
 function page(path,title,desc,kicker,body,calc=false){
 const canonical='https://garbagetools.com'+path
 const s='<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | GarbageTools</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+canonical+'"><link rel="icon" href="/mascot.png"><link rel="stylesheet" href="/fieldnotes.css"><script defer src="/gt-consent.js"></script>'+(path==='/geo'?'<link rel="stylesheet" href="/geo.css"><script defer src="/geo.js"></script>':'')+(calc?'<script defer src="/field-formulas.js"></script>':'')+'<script defer src="/fieldnotes.js"></script></head><body><header><a class="brand" href="/"><img width="44" height="44" src="/mascot.png" alt="">Garbage<b>Tools</b></a><nav><a href="/toolbox">工具</a><a href="/games">遊戲</a><a href="/ai">AI</a><a href="/tech">科技</a><a href="/blog/">專欄</a></nav></header><main><div class="banner"><small>'+kicker+'</small><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'+body+'</main><footer><a href="/">首頁</a><a href="/guides">教學專欄</a><a href="/authors">作者</a><a href="/about">關於本站</a><a href="/privacy">隱私權政策</a></footer></body></html>'
 save(path.slice(1)+(path.endsWith('/')?'index':'')+'.html',s)
 }
 const hubs=[['/countdown-2027','2027 世界跨年倒數器｜全螢幕煙火'],['/ski','日本滑雪新手預算與租買比較'],['/agriculture','台灣水果產期與農產成本試算'],['/tarot','每日塔羅抽牌｜78 張正逆位牌義、手繪貓咪'],['/short-links','站內短網址與 QR Code'],['/points','點數急救中心｜會員到期清單'],['/geo','GEO 與 AI 搜尋'],['/games','遊戲攻略與試算'],['/ai','AI 用量與成本'],['/tech','科技實作教學'],['/cars','汽機車'],['/entertainment','演唱會與追星'],['/finance','理財與房貸'],['/blog/','全部文章']]
 const browse='<h2>更多主題</h2>'+cards(hubs)
 for(const [key,tools] of Object.entries(sets)){
  const [title,desc,url,label]=meta[key]
  let body=key==='games'?'<h2>薩爾達傳說 時之笛｜Switch 2 重製版</h2>'+cards(z.map(note)):''
  body+='<h2 id="list">選擇試算</h2><div class="jump">'+tools.map(t=>'<a href="#'+t.id+'">'+esc(t.title)+'</a>').join('')+'</div><a href="'+url+'">'+label+' →</a>'
  for(const t of tools){
   const {id,fields,calc}=t
   assert(/^[a-z0-9-]+$/.test(id)&&!ids.has(id),id);ids.add(id)
   const result=calc(...fields.map(f=>f[1]))
   assert(result.length&&result.every(x=>x.length===2&&(typeof x[1]==='string'||Number.isFinite(x[1]))),id)
   formulas.push(JSON.stringify(id)+':'+calc.toString())
   links.push(['focus','/'+key+'#'+id,t.title])
   body+='<section class="box" id="'+id+'"><h2>'+esc(t.title)+'</h2><p>'+esc(t.desc)+'</p><form data-calc="'+id+'"><div class="inputs">'+fields.map(([name,v,min,max,step])=>'<label>'+esc(name)+'<input required type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>').join('')+'</div><div class="actions"><button type="submit">試算</button><button type="reset">重設</button><a href="#list">回目錄 ↑</a></div><output aria-live="polite"></output></form></section>'
  }
  if(key==='ai')body+='<h2>從成本回到工作流程</h2>'+cards(tech.slice(0,4).map(note))
  page('/'+key,title,desc,'在瀏覽器內計算　／　'+tools.length+' 項工具',body+browse,true)
 }
 save('field-formulas.js','window.gtFormulas={'+formulas.join(',\n')+'}\n')
 page('/points','點數急救中心｜台灣會員點數到期查詢','查高鐵 TGo、台鐵、寶雅、超商、電信和航空哩程。從 45 項服務找出你用的 App，查完一個就勾一個。','台灣生活　／　點數與優惠',require('./build-points.cjs')(esc)+browse)
 page('/geo','GEO 生成式搜尋優化工具與教學','檢查文章能否獨立回答問題，計算 AI 回答中的品牌提及率和引用率，再為文章建立結構化資料。','搜尋實驗室　／　GEO',geoTools+'<h2 id="learn">從讀者問題到引用追蹤</h2>'+cards(geo.map(note))+browse)
 for(const series of [z,tech,geo])for(const [i,x] of series.entries()){
  const game=series===z,hub=series===geo?'/geo':game?'/games':'/tech'
  const name=/budget|subscription/.test(x.slug)?'陳柏衡':'林語桐'
  const checklist='<div class="box check"><h2>進度檢查　<b></b></h2><small>勾選進度只保留在這個瀏覽器。</small>'+x.check.map(v=>'<label><input type="checkbox"><span>'+esc(v)+'</span></label>').join('')+'<div class="actions"><button type="button">清除進度</button></div></div>'
  page('/blog/'+x.slug,x.title,x.desc,'<a href="'+hub+'">'+(series===geo?'GEO 實作':game?'時之笛攻略':'科技實作')+'</a>　／　<a href="/authors">'+name+'</a>', '<div class="reader"><article class="story">'+x.body+'</article>'+checklist+'<h2>接著讀</h2>'+cards([note(series[(i+1)%series.length]),[hub,series===geo?'GEO 工具與教學':game?'回到遊戲工具與攻略':'科技教學目錄']])+'</div>')
  links.push(['focus','/blog/'+x.slug,x.title])
 }
 page('/tech','科技實作教學','從一筆帳單、一個檔案或一次部署開始，跟著範例做，再用清單核對結果。','實作筆記　／　AI 與數位工作','<h2>AI 與成本</h2>'+cards(tech.slice(0,4).map(note))+'<h2>開發與檔案處理</h2>'+cards(tech.slice(4).map(note))+browse)
 const finance=[['/extras/qingan','新青安分年試算','先找撥貸日期，再看寬限期結束的月付。'],['/mortgage','一般房貸','固定本金及期數，比較不同報價。'],['/guide-mortgage','房貸教學','理解本金、利息與餘額。'],['/extras/nhi-premium','二代健保','依所得類型和給付年度檢查補充保費。'],['/extras/income-tax-tw','台灣綜合所得稅','先核對所得年度，再填扣除額。'],['/kits/money','薪資與日常理財','整理每月實領和消費回饋。']]
 page('/finance','理財與房貸工具','買房前先比較每月負擔，再用實領收入檢查現金流。估算不代表銀行核貸或最終稅額。','主題選單　／　台灣','<h2>房貸情境</h2>'+cards(finance.slice(0,3))+'<h2>收入與扣款</h2>'+cards(finance.slice(3))+browse)
 const old=fs.readdirSync(root+'/blog').filter(f=>f.endsWith('.html')&&f!=='index.html'&&![...z,...tech,...geo].some(x=>f===x.slug+'.html')).sort().map(f=>['/blog/'+f.slice(0,-5),read('blog/'+f).match(/<title>(.*?)<\/title>/s)[1].split('|')[0]])
 page('/blog/','垃圾工具箱實用專欄','找遊戲解法、查科技操作，或從旅遊、帳務與文件實例開始。','繁體中文　／　文章目錄','<h2>GEO 與 AI 搜尋</h2>'+cards(geo.map(note))+'<h2>時之笛攻略</h2>'+cards(z.map(note))+'<h2>科技教學</h2>'+cards(tech.map(note))+'<h2>日常實例</h2>'+cards(old))
 return [...hubs.map(([href,title])=>['focus',href,title]),...links]
}
