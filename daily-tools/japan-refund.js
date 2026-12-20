// Receipt groups are tax inclusive. Compare the unrounded sum using a common denominator.
function japanRefund(standard, reduced, fee) {
  if (![standard, reduced, fee].every(n => Number.isInteger(n) && n >= 0 && n <= 1e10)) return null
  const paid = standard + reduced
  const numerator = standard * 270 + reduced * 275
  const threshold = numerator >= 5000 * 297
  const net = Math.round(numerator / 297)
  const tax = paid - net
  const refund = threshold ? Math.max(0, tax - fee) : 0
  return { paid, net, tax, threshold, refund, cost: paid - refund }
}

if (typeof module !== 'undefined') module.exports = japanRefund
if (typeof document !== 'undefined') {
  const form = document.getElementById('jp-receipt')
  const result = document.getElementById('jp-total')
  const note = document.getElementById('jp-note')
  const yen = n => '¥' + n.toLocaleString('zh-TW')
  function update() {
    const values = Array.from(form.querySelectorAll('input'), field => {
      const s = field.value.trim().replace(/[０-９，]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
      return !s ? 0 : /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s) ? Number(s.replaceAll(',','')) : NaN
    })
    const r = japanRefund(...values)
    result.replaceChildren()
    if (!r || !r.paid) {
      note.textContent = r ? '請填入至少一項含稅金額。' : '請填入 0 到 100 億間的整數日圓，並檢查千分位。'
      return false
    }
    for (const [label,value] of [['結帳先付',r.paid],['估計未稅',r.net],['內含稅額',r.tax],['預估可退',r.refund],['退後負擔',r.cost]]) {
      const line = document.createElement('div')
      const amount = document.createElement('strong')
      amount.textContent = yen(value)
      line.append(label + '　',amount)
      result.append(line)
    }
    note.textContent = (r.threshold ? '估計達門檻，仍須符合資格並完成海關確認。' : '估計未達門檻，本次先以不退款計。') +
      (Math.abs(r.net - 5000) <= 2 ? '接近門檻，請以店家未稅小計為準。' : '') +
      (r.threshold && values[2] >= r.tax ? '手續費已抵銷稅額。' : '')
    return true
  }
  form.oninput = () => { const ok = update(); window.gtMetric?.(ok ? 'tool_complete' : 'tool_error') }
  form.onsubmit = e => { e.preventDefault(); update() }
  form.onreset = () => setTimeout(update,0)
  update()
}