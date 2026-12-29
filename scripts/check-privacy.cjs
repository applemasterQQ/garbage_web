// Offline privacy tests. Never contact analytics or access real user files.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../daily-tools',name),'utf8')
const noop=()=>{}
function checkConsent(route,canonical=route,hasFile=false,search='',choice='yes',inspect=false){
 const listeners={}
 const requested=[]
 const node=()=>({style:{},append:noop,replaceChildren:noop})
 const document={documentElement:{lang:'zh-Hant'},body:node(),head:{append:el=>requested.push(el.src)},
  querySelector:q=>q.includes('canonical')?{href:'https://garbagetools.com'+canonical}:hasFile,
  addEventListener:noop,getElementById:()=>null,createElement:node}
 const win={document,URL,location:{hostname:'garbagetools.com',pathname:route,search,reload:noop},clearTimeout,addEventListener:(k,cb)=>{listeners[k]=cb},
   localStorage:{getItem:()=>choice}}
 win.window=win
 vm.runInNewContext(read('gt-consent.js'),win)
 if(inspect)return {win,listeners,withdraw:()=>{choice='no';listeners.pageshow({persisted:true})}}
 return requested.filter(src=>src.startsWith('https:')).length
}
assert.equal(checkConsent('/mortgage'),1)
for(const route of ['/tarot','/points','/kits/wedding','/extras/random-picker','/extras/holiday-cards','/ja/extras/holiday-cards','/en/extras/holiday-cards','/live/waste','/extras/kana-converter'])assert.equal(checkConsent(route),0,route)
assert.equal(checkConsent('/alias','/tarot'),0)
assert.equal(checkConsent('/new-tool','/new-tool',true),0)
const tags='?utm_source=threads&utm_medium=social&utm_campaign=tpass_2027'
const landing='/extras/tpass-compare'
const probe=(search,choice='yes',page=landing)=>checkConsent(page,page,false,search,choice,true)
for(const consent of [null,'no'])assert.equal(probe(tags,consent).win.dataLayer,undefined)
assert.equal(probe(tags,'yes','/points').win.dataLayer,undefined)
const settings=sample=>sample.win.dataLayer.find(x=>x[0]==='config')[2]
for(const query of [tags+'&utm_source=threads',tags.replace('threads','junk'),tags.replace('social','paid'),tags.replace('tpass_2027','not_allowed'),'']){
 assert.equal(settings(probe(query)).campaign_name,undefined)
}
assert.equal(settings(probe(tags,'yes','/geo')).campaign_name,undefined)
const ok=probe(tags+'&note=private_example')
const config=settings(ok)
assert.equal(config.campaign_source,'threads')
assert.equal(config.campaign_medium,'social')
assert.equal(config.campaign_name,'tpass_2027')
assert.equal(config.page_location,'https://garbagetools.com'+landing)
ok.win.gtMetric('tool_start','private_example')
ok.win.gtMetric('tool_complete')
ok.win.gtMetric('tool_complete')
assert.equal(ok.win.dataLayer.filter(x=>x[1]==='tool_complete').length,1)
assert.ok(!JSON.stringify(ok.win.dataLayer).includes('private_example'))
const before=ok.win.dataLayer.length
ok.withdraw()
ok.win.gtMetric('tool_error')
assert.equal(ok.win.dataLayer.length,before)
console.log('PASS: consent, fixed social campaign, private payload, event dedup and restored-page withdrawal')
async function checkPhoto(){
 const nodes={},el=id=>nodes[id]??={value:'',style:{},addEventListener:noop}
 const ctx=new Proxy({},{get:(o,k)=>o[k]||noop})
 el('card').getContext=()=>ctx
 let resolveDecode,fail=false
 class Image{
   naturalWidth=100
   naturalHeight=100
   set src(value){this.url=value;if(fail)this.onerror();else resolveDecode=this.onload}
   get src(){return this.url}
 }
 const env=vm.createContext({Image,FileReader:class{readAsDataURL(){this.result='data:image/png;base64,AA==';this.onload()}},
  document:{getElementById:el,documentElement:{lang:'zh'},querySelectorAll:()=>[]}})
 const run=code=>vm.runInContext(code,env)
 run(read('extras/holiday-cards.js').split('if(tabs.length)tabs[0].click()')[0])
 run('scene=new Image();selected={dataset:{},textContent:"Ready"}')
 const select=(size=500)=>el('photo').onchange({target:{files:[{type:'image/png',size}]}})
 const good=select()
 assert.ok(el('download').disabled && el('share').disabled)
 resolveDecode();await good
 assert.ok(run('photo'))
 fail=true
 await select()
 assert.equal(run('photo'),null)
 assert.ok(!el('download').disabled && !el('share').disabled)
 fail=false
 const stale=select()
 el('removePhoto').onclick()
 resolveDecode();await stale
 assert.equal(run('photo'),null)
 await select(17*1024*1024)
 assert.equal(run('photo'),null)
 console.log('PASS: privacy routes, file input, canonical alias, replacement failure, pending removal, photo limit')
}
checkPhoto().catch(e=>{console.error(e);process.exitCode=1})