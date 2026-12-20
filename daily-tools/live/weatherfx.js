(()=>{
'use strict'
const cities={taipei:'臺北',newtaipei:'新北板橋',keelung:'基隆',taoyuan:'桃園',hsinchu:'新竹市',miaoli:'苗栗市',taichung:'臺中',changhua:'彰化市',nantou:'南投市',yunlin:'雲林斗六',chiayi:'嘉義市',tainan:'臺南',kaohsiung:'高雄',pingtung:'屏東市',yilan:'宜蘭市',hualien:'花蓮市',taitung:'臺東市',penghu:'澎湖馬公',kinmen:'金門金城',matsu:'馬祖南竿'}
const currencies={JPY:'日圓',USD:'美元',EUR:'歐元',KRW:'韓元',HKD:'港幣',CNY:'人民幣',THB:'泰銖',GBP:'英鎊',AUD:'澳幣',CAD:'加幣'}
const tt=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const time=t=>tt.format(new Date(t))
const fmt=(n,d=2)=>n.toLocaleString('zh-TW',{maximumFractionDigits:d})
function el(d,t,s=''){const a=document.createElement(t);a.textContent=s;d.append(a);return a}
function menu(d,title,map){const a=el(el(d,'label',title),'select');for(const [id,s] of Object.entries(map))el(a,'option',s).value=id;return a}
function num(d,title,v){const a=el(el(d,'label',title),'input');a.type='number';a.inputMode='decimal';a.min='0';a.step='any';a.value=v;return a}
function button(d,s,fn){const a=el(d,'button',s);a.type='button';a.onclick=fn;return a}
function grid(d,headers,rows){
 const frame=el(d,'div');frame.style.overflowX='auto'
 const t=el(frame,'table');t.style.cssText='width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums'
 const line=(a,tag)=>{const row=el(t,'tr');for(const v of a){const td=el(row,tag,v);td.style.cssText='white-space:nowrap;text-align:left;padding:10px 8px;border-bottom:1px solid #dae1e8';if(tag==='th')td.scope='col'}}
 line(headers,'th');rows.forEach(r=>line(r,'td'))
}
function output(d){const o=el(d,'output');o.setAttribute('aria-live','polite');return o}
registerLive('weather',{title:'台灣生活天氣｜出門帶傘、曬衣與洗車時段',intro:'選擇市區代表點，查看未來 24 小時預估雨量及戶外濕度。山區、海邊與午後局部雨勢可能有明顯落差，警報請看中央氣象署。',source:'https://api.met.no/weatherapi/locationforecast/2.0/documentation',
links:[['氣象署預報','https://www.cwa.gov.tw/'],['紫外線','https://www.cwa.gov.tw/V8/C/W/OBS_UVI.html'],['空氣品質 AQI','https://airtw.moenv.gov.tw/'],['日出日落','https://www.cwa.gov.tw/V8/C/K/astronomy_day.html'],['颱風警報','https://www.cwa.gov.tw/V8/C/P/Typhoon/TY_WARN.html'],['停班停課','https://www.dgpa.gov.tw/typh/daily/nds.html'],['除濕機電費','/extras/dehumidifier-cost'],['冷氣電費','/extras/ac-extra'],['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']],
mount(d){
 const city=menu(d,'地區（台灣時間）',cities)
 let seq=0
 button(d,'重新讀取預報',load)
 const out=output(d),panel=el(d,'div')
 el(d,'p','資料來自挪威氣象研究所 MET Norway，採 CC BY 4.0 授權。本站節選逐時預報並自行計算生活提示，這些門檻為規劃範例。雨量為每小時累計毫米數，不是降雨機率。')
 async function load(){
 const n=++seq;out.textContent='讀取預報中…';panel.replaceChildren()
 try{
 const data=await liveData('/api/weather?city='+city.value)
 if(n!==seq)return
 const {meta,timeseries}=data.properties
 const start=Math.floor(Date.now()/3600000)*3600000
 const rows=timeseries.map(({time:t,data:a})=>({t:Date.parse(t),temp:a.instant.details.air_temperature,h:a.instant.details.relative_humidity,r:a.next_1_hours?.details.precipitation_amount,cloud:a.instant.details.cloud_area_fraction})).filter(a=>a.t>=start&&a.t<start+86400000)
 const full=rows.length===24&&rows.every((x,i)=>x.t===start+i*3600000&&Number.isFinite(x.r))
 if(!rows.length||!Number.isFinite(Date.parse(meta.updated_at)))throw Error()
 const rain=rows.find(x=>x.r>=0.1)
 const dry=rows.find((x,i)=>i>0&&(x.t/3600000+8)%24>=8&&(x.t/3600000+8)%24<=14&&i+3<=rows.length&&rows.slice(i,i+3).every(y=>y.r===0&&Number.isFinite(y.h)&&y.h<75&&Number.isFinite(y.cloud)&&y.cloud<75))
 const a=rows[0]
 out.textContent=cities[city.value]+' ｜預報更新 '+time(meta.updated_at)+'（台灣時間）\n'+time(a.t)+' 預估 '+(a.temp??'—')+' °C，戶外濕度 '+(a.h??'—')+'%\n'+(full?[
 rain?'帶傘參考｜首個預估雨量達 0.1 mm 的時段為 '+time(rain.t):'帶傘參考｜各小時雨量預估低於 0.1 mm，仍可能有局部陣雨。',
 dry?'曬衣｜可考慮 '+time(dry.t)+' 起的 3 小時。':'曬衣｜未找到合適的連續 3 小時。',
 rain?'洗車｜24 小時內有雨訊號，可考慮延後。':'洗車｜未見明顯雨訊號，出門前再確認雷達。'
 ].join('\n'):'預報不足 24 小時，暫不提供時段建議。')
 el(panel,'p','曬衣篩選條件為 08 至 17 時之間，連續 3 小時預估雨量為零、濕度與雲量均低於 75%。若改在室內晾衣，請依室內濕度計評估是否除濕。')
 grid(panel,['時段起點','氣溫 °C','雨量 mm','濕度 %'],rows.map(x=>[time(x.t),x.temp??'—',x.r??'—',x.h??'—']))
 }catch{if(n===seq)out.textContent='暫時無法取得預報，請使用下方中央氣象署連結。'}
 }
 city.onchange=load;load()
}})
registerLive('fx',{title:'台幣匯率換算、近月走勢與旅費預算',intro:'按外幣或新台幣雙向換算，將現鈔與刷卡成本放在一起比較。參考匯率不等於銀行成交價。',source:'https://frankfurter.dev/',
links:[['台灣銀行牌告匯率','https://rate.bot.com.tw/xrt?Lang=zh-TW'],['日本退稅試算','/extras/tax-refund'],['日本退稅新制','/blog/japan-tax-refund'],['旅費分攤','/extras/currency-split'],['日本五天預算','/blog/japan-five-days']],
mount(d){
 const unit=menu(d,'外幣',Object.fromEntries(Object.entries(currencies).map(([k,v])=>[k,v+' '+k])))
 const direction=menu(d,'方向',{foreign:'外幣換算台幣',local:'台幣換算外幣'})
 const amount=num(d,'換算金額',10000)
 const custom=num(d,'自訂匯率（1 外幣折台幣，空白用參考價）','')
 const ref=el(d,'p'),converted=output(d)
 el(d,'h2','出國要帶多少台幣預算？')
 el(d,'p','依上方換算出的外幣額度，試算全用現金或全刷卡兩種情境。請按銀行牌告的現鈔賣出價或刷卡結算匯率填寫。空白採上方匯率。')
 const cash=num(d,'現鈔賣出價（台幣）',''),fixed=num(d,'換匯手續費（台幣）',0),card=num(d,'刷卡匯率（台幣）',''),pct=num(d,'海外刷卡費率 %（請自行確認）',1.5),budget=num(d,'台幣旅費預算',5000)
 const refund=num(d,'日本預估實收退款（日圓，請從退稅試算帶入）',0)
 const tip=el(d,'p','日本退稅先付含稅全額，再扣掉入帳退款估算最終負擔。假設退款同匯率，未另退刷卡費。')
 const totals=output(d),chart=el(d,'div'),table=el(d,'div')
 let rates=[],seq=0
 function render(){
 const k=unit.value,r=rates.find(x=>x.quote===k),j=k==='JPY'
 refund.parentElement.hidden=tip.hidden=!j
 refund.parentElement.style.display=j?'block':'none'
 const price=custom.value===''?(r?1/r.rate:0):+custom.value
 ref.textContent=(r?'Frankfurter 混合參考價（'+r.date+'）｜1 '+k+' 約 '+fmt(1/r.rate,6)+' 台幣。':'暫無此幣別參考匯率，請自行輸入。')+(custom.value!==''?' 已選用自訂匯率。':'')
 totals.textContent=''
 if(!price||!Number.isFinite(price)||price<=0||!amount.value||[amount,custom].some(x=>!x.validity.valid)){converted.textContent='請確認匯率為正數並輸入有效金額。';return}
 const v=direction.value==='local'?+amount.value/price:+amount.value
 converted.textContent=fmt(v,4)+' '+k+' ≈ NT$ '+fmt(v*price)
 const a=cash.value===''?price:+cash.value,b=card.value===''?price:+card.value,f=j?+refund.value:0
 if([cash,card,pct,fixed,budget,...(j?[refund]:[])].some(x=>!x.validity.valid)||a<=0||b<=0||f>v||!budget.value||!fixed.value||!pct.value){totals.textContent='請檢查預算、費率及退款金額，退款不能超過外幣總額。';return}
 const c=v*a+(+fixed.value),s=v*b*(1+pct.value/100)
 const result=(name,cost,rate)=>name+' NT$ '+fmt(cost)+(f?'，退後約 '+fmt(cost-f*rate)+' 元':'')+'（先付'+(cost>budget.value?'超出預算 ':'尚餘 ')+fmt(Math.abs(cost-budget.value))+' 元）'
 totals.textContent=result('換現鈔',c,a)+'\n'+result('刷卡',s,b)+'\n先付差額 NT$ '+fmt(Math.abs(c-s))
 }
 async function history(){
 const k=unit.value,n=++seq
 chart.textContent='讀取走勢中…'
 try{
 const data=await liveData('/api/history?currency='+k)
 if(n!==seq)return
 const points=data.filter(x=>x.quote===k&&x.base==='TWD'&&x.rate>0&&Number.isFinite(x.rate)).sort((a,b)=>a.date.localeCompare(b.date)).slice(-31)
 if(points.length<2)throw Error()
 const ys=points.map(x=>1/x.rate),lo=Math.min(...ys),hi=Math.max(...ys)
 chart.replaceChildren();el(chart,'h2','近月走勢｜1 '+k+' 折台幣')
 el(chart,'p',points[0].date+' 至 '+points.at(-1).date+'，最低 '+fmt(lo,6)+'，最高 '+fmt(hi,6)+'。按有報價的日期順序繪製，縱軸僅涵蓋本期範圍。')
 const c=el(chart,'canvas');c.width=800;c.height=200;c.style.width='100%';c.style.height='auto'
 c.setAttribute('aria-label',k+' 走勢，詳細數字見下表')
 const g=c.getContext('2d');g.strokeStyle='#176c60';g.lineWidth=5;g.beginPath();ys.forEach((v,i)=>g.lineTo(8+i*784/(ys.length-1),hi===lo?100:190-(v-lo)*180/(hi-lo)));g.stroke()
 const dataTable=el(chart,'details');el(dataTable,'summary','逐日匯率表');grid(dataTable,['報價日','台幣'],points.map((p,i)=>[p.date,fmt(ys[i],6)]).reverse())
 }catch{if(n===seq)chart.textContent='暫時無法取得歷史走勢。'}
 }
 unit.onchange=()=>{for(const a of [cash,card,custom])a.value='';refund.value=0;render();history()}
 for(const a of [direction,amount,custom,cash,card,fixed,pct,budget,refund])a.oninput=render
 async function refresh(){
 history()
 try{
 const data=await liveData('/api/fx')
 rates=data.filter(x=>x.base==='TWD'&&x.rate>0&&Number.isFinite(x.rate)&&Object.hasOwn(currencies,x.quote))
 table.replaceChildren();el(table,'h2','各幣別最近報價')
 grid(table,['幣別','1 外幣折台幣','報價日'],rates.map(x=>[currencies[x.quote],fmt(1/x.rate,6),x.date]))
 }catch{rates=[];table.textContent='無法取得報價，仍可手動輸入匯率。'}
 render()
 }
 button(d,'重新讀取匯率',refresh);render();refresh()
}})
})()
