const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const path = require('node:path')
const root = path.resolve(__dirname, '../daily-tools')
const origin = 'https://garbagetools.test'
const sample = [
  'extras/kana-converter', 'extras/jp-era', 'extras/nhi-premium', 'extras/jp-moving-cost',
  'extras/spring-rail', 'ja/extras/credit-installment', 'ja/extras/year-end-bonus',
  'en/extras/luggage-allowance', 'extras/number-to-chinese', 'en/extras/car-loan'
]

async function test() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(3500)
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      const file = path.resolve(root, '.' + url.pathname + (path.extname(url.pathname) ? '' : '.html'))
      if (url.origin !== origin || !file.startsWith(root + path.sep)) return route.abort()
      return route.fulfill({path:file})
    })
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
      value: {writeText: async text => { window.copied = text }}
    }))
    for (const name of sample) {
      const measurements = []
      for (const [width,height] of [[320,640],[360,800],[390,844],[1280,900]]) {
        await page.setViewportSize({width,height})
        await page.goto(origin + '/' + name)
        const kana = name === sample[0]
        const field = page.locator(kana ? '#tool-form textarea' : 'main :is(input, select, textarea):visible').first()
        const bottom = await field.evaluate(el => {
          const r = el.getBoundingClientRect()
          return {bottom:Math.ceil(r.bottom), visible:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2) === el}
        })
        measurements.push(bottom.bottom)
        assert(bottom.visible && bottom.bottom <= height, JSON.stringify({name,width,bottom}))
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name+' overflow '+width)
        if (kana) {
          await page.selectOption('#tool-form select', 'romaji')
          await field.fill('sakura')
          await page.getByRole('button', {name:/片假名 · 複製/}).click()
          await page.waitForFunction(() => window.copied === 'サクラ')
          await page.locator('a[href="#names"]').first().click()
          assert(page.url().endsWith('#names'))
        }
      }
      console.log(name, measurements)
    }
  } finally { await browser.close() }
}
test().catch(error => {console.error(error); process.exitCode = 1})
