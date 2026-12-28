(() => {
  const get = id => document.getElementById(id)
  const target = get('target'), url = get('url'), status = get('status')
  const qr = get('qr'), download = get('download')
  let revision = 0
  async function update() {
    const current = ++revision
    const option = target.selectedOptions[0]
    const link = 'https://garbagetools.com/s/' + option.value
    url.value = link
    get('destination').href = option.dataset.path
    get('destination').textContent = '查看目的頁　' + option.dataset.path
    status.textContent = ''
    download.hidden = true
    qr.textContent = '正在產生 QR Code…'
    try {
      const canvas = await window.kitQR.toCanvas(link)
      if (current !== revision) return
      canvas.setAttribute('role', 'img')
      canvas.setAttribute('aria-label', option.textContent + ' QR Code')
      qr.replaceChildren(canvas)
      download.href = canvas.toDataURL('image/png')
      download.download = 'garbagetools-' + option.value + '.png'
      download.hidden = false
    } catch {
      if (current === revision) qr.textContent = '無法產生 QR Code，請直接複製短網址。'
    }
  }
  get('copy').addEventListener('click', async () => {
    const current = revision
    try {
      await navigator.clipboard.writeText(url.value)
      if (current === revision) status.textContent = '已複製短網址'
    } catch {
      if (current !== revision) return
      url.select()
      status.textContent = '請手動複製已選取的短網址。'
    }
  })
  target.addEventListener('change', update)
  update()
})()
