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
 const month=document.getElementById('month')
 function filter(){
  for(const link of document.querySelectorAll('#fruit a'))link.hidden=month.value!=='0'&&!link.dataset.months.split(',').includes(month.value)
 }
 month.value=String(Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',month:'numeric'}).format(new Date())))
 month.addEventListener('change',filter);filter()
 wire(document.getElementById('crop'),({kg,loss,price,cost,fee,fixed})=>{
  const qty=kg*(100-loss)/100,total=cost+fixed+qty*fee,margin=qty*price-total
  const unit=qty?Math.ceil(Number((total*100/qty).toPrecision(13)))/100:null
  return '可售 '+fmt(qty)+' 公斤，成本 '+fmt(total)+' 元。\n'+(qty?'每公斤至少 '+fmt(unit)+' 元才保本（向上取至分）。':'沒有可售量，無法算保本單價。')+'\n預估收入 '+fmt(qty*price)+' 元，收支差額 '+fmt(margin)+' 元。'
 })
})()
