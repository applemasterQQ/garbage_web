;(()=>{
 const get=id=>document.getElementById(id)
 const key='gt.points.2026.1'
 const q=get('ptq'),cat=get('ptcat'),filter=get('ptfilter'),message=get('ptmsg')
 const all=[...get('ptlist').querySelectorAll('article')]
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s.-]|台灣/g,'').replaceAll('臺','台')
 const today=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
 const money=n=>'NT$'+(n/100).toLocaleString('zh-TW',{maximumFractionDigits:2})
 let state={}
 const fail=()=>{get('ptprivacy').textContent='瀏覽器儲存受限，變更可能無法保留。請自行記錄期限。'}
 function read(){try{
   const obj=JSON.parse(localStorage.getItem(key)||'{}')
   if(obj&&typeof obj==='object'&&!Array.isArray(obj))return obj
   return {}
 }catch{fail();return null}}
 state=read()||{}
 const cards=all.map(el=>{
   const [check,date,value]=el.querySelectorAll('input')
   const detail=el.querySelector('details')
   function restore(){
     const [done,d,v]=Array.isArray(state[el.id])?state[el.id]:[]
     check.checked=done===true
     date.value=d||''
     value.value=v??''
     if(!date.validity.valid)date.value=''
     if(!value.validity.valid)value.value=''
   }
   restore()
   return {el,check,date,value,detail,restore,tag:el.querySelector('span'),due:el.querySelector('.ptdue'),text:norm(el.id+el.dataset.alias+el.textContent)}
 })
 function render(){
   let visible=0,done=0,total=0,soon=0
   const now=today()
   if(now>'2026-12-31')get('ptdate').textContent='這是 2026 年底整理的資料，當年期限已過。新年度請查官方最新公告。'
   for(const {el,check,date,value,due,text,tag} of cards){
     if(check.checked)done++
     const d=date.value&&date.validity.valid?date.value:''
     const days=(Date.parse(d)-Date.parse(now))/86400000
     const expiring=days>=0&&days<=30
     const amount=value.validity.valid&&value.value!==''?Math.round(value.valueAsNumber*100):null
     if(expiring){soon++;total+=amount||0}
     const valid=date.validity.valid&&value.validity.valid
     due.textContent=!valid?'請檢查日期和金額，金額限非負數及兩位小數。':d?d+' · '+(days<0?'已過期':days===0?'今天到期':'還有 '+days+' 天')+(amount===null?'':' · '+money(amount)):amount!==null?'請填截止日才會列入統計。':''
     if(el.dataset.type==='年底'&&now>'2026-12-31')tag.textContent=el.dataset.cat+' · 2026 年底已過'
     const f=filter.value
     el.hidden=!!((cat.value&&cat.value!==el.dataset.cat)||!text.includes(norm(q.value))||(f&&!(f==='saved'?check.checked||d||value.value:f==='todo'?!check.checked:f==='soon'?expiring:f===el.dataset.type)))
     if(!el.hidden)visible++
   }
   get('ptcount').textContent=visible?'顯示 '+visible+' / '+cards.length+' 項':'沒有符合項目，請重設篩選。'
   get('pttotal').textContent='全部已查 '+done+' / '+cards.length+'　30 天內到期 '+soon+' 筆 · '+money(total)
 }
 function reset(){q.value=cat.value=filter.value='';render()}
 function jump(){
   const target=all.find(el=>'#'+el.id===location.hash)
   if(target){reset();target.scrollIntoView()}
 }
 for(const el of [q,cat,filter])el.oninput=render
 get('ptall').onclick=reset
 get('ptlist').addEventListener('input',e=>{
   const id=e.target.closest('article').id
   const {check,date,value}=cards.find(c=>c.el.id===id)

   const latest=read()
   if(latest){
     state=latest
     const row=Array.isArray(state[id])?state[id].slice(0,3):[false,'','']
     if(e.target===check)row[0]=check.checked
     else if(e.target===date)row[1]=date.validity.valid?date.value:''
     else if(e.target===value)row[2]=value.validity.valid?value.value:''
     if(!row.some(Boolean))delete state[id]
     else state[id]=row
     try{localStorage.setItem(key,JSON.stringify(state))}catch{fail()}
     for(const c of cards)if(c.el.id!==id)c.restore()
     if(e.target!==check)check.checked=row[0]===true
     if(e.target!==date)date.value=row[1]||''
     if(e.target!==value)value.value=row[2]??''
   }
   message.textContent=''
   render()
 })
 get('ptclear').onclick=()=>{
   if(!confirm('清除這台裝置上的點數勾選、日期及金額？'))return
   let cleared=true
   try{localStorage.removeItem(key)}catch{fail();cleared=false}
   state={}
   for(const c of cards){c.restore();c.detail.open=false}
   reset();message.textContent=cleared?'已清空畫面上的紀錄。':'已清空畫面，但裝置上的紀錄未能刪除。'
 }
 get('ptcopy').onclick=async()=>{
   const url='https://garbagetools.com/points'
   try{await navigator.clipboard.writeText(url);message.textContent='已複製公開網址，不含你的紀錄。'}
   catch{message.textContent='請複製 '+url}
 }
 function sync(){
   const latest=read()
   if(latest){state=latest;for(const c of cards)c.restore();message.textContent=''}
   render()
 }
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()})
 window.addEventListener('pageshow',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 window.addEventListener('hashchange',jump)
 render();jump()
})()
