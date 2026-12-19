const $=id=>document.getElementById(id),canvas=$('card'),ctx=canvas.getContext('2d')
const choices=[...document.querySelectorAll('#gallery button')],tabs=[...document.querySelectorAll('#categories button')]
const mascot=new Image(),lang=document.documentElement.lang.slice(0,2)
const failure={ja:'画像を読み込めません。',en:'Unable to load image.',zh:'圖片無法載入，請重新選擇。'}[lang]
let scene,photo,selected,photoVersion=0
function draw(){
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
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=$('color').value
 function line(value,y,size,bold=false){
  ctx.font=(bold?'bold ':'')+size+'px '+$('font').value
  if(selected.dataset.ink==='#fff9be'){
   ctx.lineJoin='round';ctx.lineWidth=bold?9:5;ctx.strokeStyle='#103c2f'
   ctx.strokeText(value,w/2,y,Math.min(w*.83,1190))
  }
  ctx.fillText(value,w/2,y,Math.min(w*.83,1190))
 }
 const units=Array.from($('greeting').value),n=units.length>42?3:units.length>21?2:1,len=Math.ceil(units.length/n)
 if(pic&&shape!=='story')cy=Math.min(cy,456-n*44)
 line($('headline').value,cy-85,88,true)
 for(let i=0;i<n;i++)line(units.slice(i*len,i*len+len).join(''),cy+3+i*44,39)
 line($('signature').value,cy+n*44+16,31)
 ctx.strokeStyle=$('variant').value==='1'?'#efc57c':$('color').value;ctx.lineWidth=4
 for(let i=0;i<Number($('variant').value);i++){const j=26+i*11;ctx.strokeRect(j,j,w-j*2,h-j*2)}
}
async function choose(btn){
 for(const b of choices)b.setAttribute('aria-pressed',String(b===btn))
 for(const id of ['headline','greeting']){
  const key=id==='headline'?'title':'msg'
  if(!selected||$(id).value===selected.dataset[key])$(id).value=btn.dataset[key]
 }
 if(selected!==btn&&btn.dataset.ink)$('color').value=btn.dataset.ink;else if(selected?.dataset.i!==btn.dataset.i)$('color').value=btn.dataset.i==='3'?'#762d26':'#ffffff'
 selected=btn;scene=null;$('download').disabled=$('share').disabled=true
 $('status').textContent='…'
 ctx.clearRect(0,0,canvas.width,canvas.height)
 const im=new Image()
 const ready=new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject})
 im.src=btn.querySelector('img').src
 $('original').href=im.src
 try{await ready;if(selected!==btn)return;scene=im;draw()
 $('status').textContent=btn.textContent;$('download').disabled=$('share').disabled=false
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
$('photo').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const ver=++photoVersion,im=new Image();im.src=URL.createObjectURL(file)
 try{if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
 await im.decode();if(ver===photoVersion){photo=im;draw()}}
 catch{$('status').textContent=failure}finally{URL.revokeObjectURL(im.src)}
}
$('removePhoto').onclick=()=>{photoVersion++;photo=null;$('photo').value='';draw()}
$('download').onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL();a.download='GarbageTools-card.png';a.click();window.gtMetric?.('card_download')}
$('share').onclick=()=>canvas.toBlob(async blob=>{
 try{const files=[new File([blob],'card.png',{type:'image/png'})]
 if(navigator.canShare?.({files}))await navigator.share({files});else $('download').click()}
 catch(e){if(e.name!=='AbortError')$('download').click()}
})
if(tabs.length)tabs[0].click();else choose(choices[0])

