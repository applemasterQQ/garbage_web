(()=>{
const today=document.getElementById('japan-today')
if(today){
 const render=()=>{today.textContent=new Intl.DateTimeFormat('ja-JP-u-ca-japanese',{dateStyle:'long',timeZone:'Asia/Tokyo'}).format(new Date())}
 render();document.addEventListener('visibilitychange',render);setInterval(render,60000)
}
const box=document.getElementById('term-compare')
if(box){
 const [principal,rate]=box.querySelectorAll('input')
 const result=box.querySelector('output')
 const money=new Intl.NumberFormat('en-US',{currency:'USD',style:'currency'})
 const run=()=>{
   result.textContent=''
   if(!principal.validity.valid||!rate.validity.valid){result.textContent='Enter a positive amount and a rate from 0 to 100%.';return}
   const p=principal.valueAsNumber,r=rate.valueAsNumber/1200
   for(const n of [36,48,60]){
    const payment=r===0?p/n:p*r/-Math.expm1(-n*Math.log1p(r))
    const row=document.createElement('p')
    row.textContent=n+' months · '+money.format(payment)+'/mo · '+money.format(Math.max(0,payment*n-p))+' interest'
    result.append(row)
   }
 }
 box.oninput=run;run()
}
})()
