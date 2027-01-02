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

// All requests including gtag are intercepted. No event leaves this WebKit test.
async function checkAnalytics(browser) {
  const page=await browser.newPage({serviceWorkers:'block'})
  page.setDefaultTimeout(6500)
  const base='https://garbagetools.com'
  let tagRequests=0
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    if(u.origin!==base){
      if(u.hostname==='www.googletagmanager.com')tagRequests++
      return route.fulfill({status:200,contentType:'application/javascript',body:''})
    }
    let file=u.pathname.slice(1)
    if(!file||file.endsWith('/'))file+='index.html'
    if(!path.extname(file))file+='.html'
    const p=path.resolve(root,file)
    if(!p.startsWith(root+path.sep)||!fs.existsSync(p))return route.fulfill({status:404})
    return route.fulfill({path:p})
  })
  const events=()=>page.evaluate(()=>Array.from(window.dataLayer||[]).filter(e=>e[0]==='event').map(e=>e[1]))
  await page.goto(base+'/mortgage?gt=PRIVATE_VALUE')
  const panel=page.locator('#gt-privacy button')
  const input=page.locator('main form input[type=number]').first()
  await panel.first().click()
  await input.fill('98765')
  assert.equal(tagRequests,0)
  assert.deepEqual(await events(),[])
  await panel.first().click()
  await panel.last().click()
  await page.waitForFunction(()=>window.dataLayer?.length>=3)
  assert.deepEqual(await events(),[])
  await input.fill('98761')
  await input.fill('98762')
  await input.fill('-1')
  assert.deepEqual(await events(),['tool_start','tool_complete','tool_error'])
  assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(dataLayer)),/PRIVATE_VALUE|98761|98762/)
  await page.goto(base+'/en/extras/ac-btu')
  await page.locator('#gt-privacy').waitFor()
  assert.deepEqual(await events(),[])
  await page.locator('#tool-form input[type=number]').first().fill('7')
  assert.deepEqual(await events(),['tool_start','tool_complete'])
  await page.goto(base+'/ja/toolbox')
  await page.locator('#gt-privacy').waitFor()
  await page.locator('.hero input[type=search]').fill('SECRET_QUERY_ZZZ')
  await page.waitForFunction(()=>window.dataLayer?.some(e=>e[1]==='search_no_result'))
  assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(dataLayer)),/SECRET_QUERY/)
  const privateRequests=tagRequests
  for(const route of ['/tarot','/points','/extras/holiday-cards','/en/extras/holiday-cards','/ja/extras/holiday-cards','/kits/wedding','/extras/kana-converter','/extras/random-picker']){
    await page.goto(base+route)
    await page.locator('#gt-privacy').waitFor()
    assert.equal(tagRequests,privateRequests)
    assert.deepEqual(await events(),[])
  }
  await page.goto(base+'/guide-mortgage')
  await page.evaluate(()=>document.addEventListener('click',e=>e.preventDefault(),{once:true}))
  await page.locator('main a[href^="/mortgage"]').first().click()
  assert.deepEqual(await events(),['article_to_tool'])
  await panel.first().click()
  await Promise.all([page.waitForEvent('load'),panel.first().click()])
  await page.locator('#gt-privacy').waitFor()
  assert.ok(tagRequests>0)
  const prior=tagRequests
  await page.goto(base+'/travel')
  await page.evaluate(()=>window.gtMetric('coupon_copy'))
  assert.equal(tagRequests,prior)
  assert.deepEqual(await events(),[])
  assert.deepEqual(failures,[])
  await page.close()
  console.log('Passed consent, revocation, minimization and user action tests')
}

async function run() {
  const browser = process.env.QA_CHANNEL
    ? await chromium.launch({ channel: process.env.QA_CHANNEL, chromiumSandbox: true, timeout: 15000 })
    : await webkit.launch()
  try {
    await checkAnalytics(browser)
    fs.mkdirSync(screenshots, { recursive: true })
    const context = await browser.newContext({ isMobile: true, hasTouch: true, serviceWorkers: 'block' })
    const page=await context.newPage()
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
      const result = page.locator(locale ? 'main a[href*="/extras/"]' : '.focus-tools a.card[href*="/extras/"]').first()
      const slug = (await result.getAttribute('href')).split(/[?#]/)[0].split('/').pop()
      if(!locale) {
        assert.equal(await page.locator('.focus-tools a.card:visible').count(),16)
        assert.equal(await page.locator('.catalog-grid a').count(),0)
      }
      await query.fill(slug)
      const scope = locale ? 'main' : '.catalog-grid'
      await page.locator(scope+' a[href$="/'+slug+'"]:visible').first().waitFor()
      await query.clear()
      if(!locale) assert.equal(await page.locator('.catalog-grid a').count(),0)
    }
    for (const locale of ['', 'en/']) {
      await page.goto(origin + '/' + locale)
      const field = page.locator('input[type="search"]:visible')
      await field.fill(locale ? 'mortgage' : '房貸')
      await page.locator('a[href="/' + locale + 'mortgage"]:visible').first().waitFor()
      await field.clear()
    }
    await page.route('**/api/**',route=>{
      const api=new URL(route.request().url()).pathname
      if(api==='/api/available'||api==='/api/desc')return route.fulfill({body:'<?xml version="1.0"?><DATA><UPDATETIME>Sun Dec 20 22:35:00 CST 2026</UPDATETIME><PARK><ID>TPE0001</ID><NAME>市區測試停車場</NAME><TW97X>302864</TW97X><TW97Y>2771988</TW97Y><AVAILABLECAR>13</AVAILABLECAR><AVAILABLEMOTOR>-9</AVAILABLEMOTOR></PARK></DATA>'})
      const body=api==='/api/trucks'?[{lineid:'新北1',location:'板橋測試站',latitude:25,longitude:121.4,time:'2020/01/01 09:00:00'}]:api==='/api/bikes'?[{sna:'松山測試站',latitude:25,longitude:121.6,mday:'2020-01-01 09:00:00'}]:api==='/api/toilets'?[{name:'無障礙測試點',address:'新北'}]:[]
      return route.fulfill({json:body})
    })
    for(const [slug,id,word] of [['waste','trucks','板橋測試站'],['traffic','bikes','松山測試站'],['facilities','toilets','無障礙測試點'],['weather','weather',''],['fx','fx','']]){
      await page.goto(origin+'/live/'+slug)
      const panel=page.locator('#'+id+' .workspace')
      await panel.locator('input, select, button').first().waitFor({timeout:5000})
      if(id==='trucks'){
        const city=page.locator('#hsinchu')
        await city.locator('input').fill('光復路')
        await city.locator('.place').first().waitFor({timeout:5000})
        assert.match(await city.locator('.place').first().innerText(),/光復路/)
        await panel.getByText('每 2 分鐘更新車輛位置').click()
        await panel.getByText('停止自動更新').click()
      }
      if(word)await panel.getByText(word,{exact:false}).first().waitFor({timeout:5000})
      if(slug==='traffic'){
        await page.locator('#parking .controls button').first().click()
        await page.locator('#parking .place').filter({hasText:'小型車 13'}).waitFor({timeout:5000})
      }
      if(slug==='waste'){
        await panel.getByText('開啟地圖',{exact:true}).click()
        assert.match(await panel.innerText(),/OpenStreetMap/)
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflow')
    }
    await page.goto(origin+'/kits/life')
    await page.locator('#gt-return summary').click()
    await page.locator('#gt-return .gt-star').first().click()
    assert.match(await page.evaluate(()=>localStorage.getItem('gt_stars')),/kits\/life/)
    assert.equal(await page.evaluate(()=>localStorage.getItem('gt_visits')),null)
    await page.goto(origin+'/points#poya')
    assert.equal(await page.locator('#ptlist article').count(),45)
    await page.fill('#ptq','寶雅')
    assert.equal(await page.locator('#ptlist article:visible').count(),1)
    await page.check('#poya input[type=checkbox]')
    await page.click('#poya summary')
    const expiry=new Date(Date.now()+86400000*8).toISOString().slice(0,10)
    await page.fill('#poya input[type=date]',expiry)
    await page.fill('#poya input[type=number]','75')
    await page.reload()
    assert.match(await page.innerText('#pttotal'),/已查 1 \/ 45.*NT\$75/)
    await page.selectOption('#ptfilter','soon')
    assert.equal(await page.locator('#ptlist article:visible').count(),1)
    await page.click('a[href="#tra"]')
    assert(await page.locator('#tra').isVisible())
    page.once('dialog',dialog=>dialog.accept())
    const other=await page.context().newPage()
    await other.route("**/*",serve)
    await other.goto(origin+'/points')
    assert(await other.isChecked('#poya input[type=checkbox]'))
    await page.click('#ptclear')
    await other.waitForFunction(()=>!document.querySelector('#poya input[type=checkbox]').checked)
    await other.check('#poya input[type=checkbox]')
    await other.reload()
    assert.equal(await other.inputValue('#poya input[type=number]'),'')
    assert.equal(await other.inputValue('#poya input[type=date]'),'')
    await other.uncheck('#poya input[type=checkbox]')
    await other.close()
    await page.reload()
    assert.match(await page.innerText('#pttotal'),/已查 0 \/ 45/)
    await page.goto(origin+'/geo')
    await page.click('#example')
    assert.match(await page.innerText('#review output'),/找到網址/)
    await page.click('#measure button')
    assert.match(await page.innerText('#measure output'),/25.0%/)
    await page.locator('#measure input').last().fill('6')
    await page.click('#measure button')
    assert.match(await page.innerText('#measure output'),/重疊/)
    for(const [i,v] of ['測試</script>','作者','https://example.com/article'].entries())await page.locator('#schema input').nth(i).fill(v)
    await page.click('#schema button')
    const draft=await page.inputValue('#schema textarea')
    assert.equal(draft.split('</script>').length,2)
    assert.equal(JSON.parse(draft.split('>\n')[1].split('\n</script>')[0]).headline,'測試</script>')
    await page.goto(origin+'/extras/tax-refund')
    await page.locator('#tool-form input').first().evaluate(el=>{el.value='9000';el.dispatchEvent(new Event('input',{bubbles:true}))})
    assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('gt_tool_'))),false)
    for(const [lang,amount] of [['id','100000'],['vi','200000'],['th','500']]){
      await page.goto(origin+'/'+lang+'/')
      const daily=page.locator('.daily')
      const result=daily.locator('output')
      assert.equal((await result.innerText()).replace(/[^0-9]/g,''),amount)
      await daily.locator('input').last().fill('0')
      assert.equal(await result.innerText(),await daily.getAttribute('data-error'))
      await daily.locator('button').click()
      await page.waitForFunction(()=>document.querySelector('.daily output').textContent.match(/[0-9]/))
      assert.equal((await result.innerText()).replace(/[^0-9]/g,''),amount)
      const q=page.locator('.hero input[type=search]')
      await q.fill('date-span')
      await page.locator('#more-tools a[href$="/date-span"]').waitFor({timeout:4000})
      await q.clear()
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      const title=await page.title()
      await page.locator('.all-local').click()
      await page.waitForURL(origin+'/'+lang+'/toolbox')
      assert.notEqual(await page.title(),title)
    }
    await page.goto(origin+'/extras/qingan')
    assert.match(await page.locator('#summary').innerText(),/1[.]90%/)
    assert.equal(await page.locator('#stages tr').count(),5)
    await page.locator('#grace').fill('0')
    assert.match(await page.locator('#summary').innerText(),/本息/)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'qingan overflow')
    for(const [route,n] of [['games',10],['ai',8],['cars',6],['entertainment',5]]){
      await page.goto(origin+'/'+route)
      assert.equal(await page.locator('form[data-calc]').count(),n)
      assert.equal(await page.locator('form[data-calc] output:empty').count(),0)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route)
      const f=page.locator('form[data-calc]').first()
      await f.locator('button[type=submit]').click()
      assert.ok(await f.locator('output strong').count())
    }
    await page.goto(origin+'/blog/scarecrow-song')
    await page.locator('.check input').first().check()
    await page.reload()
    assert.ok(await page.locator('.check input').first().isChecked())
    await page.locator('.check button').click()
    assert.ok(!await page.locator('.check input').first().isChecked())
    await page.goto(origin+'/en/extras/car-loan')
    await page.locator('#term-compare input').last().fill('0')
    assert.match(await page.locator('#term-compare output').innerText(),/0[.]00 interest/)
    await page.goto(origin+'/ja/extras/jp-era')
    assert.match(await page.locator('#japan-today').innerText(),/年/)
    const kitTools = new Map()
    for(const file of fs.readdirSync(path.join(root,'kits')).filter(f=>f.endsWith('.js') && f!=='kit-ui.js')){
      require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'kits',file),'utf8'),{
        register:items=>items.forEach(x=>kitTools.set(x.id,x.calc))
      })
    }
    for(const [id,args,expected] of [
      ['watt-hours',[20000,3.7],/74 Wh/],
      ['power-bank',['華航',3],/超過每人/],
      ['liquid',['100,101'],/瓶號：2/],
      ['carrier',[55,45,38],/超限.*\n.*符合/],
      ['subsidy',['臺北市',61137*12,1,0],/達到或超過/],
      ['hotel-nights',['2028-02-28','2028-03-01',2000,1,0,2],/3 天 2 夜/],
      ['hotel-nights',['2027-01-01','2027-01-01',0,1,0,1],/晚於/],
      ['pull-odds',[0,3,3,0,1,20],/40.00 元/],
      ['final',[72,40,60],/42 分/],
      ['interest-pay',[1000000,1.8,12],/18,000/],
      ['cashback-cap',[3,300,10000,2000],/增加回饋 0/],
      ['unit',[99,0,10,99,10,5],/大於零/],
      ['price',[120,30,70],/小於/]
    ])assert.match(kitTools.get(id)(...args),expected,id)
    // Exercise all Traditional Chinese kits in a narrow browser, including lazy local QR loading.
    await page.setViewportSize({width:375,height:812})
    for (const file of fs.readdirSync(path.join(root,'kits')).filter(f=>f.endsWith('.html'))) {
      await page.goto(origin+'/kits/'+file.slice(0,-5))
      const issues = await page.evaluate(()=>{
        const bad = []
        for(const box of document.querySelectorAll('article')) {
          const content = box.querySelector('.workspace')
          if(!content.children.length || content.textContent.includes('無法載入，請重新整理') ||
             /NaN|Infinity|undefined|請檢查欄位是否/.test(content.querySelector('output')?.textContent||'')) bad.push(box.id)
          if(box.scrollWidth>box.clientWidth+5) bad.push(box.id+' overflow')
        }
        if(document.documentElement.scrollWidth>innerWidth+5)bad.push('page overflow')
        return bad
      })
      if(issues.length)errors.push(file+' '+issues.join(','))
      if(file==='life.html'){
        await page.locator('#hotel-nights input').nth(1).fill('2027-01-04')
        assert.match(await page.locator('#hotel-nights output').textContent(),/4 天 3 夜/)
        await page.locator('#hotel-nights button[type=reset]').click()
        await page.locator('#hotel-nights output').filter({hasText:'3 天 2 夜'}).waitFor()
      }
      if(file==='seller.html'){
        await page.locator('#qr button').first().click()
        await page.locator('#qr canvas, #qr img, #qr a[download]').first().waitFor({timeout:6000})
      }
    }
    for (const prefix of ['/', '/en/', '/ja/']) {
      if (prefix === '/') {
        await page.goto(origin + '/extras/tax-refund')
        const inputs = page.locator('#jp-receipt input')
        const refund = page.locator('#jp-total strong').nth(3)
        await inputs.nth(2).fill('60')
        assert.equal(await refund.textContent(),'¥400')
        await inputs.nth(0).fill('3299')
        assert.equal(await refund.textContent(),'¥0')
        await inputs.nth(0).fill('３，３００')
        assert.equal(await refund.textContent(),'¥400')
      }
      await page.goto(origin + prefix + 'extras/full-half-width')
      const widthText = page.locator('#tool-form textarea')
      const widthMode = page.locator('#tool-form select')
      const widthResult = page.locator('#tool-results strong').first()
      await widthText.fill('ＡＢＣ　１２３')
      await widthMode.selectOption('toFull')
      await widthMode.selectOption('toHalf')
      assert.equal(await widthResult.textContent(),'ABC 123')
      await widthText.fill('ＡＢ－００７　 Ｘ，\nスーパー−ｶｰﾄﾞ')
      assert.equal(await widthResult.innerText(),'AB-007  X,\nスーパー−ｶｰﾄﾞ')
      await widthMode.selectOption('toFull')
      assert.equal(await widthResult.innerText(),'ＡＢ－００７　　Ｘ，\nスーパー−ｶｰﾄﾞ')
      await page.goto(origin + prefix + 'extras/number-to-chinese')
      const amount = page.locator('#tool-form textarea')
      if (prefix === '/') {
        await amount.fill('NT$ 12,005')
        assert.equal(await page.locator('#tool-results strong').first().textContent(),'壹萬貳仟零伍元整')
      }
      await amount.fill('１００，００１，０００')
      assert.equal(await page.locator('#tool-results strong').first().textContent(),'壹億零壹仟元整')
      await amount.fill('12,34')
      assert.equal(await page.locator('#tool-results strong').first().textContent(),'-')
      await page.goto(origin + prefix + 'amount')
      await page.getByText('10,005.06',{exact:true}).first().click()
      assert.equal(await page.locator('main output strong').first().textContent(),'壹萬零伍元零陸分')
      await page.locator('#amount input').first().evaluate(el=>{
        const event=new Event('paste',{cancelable:true})
        Object.defineProperty(event,'clipboardData',{value:{getData:()=> '１２，３４５．６７'}})
        el.dispatchEvent(event)
      })
      assert.equal(await page.locator('main output strong').first().textContent(),'壹萬貳仟參佰肆拾伍元陸角柒分')
    }
    for (const l of ['', 'en/', 'ja/']) {
      const open = async route => page.goto(origin+'/'+l+route)
      await open('mortgage')
      await page.locator('#plan-compare .plan-result strong').first().waitFor({state:'attached'})
      await open('workdays')
      await page.locator('#plan-compare button').click()
      assert.equal(await page.locator('#plan-compare .plan-result strong').count(),3)
      await open('extras/kana-converter')
      await page.fill('#family','林')
      await page.fill('#given','崴')
      await page.locator('#givenOptions select').first().waitFor({state:'attached'})
      assert.ok((await page.locator('#combinedResult').inputValue()).trim())
      await open('extras/holiday-cards')
      await page.waitForFunction(()=>!document.getElementById('download').disabled)
      await page.evaluate(()=>{window.photoErrors=[];document.addEventListener('error',e=>window.photoErrors.push(e.target.tagName),true)})
      await page.setInputFiles('#photo',{name:'test.png',mimeType:'image/png',buffer:fs.readFileSync(path.join(root,'mascot.png'))})
      await page.waitForFunction(()=>!loadingPhoto && photoVersion>0)
      assert.ok(await page.evaluate(()=>!!photo),await page.evaluate(()=>JSON.stringify([document.getElementById('status').textContent,photoErrors,document.documentElement.lang])))
      await page.setInputFiles('#photo',{name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('invalid')})
      await page.waitForFunction(()=>!loadingPhoto && !photo)
      assert.equal(await page.evaluate(()=>document.getElementById('download').disabled),false)
      await page.selectOption('#accent',{index:1})
      await page.locator('#align').waitFor({state:'attached'})
    }
    for(const path of ['/taiwan','/travel','/extras/delivery-coupons']){
      await page.goto(origin+path)
      await page.locator('#deal-compare summary').click()
      const result=page.locator('#deal-compare output')
      assert.match(await result.textContent(),/B.*60/)
      await page.fill('#deal-compare input[name=cart]','399')
      assert.match(await result.textContent(),/A.*60/)
      await page.fill('#deal-compare input[name=cart]','80')
      assert.match(await result.textContent(),/沒有折抵/)
      await page.check('#dc-soon')
    }
    await page.goto(origin+'/extras/image-studio')
    await page.setInputFiles('#files', ['a','b'].map(name=>({name:name+'.png',mimeType:'image/png',buffer:fs.readFileSync(path.join(root,'mascot.png'))})))
    await page.fill('#targetKB','100')
    await page.locator('#convert').click()
    await page.locator('#results a[download]').nth(1).waitFor({state:'attached',timeout:16000})
    assert.equal(await page.locator('#results a[download]').count(),2)
    await page.goto(origin+'/extras/pdf-studio')
    await page.locator('#preview').waitFor({state:'attached'})
    assert.deepEqual(errors, [])
    console.log('Passed 24 mobile layouts, locale switching and home search')
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
