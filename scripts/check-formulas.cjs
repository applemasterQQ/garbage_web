const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '../daily-tools')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const registry = require('./formulas.json')
const engine = vm.createContext({})
vm.runInContext(read('extras-engine.js'), engine)
let checks = 0
function check(id, input, expected) {
  const result = engine.calculate(id, input)
  for (const [key, value] of Object.entries(expected)) {
    assert.ok(Number.isFinite(result[key]) && Math.abs(result[key] - value) < 1e-6,
      id + ' ' + JSON.stringify(input) + ' ' + key + ' expected ' + value + ' got ' + result[key])
    checks++
  }
}
for (const [id, rule] of Object.entries(registry)) {
  assert.match(rule.market, /^[A-Z]{2}$/)
  assert.ok(rule.period && rule.cases.length)
  assert.ok(['review-required', 'brackets-checked', 'rule-verified', 'formula-verified'].includes(rule.status))
  if (rule.status === 'brackets-checked' || rule.status === 'rule-verified') assert.ok(rule.references.length)
  for (const url of rule.references) assert.equal(new URL(url).protocol, 'https:')
  for (const lang of ['', 'en/', 'ja/']) {
    const file = lang + 'extras/' + id + '.html'
    const config = JSON.parse(read(file).match(/id="tool-config">([^<]+)</)[1])
    assert.equal(config.id, id, file)
    for (const [input] of rule.cases) assert.equal(config.fields.length, input.length, file)
  }
  for (const [input, expected] of rule.cases) check(id, input, expected)
}
// Independent checks on either side of every tax boundary, including the top band.
for (const [joint, deduction, limits] of [
  [0, 16100, [12400,50400,105700,201775,256225,640600]],
  [1, 32200, [24800,100800,211400,403550,512450,768700]]
]) {
  const rates = [.10,.12,.22,.24,.32,.35,.37]
  for (const limit of [0,...limits]) for (const offset of [-1,0,1]) {
    const net = Math.max(0, limit + offset)
    const expected = [0,...limits].reduce((sum, start, i) =>
      sum + rates[i] * Math.max(0, Math.min(net, limits[i] ?? Infinity) - start), 0)
    check('us-federal-tax', [deduction + limit + offset, joint], {estFedTax:expected})
  }
}
const bands = [[0,.05,0],[610000,.12,42700],[1380000,.20,153100],[2770000,.30,430100],[5190000,.40,949100]]
for (const [limit] of bands) for (const offset of [-1,0,1]) {
  const net = Math.max(0, limit + offset)
  const [,rate,subtraction] = bands.findLast(([start]) => start <= net)
  check('income-tax-tw', [limit + offset + 464000,101000,363000], {estimatedTax:net*rate-subtraction})
}
console.log(checks, 'numeric checks passed for', Object.keys(registry).length, 'calculators')

{
 const qa={},assert=require('node:assert/strict')
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'../daily-tools/qingan.js'),'utf8'),qa)
 const d='2026-12-23', plan=qa.qPlan(d,d,1e7,480,60)
 assert.deepEqual(Array.from(plan.rows,x=>x.rate),[1900,2025,2150,2275,2400])
 assert.deepEqual(Array.from(plan.rows,x=>x.grace),[true,true,true,false,false])
 assert.equal(Math.round(plan.rows[0].payment-qa.qPlan(d,d,1e7,480,60,-125).rows[0].payment),1042)
 assert.equal(qa.qRate('2020-06-01',d),2055)
 assert.equal(qa.qRate('2022-02-01',d),2025)
 assert.equal(qa.qRate('2023-12-24',d),1900)
 assert.equal(qa.qRate('2023-12-23',d),2025)
 assert.equal(qa.qMonth('2024-02-29',36),'2027-02-28')
 for(const g of [0,12,60])assert.ok(Math.abs(qa.qPlan(d,d,1e7,480,g).balance)<0.01)
 console.log('Qingan rate, boundary and payoff checks passed')
}

{
 const assert=require('node:assert/strict')
 const all=Object.values({...require('./gt-tools.cjs'),...require('./gt-life.cjs')}).flat()
 const target=[82,15,21,4,2400,114,8,1590,723,2968,.08,1584,51000,2.4,12,3.725290298461914,64,10,1500,800,9600/32000,2000,60*60/90,400/30,2,3,64,200,7.875]
 assert.equal(all.length,target.length)
 all.forEach(({fields,calc,id},i)=>assert.ok(Math.abs(calc(...fields.map(x=>x[1]))[0][1]-target[i])<1e-7,id))
 assert.throws(()=>all.find(x=>x.id==='chunks').calc(500,10,10))
 assert.equal(all.find(x=>x.id==='loot').calc(100,90)[0][1],1)
 console.log('29 field calculators and boundary checks passed')
}
