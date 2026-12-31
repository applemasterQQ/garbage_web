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
    function match(card) {
      if (!index.has(card)) {
        const slug = card.pathname.split('/').pop().replace(/^guide-/, '')
        index.set(card, normalize([card.textContent, slug, slug.replaceAll('-', ' '), keywords[slug] || '', hints[slug] || ''].join(' ')))
      }
      card.hidden = !words.every(word => index.get(card).includes(word))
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
    if (extra) {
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
  filter()
})()
