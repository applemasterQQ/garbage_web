(() => {
 const html=document.documentElement
 if(!/^zh/i.test(html.lang)||window.top!==window.self)return
 for(const [rel,href] of [['stylesheet','/return-tools.css'],['manifest','/app.webmanifest']]){
  const l=document.createElement('link');l.rel=rel;l.href=href;document.head.append(l)
 }
 let install
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
 if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('/offline-worker.js',{scope:'/'}).catch(()=>{})
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 const save=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const dark='gt_dark',rec='gt_recent_on',favorites='gt_stars',history='gt_visits'
 html.classList.toggle('gt-dark',read(dark)===true)
 function node(d,t,s=''){const a=document.createElement(t);a.textContent=s;d.append(a);return a}
 function button(d,s,fn){const b=node(d,'button',s);b.type='button';b.onclick=fn;return b}
 function image(card){
  const text=card.querySelector('.workspace>output')?.textContent.trim()
  if(!text||text.length>450||text.startsWith('請')){alert('請先確認結果是否正確。');return}
  const title=card.querySelector('h2').textContent.trim()
  if(!confirm('將以下結果存為 PNG 到本機。請確認不含私人資訊，圖片不會自動分享。\n\n'+title+'\n'+text))return
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  const rows=[]
  g.font='bold 42px sans-serif'
  for(const part of text.split('\n')){
   let line=''
   for(const char of part){if(g.measureText(line+char).width>930){rows.push(line);line=''}line+=char}
   if(line)rows.push(line)
  }
  canvas.width=1080;canvas.height=310+rows.length*68
  g.fillStyle='#142440';g.fillRect(0,0,canvas.width,canvas.height)
  g.fillStyle='#a0ebce';g.font='bold 36px sans-serif';g.fillText('GarbageTools',70,75)
  g.fillStyle='white';g.font='bold 54px sans-serif';g.fillText(title,70,167,940)
  g.font='bold 42px sans-serif';rows.forEach((s,i)=>g.fillText(s,70,252+i*68,940))
  g.fillStyle='#bbe0ed';g.font='30px sans-serif';g.fillText('試算參考  ·  garbagetools.com',70,canvas.height-45)
  const a=document.createElement('a');a.href=canvas.toDataURL();a.download='garbagetools.png';a.click()
 }
 function start(){
 const main=document.querySelector('main')
 if(!main||document.getElementById('gt-return'))return
 const bar=document.createElement('details');bar.id='gt-return';main.before(bar)
 node(bar,'summary','☆ 我的收藏 · 近期瀏覽 · 外觀')
 const actions=node(bar,'div'),status=node(bar,'p')
 status.setAttribute('role','status')
 const valid=s=>typeof s==='string'&&/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*(?:#[a-z0-9-]+)?$/i.test(s)
 const list=k=>{const a=read(k);return Array.isArray(a)?a.filter(v=>valid(v?.url)&&typeof v.name==='string').slice(0,50):[]}
 const write=(k,v)=>{const ok=save(k,v);if(!ok)status.textContent='瀏覽器不允許本機儲存，無法記住設定。';return ok}
 const path=location.pathname.replace(/\.html$/,'')
 const page={url:path,name:(document.querySelector('main h1')?.textContent||document.title).trim().slice(0,72)}
 const stars=[]
 function star(d,item){
 if(!valid(item.url))return
 const b=button(d,'☆ 收藏',()=>{
 const a=list(favorites),has=a.some(v=>v.url===item.url)
 if(!has&&a.length>=50){status.textContent='收藏已達 50 筆，請先移除一筆。';bar.open=true;return}
 if(!write(favorites,has?a.filter(v=>v.url!==item.url):[item,...a]))bar.open=true
 paint()
 })
 b.className='gt-star';stars.push({b,item})
 }
 star(actions,page)
 const mode=button(actions,'',()=>{const on=html.classList.toggle('gt-dark');write(dark,on||null);paint()})
 const add=button(actions,'加入主畫面',async()=>{
 if(install){try{const p=install;install=null;await p.prompt();return}catch{}}
 status.textContent='iPhone 請用 Safari 的「分享 → 加入主畫面」。其他瀏覽器請從選單選「安裝應用程式」或「加到主畫面」。使用工具需網路連線。'
 })
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)add.remove()
 const privacy=document.getElementById('gt-privacy')
 if(privacy)button(actions,'流量分析設定',()=>{
   privacy.scrollIntoView({block:'center'})
   privacy.querySelector('button')?.focus({preventScroll:true})
 })
 const toggle=node(bar,'label'),check=node(toggle,'input');check.type='checkbox';toggle.append(' 在這台裝置記住最近 10 個頁面')
 node(bar,'p','收藏與瀏覽紀錄只存本站頁名與路徑，不含網址參數或表單內容。關閉紀錄即清除。')
 const groups=node(bar,'div');groups.className='gt-groups'
 function remember(){if(valid(path)&&path!=='/'&&read(rec)===true)write(history,[page,...list(history).filter(v=>v.url!==path)].slice(0,10))}
 check.onchange=()=>{if(check.checked){if(write(rec,true))remember()}else{write(rec,null);write(history,null);write('gt_recent',null)}paint()}
 function paint(){
 check.checked=read(rec)===true
 mode.textContent=html.classList.contains('gt-dark')?'淺色模式':'深色模式'
 const saved=list(favorites)
 for(const {item,b} of stars){const has=saved.some(v=>v.url===item.url);b.textContent=has?'★ 已收藏':item===page?'☆ 收藏本頁':'☆ 收藏工具';b.setAttribute('aria-pressed',String(has))}
 const shortcuts=document.getElementById('my-shortcuts')
 if(shortcuts){
   const seen=new Set(['/'])
   shortcuts.replaceChildren()
   for(const [items,title] of [[saved,'★ 收藏'],[check.checked?list(history):[],'最近']]){
     let count=0
     for(const v of items){
       if(seen.has(v.url))continue
       seen.add(v.url)
       node(shortcuts,'a',title+' · '+v.name).href=v.url
       if(++count===3)break
     }
   }
   shortcuts.hidden=!shortcuts.childElementCount
 }
 groups.replaceChildren()
 for(const [k,name] of [[favorites,'我的收藏'],[history,'近期瀏覽']]){
 if(k===history&&!check.checked)continue
 const d=node(groups,'div'),a=list(k);node(d,'strong',name)
 if(!a.length)node(d,'p','尚無紀錄')
 for(const v of a){const row=node(d,'div');node(row,'a',v.name).href=v.url;button(row,'移除',()=>{write(k,list(k).filter(x=>x.url!==v.url));paint()})}
 if(a.length)button(d,'清除'+name,()=>{if(confirm('要清除'+name+'嗎？')){write(k,null);paint()}})
 }
 }
 const allowed=new Set(['pass-break-even','parking-blocks','scooter-fuel','hsr-discount','download-time','watt-hours','game-fps','mouse-dpi','unit','watts','feed-price','cat-litter','cake-count'])
 if(path.startsWith('/kits/'))for(const card of document.querySelectorAll('body.kits article[id]')){
 const title=card.querySelector('h2'),workspace=card.querySelector('.workspace')
 if(!workspace||!title)continue
 const row=document.createElement('div');row.className='gt-quick';workspace.after(row)
 star(row,{url:path+'#'+card.id,name:title.textContent.trim().slice(0,72)})
 if(allowed.has(card.id)&&workspace.querySelector(':scope > output')&&!workspace.querySelector('textarea,input:not([type=number])'))button(row,'下載結果圖',()=>image(card))
 }
 if(read(rec)!==true){save('gt_recent',null);save(history,null)}
 remember();paint()
 window.addEventListener('storage',paint)
 window.addEventListener('pageshow',paint)
 }
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true})
})()
