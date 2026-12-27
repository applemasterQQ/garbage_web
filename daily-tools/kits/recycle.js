(()=>{
const teams=['環境部全國清潔隊聯絡資料','https://data.moenv.gov.tw/dataset/detail/WR_S_04']
const info=['環境部回收分類表','https://recycle.moenv.gov.tw/Understanding/KnowLedge']
const counties='臺北市 新北市 桃園市 臺中市 臺南市 高雄市 基隆市 新竹市 嘉義市 新竹縣 苗栗縣 彰化縣 南投縣 雲林縣 嘉義縣 屏東縣 宜蘭縣 花蓮縣 臺東縣 澎湖縣 金門縣 連江縣'.split(' ')
function lookup(topic,placeholder,map=false){
return div=>{
 const field=(name,tag)=>{const label=document.createElement('label'),el=document.createElement(tag);label.append(name,el);div.append(label);return el}
 const area=field('縣市','select')
 for(const city of counties)area.add(new Option(city,city))
 const district=field('鄉鎮市區（勿填門牌）','input')
 const item=field('查詢項目','input')
 item.value=placeholder
 const a=document.createElement('a')
 a.target='_blank';a.rel='noopener noreferrer'
 function show(){
 const q=[area.value,district.value.trim(),item.value.trim(),topic].join(' ')
 a.href=(map?'https://www.google.com/maps/search/?api=1&query=':'https://www.google.com/search?q=')+encodeURIComponent(map?q:'site:gov.tw '+q)
 a.textContent='查詢 '+area.value+district.value+' '+topic+' ↗'
 }
 div.append(a);div.addEventListener('input',show);area.addEventListener('change',show);show()
}}
register([
{id:'sort-waste',title:'生活垃圾分類查詢',intro:'輸入單一物品名稱，先查常見品項的處理方向，地方收運方式請再向清潔隊核對。',fields:[['品名','行動電源','text']],calc:s=>{
 const rows=[[/電池|行動電源/,'電池專收。不要混入一般垃圾或一般回收物，避熱並儘速交給回收人員。異常或受損請先聯絡清潔隊。'],[/冰箱|洗衣機|冷氣|電視/,'廢家電，先詢問新機販售業者或清潔隊到府收運方式。'],[/床墊|沙發|衣櫃/,'大型家具，先預約確認合格品項、時間和放置位置。'],[/寶特瓶|鋁罐|鐵罐|玻璃瓶/,'資源回收容器，清空內容物後分類交付。'],[/紙箱|報紙/,'乾淨紙類可壓平整理後交回收車。'],[/手機|筆電|筆記型電腦/,'電子產品另交回收，先備份並清除私人資料。']]
 return rows.find(([re])=>re.test(s))?.[1]||'尚無明確分類。請查環境部回收表或向當地清潔隊提供品名、材質及狀況。'
},links:[info,teams]},
{id:'bulky',title:'各縣市大型垃圾清運預約查詢',intro:'查詢地方政府公告與預約入口，點擊後在 Google 限定政府網站搜尋。預約成功後再依約搬出。',mount:lookup('大型垃圾 清運 預約','床墊'),links:[teams,['臺北市清運說明','https://www.dep.gov.taipei/News_Content.aspx?n=ACEFA960B5A4ACD7&s=402ACF2A9AD6B8EB']]},
{id:'appliances',title:'舊家電回收管道',intro:'先分辨是否購買替換新機，回收與額外拆裝費請分別確認。',fields:[['舊機','冰箱',['冰箱','電視','冷氣','洗衣機']],['情境','換購同類新機',['換購同類新機','只處理舊機']]],calc:(a,b)=>a+'：'+(b==='只處理舊機'?'聯絡轄區清潔隊確認可收日期與搬運地點。':'訂購時向販售業者提出廢四機逆向回收需求，先確認舊機數量、取件位置及回收憑證。'),links:[['環境部廢四機回收入口','https://www.moenv.gov.tw/information-service/thematic-website/9575.html'],teams]},
{id:'trash-bag',title:'雙北專用垃圾袋價格比較',intro:'2026 年 12 月核對。雙北下列一般規格每包均為 20 個。比較同樣用量的整包採購支出，不計庫存。',fields:[['月用袋數',12]],calc:a=>Number.isInteger(a)?[[3,21],[5,36],[14,100],[25,180],[33,237]].map(([v,p])=>v+' L 每袋 '+(p/20).toFixed(2)+' 元，雙北各買 '+Math.ceil(a/20)+' 包共 '+Math.ceil(a/20)*p+' 元').join('\n'):'請填整數。',links:[['臺北市價目','https://www.dep.gov.taipei/News_Content.aspx?n=ACEFA960B5A4ACD7&s=E38F3CB387CBCE76'],['新北市價目','https://www.epd.ntpc.gov.tw/StaticPage/baginfo']]},
{id:'holiday-trash',title:'春節垃圾車停收公告查詢',intro:'依年度和地區前往 Google 搜尋政府公告。請核對公告日期，若今年尚未公布，請向清潔隊詢問，切勿沿用舊班表。',mount:lookup('春節 垃圾車 停收','116年'),links:[teams]},
{id:'recycle-map',title:'附近回收點地圖',intro:'在 Google 地圖依地區與品項找回收站。出發前先致電確認是否收受及營業時間。',mount:lookup('回收站','廢紙',true),links:[info,teams]}
])
})()
