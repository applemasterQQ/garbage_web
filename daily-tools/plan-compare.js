(() => {
  // At the beginning of month m, prepay once and recast over the original remaining term.
  function simulate(principal, rate, term, grace, equalPrincipal, month, extra, nextRate) {
    let balance = principal, interest = 0, payment = 0, paid = 0
    for (let i=1; i<=term; i++) {
      if(i===month) {
        if(extra>balance+1e-6) return null
        balance=Math.max(0,balance-extra)
        rate=nextRate
      }
      const r=rate/1200, cost=balance*r, count=term-i+1
      const capital=i<=grace ? 0 : count===1 ? balance :
        equalPrincipal || !r ? balance/count : balance*r/Math.expm1(count*Math.log1p(r))
      if(i===month) payment=cost+capital
      interest+=cost
      balance-=capital
      paid+=capital
    }
    return {payment,interest,paid}
  }
  function days(cal,from,to,exclude) {
    return cal.holidays.filter(date=>date>=from && date<=to && (!exclude || date!==from) && new Date(date).getUTCDay()%6!==0)
  }
  const box=document.getElementById('plan-compare')
  const form=document.querySelector('#workdays, #mortgage')
  const [a,b,c,d,e]=form.querySelectorAll('input,select')
  const controls=box.querySelectorAll('input')
  const result=box.querySelector('.plan-result')
  const lang=document.documentElement.lang.slice(0,2)
  const tr=(zh,en,ja)=>({zh,en,ja})[lang]
  const node=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el}
  const fail=msg=>{result.textContent=msg}
  function compare(){
    result.replaceChildren()
    if(!form.checkValidity() || [...controls].some(el=>!el.validity.valid))
      return fail(tr('請檢查欄位。','Check the inputs.','入力を確認してください。'))
    if(form.id==='workdays') {
      const from=a.value,to=b.value
      if(!window.CALENDARS || from>to || !from.startsWith('2027-') || !to.startsWith('2027-'))
        return fail(tr('請在上方選擇 2027 年內的起迄日。','Choose a range within 2027 above.','上で2027年内の期間を指定してください。'))
      let weekdays=0
      for(let t=Date.parse(from)+c.selectedIndex*86400000;t<=Date.parse(to);t+=86400000)
        if(new Date(t).getUTCDay()%6!==0) weekdays++
      for(const [key,title] of Object.entries(tr(
        {TW:'台灣政府機關',JP:'日本國民祝日',US:'美國聯邦機關'},
        {TW:'Taiwan government',JP:'Japan national',US:'US federal'},
        {TW:'台湾政府機関',JP:'日本の祝日',US:'米国連邦機関'}))) {
        const cal=window.CALENDARS[key], holidays=days(cal,from,to,c.selectedIndex)
        const net=weekdays-holidays.length-d.valueAsNumber
        const card=node('div',''),link=node('a',title+' ↗')
        link.href=cal.source
        card.append(link,node('strong',net<0?tr('另扣過多','Too many extra days','追加休日が多すぎます'):net+tr(' 工作天',' workdays',' 営業日')),
          node('small',tr('平日假期','Weekday holidays','平日の祝日')+' ('+holidays.length+') '+holidays.map(x=>x.slice(5)).join(' · ')))
        result.append(card)
      }
    } else {
      const [month,extra,rate]=[...controls].map(el=>el.valueAsNumber)
      const args=[a.valueAsNumber*10000,b.valueAsNumber,c.valueAsNumber*12,d.valueAsNumber*12,e.selectedIndex,month]
      if(args[2]<=args[3] || month>args[2] || args[1]>100)
        return fail(tr('請確認年期、調整期數及利率（0–100%）。','Check term, change month and rate (0–100%).','期間、変更月、金利（0～100%）を確認してください。'))
      const base=simulate(...args,0,args[1]), plan=simulate(...args,extra*10000,rate)
      if(!plan) return fail(tr('提前還款超過當期剩餘本金。','Prepayment exceeds the remaining principal.','繰上返済額が残高を超えています。'))
      const cash=n=>'NT$'+Math.round(n).toLocaleString('en-US')
      const diff=Math.round(base.interest)-Math.round(plan.interest)
      result.append(node('strong',(diff>=0?tr('節省利息','Interest saved','利息の節約額'):tr('增加利息','Extra interest','増加利息'))+' '+cash(Math.abs(diff))))
      for(const [name,current] of [[tr('原方案','Original','変更前'),base],[tr('新方案','Revised','変更後'),plan]]) {
        const bar=node('span','')
        bar.style.width=100*current.interest/(Math.max(base.interest,plan.interest)||1)+'%'
        const row=node('div','')
        row.append(node('b',name+' · '+tr('總利息','Total interest','総利息')+' '+cash(current.interest)),bar,
          node('small',tr('調整當期月付','Payment in selected month','変更月の返済額')+' '+cash(current.payment)))
        result.append(row)
      }
    }
  }
  if(form.id==='workdays'){
    box.querySelector('button').onclick=()=>{
      a.value='2027-01-01'; b.value='2027-12-31'; c.selectedIndex=0; d.value=0
      a.dispatchEvent(new Event('input',{bubbles:true}))
    }
  }
  form.addEventListener('input',compare)
  form.addEventListener('reset',()=>{for(const el of controls)el.value=el.defaultValue;setTimeout(compare,0)})
  box.addEventListener('input',compare)
  compare()
})()
