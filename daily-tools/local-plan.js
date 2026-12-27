(() => {
  const panel=document.querySelector('.daily')
  const form=panel.querySelector('form')
  const out=panel.querySelector('output')
  const note=panel.querySelector('small')
  const money=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:panel.dataset.money,maximumFractionDigits:0,minimumFractionDigits:0})
  function calculate(track=false){
    const inputs=Array.from(form.querySelectorAll('input'))
    note.textContent=''
    if(inputs.some(i=>!i.validity.valid)){
      out.textContent=panel.dataset.error
      if(track)window.gtMetric?.('tool_error')
      return
    }
    const [budget,fixed,reserve,days,people]=inputs.map(i=>i.valueAsNumber)
    const left=budget-fixed-reserve
    out.textContent=money.format(Math.max(0,Math.floor(left/(days*people))))
    note.textContent=(left<0?panel.dataset.short:panel.dataset.left)+' · '+money.format(Math.abs(left))
    if(track)window.gtMetric?.('tool_complete')
  }
  form.addEventListener('input',()=>calculate(true))
  form.onsubmit=e=>{e.preventDefault();calculate(true)}
  form.onreset=()=>setTimeout(calculate,0)
  const q=document.querySelector('.hero input[type=search]')
  q.addEventListener('input',()=>{document.querySelector('.local-plan').hidden=!!q.value.trim()})
  calculate()
})()
