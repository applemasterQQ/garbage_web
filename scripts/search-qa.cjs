const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '../daily-tools')
const origin = 'https://garbagetools.com'
const examples = [
  ['新青安月付', '/extras/qingan'],
  ['新青安房貸', '/extras/qingan'],
  ['照片小於200K', '/extras/image-studio'],
  ['大頭照200K', '/extras/image-studio'],
  ['今天垃圾車幾點', '/live/waste'],
  ['高鐵改點', '/blog/thsr-2027'],
  ['春節請假', '/extras/leave-planner'],
  ['特休怎麼算', '/extras/annual-leave'],
  ['線上轉盤', '/kits/school#spin'],
  ['合併檔案', '/extras/pdf-studio'],
  ['照片縮到 200KB', '/extras/image-studio'],
  ['合併兩份 PDF', '/extras/pdf-studio'],
  ['名字轉片假名', '/extras/kana-converter'],
  ['今天吃什麼', '/extras/meal-picker'],
  ['抽一個人', '/extras/random-picker'],
  ['算房貸', '/mortgage'],
  ['勾勾', '/extras/text-counter#symbols'],
  ['加油顏文字', '/extras/text-counter#symbols-faces'],
  ['Emoji', '/extras/text-counter#symbols-emoji'],
  ['愛心符號', '/extras/text-counter#symbols-hearts'],
  ['箭頭', '/extras/text-counter#symbols-arrows']
]

// Serve the worktree only. Do not send searches to production or analytics.
async function localOnly(route) {
  const url = new URL(route.request().url())
  if (url.origin !== origin) return route.abort()
  const suffix = url.pathname.endsWith('/') ? 'index.html' : path.extname(url.pathname) ? '' : '.html'
  const file = path.join(root, url.pathname + suffix)
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort()
  return route.fulfill({path: file})
}

async function check(browser, width) {
  const mobile = width === 360
  const page = await browser.newPage({
    viewport: {width, height: 844}, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block'
  })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', e => errors.push(page.url() + ' ' + e.message))
  await page.route('**/*', localOnly)
  const input = page.locator('input[type="search"]:visible')
  const results = page.locator('.catalog-grid a:visible, .group a.card:visible')
  const empty = page.locator('#empty')
  const checkWidth = async label => assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ' overflow'
  )
  for (const pagePath of ['/', '/toolbox']) {
    const label = width + 'px ' + pagePath
    await page.goto(origin + pagePath)
    assert.equal(await input.count(), 1, label)
    await input.fill('不存在的工具xyz987')
    assert(await empty.isVisible(), label + ' missing empty message')
    assert.equal(await results.count(), 0, label)
    await checkWidth(label)
    await empty.getByRole('button', {name:'清除搜尋'}).click()
    assert.equal(await input.inputValue(), '', label)
    assert(await empty.isHidden(), label)
    if (pagePath === '/') {
      assert.equal(await page.locator('.focus-tools a.card:visible').count(),16,label)
      assert.equal(await results.count(),0,label + ' stale results')
    } else assert(await results.count() > 0, label + ' empty after reset')

    for (const [hint,href] of [['房貸','/mortgage'],['合併 PDF','/extras/pdf-studio'],['打勾','/extras/text-counter#symbols']]) {
      await input.fill('unknown987')
      await empty.getByRole('button',{name:hint,exact:true}).click()
      assert.equal(await input.inputValue(),hint)
      assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),href)
      assert(await empty.isHidden())
    }
    for (const [query, target] of examples) {
      await input.fill(query)
      const first = await results.evaluateAll(links => links.slice(0, 3).map(a => a.pathname + a.hash))
      assert(first.includes(target), label + ' ' + query + ' → ' + first.join(', '))
      assert(await empty.isHidden(), label + ' unexpected empty state')
      await checkWidth(label + ' ' + query)
      await results.nth(first.indexOf(target)).click()
      await page.waitForURL(origin + target)
      await page.locator('h1').first().waitFor()
      if (target.includes('#symbols')) {
        const panel = page.locator('#symbols')
        await panel.waitFor()
        const name = {faces:'顏文字',emoji:'Emoji',hearts:'愛心',arrows:'箭頭'}[target.split('#symbols-')[1]]
        if (name) await panel.getByRole('button',{name,exact:true,pressed:true}).waitFor()
      } else if (target.includes('#')) await page.locator('#'+target.split('#')[1]).waitFor()
      await checkWidth(label + ' ' + target)
      await page.goto(origin + pagePath)
    }
    console.log('PASS', label, examples.length, 'searches and reset')
  }
  assert.deepEqual(errors, [])
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    for (const width of [360, 1280]) await check(browser, width)
  } finally {
    await browser.close()
  }
})()
