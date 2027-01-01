// Reuse the same mortgage calculation as the monthly breakdown in calc.js.
;(() => {
  const panel = document.querySelector('#term-check')
  const body = panel.querySelector('tbody')
  const note = panel.querySelector('#term-grace')
  function update() {
    body.replaceChildren()
    const [loan, rate, years, grace, mode] = fields
    const g = grace.valueAsNumber
    if (fields.some(el => !el.validity.valid) || g >= years.valueAsNumber) {
      note.textContent = '請先修正上方條件，寬限期須短於貸款年期。'
      return
    }
    const amount = loan.valueAsNumber, interest = rate.valueAsNumber
    const format = n => Math.round(n).toLocaleString('zh-TW')
    note.textContent = g ? '前 '+(12*g)+' 個月每月約付 '+format(amount*10000*interest/1200)+' 元，第 '+(12*g+1)+' 個月開始還本金。' : '未設寬限期，第一個月即開始還本金。'
    for (const term of [20,30,40]) {
      const tr = body.insertRow()
      const heading = document.createElement('th')
      heading.scope = 'row'
      heading.textContent = term+' 年'
      tr.append(heading)
      if (term<=g) {
        const cell = tr.insertCell()
        cell.colSpan = 2
        cell.textContent = '寬限期過長'
        continue
      }
      const values = run(amount,interest,term,g,mode.selectedIndex,true)
      for (const value of values) tr.insertCell().textContent = Number.isFinite(value) ? format(value) : '超出範圍'
    }
  }
  form.addEventListener('input',update)
  form.addEventListener('reset',()=>setTimeout(update,0))
  update()
})()
