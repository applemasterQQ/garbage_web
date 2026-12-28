import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import worker from '../daily-tools/_worker.js'

const read = file => readFileSync(new URL('../daily-tools/' + file, import.meta.url), 'utf8')
const base = 'https://garbagetools.com'
const run = (path, method='GET') => worker.fetch(new Request(base+path,{method}),{})
const html = read('short-links.html')
const options = [...html.matchAll(/<option value="([a-z])" data-path="([^"]+)">([^<]+)</g)]
assert.equal(options.length,9)
assert.equal(new Set(options.map(o=>o[1])).size,9)
assert.deepEqual(options.map(o=>o[2]),['/tarot','/points','/games','/geo','/mortgage','/guides','/toolbox','/live/waste','/extras/qingan'])

const elements = {}
const element = id => elements[id] ??= {
  addEventListener(type,fn){this[type]=fn},
  replaceChildren(child){this.child=child},
  select(){this.selected=true}
}
let copied, encoded
const page = {
  document:{getElementById:element,createElement:()=>({
    getContext:()=>({fillRect(){}}),setAttribute(){},toDataURL:type=>'data:'+type+';base64,'
  })},
  navigator:{clipboard:{writeText:s=>{copied=s}}},
  TextEncoder
}
page.window=page
vm.runInNewContext(read('qr.js'),page)
vm.runInNewContext(read('qr-render.js'),page)
const render=page.kitQR.toCanvas
page.kitQR.toCanvas=text=>{encoded=text;return render(text)}
for (const [,code,path,textContent] of options) {
  const alias='/s/'+code
  assert.ok(read(path.slice(1)+'.html').includes(base+path))
  for (const method of ['GET','HEAD']) {
    const res=await run(alias,method)
    assert.equal(res.status,302)
    assert.equal(res.headers.get('Location'),base+path)
    assert.equal(res.headers.get('Cache-Control'),'no-store')
    assert.equal(res.headers.get('Set-Cookie'),null)
    assert.equal(res.body,null)
  }
  for (const method of ['POST','PUT','DELETE']) assert.equal((await run(alias,method)).status,405)
  element('target').selectedOptions=[{value:code,dataset:{path},textContent}]
  if (!element('target').change) vm.runInNewContext(read('short-links.js'),page)
  await element('target').change()
  await element('copy').click()
  assert.equal(copied,base+alias)
  assert.equal(encoded,copied)
  assert.equal(element('destination').href,path)
  assert.equal(element('qr').child.width,480)
  assert.match(element('download').href,/^data:image\/png/)
}
delete page.navigator.clipboard
await element('copy').click()
assert.ok(element('url').selected)
for(const path of ['/s','/s/','/s/z','/s/t/','/s/T','/s/t?url=https://example.com','/s/%74','/s/https://example.com','/s/constructor','/s/__proto__']){
  const res=await run(path)
  assert.equal(res.status,404,path)
  assert.equal(res.headers.get('Location'),null)
}
const res=await worker.fetch(new Request(base+'/short-links'),{ASSETS:{fetch:()=>new Response(html,{headers:{'Content-Type':'text/html'}})}})
assert.doesNotMatch(res.headers.get('Content-Security-Policy'),/google/)
console.log('PASS: nine fixed redirects, QR, copy, fallback, denied requests and private CSP')
