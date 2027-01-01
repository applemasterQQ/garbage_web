const assert=require('node:assert/strict')
const fs=require('node:fs')
const paths=['extras/qingan','mortgage','extras/rent-vs-buy','area','extras/kana-converter','extras/tax-refund','extras/luggage-allowance','extras/currency-split','extras/nhi-premium','extras/income-tax-tw','extras/annual-leave','overtime','live/waste','extras/image-studio','extras/pdf-studio','extras/number-to-chinese']
for (const path of paths) {
  const html=fs.readFileSync('daily-tools/'+path+'.html','utf8')
  const entities=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1]))
  const apps=entities.filter(e=>e['@type']==='WebApplication')
  assert.equal(apps.length,1,path)
  assert.equal(apps[0].url,'https://garbagetools.com/'+path,path)
  assert.equal(apps[0].name,html.match(/<h1[^>]*>(.*?)<\/h1>/)[1],path)
  assert(!apps[0].aggregateRating&&!apps[0].review,path)
  assert(/<form|type="file"|src="\/live\/mobility.js"/.test(html),path)
}
console.log('Verified '+paths.length+' featured web applications')
