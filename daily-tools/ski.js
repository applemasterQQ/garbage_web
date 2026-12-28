(function(){
 const fmt=x=>x.toLocaleString('zh-TW',{maximumFractionDigits:2})
 function wire(form,calculate){
  function render(track=false){
   const out=form.querySelector('output')
   const ok=form.checkValidity()
   out.textContent=ok?calculate(Object.fromEntries([...form.querySelectorAll('input')].map(el=>[el.name,el.valueAsNumber]))):'請填妥欄位，檢查數值範圍。'
   if(track)window.gtMetric?.(ok?'tool_complete':'tool_error')
  }
  form.addEventListener('submit',e=>{e.preventDefault();render(true)})
  form.addEventListener('input',()=>render())
  form.addEventListener('reset',()=>setTimeout(render,0))
  render()
 }
 wire(document.getElementById('snow'),({days,pass,gear,other,trip,rate,buy,care})=>{
  const base=trip+rate*(days*pass+other),rent=base+rate*days*gear,own=base+rate*(buy+days*care)
  const diff=Math.round((own-rent)*100)/100
  const n=gear>care?Math.ceil(Number((buy/(gear-care)).toPrecision(13))):null
  const payback=buy===0?(gear>=care?'自備沒有初始買價，從首日就不比租借貴。':'每日自備費高於租金，租借較省。'):n===null?'每日自備費不低於日租，無法靠省租金回本。':'累計滑滿 '+fmt(n)+' 天，購買成本才不高於租借。'
  return '租借共約 NT$ '+fmt(rent)+'\n購買共約 NT$ '+fmt(own)+'\n'+(diff===0?'兩者費用相同。':(diff>0?'租借':'購買')+'省約 NT$ '+fmt(Math.abs(diff))+'。')+'\n'+payback
 })
})()
