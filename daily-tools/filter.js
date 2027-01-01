(() => {
  const nye=document.querySelector('#nye-link')
  if(nye&&Date.now()>=new Date(2027,0,2).getTime())nye.remove()
  const search = document.querySelector('.hero input[type="search"]')
  if (!search) return
  const normalize = text => text.normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const keywords = typeof terms === 'undefined' ? {} : terms
  const hints = document.documentElement?.lang?.startsWith('zh') ? {
    'kana-converter':'日本訂房 日文姓名 日本旅行', 'tax-refund':'日本旅行 日本退稅',
    'currency-split':'日本旅行 旅費分帳', 'luggage-allowance':'日本旅行 行李',
    'tpass-compare':'通勤 月票 捷運', 'spring-rail':'返鄉 高鐵 春節',
    'savings-target':'買房 頭期款 頭款', 'mortgage-grace':'買房 寬限期',
    'mortgage':'買房 月付', qingan:'買房 青安'
  } : {}
  const buttons = [...document.querySelectorAll('.tabs button')]
  const groups = [...document.querySelectorAll('.group')]
  const sections = [...document.querySelectorAll('.catalog-section')]
  const extra = document.querySelector('#more-tools')
  const empty = document.querySelector('#empty')
  const standalone = [...document.querySelectorAll('main > .grid > a.card')]
  const index = new Map()
  const links = document.querySelector('.catalog-links')
  const chips = links ? [...links.querySelectorAll('a[href^="#"]')] : []
  let updateChips = () => {}
  if (sections.length && chips.length > 6) {
    const narrow = matchMedia('(max-width: 760px)')
    const lang = document.documentElement.lang.split('-')[0]
    const [more,less] = ({
      zh:['展開全部分類','收合分類'],ja:['すべてのカテゴリ','折りたたむ'],en:['All categories','Show fewer']
    })[lang] || ['All categories','Show fewer']
    let expanded = false
    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.className = 'gt-more'
    links.append(toggle)
    updateChips = () => {
      const compact = narrow.matches && !search.value.trim()
      links.classList.toggle('gt-compact',compact && !expanded)
      toggle.hidden = !compact
      toggle.textContent = expanded ? less+' ↑' : more+' ('+chips.length+') ↓'
      toggle.setAttribute('aria-expanded',String(expanded))
    }
    toggle.onclick = () => {
      expanded = !expanded
      updateChips()
      if (expanded) chips[6].focus({preventScroll:true})
      else toggle.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    narrow.addEventListener('change',updateChips)
  }
  const home = document.querySelector('.path-home')
  const compactHome = document.querySelector('.home-body')
  const library = typeof homeSearch === 'undefined' ? [] : homeSearch.map(([url,title])=>{
    const slug=url.split('/').pop().split('#')[0]
    return {url,title,terms:normalize([title,slug,slug.replaceAll('-',' '),keywords[slug]||'',hints[slug]||''].join(' '))}
  })
  // Match common tasks in both directories, even when a tool lives only on the home page.
  const tasks = [
    [/(照片|圖片|相片|大頭照|圖檔).*(縮|壓|改大小|轉檔|kb|mb)|壓縮(圖片|照片)|^\d+(kb|mb)$/, '/extras/image-studio', '圖片壓縮與縮放 · 可設定每張容量上限'],
    [/pdf.*(合併|合成|拆|分割|擷取)|(?:合併|合成|拆分|分割|擷取).*pdf/, '/extras/pdf-studio', 'PDF 合併與頁面擷取'],
    [/(姓名|名字|日文|中文|漢字).*(假名|片仮名|カナ)|片假名|平假名/, '/extras/kana-converter', '日文假名轉換 · 姓名讀音請再確認'],
    [/(吃什麼|吃甚麼|吃啥|吃哪|午餐|晚餐|早餐|下午茶)/, '/extras/meal-picker', '今天吃什麼 · 隨機選餐'],
    [/(抽一?個人|抽[一1]人|抽籤|抽獎|隨機點名|隨機選人)/, '/extras/random-picker', '隨機抽籤 · 貼上名單抽一人'],
    [/^(?:我想|我要|幫我)?(?:算算?|試算|計算)?(?:房貸|房屋貸款)(?:月付金?|每月還款|怎麼算|試算|計算機)?$/, '/mortgage', '房貸攤還 · 每月還款與貸款餘額'],
    [/(顏文字|顔文字|可愛表情|kaomoji)/, '/extras/text-counter#symbols-faces', '顏文字 · 挑選適合的表情'],
    [/(emoji|絵文字|表情符號|👍|👨‍👩‍👧‍👦)/, '/extras/text-counter#symbols-emoji', 'Emoji · 複製完整表情'],
    [/(愛心|心形|heart|[♡♥❤])/, '/extras/text-counter#symbols-hearts', '愛心符號 · 複製或插入文字'],
    [/(箭頭|矢印|arrow|[←↑→↓])/, '/extras/text-counter#symbols-arrows', '箭頭符號 · 複製或插入文字'],
    [/(勾勾|打勾|打鉤|對號|特殊符號|複製符號|^符號$|[✓✔☑])/, '/extras/text-counter#symbols', '特殊符號 · 複製或插入文字']
  ]
  let quick
  if (document.documentElement?.lang?.startsWith('zh') && empty) {
    quick = document.createElement('div')
    quick.className = 'catalog-grid'
    quick.hidden = true
    search.closest('.hero').after(quick)
    const clear = document.createElement('button')
    clear.type = 'button'
    clear.className = 'gt-more'
    clear.textContent = '清除搜尋'
    clear.onclick = () => {
      search.value = ''
      selected = 0
      search.dispatchEvent(new Event('input', {bubbles:true}))
      search.focus()
    }
    empty.textContent = '找不到工具。試試「房貸」、「合併 PDF」或「打勾」。 '
    empty.append(clear)
  }
  let selected = 0
  function filter() {
    updateChips()
    const input = normalize(search.value.trim())
    for(const picks of document.querySelectorAll('.gt-picks,.path-home,.path-strip')) picks.hidden=!!input||!!selected
    if (home && links) {
      links.hidden = !!input
      if (links.nextElementSibling?.matches('p')) links.nextElementSibling.hidden = !!input
    }
    const words = input.split(/\s+/)
    let found = false
    const phrase = input.replace(/\s+/g,'').replace(/[?!。]+$/, '')
    const task = quick && input && !selected && tasks.find(([pattern]) => pattern.test(phrase))
    if (quick) {
      quick.hidden = !task
      quick.replaceChildren()
      if (task) {
        const link = document.createElement('a')
        link.href = task[1]
        link.textContent = task[2]
        quick.append(link)
        found = true
      }
    }
    function match(card) {
      if (!index.has(card)) {
        const slug = card.pathname.split('/').pop().replace(/^guide-/, '')
        index.set(card, normalize([card.textContent, slug, slug.replaceAll('-', ' '), keywords[slug] || '', hints[slug] || ''].join(' ')))
      }
      card.hidden = !!(task && card.pathname === task[1].split('#')[0]) || !words.every(word => index.get(card).includes(word))
      return !card.hidden
    }
    for (const group of groups) {
      const active = !selected || buttons[selected].dataset.cat === group.dataset.cat
      for (const card of group.querySelectorAll('.card')) match(card)
      group.hidden = !active || !group.querySelector('.card:not([hidden])')
      found ||= !group.hidden
    }
    for (const card of standalone) if (match(card)) found = true
    for (const section of sections) {
      const matches = [...section.querySelectorAll('.catalog-grid a')].map(match)
      section.hidden = !matches.some(Boolean)
      const chip = document.querySelector('.catalog-links a[href="#'+section.id+'"]')
      if (chip) chip.hidden = section.hidden
      found ||= !section.hidden
    }
    if (compactHome && extra) {
      compactHome.hidden = !!input
      const grid = extra.querySelector('.catalog-grid')
      grid.replaceChildren()
      if (input) for (const {url,title,terms} of library) {
        if ((task && url===task[1].split('#')[0]) || !words.every(w=>terms.includes(w))) continue
        const a=document.createElement('a')
        a.href=url
        a.textContent=title
        grid.append(a)
      }
      extra.hidden = !grid.childElementCount
      found ||= !input || !extra.hidden
    } else if (extra) {
      extra.hidden = !input || !!selected || ![...extra.querySelectorAll('a')].map(match).some(Boolean)
      found ||= !extra.hidden
    }
    if (empty) empty.hidden = found || !!document.querySelector('#features [data-topic]:not([hidden])')
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===selected))
  }
  buttons.forEach((button,i)=>button.onclick=()=>{ selected=i; filter() })
  search.oninput = () => {
    if (home && search.value.trim()) selected = 0
    filter()
  }
  if (compactHome) window.addEventListener('pageshow',filter)
  filter()
})()
