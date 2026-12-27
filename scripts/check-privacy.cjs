// Offline privacy tests. Never contact analytics or access real user files.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../daily-tools',name),'utf8')
const noop=()=>{}
function checkConsent(route,canonical=route,hasFile=false){
 const requested=[]
 const node=()=>({style:{},append:noop,replaceChildren:noop})
 const document={documentElement:{lang:'zh-Hant'},body:node(),head:{append:el=>requested.push(el.src)},
  querySelector:q=>q.includes('canonical')?{href:'https://garbagetools.com'+canonical}:hasFile,
  addEventListener:noop,getElementById:()=>null,createElement:node}
 const win={document,URL,location:{hostname:'garbagetools.com',pathname:route},addEventListener:noop,
   localStorage:{getItem:()=> 'yes'}}
 win.window=win
 vm.runInNewContext(read('gt-consent.js'),win)
 return requested.filter(src=>src.startsWith('https:')).length
}
assert.equal(checkConsent('/mortgage'),1)
for(const route of ['/tarot','/points','/kits/wedding','/extras/random-picker','/extras/holiday-cards','/ja/extras/holiday-cards','/en/extras/holiday-cards','/live/waste','/extras/kana-converter'])assert.equal(checkConsent(route),0,route)
assert.equal(checkConsent('/alias','/tarot'),0)
assert.equal(checkConsent('/new-tool','/new-tool',true),0)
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