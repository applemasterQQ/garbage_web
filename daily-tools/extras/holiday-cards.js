const $=id=>document.getElementById(id),canvas=$('card'),ctx=canvas.getContext('2d')
const choices=[...document.querySelectorAll('#gallery button')],tabs=[...document.querySelectorAll('#categories button')]
const mascot=new Image(),lang=document.documentElement.lang.slice(0,2)
const failure={ja:'画像を読み込めません。',en:'Unable to load image.',zh:'圖片無法載入，請重新選擇。'}[lang]
let scene,photo,selected,photoVersion=0,loadingPhoto=false
function syncExport(){$('saveHelp').disabled=$('download').disabled=$('share').disabled=loadingPhoto||!scene}
let revision=0
function invalidateExport(){
 revision++
 if($('saveImage').src)$('saveImage').removeAttribute('src')
 if($('saveDialog').open)$('saveDialog').close()
}
function draw(){
 invalidateExport()
 if(!scene)return
 const shape=$('layout').value
 const w=canvas.width=shape==='landscape'?1680:1080,h=canvas.height=shape==='story'?1920:1080
 const side=Math.min(w,h),left=(w-side)/2,top=h-side
 if(top)ctx.drawImage(scene,0,0,scene.naturalWidth,1,0,0,w,top+1)
 if(left){
  ctx.save();ctx.translate(left,0);ctx.scale(-1,1);ctx.drawImage(scene,0,0,side,side);ctx.restore()
  ctx.save();ctx.translate(w-left,0);ctx.scale(-1,1);ctx.drawImage(scene,-side,0,side,side);ctx.restore()
 }
 ctx.drawImage(scene,left,top,side,side)
 const pic=photo||($('mascot').checked?mascot:null)
 if(pic?.naturalWidth){
  const size=Math.min(pic.naturalWidth,pic.naturalHeight),d=shape==='story'?326:166
  const x=w/2,y=shape==='story'?h*.525:h*.535
  ctx.save();ctx.beginPath();ctx.arc(x,y,d/2,0,Math.PI*2);ctx.clip()
  ctx.fillStyle='#fff5e6';ctx.fillRect(x-d/2,y-d/2,d,d)
  ctx.drawImage(pic,(pic.naturalWidth-size)/2,(pic.naturalHeight-size)/2,size,size,x-d/2,y-d/2,d,d)
  ctx.restore();ctx.lineWidth=6;ctx.strokeStyle='#ffdb91';ctx.stroke()
 }
 let cy=h*Number($('position').value)/100
 const align=['center','left','right'][$('align').selectedIndex],scale=Number($('scale').value)/100
 const tx=align==='left'?w*.105:align==='right'?w*.895:w/2
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=$('color').value
 function line(value,y,size,bold=false){
  ctx.font=(bold?'bold ':'')+Math.round(size*scale)+'px '+$('font').value
  if(selected.dataset.ink==='#fff9be'){
   ctx.lineJoin='round';ctx.lineWidth=bold?9:5;ctx.strokeStyle='#103c2f'
   ctx.strokeText(value,tx,y,Math.min(w*.79,1190))
  }
  ctx.fillText(value,tx,y,Math.min(w*.79,1190))
 }
 const units=Array.from($('greeting').value),n=units.length>42?3:units.length>21?2:1,len=Math.ceil(units.length/n)
 if(pic&&shape!=='story')cy=Math.min(cy,456-n*44)
 line($('headline').value,cy-85,88,true)
 for(let i=0;i<n;i++)line(units.slice(i*len,i*len+len).join(''),cy+3+i*44,39)
 line($('signature').value,cy+n*44+16,31)
 ctx.strokeStyle=$('variant').value==='1'?'#efc57c':$('color').value;ctx.lineWidth=4
 for(let i=0;i<Number($('variant').value);i++){const j=26+i*11;ctx.strokeRect(j,j,w-j*2,h-j*2)}
 accent($('accent').selectedIndex,w,h)
}
function accent(kind,w,h){
 if(!kind)return
 for(const x of [88,w-88]){
  ctx.save();ctx.translate(x,85)
  if(kind===1){
   ctx.fillStyle='#e5ae42'
   ctx.fillRect(-3,-85,6,55);ctx.fillRect(-24,-46,48,92);ctx.fillRect(-6,42,12,28)
   ctx.strokeStyle='#ffd990';ctx.lineWidth=3;ctx.fillStyle='#bf291f'
   for(const radius of [44,31,13]){
    ctx.beginPath();ctx.ellipse(0,0,radius,40,0,0,Math.PI*2);ctx.fill();ctx.stroke()
   }
  }else if(kind===2){
   ctx.fillStyle='#ca2851';ctx.strokeStyle='#fff2da';ctx.lineWidth=3
   for(let i=0;i<5;i++){
    ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.arc(0,-26,21,0,Math.PI*2);ctx.fill();ctx.stroke()
   }
   ctx.fillStyle='#ffda62';ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill()
  }else{
   ctx.strokeStyle='#f6ffff';ctx.lineWidth=6;ctx.lineCap='round';ctx.shadowColor='#2379ad';ctx.shadowBlur=5
   for(let i=0;i<6;i++){
    ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-46)
    ctx.moveTo(-12,-36);ctx.lineTo(0,-25);ctx.lineTo(12,-36);ctx.stroke()
   }
  }
  ctx.restore()
 }
}
$('copyText').onclick=async()=>{
 const text=['headline','greeting','signature'].map(id=>$(id).value.trim()).filter(Boolean).join('\n')
 if(!text)return
 try{await navigator.clipboard.writeText(text);$('status').textContent=$('copyText').dataset.done}
 catch{window.prompt($('copyText').dataset.manual,text)}
}
async function choose(btn){
 for(const b of choices)b.setAttribute('aria-pressed',String(b===btn))
 for(const id of ['headline','greeting']){
  const key=id==='headline'?'title':'msg'
  if(!selected||$(id).value===selected.dataset[key])$(id).value=btn.dataset[key]
 }
 if(selected!==btn&&btn.dataset.ink)$('color').value=btn.dataset.ink;else if(selected?.dataset.i!==btn.dataset.i)$('color').value=btn.dataset.i==='3'?'#762d26':'#ffffff'
 selected=btn;scene=null;invalidateExport();$('saveHelp').disabled=true;$('download').disabled=$('share').disabled=true
 $('status').textContent='…'
 ctx.clearRect(0,0,canvas.width,canvas.height)
 const im=new Image()
 const ready=new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject})
 im.src=btn.querySelector('img').src
 $('original').href=im.src
 try{await ready;if(selected!==btn)return;scene=im;draw()
 $('status').textContent=btn.textContent;syncExport()
 }catch{if(selected===btn)$('status').textContent=failure}
}
for(const b of choices)b.onclick=()=>{
 choose(b)
 if(matchMedia('(max-height:480px)').matches)canvas.scrollIntoView({block:'center'})
}
for(const t of tabs)t.onclick=()=>{
 for(const tab of tabs)tab.setAttribute('aria-pressed',String(t===tab))
 for(const b of choices)b.hidden=b.dataset.i!==t.dataset.group
 $('gallery').scrollTop=0;choose(choices.find(b=>!b.hidden))
}
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',draw))
mascot.onload=draw;mascot.src='/mascot.png'
function clearPhoto(reset=true){
 photoVersion++;photo=null;loadingPhoto=false;if(reset)$('photo').value=''
 draw();syncExport()
}
$('photo').onchange=async e=>{
 const file=e.target.files[0]
 clearPhoto(false)
 if(!file)return
 const ver=photoVersion,im=new Image()
 loadingPhoto=true;syncExport()
 try{
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>16*1024*1024)throw Error()
  await new Promise((resolve,reject)=>{
   im.onload=resolve;im.onerror=reject
   const reader=new FileReader()
   reader.onerror=reader.onabort=reject
   reader.onload=()=>{if(ver===photoVersion)im.src=reader.result;else resolve()}
   reader.readAsDataURL(file)
  })
  if(ver!==photoVersion)return
  if(!im.naturalWidth||im.naturalWidth*im.naturalHeight>50000000)throw Error()
  photo=im;draw();$('status').textContent=selected.textContent
 }catch{
  if(ver===photoVersion){photo=null;draw();$('status').textContent=failure}
 }finally{
  if(ver===photoVersion){$('photo').value='';loadingPhoto=false;syncExport()}
 }
}
$('removePhoto').onclick=()=>clearPhoto()
const exportError={zh:'無法產生圖片，請再試一次。',en:'Could not create the image. Try again.',ja:'画像を作成できません。もう一度お試しください。'}[lang]
function png(){
 const url=canvas.toDataURL('image/png')
 if(!url.startsWith('data:image/png;'))throw Error()
 return url
}
$('saveDialog').onclose=()=>$('saveImage').removeAttribute('src')
$('saveHelp').onclick=()=>{
 try{
  $('saveImage').src=png()
  $('saveDialog').showModal()
 }catch{
  $('saveImage').removeAttribute('src')
  $('status').textContent=exportError
 }
}
$('download').onclick=()=>{
 try{
  const a=document.createElement('a')
  a.href=png();a.download='GarbageTools-card.png';a.click()
 }catch{$('saveHelp').click()}
}
$('share').onclick=()=>{
 const version=revision
 try{
  canvas.toBlob(async blob=>{
   if(version!==revision)return
   if(!blob)return $('saveHelp').click()
   try{
    const files=[new File([blob],'card.png',{type:'image/png'})]
    if(navigator.canShare?.({files}) && navigator.share)await navigator.share({files})
    else $('download').click()
   }catch(e){
    if(version===revision && e?.name!=='AbortError')$('saveHelp').click()
   }
  })
 }catch{$('saveHelp').click()}
}
if(tabs.length)tabs[0].click();else choose(choices[0])

