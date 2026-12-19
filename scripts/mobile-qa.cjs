const { webkit, chromium } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '../daily-tools')
const origin = 'https://garbagetools.test'
const screenshots = process.env.QA_IMAGES || 'mobile-screenshots'

// Mock just the production static routes. Never submit data or request external assets.
async function serve(route) {
  const url = new URL(route.request().url())
  if (url.origin !== origin) return route.fulfill({ status: 204 })
  let file = url.pathname.slice(1)
  if (url.pathname.endsWith('/')) file += 'index.html'
  else if (!path.extname(file)) file += '.html'
  const resolved = path.resolve(root, file)
  if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved)) {
    return route.fulfill({ status: 404 })
  }
  return route.fulfill({ path: resolved })
}

async function inspect(page, locale, width) {
  await page.setViewportSize({ width, height: 844 })
  const prefix = locale ? '/' + locale : ''
  const label = (locale || 'zh') + '-' + width
  await page.goto(origin + prefix + '/toolbox')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(screenshots, label + '.png') })
  const layout = await page.evaluate(() => {
    const hero = document.querySelector('.hero')
    const menu = document.querySelector('header .locale-list')
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      circle: !hero.querySelector('.mascot') && getComputedStyle(hero, '::before').content === '""',
      border: getComputedStyle(menu).borderTopWidth,
      links: document.querySelectorAll('main a[href*="/extras/"]').length
    }
  })
  assert.ok(layout.overflow <= 1, label + ' horizontal overflow: ' + layout.overflow)
  assert.equal(layout.circle, false, label + ' empty mascot')
  assert.equal(layout.border, '0px', label + ' FAQ border on menu')
  assert.ok(layout.links > 0, label + ' empty directory')
  const search = page.locator('.hero input[type=search]')
  const cards = page.locator('main .catalog-grid a, main a.card')
  const slug = (await cards.first().getAttribute('href')).split('/').pop()
  await search.fill('zz-no-such-tool-zz')
  assert.equal(await page.locator('main .catalog-grid a:visible, main a.card:visible').count(), 0)
  await search.fill(slug)
  assert.ok(await cards.first().isVisible(), label + ' search failed')
  await search.clear()
  const menu = page.locator('header .locale-list')
  const toggle = menu.locator('summary')
  await toggle.tap()
  const chinese = menu.locator('a[href="/toolbox"]')
  await chinese.waitFor({ state: 'visible' })
  const rect = await chinese.boundingBox()
  assert.ok(rect.x >= -1 && rect.x + rect.width <= width + 1, label + ' locale list clipped')
  await toggle.tap()
  await chinese.waitFor({ state: 'hidden' })
  if (width === 390 && locale) {
    await toggle.tap()
    await Promise.all([page.waitForURL(origin + '/toolbox'), chinese.tap()])
    assert.match(await page.locator('h1').innerText(), /工具/)
  }
}

async function run() {
  const browser = process.env.QA_CHANNEL
    ? await chromium.launch({ channel: process.env.QA_CHANNEL, chromiumSandbox: true, timeout: 15000 })
    : await webkit.launch()
  try {
    fs.mkdirSync(screenshots, { recursive: true })
    const page = await browser.newPage({ isMobile: true, hasTouch: true, serviceWorkers: 'block' })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', error => errors.push(page.url() + ' ' + error.message))
    await page.route('**/*', serve)
    for (const locale of ['', 'ja', 'en', 'es', 'pt', 'th', 'vi', 'id']) {
      for (const width of [320, 390, 430]) {
        try { await inspect(page, locale, width) }
        catch (error) { errors.push([locale || 'zh', width, error.message].join(' ')) }
      }
    }
    for (const locale of ['', 'en/', 'ja/', 'es/', 'pt/', 'th/', 'vi/', 'id/']) {
      await page.goto(origin + '/' + locale)
      const query = page.locator('.hero input[type=search]')
      const result = page.locator('main a[href*="/extras/"]').first()
      const slug = (await result.getAttribute('href')).split('/').pop()
      await query.fill(slug)
      await page.locator('main a[href$="/'+slug+'"]:visible').first().waitFor()
      await query.clear()
    }
    for (const locale of ['', 'en/']) {
      await page.goto(origin + '/' + locale)
      const field = page.locator('input[type="search"]:visible')
      await field.fill(locale ? 'mortgage' : '房貸')
      await page.locator('a[href="/' + locale + 'mortgage"]:visible').first().waitFor()
      await field.clear()
    }
    assert.deepEqual(errors, [])
    console.log('Passed 24 mobile layouts, locale switching and home search')
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
