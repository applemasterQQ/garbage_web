// Rates in thousandths of a percentage point. Dates are Taiwan calendar dates.
function qMonth(date,n){
  const [y,m,d]=date.split('-').map(Number)
  return new Date(Date.UTC(y,m-1+n,Math.min(d,new Date(Date.UTC(y,m+n,0)).getUTCDate()))).toISOString().slice(0,10)
}
function qRate(start,at){
  const anchor=start<'2023-08-01'?'2023-08-01':start
  const step=[36,48,60,72].filter(n=>at>=qMonth(anchor,n)).length
  return 1845+(start<'2021-01-01'?585:555)-(500-125*step)
}
function qPlan(start,at,balance,months,grace,offset=0){
  const rows=[]
  let interest=0,payment=0,rate
  for(let i=0;i<months;i++){
    const date=qMonth(at,i), next=qRate(start,date)+offset, r=next/1200000, cost=balance*r
    if(i===0||next!==rate||i===grace){
      rate=next
      payment=i<grace?cost:cost/(-Math.expm1(-(months-i)*Math.log1p(r)))
      rows.push({date,rate,payment,grace:i<grace})
    }
    balance-=payment-cost
    interest+=cost
  }
  return {rows,interest,balance}
}
if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id), form=el('qaform')
 const money=n=>Math.round(n).toLocaleString('zh-TW')+' 元'
 const pct=n=>(n/1000).toFixed(3).replace(/0$/,'')+'%'
 function draw(){
   const start=el('draw').value,at=el('asof').value,b=el('balance').valueAsNumber*10000,m=el('months').valueAsNumber,g=el('grace').valueAsNumber
   el('summary').textContent=''
   el('stages').replaceChildren()
   el('comparison').textContent=''
   if(!form.checkValidity())return
   const max=480, maxG=60
   if(start>at||g>=m||at>qMonth(start,max-m)||(g&&at>qMonth(start,maxG-g))){
     el('summary').textContent='請確認試算日不早於撥貸日，寬限期短於剩餘期數，且未超過原貸款可用期間。若銀行另准展延，請用一般房貸工具。'
     return
   }
   const plan=qPlan(start,at,b,m,g), now=plan.rows[0],old=qPlan(start,at,b,m,g,-125).rows[0]
   el('summary').textContent=pct(now.rate)+' · '+(g?'寬限期每月利息 ':'本息月付 ')+money(now.payment)
   el('comparison').textContent='相同餘額與期數，若沿用升息前基準（年息 '+pct(old.rate)+'），每月為 '+money(old.payment)+'。升息後每月多 '+money(now.payment-old.payment)+'。按下列階段推估，剩餘總利息約 '+money(plan.interest)+'。'
   for(const row of plan.rows){
     const tr=el('stages').insertRow()
     for(const value of [row.date,row.grace?'只付息':'本息',pct(row.rate),money(row.payment)])tr.insertCell().textContent=value
   }
 }
 form.oninput=draw
 form.onreset=()=>setTimeout(draw,0)
 form.onsubmit=e=>{e.preventDefault();draw();if(el('stages').rows.length)window.gtMetric?.('tool_complete')}
 draw()
}
