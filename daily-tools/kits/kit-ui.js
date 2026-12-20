'use strict'
function register(items) {
  const el = tag => document.createElement(tag)
  for (const item of items) {
    const card = document.getElementById(item.id)
    const root = card.querySelector('.workspace')
    let started = false
    card.addEventListener('input', () => {
      if (!started) window.gtMetric?.('tool_start')
      started = true
    })
    try {
      if (item.mount) { item.mount(root); continue }
      if (!item.calc) continue
      const form = el('form'), output = el('output'), row = el('div')
      row.className = 'controls'
      const inputs = (item.fields || []).map(([label, initial, kind = 'number']) => {
        const wrap = el('label')
        wrap.append(label)
        const input = el(Array.isArray(kind) ? 'select' : kind === 'textarea' ? 'textarea' : 'input')
        if (Array.isArray(kind)) {
          for (const value of kind) input.add(new Option(value, value, initial === value, initial === value))
        } else {
          if (kind !== 'textarea') input.type = kind
          if (kind === 'number') { input.min = 0; input.step = 'any'; input.required = true }
          if (kind === 'date' || kind === 'time') input.required = true
          input.defaultValue = initial ?? ''
        }
        wrap.append(input)
        form.append(wrap)
        return input
      })
      const submit = el('button'), reset = el('button')
      submit.textContent = '更新結果'
      reset.type = 'reset'
      reset.textContent = '重設範例'
      row.append(submit,reset)
      form.append(row)
      output.setAttribute('aria-live','polite')
      root.append(form,output)
      const render = (track=false) => {
        let bad = false
        try {
          if (inputs.some(x=>!x.validity.valid)) throw Error()
          const value = item.calc(...inputs.map(x=>x.type === 'number' ? x.valueAsNumber : x.value))
          if (value == null || /\b(?:NaN|Infinity|undefined)\b/.test(value)) throw Error()
          output.textContent = value
        } catch {
          output.textContent = '請檢查欄位是否填妥、日期順序與數值範圍。'
          bad = true
        }
        if(track) window.gtMetric?.(bad?'tool_error':'tool_complete')
      }
      form.oninput = () => render()
      form.onsubmit = e => {e.preventDefault(); render(true)}
      form.onreset = () => setTimeout(()=>render(),0)
      render()
    } catch (err) {
      root.textContent = '無法載入，請重新整理。'
      console.error(item.id, err)
    }
  }
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
  target?.scrollIntoView()
}
