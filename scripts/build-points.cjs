const rows=require('./points.json')
module.exports=esc=>{
 const cats=[...new Set(rows.map(x=>x[2]))]
 const tags={年底:'2026 年底檢查',其他:'其他月份',個人:'依帳戶或券面'}
 const tools={thsr:['/kits/commute#hsr-discount','比較高鐵早鳥票價'],tpass:['/kits/commute#pass-break-even','算月票回本趟數'],poya:['/extras/discount-compare','比較第二件折扣'],fam:['/blog/coffee-stored-cups','估算寄杯成本'],open:['/blog/coffee-stored-cups','估算寄杯成本']}
 const card=([id,name,category,type,description,url,alias])=>{
   const link=tools[id]
   return `<article id="${id}" data-cat="${category}" data-type="${type}" data-alias="${esc(alias)}">
   <div class="ptrow"><span>${category} · ${tags[type]}</span><label><input type="checkbox"> 已查過</label></div>
   <h2>${esc(name)}</h2><p>${esc(description)}</p>
   <div class="ptrow"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">官方說明 ↗</a>${link?'<a href="'+link[0]+'">'+link[1]+' →</a>':''}</div>
   <details><summary>記下我的期限與金額</summary><label>到期日<input type="date" min="2000-01-01" max="2100-12-31"></label><label>估計可折抵金額（新台幣）<input type="number" inputmode="decimal" min="0" step="0.01" max="99999999" placeholder="選填，請勿填點數"></label><small>每項只記最近一筆。同一筆回饋僅記一次。</small></details>
   <strong class="ptdue"></strong></article>`
 }
 return `<link rel="stylesheet" href="/points.css"><script defer src="/points.js"></script>
 <div class="jump"><a href="#tpass">TPASS</a><a href="#thsr">高鐵</a><a href="#tra">台鐵</a><a href="#poya">寶雅</a><a href="#open">OPENPOINT</a><a href="#shopee">蝦幣</a></div>
 <section class="ptbox"><h2>我的年末清單</h2>
 <p id="ptdate">台灣 · 2026/12/26 查核。年底標籤只指指定批次或登錄期限。限時贈點請看券面。</p>
 <output id="pttotal" aria-live="polite"></output>
 <small id="ptprivacy">手動填寫，僅存在此瀏覽器。本站無法讀取會員帳戶。金額只加總有日期、今天至 30 天後可用的紀錄。</small>
 <div class="ptrow"><button id="ptcopy">分享清單網址</button><button id="ptclear">清除我的紀錄</button></div><small id="ptmsg" role="status"></small>
 </section>
 <div id="ptfilters"><input type="search" id="ptq" aria-label="搜尋品牌或點數" placeholder="搜尋品牌、點數或期限">
 <select id="ptcat" aria-label="類別"><option value="">全部類別</option>${cats.map(c=>'<option>'+c+'</option>').join('')}</select>
 <select id="ptfilter" aria-label="期限與狀態"><option value="">全部期限</option><option value="年底">2026 年底檢查</option><option value="其他">其他月份</option><option value="個人">依帳戶或券面</option><option value="soon">我的 30 天內到期</option><option value="saved">已填紀錄</option><option value="todo">尚未查過</option></select></div>
 <div class="ptrow"><b id="ptcount" role="status"></b><button id="ptall">重設篩選</button></div>
 <noscript>下方可直接閱讀。勾選、篩選與儲存需啟用 JavaScript。</noscript>
 <div id="ptlist">${Object.keys(tags).flatMap(t=>rows.filter(r=>r[3]===t).map(card)).join('')}</div>
 <p>品牌與帳戶規則可能變更，折抵與展延請以官方公告及個人明細為準。先確認是否真的需要消費，再考慮折抵。</p>`
}
