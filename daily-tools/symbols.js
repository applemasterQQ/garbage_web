(() => {
  const panel = document.querySelector('#symbols')
  const editor = document.querySelector('#tool-form textarea')
  if (!panel || !editor) return
  const search = panel.querySelector('[type=search]')
  const [copy, insert] = panel.querySelectorAll('[aria-pressed]')
  const grid = panel.querySelector('.symbol-grid')
  const message = panel.querySelector('[role=status]')
  const manual = panel.querySelector('[readonly]')
  const clear = panel.querySelector('.symbol-feedback button')
  // Unicode characters. Keep the glyph intact when matching an alias.
  const symbols = [
    ['✓','打勾','勾勾 對號 正確 打鉤 check tick'], ['✔','粗勾','勾勾 打勾 對號 打鉤 check'],
    ['☑','已勾選','勾勾 打勾 核取方塊 check'], ['☐','待辦','空框 核取方塊 方框 todo'],
    ['✗','打叉','叉叉 錯誤 cross'], ['×','乘號','打叉 叉叉 數學'],
    ['○','空心圓','圈圈 圓圈'], ['●','實心圓','圓點 黑點'],
    ['→','向右','右箭頭 arrow'], ['←','向左','左箭頭 arrow'],
    ['↑','向上','上箭頭 arrow'], ['↓','向下','下箭頭 arrow'],
    ['♡','空心愛心','愛心 心形 heart'], ['♥','實心愛心','愛心 心形 heart'],
    ['☆','空心星','星星 五角星 star'], ['★','實心星','星星 五角星 star'],
    ['✦','星光','星星 四角星 star'], ['※','註記','備註 注意 米字號'],
    ['•','項目符號','圓點 清單'], ['…','刪節號','省略號 點點點'],
    ['±','正負號','數學 加減'], ['÷','除號','數學 除法'],
    ['℃','攝氏','溫度 度數'], ['°','度數','角度 溫度']
  ]
  let useEditor = false
  let action = 0
  function feedback(text) {
    message.textContent = text
    manual.hidden = true
  }
  async function choose(glyph) {
    const ticket = ++action
    if (useEditor) {
      const {selectionStart:start, selectionEnd:end} = editor
      if (editor.value.length - (end - start) + glyph.length > editor.maxLength) {
        feedback('文字已達上限，請縮短後再插入。')
        return
      }
      editor.setRangeText(glyph, start, end, 'end')
      editor.dispatchEvent(new Event('input', {bubbles:true}))
      feedback('已插入 ' + glyph + '，字數已更新。')
      return
    }
    try {
      await navigator.clipboard.writeText(glyph)
      if (ticket === action) feedback('已複製 ' + glyph)
    } catch {
      if (ticket !== action) return
      feedback('請長按或手動複製右側符號。')
      manual.value = glyph
      manual.hidden = false
      manual.focus()
      manual.select()
    }
  }
  function refresh() {
    action++
    const query = search.value.trim().toLowerCase()
    const matches = symbols.filter(row => row.join(' ').includes(query))
    clear.hidden = matches.length > 0
    feedback(matches.length ? matches.length + ' 個符號' : '沒有符合的符號，請試試「愛心」。')
    grid.replaceChildren(...matches.map(([glyph, label]) => {
      const button = document.createElement('button')
      button.type = 'button'
      const caption = document.createElement('span')
      caption.textContent = label
      button.append(glyph,caption)
      button.addEventListener('click', () => choose(glyph))
      return button
    }))
  }
  for (const mode of [copy,insert]) {
    mode.addEventListener('click', () => {
      useEditor = mode === insert
      copy.setAttribute('aria-pressed',String(!useEditor))
      insert.setAttribute('aria-pressed',String(useEditor))
      refresh()
    })
  }
  search.addEventListener('input', refresh)
  clear.addEventListener('click', () => {
    search.value = ''
    refresh()
    search.focus()
  })
  refresh()
  panel.hidden = false
})()
