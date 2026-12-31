'use strict'
async function liveData(path){
  if(path==='/api/highway'){
    const [road,sections]=await Promise.all([liveData('/api/road'),liveData('/api/section')])
    const time=road.querySelector('UpdateTime')?.textContent
    if(road.querySelector('LinkVersion')?.textContent!==sections.querySelector('LinkVersion')?.textContent)throw Error()
    const value=(el,k)=>el.querySelector(k)?.textContent||''
    const names=new Map(Array.from(sections.querySelectorAll('Section'),r=>[value(r,'SectionID'),value(r,'SectionName')+' '+({S:'南下',N:'北上',E:'東向',W:'西向'}[value(r,'RoadDirection')]||'')]))
    return Array.from(road.querySelectorAll('LiveTraffic'),r=>{
      const speed=value(r,'TravelSpeed'), t=value(r,'TravelTime')
      return {name:names.get(value(r,'SectionID')),speed,t,time}
    }).filter(r=>r.name)
  }
  if(path==='/api/parking'){
    const [desc,available]=await Promise.all([liveData('/api/desc'),liveData('/api/available')])
    return {desc,available}
  }
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),22000)
  let response
  try{response=await fetch(path,{credentials:'omit',signal:controller.signal})}finally{clearTimeout(timer)}
  if(!response.ok)throw Error('Data unavailable')
  if(['/api/available','/api/desc','/api/road','/api/section'].includes(path)){
    const text=await response.text()
    if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error()
    const doc=new DOMParser().parseFromString(text,'application/xml')
    if(doc.querySelector('parsererror'))throw Error()
    if(path==='/api/road'||path==='/api/section')return doc
    const park=Array.from(doc.querySelectorAll('PARK'),node=>{
      const r={}
      for(const tag of node.children){
        const k=tag.tagName.toLowerCase()
        if(['id','availablecar','availablemotor','area','name','address','tw97x','tw97y','payex','chargingstation'].includes(k))
          r[k==='chargingstation'?'ChargingStation':k]=tag.textContent.trim()
      }
      return r
    })
    return {data:{park,UPDATETIME:doc.querySelector('UPDATETIME')?.textContent}}
  }
  const data=await response.json()
  if(path==='/api/routes'){
    const list=data.result.results
    const pages=Math.ceil(data.result.count/1000)
    if(pages>10)throw Error('Dataset changed')
    const rest=await Promise.all(Array.from({length:Math.max(0,pages-1)},(_,i)=>liveData('/api/routes?page='+(i+1))))
    for(const page of rest)list.push(...page.result.results)
    if(list.length<data.result.count)throw Error('Partial data')
  }
  return data
}
function registerLive(id,item){
  const card=document.getElementById(id)
  if(!card)return
  const root=card.querySelector('.workspace')
  const add=(p,t,s='')=>{const a=document.createElement(t);a.textContent=s;p.append(a);return a}
  function button(p,label,action){const a=add(p,'button',label);a.type='button';a.onclick=action;return a}
  if(item.mount){item.mount(root);return}
  if(item.notice){
    const refreshNotes=()=>{for(const note of root.querySelectorAll('[data-forecast]'))item.notice(note.parentElement,{name:note.dataset.forecast})}
    document.addEventListener('visibilitychange',refreshNotes)
    window.addEventListener('pageshow',refreshNotes)
    function nextDay(){
      const now=Date.now(),day=86400000
      if(now<Date.parse('2027-01-04T00:00:00+08:00')){
        setTimeout(()=>{refreshNotes();nextDay()},day-(now+28800000)%day)
      }
    }
    nextDay()
  }
  if(id==='hsinchu')root.before(card.querySelector('.refs'))
  const bar=add(root,'div');bar.className='controls'
  let data=[],near=null,limit=12,pinned=false
  const input=add(add(root,'label','搜尋地名、路線或設施'),'input')
  input.type='search';input.placeholder='例如：板橋、信義、車站';input.maxLength=60
  if(id==='hsinchu')input.placeholder='例如：光復路、關東路、南大路'
  const key='gt_places_'+id
  function readPins(){
  try{const saved=JSON.parse(localStorage.getItem(key));return new Set(Array.isArray(saved)?saved.slice(0,50):[])}catch{return null}
  }
  let pins=readPins()||new Set()
  const state=add(root,'p');state.setAttribute('role','status')
  const note=add(root,'small')
  const map=add(root,'div')
  const list=add(root,'div')
  const more=button(root,'再顯示 12 筆',()=>{limit+=12;draw()});more.hidden=true
  const ref=r=>r.name+'|'+(r.address||r.lat||'')+'|'+(r.lng||'')
  const norm=s=>String(s).toLowerCase().replaceAll('臺','台').replaceAll(' ','')
  const coords=r=>Number.isFinite(r.lat)&&Number.isFinite(r.lng)
  const distance=r=>coords(r)&&near?Math.hypot((r.lat-near.latitude)*111,(r.lng-near.longitude)*101):Infinity
  let tracking=false,mapOpen=false,timer
  const refresh=button(bar,id==='hsinchu'?'載入時刻表':'載入最新資料',()=>load(false))
  async function load(auto){
    if(refresh.disabled)return
    const previous=map.querySelector('select')?.selectedIndex
    const selected=previous>=0?map.dataset['point'+previous]:null
    state.textContent='載入中…';refresh.disabled=true
    if(!auto)window.gtMetric?.('tool_start')
    try{
      const raw=await liveData(item.data)
      data=item.parse(raw)
      if(!auto)limit=12
      draw(selected)
      if(id==='hsinchu')note.textContent='新竹市環保局時刻表擷取日 '+raw.snapshot+'。臨時停收請查官方公告。外部地圖會收到所選地址。'
      if(!auto)window.gtMetric?.('tool_complete')
    }catch{
      data=[];draw();state.textContent='目前無法取得資料，請稍後重試或使用下方官方連結。'
      if(!auto)window.gtMetric?.('tool_error')
    }finally{refresh.disabled=false;refresh.textContent='重新整理'}
  }
  if(id==='trucks'){
    const toggle=button(bar,'每 2 分鐘更新車輛位置',()=>{
      tracking=!tracking
      toggle.textContent=tracking?'停止自動更新':'每 2 分鐘更新車輛位置'
      toggle.setAttribute('aria-pressed',String(tracking))
      clearInterval(timer)
      if(tracking){
        load(true)
        timer=setInterval(()=>{if(!document.hidden)load(true)},120000)
      }
    })
    document.addEventListener('visibilitychange',()=>{if(tracking&&!document.hidden)load(true)})
  }
  const locate=button(bar,'依距離排序',()=>{
    if(near){near=null;locate.textContent='依距離排序';draw();return}
    if(!navigator.geolocation){note.textContent='裝置未提供定位，仍可搜尋地名。';return}
    navigator.geolocation.getCurrentPosition(pos=>{near=pos.coords;locate.textContent='停止使用位置';draw()},()=>note.textContent='未取得位置，請手動查詢。',{timeout:9000})
  })
  const savedOnly=button(bar,'只看收藏',()=>{pinned=!pinned;savedOnly.textContent=pinned?'顯示全部':'只看收藏';draw()})
  const view=button(bar,'開啟地圖',()=>{mapOpen=!mapOpen;view.textContent=mapOpen?'關閉地圖':'開啟地圖';draw()})
  locate.hidden=view.hidden=true
  function filtered(){
    const q=norm(input.value)
    let result=data.filter(r=>(!pinned||pins.has(ref(r)))&&norm(r.name+' '+r.detail).includes(q))
    if((id==='routes'||id==='hsinchu') && q && !near){
      const today=new Date(Date.now()+28800000).toISOString().slice(11,16)
      const schedule=r=>{const time=r.detail.match(/預定 (\d\d:\d\d)/)?.[1]||'99:99';return (time<today?'1':'0')+time}
      result.sort((a,b)=>schedule(a).localeCompare(schedule(b)))
    }
    if(near)result.sort((a,b)=>distance(a)-distance(b))
    return result
  }
  function draw(selected){
    list.replaceChildren();map.replaceChildren()
    const rows=filtered()
    state.textContent=!data.length?'來源目前無可用紀錄。':rows.length+' 筆符合，顯示前 '+Math.min(rows.length,limit)+' 筆。'
    locate.hidden=view.hidden=!rows.some(coords)
    if(mapOpen&&!view.hidden){
      const points=rows.filter(coords).slice(0,25)
      points.forEach((p,i)=>map.dataset['point'+i]=p.name)
      window.showLocalMap(map,points)
      const picker=map.querySelector('select')
      const idx=points.findIndex(p=>p.name===selected)
      if(picker&&idx>=0){picker.selectedIndex=idx;picker.onchange()}
    }else window.clearLocalMap?.(map)
    if(id!=='hsinchu')note.textContent=view.hidden?'點選外部地圖才會送出所選地址。':'定位只在裝置計算約略直線距離。開啟地圖會向 OpenStreetMap 載入所選區域圖磚，最多標示 25 筆。'
    more.hidden=rows.length<=limit
    for(const r of rows.slice(0,limit)){
      const el=add(list,'div');el.className='place'
      add(el,'strong',r.name+(Number.isFinite(distance(r))?' · 約 '+distance(r).toFixed(2)+' km':''))
      add(el,'p',r.detail)
      item.notice?.(el,r)
      if(r.time)add(el,'p','來源時間 '+r.time)
      if(id!=='trucks'){
        const mark=button(el,pins.has(ref(r))?'取消收藏':'收藏到此裝置',()=>{
          const remove=pins.has(ref(r))
          const latest=readPins()
          if(!latest){note.textContent='無法讀取收藏，未修改紀錄。';return}
          pins=latest
          if(remove)pins.delete(ref(r))
          else if(pins.has(ref(r))){draw();return}
          else if(pins.size<50)pins.add(ref(r))
          else {note.textContent='收藏上限為 50 筆。';return}
          try{localStorage.setItem(key,JSON.stringify([...pins]))}catch{note.textContent='此瀏覽器無法保存收藏。';pins=readPins()||new Set();draw();return}
          mark.textContent=pins.has(ref(r))?'取消收藏':'收藏到此裝置'
          draw()
        })
      }
      if(id==='road')continue
      const a=add(el,'a',' 外部地圖 ↗')
      a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords(r)?r.lat+','+r.lng:r.address||r.name)
      a.rel='noopener noreferrer';a.target='_blank'
    }
  }
  function syncPins(){
    const saved=readPins()
    if(saved){pins=saved;if(data.length)draw()}
  }
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)syncPins()})
  window.addEventListener('pageshow',syncPins)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPins()})
  savedOnly.hidden=id==='trucks'
  input.oninput=()=>{limit=12;draw()}
  if(id==='hsinchu'||(card===document.querySelector('main article')&&!location.hash)||location.hash==='#'+id)refresh.click()
  else state.textContent='按「載入最新資料」查詢。'
}
