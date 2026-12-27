const fs = require('node:fs')
const vm = require('node:vm')
const meta = {
  recycle:['垃圾分類與回收','從待丟物品查分類，找所在地清潔隊、大型家具預約方式和春節停收公告。'],
  flight:['機場與行李','核對行動電源、液體和登機箱，再從起飛時間倒推行程。實際限制以出發地、轉機地及承運航空公司最新公告為準。'],
  concert:['演唱會與應援','先校對海外開賣時間和旅費，再製作手幅或應援畫面。進場前確認場館對螢幕和道具的限制。'],
  rent:['租屋與搬家','從入住押金、每月水電到退租點交，依你的契約與實際報價核算。'],
  pets:['寵物生活','出門前量外出籠，在家按用量抓飼料、貓砂和住宿預算。搭車前請再核對業者最新公告。'],
  seller:['網拍與代購','由售價反推毛利，計算包材與運費，整理報價、商品照與標籤。費率以自己的平台帳單為準。'],
  school:['學生與教室','用課程學分計算目標成績，安排考前時間，也可以替全班分組或抽籤。'],
  wedding:['婚禮與人情','從桌數、喜餅、座位到喜帖一次規劃，禮金依個人交情和負擔調整。'],
  games:['遊戲與聚會','比較遊戲花費、抽卡機率與設備設定，朋友聚會時隨機分隊並記錄分數。'],
  digital:['數位與文件','替照片加浮水印或重新輸出、分享 Wi-Fi，批次整理日期和日文假名。'],
  commute:['通勤與旅費','用實付票價和日常路線比較月票、開車、停車與共乘支出。'],
  money:['薪資與理財','拆開實領、領息、配息和刷卡回饋。試算以輸入條件為準，不保證收益。'],
  life:['居家與節慶預算','比較生活用品、會員費與家電用電，也能安排住宿、年資與春節支出。']
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const a = (label,url) => '<a href="'+esc(url)+'">'+esc(label)+'</a>'
module.exports = (root, catalog) => {
  const entries = []
  const header = fs.readFileSync(root+'/toolbox.html','utf8').match(/<header>.*?<\/header>/s)[0].replace(/<details class="locale-list">.*?<\/details>/s,'')
  for (const [slug,[name,intro]] of Object.entries(meta)) {
    const route = '/kits/'+slug
    const category = 'kit-'+slug
    const url = 'https://garbagetools.com'+route
    let items
    vm.runInNewContext(fs.readFileSync(root+route+'.js','utf8'),{register:data=>items=data})
    const ids = new Set()
    const jump=[], cards=[]
    catalog[category]={labels:[name],tools:[]}
    for (const item of items) {
      const {id,title,intro:help,links=[],fields=[]} = item
      if(!/^[a-z][a-z0-9-]*$/.test(id)||ids.has(id)||!title||!help)throw Error(slug+' '+id)
      ids.add(id)
      if(item.calc) {
        const sample = item.calc(...fields.map(x=>x[1]))
        if(!sample||/\b(?:undefined|NaN|Infinity)\b/.test(sample))throw Error(slug+' '+id+' '+sample)
      }
      entries.push([category,route+'#'+id,esc(title)])
      jump.push(a(title,'#'+id))
      cards.push('<article id="'+id+'"><h2>'+esc(title)+'</h2><p>'+esc(help)+'</p><div class="workspace"></div><div class="refs">'+links.map(([label,href])=>a(label,href)).join('')+'</div><a class="back" href="#topics">回到本頁目錄 ↑</a></article>')
    }
    const html='<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'工具｜'+esc(items.slice(0,2).map(x=>x.title).join('、'))+' | GarbageTools</title><meta name="description" content="'+esc(intro)+'"><link rel="canonical" href="'+url+'"><link rel="icon" href="/mascot.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/kits/kit.css"><script defer src="/gt-consent.js"></script><script defer src="/kits/kit-ui.js"></script>'+(['seller','digital'].includes(slug)?'<script defer src="/qr-render.js"></script>':'')+'<script defer src="'+route+'.js"></script></head><body class="kits">'+header+'<main><a href="/toolbox">所有工具</a>　/　台灣生活<h1>'+name+'</h1><p>'+intro+'</p><div id="topics" class="jump">'+jump.join('')+'</div><noscript>請啟用 JavaScript 使用互動工具。</noscript>'+cards.join('\n')+'<p>資料核對日 2026-12-20　·　範例數字可修改</p></main><footer><a href="/toolbox">免費工具專區</a><a href="/privacy">隱私政策</a></footer></body></html>'
    const more={games:['games','時之笛攻略與練等試算'],concert:['entertainment','演唱會準備工具'],commute:['cars','汽機車工具'],digital:['tech','數位操作教學'],money:['finance','房貸與理財']}[slug]
    fs.writeFileSync(root+route+'.html',more?html.replace('</h1>','</h1><p>'+a(more[1],'/'+more[0])+'</p>'):html)
  }
  return entries
}
