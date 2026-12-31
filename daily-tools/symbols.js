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
  const aliases = [
    'チェック レ点','チェック 太字','チェック済み','チェックボックス task','バツ ばつ','かける multiply',
    '丸 まる circle','黒丸 circle','右矢印 right','左矢印 left','上矢印 up','下矢印 down',
    'ハート 白抜き','ハート 黒','星 ほし','星 ほし','星 きらきら','注釈 米印 note',
    '箇条書き bullet','三点リーダー ellipsis','プラスマイナス plus minus','割る divide','摂氏 celsius','度 degree'
  ]
  symbols.forEach((row,i) => { row[2] += ' ' + aliases[i] })
  const categories = {
    常用: symbols,
    箭頭: [...symbols.slice(8,12),
      ['↔','雙向','左右 雙向矢印 horizontal'], ['↕','上下','上下矢印 vertical'],
      ['↗','右上','右上矢印 northeast'], ['↘','右下','右下矢印 southeast'],
      ['↩','返回','返回箭頭 戻る return'], ['➜','前往','向右 右矢印 right'],
      ['⇒','推論','推出 ならば implies'], ['⇔','等價','等值 同値 equivalent']
    ],
    愛心: [...symbols.slice(12,14),
      ['❤️','紅心','紅色 赤 red'], ['🧡','橘心','橘色 オレンジ orange'],
      ['💛','黃心','黃色 黄色 yellow'], ['💚','綠心','綠色 緑 green'],
      ['💙','藍心','藍色 青 blue'], ['💜','紫心','紫色 紫 purple'],
      ['🤍','白心','白色 白 white'], ['🖤','黑心','黑色 黒 black'],
      ['💕','雙心','兩顆 ふたつ two'], ['💖','閃亮愛心','發光 きらきら sparkling']
    ],
    標點: [...symbols.slice(17,20),
      ['、','頓號','讀點 読点 comma'], ['。','句號','句點 句点 period'],
      ['「','左引號','前引號 かぎ括弧 quote'], ['」','右引號','後引號 かぎ括弧 quote'],
      ['『','雙左引號','前引號 二重かぎ括弧 quote'], ['』','雙右引號','後引號 二重かぎ括弧 quote'],
      ['——','破折號','橫線 ダッシュ dash'], ['・','間隔號','中點 中黒 dot'], ['～','波浪號','波浪線 波線 tilde']
    ],
    顏文字: [
      ['ᕦ(•̀ᴗ•́)ᕤ✦','加油','打氣 応援 頑張れ cheer'], ['(ง•̀ᵕ•́)ง☆','加油衝刺','打氣 がんばれ go'],
      ['フ(˶ᵔ▽ᵔ)フ','加油歡呼','應援 応援 cheer'], ['m(｡_｡;)m','道歉','對不起 ごめん sorry'],
      ['(人﹏•。)','道歉請求','抱歉 すみません sorry'], ['(._.〃)ゞ','道歉反省','不好意思 ごめん apology'],
      ['✦ヽ(ᵔᗜᵔ)ﾉ','祝賀','恭喜 おめでとう congrats'], ['☆(˶˙ᵕ˙)ノ','祝賀招手','恭喜 おめでとう congratulations'],
      ['♪(⌒▽⌒)✧','祝賀開心','恭喜 お祝い celebrate'], ['(•ᴗ•)つ旦','日常喝茶','休息 お茶 tea'],
      ['(｡•▽•)ﾉ☀','日常早安','你好 おはよう hello morning'], ['☾(ᴗ_ᴗ)｡o','日常晚安','睡覺 おやすみ night']
    ],
    Emoji: [
      ['👨‍👩‍👧‍👦','家庭','家人 全家 家族 family'], ['👍🏽','按讚','讚 中等膚色 大拇指 いいね thumbs up like'],
      ['👏','拍手','鼓掌 拍手 clap'], ['🙏','感謝','祈禱 ありがとう thanks'],
      ['😊','微笑','笑臉 笑顔 smile'], ['🥹','感動','淚眼 涙 tears'],
      ['🎉','慶祝','祝賀 お祝い party'], ['✨','閃亮','星光 キラキラ sparkle'],
      ['🔥','熱門','火焰 炎 fire'], ['🎁','禮物','送禮 プレゼント gift'],
      ['🐱','小貓','貓咪 猫 cat'], ['🐶','小狗','狗狗 犬 dog']
    ]
  }
  const terms = ['常用 common 定番','箭頭 arrow 矢印','愛心 heart ハート','標點 punctuation 句読点','顏文字 kaomoji 顔文字','emoji 表情符號 絵文字']
  const catalog = new Map()
  const tabs = document.createElement('div')
  tabs.className = 'symbol-categories'
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','符號分類')
  let category = '常用'
  Object.entries(categories).forEach(([name,rows],index) => {
    for (const row of rows) {
      row[2] += ' ' + terms[index]
      catalog.set(row[0],row)
    }
    const tab = document.createElement('button')
    tab.type = 'button'
    tab.textContent = name
    tab.addEventListener('click', () => {
      category = name
      search.value = ''
      refresh()
    })
    tabs.append(tab)
  })
  panel.querySelector('.symbol-controls').after(tabs)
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
      feedback('請長按或手動複製欄位裡的符號。')
      manual.value = glyph
      manual.hidden = false
      manual.focus()
      manual.select()
    }
  }
  function refresh() {
    action++
    const query = search.value.trim().toLowerCase()
    const matches = query
      ? [...catalog.values()].filter(row => row.join(' ').toLowerCase().includes(query))
      : categories[category]
    for (const tab of tabs.children) {
      tab.setAttribute('aria-pressed',String(!query && category === tab.textContent))
    }
    grid.classList.toggle('symbol-wide', matches.some(row => categories.顏文字.includes(row)))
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
  function selectFromHash() {
    const target = new Map([
      ['#symbols-emoji','Emoji'], ['#symbols-faces','顏文字'],
      ['#symbols-hearts','愛心'], ['#symbols-arrows','箭頭']
    ]).get(location.hash)
    if (!target) return
    category = target
    search.value = ''
    refresh()
    panel.scrollIntoView({block:'start'})
  }
  refresh()
  panel.hidden = false
  selectFromHash()
  window.addEventListener('hashchange',selectFromHash)
})()
