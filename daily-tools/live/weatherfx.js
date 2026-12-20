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
const cityCoords={taipei:[25.04,121.56],newtaipei:[25.01,121.46],keelung:[25.13,121.74],taoyuan:[24.99,121.30],hsinchu:[24.80,120.97],miaoli:[24.56,120.82],taichung:[24.14,120.68],changhua:[24.08,120.54],nantou:[23.91,120.69],yunlin:[23.71,120.54],chiayi:[23.48,120.45],tainan:[22.99,120.21],kaohsiung:[22.63,120.30],pingtung:[22.67,120.49],yilan:[24.75,121.75],hualien:[23.99,121.60],taitung:[22.76,121.15],penghu:[23.57,119.57],kinmen:[24.43,118.32],matsu:[26.16,119.95]}
function sunEvents(iso,city){
 const [latitude,longitude]=cityCoords[city],year=Number(iso.slice(0,4))
 const first=Date.UTC(year,0,1),n=(Date.parse(iso)-first)/86400000,days=(Date.UTC(year+1,0,1)-first)/86400000
 const {cos,sin,tan,acos,PI}=Math,rad=PI/180,lat=latitude*rad
 return [1,-1].map(sign=>{
  let mins=sign===1?360:1080
  for(let i=0;i<2;i++){
   const g=2*PI*(n+mins/1440-.5)/days
   const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
   const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
   const angle=acos(cos(90.833*rad)/(cos(lat)*cos(dec))-tan(lat)*tan(dec))/rad
   mins=1200-4*(longitude+sign*angle)-eq
  }
  return Math.round(mins)
 })
}
function sunUI(d,city){
 el(d,'h2','日出與日落估算')
 const date=el(el(d,'label','查詢日期（台灣）'),'input')
 date.type='date';date.min='1901-01-01';date.max='2099-12-31'
 date.value=new Date(Date.now()+28800000).toISOString().slice(0,10)
 const result=output(d)
 el(d,'p','按 NOAA 太陽位置近似公式計算，採市區代表座標與平坦地平線。雲層、山稜、建築與大氣折射都會影響實際可見時間。')
 function draw(){
  if(!date.value||!date.validity.valid){result.textContent='請選擇 1901 至 2099 年間的有效日期。';return}
  const [rise,set]=sunEvents(date.value,city.value)
  const stamp=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  result.textContent=cities[city.value]+' '+date.value+'｜日出約 '+stamp(rise)+'、日落約 '+stamp(set)+'，日照時段約 '+Math.floor((set-rise)/60)+' 小時 '+(set-rise)%60+' 分。'
 }
 date.oninput=draw;city.addEventListener('change',draw);draw()
}
function dryUI(d){
 el(d,'h2','室內濕度與除濕機集水時間')
 el(d,'p','用濕度計記下室內讀值，再用同一房間的實測集水量估算。例：2 小時收集 0.8 公升，即每小時 0.4 公升。')
 const h=num(d,'室內相對濕度 %',74),goal=num(d,'希望維持的濕度 %',60),speed=num(d,'實測每小時集水量（公升）',0.4),water=num(d,'還想收集多少水（公升）',1.2),power=num(d,'平均功率 W',250)
 h.max=goal.max='100'
 const o=output(d),args=[h,goal,speed,water,power]
 function estimate(){
  const hours=+water.value/+speed.value,kwh=hours*power.value/1000,minutes=Math.ceil(hours*60-1e-8)
  if(args.some(a=>!a.value||!a.validity.valid)||!Number.isSafeInteger(minutes)||!Number.isFinite(kwh)||!+speed.value){o.textContent='請檢查各欄位，濕度需介於 0～100%，每小時集水量需大於零。';return}
  o.textContent=(+h.value>+goal.value?'室內高於目標 '+fmt(h.value-goal.value)+' 個百分點。':'目前未超過自訂濕度目標。')+'\n收集指定水量約需 '+Math.floor(minutes/60)+' 小時 '+minutes%60+' 分，耗電約 '+fmt(kwh,3)+' 度。'
 }
 args.forEach(a=>a.oninput=estimate);estimate()
 el(d,'p','集水估時假設效率固定，無法推算何時達標。室內濕度降低時集水速度可能下降，請以現場讀值和水箱容量為準。')
}
function compareOffers(d,unit,direction,amount){
 el(d,'h2','三家銀行換匯比價')
 el(d,'p','沿用上方換算金額與方向。請輸入各銀行每 1 單位外幣的現鈔賣出價及整筆固定費。只比較用台幣購買外幣的成本，不含其他費率、面額與取整限制。')
 const rows=['A','B','C'].map(name=>({name,rate:num(d,'銀行 '+name+' 賣出價（台幣）',''),fee:num(d,'銀行 '+name+' 固定手續費（台幣）',0)}))
 const result=output(d)
 function compare(){
  const local=direction.value==='local',value=+amount.value
  const offers=rows.filter(x=>x.rate.value||x.rate.validity.badInput)
  if(value<=0||!amount.validity.valid||offers.some(x=>!(+x.rate.value>0)||!x.fee.value||!x.rate.validity.valid||!x.fee.validity.valid||local&&x.fee.valueAsNumber>=value)){
   result.textContent='請確認換算金額、匯率與手續費。台幣預算必須高於固定費。';return
  }
  if(offers.length<2){result.textContent='請輸入至少兩家銀行的 '+unit.value+' 賣出價。';return}
  const scored=offers.map(x=>({name:x.name,total:local?(value-x.fee.valueAsNumber)/x.rate.valueAsNumber:value*x.rate.valueAsNumber+x.fee.valueAsNumber})).sort((a,b)=>local?b.total-a.total:a.total-b.total)
  if(scored.some(x=>!Number.isFinite(x.total))){result.textContent='數值超出範圍。';return}
  const suffix=local?' '+unit.value:' 台幣'
  result.textContent=(local?'扣費後可換得（由多至少）':'含費需支付（由少至多）')+'\n'+scored.map(x=>'銀行 '+x.name+'｜'+fmt(x.total,4)+suffix).join('\n')+'\n最大差額 '+fmt(Math.abs(scored[0].total-scored.at(-1).total),4)+suffix
 }
 unit.addEventListener('change',()=>{for(const x of rows){x.rate.value='';x.fee.value=0}compare()})
 for(const a of [direction,amount,...rows.flatMap(x=>[x.rate,x.fee])])a.addEventListener('input',compare)
 compare()
}
registerLive('weather',{title:'台灣生活天氣｜出門帶傘、曬衣與洗車時段',intro:'選擇市區代表點，查看未來 24 小時預估雨量及戶外濕度。山區、海邊與午後局部雨勢可能有明顯落差，警報請看中央氣象署。',source:'https://api.met.no/weatherapi/locationforecast/2.0/documentation',
links:[['氣象署預報','https://www.cwa.gov.tw/'],['紫外線','https://www.cwa.gov.tw/V8/C/W/OBS_UVI.html'],['空氣品質 AQI','https://airtw.moenv.gov.tw/'],['NOAA 計算公式','https://gml.noaa.gov/grad/solcalc/solareqns.PDF'],['日出日落','https://www.cwa.gov.tw/V8/C/K/astronomy_day.html'],['颱風警報','https://www.cwa.gov.tw/V8/C/P/Typhoon/TY_WARN.html'],['停班停課','https://www.dgpa.gov.tw/typh/daily/nds.html'],['除濕機電費','/extras/dehumidifier-cost'],['冷氣電費','/extras/ac-extra'],['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']],
mount(d){
 const city=menu(d,'地區（台灣時間）',cities)
 let seq=0
 button(d,'重新讀取預報',load)
 const out=output(d)
 sunUI(d,city);dryUI(d)
 const panel=el(d,'div')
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
 const totals=output(d)
 compareOffers(d,unit,direction,amount)
 const chart=el(d,'div'),table=el(d,'div')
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