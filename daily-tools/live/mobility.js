(()=>{
function status(stamp){
 const s=String(stamp||'').trim()
 const date=/^\d{4}[\/-]/.test(s)?Date.parse(s.replaceAll('/','-').replace(' ','T')+(/(?:Z|[+-]\d\d:?\d\d)$/.test(s)?'':'+08:00')):Date.parse(s.replace(' CST ',' GMT+0800 '))
 const age=Date.now()-date
 return !Number.isFinite(age)||age< -300000?'時間待確認，僅供參考':age>900000?'逾 15 分鐘，僅供歷史參考':''
}
function clock(t){return String(t||'').replace(/^(\d{1,2})(\d{2})$/,'$1:$2')}
const dataset=id=>'https://data.taipei/dataset/detail?id='+id
const rows=json=>[json,json?.result?.results,json?.result?.records,json?.data?.park,json?.park,json?.records,json?.data].find(Array.isArray)||[]
const count=v=>v!=null&&String(v).trim()!==''&&Number.isInteger(+v)&&+v>=0?String(+v):'未提供'
const stamp=v=>String(v||'').replace(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,'$1-$2-$3 $4:$5:$6')
const located=r=>r.lat>24&&r.lat<26&&r.lng>120&&r.lng<123
const join=(...s)=>s.filter(Boolean).join(' · ')
registerLive('trucks',{
 title:'新北垃圾車定位查詢',
 intro:'新北市環保局只提供出勤車輛回報，離峰可能沒有資料。定位可能延誤，請留意 GPS 時間，最近的車不一定經過你家，請依清運路線候車。',
 source:'https://data.gov.tw/dataset/122972',data:'/api/trucks',
 parse:j=>rows(j).map(r=>({name:join(r.lineid&&'路線 '+r.lineid,r.car)||'清運車',detail:join(status(r.time),r.location||'未提供地址'),lat:+r.latitude,lng:+r.longitude,time:stamp(r.time)})).filter(located),
 links:[['新北清運路線與地圖','https://crd-rubbish.epd.ntpc.gov.tw/disppagebox/ntpcepd/NtpMP.aspx?ddsPageID=MAP']]
})
registerLive('hsinchu',{
 title:'新竹市垃圾車時刻與新竹縣清運查詢',
 intro:'新竹市東區、北區、香山區可輸入路名查預定時間。回收日數字代表星期幾，不代表垃圾車出勤日。要看車在哪，請開啟市府「清運動態」，允許定位或手動選點。竹北、竹東等地請選新竹縣。',
 source:'https://data.gov.tw/dataset/67582',data:'/live/hsinchu.json',
 parse:j=>j.stops.map(r=>({name:r.stop,address:'新竹市'+r.stop,detail:join(r.route,'預定 '+r.arrival.slice(0,5)+(r.departure?' 至 '+r.departure.slice(0,5):''),r.recycling&&'回收日 '+r.recycling)})),
 links:[['新竹市｜開啟官方清運動態地圖 ↗','https://7966.hccg.gov.tw/'],['新竹縣｜各鄉鎮清運查詢 ↗','https://www.hcepb.gov.tw/convenience/garbase-removal']]
})
registerLive('routes',{
 title:'臺北垃圾車清運時刻與地點',
 intro:'輸入地名後依台灣時間排序，已過時段排在後方，不推定今天有班次。臺北市環保局排定的清運點與參考時間，不代表車輛目前位置。平常夜間回收車週一、五收報紙雜誌，週二、四、六收紙餐盒、牛奶盒等。停收日與臨時調整請查公告。',
 source:dataset('6bb3304b-4f46-4bb0-8cd1-60c66dcd1cae'),data:'/api/routes',
 parse:j=>rows(j).map(r=>({name:join(r.行政區,r.里別,r.地點),detail:join(r.分隊,r.路線,r.車次&&'車次 '+r.車次,r.抵達時間&&'預定 '+clock(r.抵達時間)+(r.離開時間?' 至 '+clock(r.離開時間):'')),lat:+r.緯度,lng:+r.經度})).filter(located),
 links:[['臺北資源回收日','https://www.dep.gov.taipei/News_Content.aspx?n=ACEFA960B5A4ACD7&s=252B16B10D3CA3F9'],['臺北市清運路線','https://www.dep-trash-can.gov.taipei/tcr/']]
})
registerLive('bikes',{
 title:'臺北 YouBike 2.0 借還車查詢',
 intro:'比對站點可借車輛與可還空位。以站點資料時間為準，車輛和車位都可能在抵達前改變。',
 source:dataset('c6bc8aed-557d-41d5-bfb1-8da24f78f2fb'),data:'/api/bikes',
 parse:j=>rows(j).map(r=>({name:String(r.sna||r.sno).replace(/^YouBike2\.0_/i,''),detail:join(status(stamp(r.mday||r.infoTime||r.srcUpdateTime)),String(r.act)==='0'?'站點暫停服務':'可借 '+count(r.available_rent_bikes??r.sbi)+' · 可還 '+count(r.available_return_bikes??r.bemp),r.sarea,r.ar),lat:+(r.latitude??r.lat),lng:+(r.longitude??r.lng),time:stamp(r.mday||r.infoTime||r.srcUpdateTime)})).filter(located),
 links:[['YouBike 官網','https://www.youbike.com.tw/']]
})
// TWD97 / TM2 zone 121 (EPSG:3826). Invert the meridian arc first,
// then apply transverse corrections near Taipei, within 1° of origin.
function coords(r){
 const lat=Number(r.latitude??r.lat??r.Latitude),lng=Number(r.longitude??r.lng??r.Longitude)
 if(located({lat,lng}))return {lat,lng}
 const x=Number(r.tw97x??r.TW97X),y=Number(r.tw97y??r.TW97Y)
 if(!(x>150000&&x<350000&&y>2600000&&y<2900000))return {}
 const a=6378137,e=0.0066943800229,k=.9999
 const A=1-e/4-3*e**2/64-5*e**3/256,B=3*e/8+3*e**2/32+45*e**3/1024,C=15*e**2/256+45*e**3/1024
 let f=y/k/a/A
 for(let i=0;i<5;i++)f=(y/k/a+B*Math.sin(2*f)-C*Math.sin(4*f)+35*e**3/3072*Math.sin(6*f))/A
 const h=1-e*Math.sin(f)**2,N=a/Math.sqrt(h),R=a*(1-e)/h**1.5,D=(x-250000)/k/N,t=Math.tan(f),g=e/(1-e)*Math.cos(f)**2
 return {lat:(f-N*t/R*(D**2/2-(5+3*t*t+10*g-4*g*g-9*e/(1-e))*D**4/24))*180/Math.PI,
 lng:121+(D-(1+2*t*t+g)*D**3/6)/Math.cos(f)*180/Math.PI}
}
registerLive('parking',{
 title:'臺北停車場剩餘車位查詢',
 intro:'以臺北市停車場編號比對場址及小型車、機車空位。注意資料時間，舊快照不可作為即時空位。未提供包含無此車格或未回報，請勿視為已滿。費率與開放狀況看現場公告。',
 source:dataset('d5c0656b-5250-4179-a491-c94daa56ef2c'),data:'/api/parking',
 parse:j=>{
  const available=j.available,desc=j.desc
  const live=new Map(rows(available).map(r=>[String(r.id),r]))
  return rows(desc).map(r=>{
   const v=live.get(String(r.id))
   return {name:r.name||r.address,detail:join(v?status(v.updateTime||available?.data?.UPDATETIME||available?.UPDATETIME):'無回報','小型車 '+count(v?.availablecar),'機車 '+count(v?.availablemotor),r.area,r.address,r.payex),...coords(r),time:v?stamp(v.updateTime||available?.data?.UPDATETIME||available?.UPDATETIME):''}
  }).filter(located)
 },
 links:[['臺北市停車管理工程處','https://pma.gov.taipei/']]
})

registerLive('charging',{
 title:'臺北停車場充電樁地圖',
 intro:'僅列臺北市停車資料中標有充電樁的場址與登記數。資料可能延遲，並非可用槍數。出發前請向場站確認適用接頭、開放與收費。',
 source:dataset('d5c0656b-5250-4179-a491-c94daa56ef2c'),data:'/api/parking',
 parse:j=>rows(j.desc).filter(r=>Number(r.ChargingStation)>0).map(r=>({name:r.name,detail:join('登記充電樁 '+r.ChargingStation+' 座',r.area,r.address),...coords(r),time:stamp(j.desc?.data?.UPDATETIME)})).filter(located),
 links:[['臺北市停車管理工程處','https://pma.gov.taipei/']]
})
registerLive('road',{
 notice(el,{name}){
   if(!['國道3號(草屯到霧峰系統) 北上','國道3號(霧峰系統到霧峰) 北上'].includes(name))return
   const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
   el.querySelector('[data-forecast]')?.remove()
   if(day<'2026-12-31'||day>'2027-01-03')return
   const note=document.createElement('p'),link=document.createElement('a')
   note.dataset.forecast=name
   link.href='https://www.freeway.gov.tw/Upload/Html/20261110354/inf/jam.pdf'
   link.textContent='高公局預測表（PDF）'
   note.append('元旦壅塞預測｜國 3 草屯往霧峰北上，'+(day<'2027-01-03'?'2027/1/2 16–18 時、':'')+'1/3 15–19 時易壅塞。預測不代表即時車速，出發前請查 1968。',link)
   el.append(note)
 },
 title:'國道路段車速查詢',intro:'輸入國道名稱或交流道，對照方向、路段與更新時間。車速為路段估計值，請勿在開車時操作。',
 source:'https://data.gov.tw/dataset/37658',data:'/api/highway',
 parse:records=>records.map(({name,speed,time})=>({name,time,detail:join(status(time),speed!==''&&Number(speed)>=0?speed+' km/h':'暫無速度資料')})),
 links:[['高速公路局 1968','https://1968.freeway.gov.tw/']]
})
registerLive('journey',{
 title:'出門前查油價、路況與公車',
 intro:'可按中油牌價帶入或手動填寫，留意生效日期。示例金額不是今日油價。國道事故與壅塞請查 1968，搭公車請在大臺北公車選路線和方向查到站時間。',
 source:'https://vipmbr.cpc.com.tw/mbwebs/showlistprice.aspx',
 links:[['中油參考牌價','https://vipmbr.cpc.com.tw/mbwebs/showlistprice.aspx'],['高速公路 1968','https://1968.freeway.gov.tw/'],['大臺北公車','https://ebus.gov.taipei/Thb/Query'],['臺北即時交通','https://its.taipei.gov.tw/']],
 mount:div=>{
 const inputs=['來回總里程（公里）','每公升公里數','每公升油價（元）','通行與停車合計（元）','同車人數','每人來回公車費（元）'].map((label,i)=>{
 const l=document.createElement('label'),f=document.createElement('input')
 f.type='number';f.step=i===4?'1':'any';f.min='0';f.value=[40,12,30,80,2,50][i]
 l.append(label,f);div.append(l);return f
 })
 const prices=document.createElement('div')
 div.prepend(prices)
 const load=document.createElement('button')
 load.type='button';load.textContent='查中油牌價並選用'
 prices.append(load)
 load.onclick=async()=>{
  load.disabled=true
  try{
    const items=(await liveData('/api/oil')).filter(x=>x.型別名稱==='汽柴油零售'&&/公升/.test(x.計價單位)&&x.參考牌價_金額>0&&/^\d{7}$/.test(x.牌價生效日期))
    if(!items.length)throw Error()
    for(const x of items){
      const b=document.createElement('button'),s=x.牌價生效日期
      const when=(Number(s.slice(0,3))+1911)+'-'+s.slice(3,5)+'-'+s.slice(5)
      const next=when>new Date(Date.now()+28800000).toISOString().slice(0,10)
      b.type='button';b.textContent=x.產品名稱+' '+x.參考牌價_金額+' 元/L · '+when+(next?' 預告價':' 起生效')
      b.onclick=()=>{inputs[2].value=x.參考牌價_金額;update()}
      prices.append(b)
    }
    load.remove()
  }catch{load.disabled=false;load.textContent='牌價暫不可用，可重試或手動填寫'}
 }
 const out=document.createElement('output')
 out.setAttribute('aria-live','polite');div.append(out)
 function update(){
 const [km,eff,unit,fees,p,ticket]=inputs.map(f=>f.valueAsNumber)
 if(!eff||!p||!Number.isInteger(p)||!inputs.every(f=>f.valueAsNumber>=0)){out.textContent='請核對數字，油耗與整數人數須大於零。';return}
 const fuel=km/eff*unit
 out.textContent='估計油錢 '+fuel.toFixed(1)+' 元。含停車通行後每人 '+((fuel+fees)/p).toFixed(1)+' 元，公車每人 '+ticket.toFixed(1)+' 元。'
 }
 div.addEventListener('input',update);update()
 }
})
})()
