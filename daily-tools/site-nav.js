// Local navigation only. Independent of analytics choice and storage.
;(() => {
  if (window.top !== window.self || document.getElementById('gt-top')) return
  const lang = document.documentElement.lang.split('-')[0].toLowerCase()
  const label = {
    zh:'回到頂端', en:'Back to top', ja:'ページ上部へ', es:'Volver arriba',
    pt:'Voltar ao topo', id:'Kembali ke atas', vi:'Về đầu trang', th:'กลับขึ้นด้านบน'
  }[lang] || 'Back to top'
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/site-nav.css'
  document.head.append(css)

  const top = document.createElement('button')
  top.type = 'button'
  top.id = 'gt-top'
  top.title = label
  top.setAttribute('aria-label', label)
  top.hidden = true
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns,'svg')
  icon.setAttribute('viewBox','0 0 24 24')
  icon.setAttribute('width','24')
  icon.setAttribute('height','24')
  icon.setAttribute('aria-hidden','true')
  const arrow = document.createElementNS(ns,'path')
  arrow.setAttribute('d','M5 4h14 M5 14l7-7 7 7 M12 8v13')
  arrow.setAttribute('fill','none')
  arrow.setAttribute('stroke','currentColor')
  arrow.setAttribute('stroke-width','2.25')
  arrow.setAttribute('stroke-linecap','round')
  arrow.setAttribute('stroke-linejoin','round')
  icon.append(arrow)
  top.append(icon)
  document.body.append(top)

  const menu = document.querySelector('details.locale-list')
  if (menu) {
    const closeOutside = event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('click',closeOutside)
    document.addEventListener('focusin',closeOutside)
    document.addEventListener('keydown',event => {
      if (event.key !== 'Escape' || !menu.open) return
      menu.open = false
      menu.querySelector('summary')?.focus()
    })
  }

  let pending = false
  function update(){
    pending = false
    const editing = document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
    const distance = document.documentElement.scrollHeight - innerHeight
    const threshold = Math.max(220, Math.min(560, innerHeight * .65, distance * .6))
    top.hidden = scrollY < threshold || editing ||
      !!document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')
  }
  function schedule(){
    if (!pending) requestAnimationFrame(update)
    pending = true
  }
  for (const event of ['scroll','resize','pageshow','focusin','focusout']) {
    window.addEventListener(event,schedule,{passive:true})
  }
  document.addEventListener('toggle',schedule,true)
  top.addEventListener('click',()=>{
    const body = document.body
    const old = body.getAttribute('tabindex')
    body.tabIndex = -1
    body.focus({preventScroll:true})
    if (old === null) body.removeAttribute('tabindex')
    else body.setAttribute('tabindex',old)
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({top:0,behavior:instant?'instant':'smooth'})
  })
  update()
})()
