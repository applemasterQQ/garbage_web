const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '../daily-tools')
const origin = 'https://garbagetools.com'
const family = '👨‍👩‍👧‍👦'
const thumb = '👍🏽'

// Keep all requests local and leave the user's system clipboard untouched.
async function localOnly(route) {
  const url = new URL(route.request().url())
  if (url.origin !== origin) return route.abort()
  const file = path.join(root, url.pathname + (path.extname(url.pathname) ? '' : '.html'))
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort()
  return route.fulfill({path: file})
}

async function check(browser, width) {
  const mobile = width < 768
  const page = await browser.newPage({
    viewport: {width, height: 844}, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block'
  })
  page.setDefaultTimeout(3000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', localOnly)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {
      async writeText(text) {
        if (window.denyWrite) throw new DOMException('Denied', 'NotAllowedError')
        window.lastWrite = text
      }
    }})
  })
  await page.goto(origin + '/extras/text-counter#symbols')
  const panel = page.locator('#symbols')
  const search = panel.locator('[type=search]')
  const buttons = panel.locator('.symbol-grid button')
  const feedback = panel.locator('[role=status]')
  const manual = panel.locator('[readonly]')
  const editor = page.locator('#tool-form textarea')
  const layout = async label => {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width + 'px ' + label)
    const clipped = await buttons.evaluateAll(items => items
      .filter(el => el.scrollWidth > el.clientWidth + 1)
      .map(el => el.textContent))
    assert.deepEqual(clipped, [], width + 'px ' + label + ' clipped buttons: ' + clipped.join(', '))
  }

  await panel.waitFor()
  await layout('initial grid')
  const faces = panel.locator('.symbol-categories button').filter({hasText:'顏文字'})
  await faces.click()
  assert.equal(await faces.getAttribute('aria-pressed'), 'true')
  assert(await buttons.count() > 0)
  await layout('faces')
  await search.fill('加油')
  assert(await buttons.count() > 0)
  const face = await buttons.first().evaluate(el => el.firstChild.textContent)
  assert.match(await buttons.first().textContent(), /加油/)
  await buttons.first().click()
  assert.equal(await page.evaluate(() => window.lastWrite), face)

  await search.fill('家庭')
  const familyButton = buttons.filter({hasText:family}).first()
  await familyButton.click()
  assert.equal(await page.evaluate(() => window.lastWrite), family)
  assert.match(await feedback.textContent(), /已複製/)
  await layout('family')

  await search.fill(thumb)
  const thumbButton = buttons.filter({hasText:thumb}).first()
  await page.evaluate(() => { window.denyWrite = true })
  await thumbButton.click()
  await manual.waitFor()
  assert.equal(await manual.inputValue(), thumb)
  assert.deepEqual(await manual.evaluate(el => [el.selectionStart, el.selectionEnd]), [0, thumb.length])
  await layout('manual copy')

  await editor.fill('甲中乙')
  await editor.evaluate(el => el.setSelectionRange(1, 2))
  await panel.getByRole('button', {name:'插入文字'}).click()
  await thumbButton.click()
  assert.equal(await editor.inputValue(), '甲' + thumb + '乙')
  await search.fill('家庭')
  await familyButton.click()
  const expected = '甲' + thumb + family + '乙'
  assert.equal(await editor.inputValue(), expected)
  // The text counter measures Unicode code points, not grapheme clusters.
  assert.equal(await page.locator('#tool-results strong').first().textContent(), String([...expected].length))
  assert(await manual.isHidden())
  await layout('insert')
  assert.deepEqual(errors, [])
  console.log('PASS', width, 'faces, Unicode search, clipboard success/denial, insert and count')
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    for (const width of [320, 390, 1280]) await check(browser, width)
  } finally {
    await browser.close()
  }
})()
