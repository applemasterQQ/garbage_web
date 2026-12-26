(()=>{
const fmt=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:6})
for(const form of document.querySelectorAll('form[data-calc]')){
 const out=form.querySelector('output')
 function render(track=false){
  out.replaceChildren()
  try{
   const values=Array.from(form.querySelectorAll('input'),x=>x.valueAsNumber)
   const pairs=window.gtFormulas[form.dataset.calc](...values)
   for(const [name,v] of pairs){
    if(typeof v==='number'&&!Number.isFinite(v))throw Error('請調整數值再試。')
    const item=document.createElement('span'),value=document.createElement('strong')
    item.textContent=name
    value.textContent=typeof v==='number'?fmt.format(v):v
    item.append(value);out.append(item)
   }
   if(track)window.gtMetric?.('tool_complete')
  }catch(e){out.textContent=e.message;if(track)window.gtMetric?.('tool_error')}
 }
 form.oninput=()=>{out.textContent='數值已變更，請按「試算」更新結果。'}
 form.onsubmit=e=>{e.preventDefault();render(true)}
 form.onreset=()=>setTimeout(render,0)
 render()
}
for(const box of document.querySelectorAll('.check')){
 const list=[...box.querySelectorAll('input')],summary=box.querySelector('b'),key='gt.progress.'+location.pathname
 try{const bits=localStorage.getItem(key)||'';list.forEach((el,i)=>el.checked=bits[i]==='1')}catch{}
 function count(){summary.textContent=list.filter(el=>el.checked).length+' / '+list.length}
 box.onchange=()=>{count();try{localStorage.setItem(key,list.map(el=>Number(el.checked)).join(''))}catch{summary.textContent+='（僅本頁）'}}
 box.querySelector('button').onclick=()=>{list.forEach(el=>el.checked=false);try{localStorage.removeItem(key)}catch{}count()}
 count()
}
})()
