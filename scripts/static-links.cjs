'use strict'
// Audit the HTML shipped by the static generator. JS-only actions are covered by browser tests.
function inspectLinks({site, index, files, read, issue}) {
  const graph = new Map(), ids = new Map(), assets = new Set(files.filter(f => !/\.html$/i.test(f))), loads = {}
  const links = [], alternates = [], pairs = new Set()
  for (const [route, file] of index) {
    const targets = [], anchors = new Set()
    graph.set(route, targets)
    ids.set(route, anchors)
    const html = read(file).replace(/<!--[\s\S]*?-->|<(script|style|textarea|title|template)\b((?:[^"'>]|"[^"]*"|'[^']*')*)>[\s\S]*?<\/\1\s*>/gi,
      (_, tag, attrs) => tag ? '<'+tag+attrs+'>' : '')
    for (const [,tag,attributes] of html.matchAll(/<([a-z][\w:-]*)((?:[^"'>]|"[^"]*"|'[^']*')*)>/gi)) {
      const type = tag.toLowerCase(), attrs = new Map()
      for (const [,key,dq,sq,bare] of attributes.matchAll(/\s+([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
        attrs.set(key.toLowerCase(), (dq ?? sq ?? bare).replace(/&amp;/gi,'&'))
      }
      if (attrs.has('id')) anchors.add(attrs.get('id'))
      if (type === 'a' && attrs.has('name')) anchors.add(attrs.get('name'))
      if (!['a','script','link','img'].includes(type)) continue
      const value = attrs.get(type === 'a' || type === 'link' ? 'href' : 'src')
      if (!value) continue
      let url
      try { url = new URL(value,site+route) }
      catch { issue('broken',file,value); continue }
      if (url.origin !== site) continue
      const dest = url.pathname, target = index.get(dest)
      if (!target && !assets.has(dest.slice(1))) issue('broken',file,value)
      if (target && url.hash) links.push({file,value,dest,hash:url.hash})
      if (target && type === 'a' && route !== dest) targets.push(dest)
      if (type === 'script') loads[dest] = (loads[dest] || 0)+1
      if (target && type === 'link' && attrs.get('hreflang') && /(?:^|\s)alternate(?:\s|$)/i.test(attrs.get('rel') || '')) {
        alternates.push({route,dest,file,value})
        pairs.add(route+' '+dest)
      }
    }
  }
  for (const {route,dest,file,value} of alternates) {
    if (!pairs.has(dest+' '+route)) issue('lang',file,value)
  }
  for (const {file,value,dest,hash} of links) {
    let anchor = hash.slice(1).split(':~:text=')[0]
    try { anchor = decodeURIComponent(anchor) } catch { /* Match literal percent signs. */ }
    if (anchor && anchor.toLowerCase() !== 'top' && !ids.get(dest).has(anchor)) issue('fragment',file,value)
  }
  const visited = new Set(['/'])
  for (const from of visited) for (const to of graph.get(from) || []) visited.add(to)
  for (const path of index.keys()) if (!visited.has(path)) issue('unreachable',path)
  return {graph,loads}
}

function assertLinkFixtures() {
  const assert = require('node:assert/strict')
  const sample = {
    '/': '<A\n HREF = "/next#%E5%90%8D">go</A><a href="/missing">bad</a><a href="/next#fake">bad</a>' +
      '<!-- <a href="/hidden"> --><a data-href="/hidden"></a><link rel="canonical" href="/hidden">' +
      '<script>const link = \'<a href="/hidden">\'</script><img src="/ok.png"><link rel="alternate" hreflang="ja" href="/next"><a href="/next.html">alias</a><a href="https://other.example/">external</a>',
    '/next': "<a href='https://example.org/'></a><h1 id='名'>Title</h1><div data-id='fake'></div><a href=./final#end>next</a>",
    '/final': '<p id="end">done</p>',
    '/hidden': '<a href="/island">unreachable pair</a>',
    '/island': '<a href="/hidden">back</a>'
  }
  const issues = []
  inspectLinks({site:'https://example.org',index:new Map(Object.keys(sample).map(k=>[k,k])),
    files:['ok.png','next.html'],read:k=>sample[k],issue:(...args)=>issues.push(args)})
  assert.deepEqual(issues,[['broken','/','/missing'],['broken','/','/next.html'],['lang','/','/next'],['fragment','/','/next#fake'],
    ['unreachable','/hidden'],['unreachable','/island']])
}
module.exports = {inspectLinks,assertLinkFixtures}
