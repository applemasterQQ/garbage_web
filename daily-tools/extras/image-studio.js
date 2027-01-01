(()=>{async function makeZip(entries){
 if(entries.length>65535||entries.reduce((s,x)=>s+x.blob.size,0)>512*1024*1024)throw Error('size')
 const parts=[],dir=[]
 let offset=0,length=0
 const table=Uint32Array.from({length:256},(_,n)=>{
   for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1
   return n
 })
 for(const [i,{blob,name}] of entries.entries()){
   const label=new TextEncoder().encode((i+1)+'-'+name.replace(/[\\/:*?"<>|]/g,'_'))
   let crc=-1
   for(const b of new Uint8Array(await blob.arrayBuffer()))crc=(crc>>>8)^table[(crc^b)&255]
   const h=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46))
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true)
   h.setUint16(12,33,true);h.setUint32(14,~crc,true);h.setUint32(18,blob.size,true)
   h.setUint32(22,blob.size,true);h.setUint16(26,label.length,true)
   d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true)
   new Uint8Array(d.buffer).set(new Uint8Array(h.buffer,4),6)
   d.setUint32(42,offset,true)
   parts.push(h,label,blob);dir.push(d,label)
   offset+=30+label.length+blob.size;length+=46+label.length
 }
 const end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true)
 for(const k of [8,10])end.setUint16(k,entries.length,true)
 end.setUint32(12,length,true);end.setUint32(16,offset,true)
 return new Blob([...parts,...dir,end],{type:'application/zip'})
}
const input=document.querySelector('#files'),format=document.querySelector('#format'),quality=document.querySelector('#quality'),qv=document.querySelector('#quality-value'),w=document.querySelector('#width'),h=document.querySelector('#height'),status=document.querySelector('#status'),results=document.querySelector('#results');function reset(){outputs.length=0;zip.hidden=true;results.querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src));results.replaceChildren()}let files=[];const fmtSize=n=>n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;quality.oninput=()=>qv.value=`${quality.value}%`;
const queue=document.querySelector('#queue'),target=document.querySelector('#targetKB'),zip=document.querySelector('#zip'),outputs=[]
const presets=[...document.querySelectorAll('[data-limit]')]
function highlight(){
  presets.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.limit===target.value)))
}
highlight()
target.oninput=()=>{highlight();reset();status.textContent=''}
presets.forEach(b=>b.onclick=()=>{target.value=b.dataset.limit;target.oninput()})
function list(){
  queue.replaceChildren()
  files.forEach((file,index)=>{
    const row=document.createElement('div'),label=document.createElement('span'),remove=document.createElement('button')
    label.textContent=(index+1)+'. '+file.name+' · '+fmtSize(file.size)
    remove.textContent='移除'
    remove.onclick=()=>{files.splice(index,1);reset();list()}
    row.append(label,remove);queue.append(row)
  })
  status.textContent='已選取 '+files.length+' 張圖片。'
}
function add(listing){
  for(const f of listing){
    if(!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))files.push(f)
  }
  reset();list()
}
input.onchange=()=>{add(input.files);input.value=''}
const drop=document.querySelector('.drop')
drop.ondragover=e=>e.preventDefault()
drop.ondrop=e=>{e.preventDefault();if(!input.disabled)add(e.dataTransfer.files)}
zip.onclick=async()=>{
  if(!outputs.length)return
  zip.disabled=true
  try{
    const archive=await makeZip(outputs.slice())
    const a=document.createElement('a')
    a.href=URL.createObjectURL(archive);a.download='garbagetools-images.zip';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    window.gtMetric?.('file_export')
  }catch(e){status.textContent='打包失敗，請分批轉換或逐張下載。'}
  finally{zip.disabled=false}
}
document.querySelector('#clear').onclick=()=>{files=[];reset();list();status.textContent='已清除。'};document.querySelector('#convert').onclick=async()=>{if(!target.reportValidity()||!w.reportValidity()||!h.reportValidity())return;reset();if(!files.length){status.textContent='請先選擇圖片。';return}const controls=[...presets,...queue.querySelectorAll("button"),input,target,format,quality,w,h,document.querySelector('#clear'),document.querySelector('#convert')];controls.forEach(e=>e.disabled=true);let success=0;try{status.textContent='正在轉換…';for(const file of files){const row=document.createElement('div');row.className='file';results.append(row);try{if(file.size>30*1024*1024)throw Error('檔案超過 30 MB');if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('不支援此圖片格式');const bmp=await createImageBitmap(file);if(bmp.width*bmp.height>48000000){bmp.close();throw Error('圖片超過 4800 萬像素')}let scale=Math.min(1,(Number(w.value)||bmp.width)/bmp.width,(Number(h.value)||bmp.height)/bmp.height);
const canvas=document.createElement('canvas')
const ctx=canvas.getContext('2d')
let blob
try {
  const maxBytes=Number(target.value)*1024
  const encode=q=>new Promise((resolve,reject)=>canvas.toBlob(b=>{
    if(b?.type===format.value)resolve(b)
    else reject(Error('瀏覽器不支援所選格式或圖片過大'))
  },format.value,q))
  for(let pass=0;pass<15;pass++){
    canvas.width=Math.max(1,Math.round(bmp.width*scale))
    canvas.height=Math.max(1,Math.round(bmp.height*scale))
    if(format.value==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)}
    ctx.drawImage(bmp,0,0,canvas.width,canvas.height)
    let hi=Number(quality.value)/100,lo=Math.min(.35,hi)
    blob=await encode(hi)
    if(!maxBytes||blob.size<=maxBytes)break
    if(format.value!=='image/png'&&hi>lo){
      blob=await encode(lo)
      if(blob.size<=maxBytes){
        for(let j=0;j<6;j++){
          const q=(hi+lo)/2,b=await encode(q)
          if(b.size<=maxBytes){blob=b;lo=q}else hi=q
        }
        break
      }
    }
    if(canvas.width===1&&canvas.height===1)break
    scale*=Math.min(.85,Math.sqrt(maxBytes/blob.size)*.95)
  }
  if(maxBytes&&blob.size>maxBytes)throw Error('無法達到指定檔案大小，請提高上限')
} finally { bmp.close() }
const url=URL.createObjectURL(blob),img=document.createElement('img');img.src=url;img.alt='轉換後預覽';const info=document.createElement('div');info.innerHTML=`<b></b><small>${canvas.width} × ${canvas.height} px · ${fmtSize(file.size)} → ${fmtSize(blob.size)} <span class="result">(${file.size?Math.round((1-blob.size/file.size)*100):0}% )</span></small>`;info.firstChild.textContent=file.name;
const bytes=document.createElement('small')
bytes.textContent=blob.size.toLocaleString('zh-TW')+' 位元組'+(target.value?' ／ 上限 '+(Number(target.value)*1024).toLocaleString('zh-TW')+' 位元組，符合設定':'')
info.append(bytes);const a=document.createElement('a');a.href=url;a.download=file.name.replace(/\.[^.]+$/,'')+({ 'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[format.value]);a.textContent='下載';a.addEventListener('click',()=>window.gtMetric?.('file_export'));const preview=document.createElement('a');preview.href=url;preview.target='_blank';preview.rel='noopener';preview.title='開啟完整預覽';preview.append(img);row.append(preview,info,a);outputs.push({blob,name:a.download});success++}catch(e){row.classList.add('error');row.textContent=`${file.name}：${e.message||'無法處理此圖片'}`}}}finally{controls.forEach(e=>e.disabled=false)}zip.hidden=success<2;if(success)window.gtMetric?.("tool_complete");if(success<files.length)window.gtMetric?.("tool_error");status.textContent=`成功 ${success} 張，失敗 ${files.length-success} 張。`}})();
