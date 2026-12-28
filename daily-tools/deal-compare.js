(() => {
  const root=document.querySelector('#deal-compare')
  const offers=document.querySelector('#offers')
  const twDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date())
  const dollars=n=>'NT$'+n.toLocaleString('zh-TW')
  const form=root.querySelector('form')
  for(const label of ['A','B']){
    const section=document.createElement('fieldset')
    section.innerHTML='<legend>優惠 '+label+'</legend><label>最低消費（元）<input type="number" min="0" max="999999999" required value="'+(label==='A'?300:500)+'"></label>'+
      '<label>優惠方式<select><option value="fixed">折抵金額（元）</option><option value="percent">折扣百分比（%）</option></select></label>'+
      '<label>折抵值<input type="number" min="0" max="999999999" required value="'+(label==='A'?60:20)+'"></label>'+
      '<label>折抵上限（元）<input type="number" min="0" max="999999999" placeholder="不限"></label><p></p>'
    form.querySelector('.dc-grid').append(section)
  }
  const groups=[...form.querySelectorAll('fieldset')]
  groups[1].querySelector('select').value='percent'
  function calculate(){
    const cart=form.elements.cart.valueAsNumber
    const results=groups.map(g=>{
      const [min,off,cap]=g.querySelectorAll('input')
      const percent=g.querySelector('select').value==='percent'
      off.max=percent?'100':'999999999'
      cap.disabled=!percent
      const result=g.querySelector('p')
      if(!form.elements.cart.validity.valid||![min,off,cap].every(f=>f.validity.valid||f.disabled)){
        result.textContent='請輸入有效整數，百分比限 0–100。'
        return null
      }
      const gap=Math.max(0,min.valueAsNumber-cart)
      const discount=percent?Math.min(Math.floor(cart*off.valueAsNumber/100),cap.value===''?Infinity:cap.valueAsNumber):off.valueAsNumber
      const saving=gap?0:Math.min(cart,discount)
      result.textContent=gap?'再買 '+dollars(gap)+' 才能使用':'省 '+dollars(saving)+'，實付 '+dollars(cart-saving)
      return saving
    })
    const [a,b]=results
    form.querySelector('output').textContent=results.includes(null)?'請先檢查輸入值':!a&&!b?'目前兩種方案都沒有折抵':a===b?'兩種方案實付相同':'選 '+(a>b?'A':'B')+'，多省 '+dollars(Math.abs(a-b))
  }
  form.onsubmit=e=>e.preventDefault()
  form.oninput=calculate
  form.onreset=()=>setTimeout(()=>{groups[1].querySelector('select').value='percent';calculate()},0)
  calculate()

  // Re-evaluate after a platform/category redraw and when a suspended tab returns.
  const soon=document.getElementById('dc-soon')
  const summary=document.getElementById('dc-summary')
  function refresh(){
    const today=twDate()
    const endDay=Date.parse(today)+6*86400000
    let n=0
    for(const card of offers.querySelectorAll('article')){
      const end=card.dataset.end
      const expired=!!end&&end<today
      const active=card.dataset.verified!=='false'&&(!card.dataset.start||card.dataset.start<=today)&&!expired
      const closing=active&&!!end&&Date.parse(end)<=endDay
      if(closing&&!card.hidden)n++
      card.classList.toggle('dc-urgent',!!closing)
      card.classList.toggle('dc-hide',soon.checked&&!closing)
      if(expired)for(const btn of card.querySelectorAll('button[data-code]'))btn.disabled=true
    }
    summary.textContent='目前清單有 '+n+' 筆將於 7 天內到期（含今天）'
  }
  soon.onchange=refresh
  new MutationObserver(refresh).observe(offers,{childList:true,attributes:true,attributeFilter:['hidden'],subtree:true})
  document.addEventListener('visibilitychange',refresh)
  setInterval(refresh,60000)
  refresh()
})()
