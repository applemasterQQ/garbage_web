const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const root = path.resolve(__dirname, '../daily-tools')
const {get, append} = require(path.join(root, 'tarot-reflections.js'))
const deck = fs.readFileSync(process.argv[2] || path.join(root, 'tarot.js'), 'utf8')
const cards = JSON.parse(deck.match(/var CARDS = (\[[\s\S]*?\]);/)[1])
assert.equal(cards.length,22)
const seen = new Set()
const node = tag => ({tag,children:[],appendChild(v){this.children.push(v)}})
global.document = { createElement:node }
for (const c of cards) {
 const info = get(c.id)
 assert.equal(info.name,c.name)
 for(const key of ['upright','reversed']) {
  const side=info[key]
  assert.ok(side.question.endsWith('？'))
  for (const field of ['reflection','question','action']) {
   const text = side[field]
   assert.ok(text.length>=12 && !/[<>]/.test(text))
   assert.ok(!seen.has(text), c.id+' duplicate '+field)
   seen.add(text)
  }
 }
 const parent=node('div')
 append(parent,c.id)
 const rendered=parent.children[0].children.map(el=>el.textContent)
 assert.equal(rendered.length,11)
 for(const value of [...Object.values(info.upright),...Object.values(info.reversed)])assert.ok(rendered.includes(value))
}
assert.equal(seen.size,132)
for(const id of ['minor-0-0','__proto__','constructor','garbage']){
 const parent=node('div')
 assert.equal(get(id),null)
 append(parent,id)
 assert.equal(parent.children.length,0)
}
console.log('PASS: 22 canonical card IDs, 44 orientations, 132 unique texts, gallery rendering, unknown IDs')
