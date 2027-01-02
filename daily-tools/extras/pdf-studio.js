(()=>{'use strict';const $=id=>document.getElementById(id), files=[];const picker=$('picker'),list=$('files'),merge=$('merge'),clear=$('clear');
const ranges=new WeakMap()
// Keep at most one local output per operation. Never reuse it after an edit.
const pendingLinks=new Map()
function discard(id){
 const current=pendingLinks.get(id)
 if(current){
  clearTimeout(current.timer)
  URL.revokeObjectURL(current.url)
  pendingLinks.delete(id)
 }
 $(id).replaceChildren()
}
function download(bytes,name,id,summary){
 discard(id)
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const retry=document.createElement('a')
 retry.href=url
 retry.download=name
 retry.textContent='再次下載 '+name
 const deadline=Date.now()+120000
 function expire(){
  if(pendingLinks.get(id)?.url!==url)return
  discard(id)
  $(id).textContent='下載連結已到期。請按原按鈕重新產生 PDF。'
 }
 retry.addEventListener('click',event=>{
  if(Date.now()>=deadline){event.preventDefault();expire()}
 })
 const timer=setTimeout(expire,120000)
 pendingLinks.set(id,{url,timer})
 $(id).append(summary+' 請查看瀏覽器的下載項目。若取消或找不到檔案，兩分鐘內可',retry,'。')
 // file_export records the initial request, not OS-level save confirmation.
 retry.click()
 window.gtMetric?.('file_export')
 window.gtMetric?.('tool_complete')
}
$('ranges').addEventListener('input',()=>discard('splitStatus'))
window.addEventListener('pagehide',()=>{for(const id of pendingLinks.keys())discard(id)})
function pagesFor(raw,count){
 const indices=[]
 for(const part of raw.split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('range');const a=+m[1],b=+(m[2]||m[1]);if(a<1||b<a||b>count)throw Error('range');if(indices.length+b-a+1>count)throw Error("duplicate");for(let n=a;n<=b;n++)indices.push(n-1)}if(new Set(indices).size!==indices.length)throw Error('duplicate');
 return indices
}
function preview(f){if(f&&f.size>50000000){alert('預覽檔案請小於 50 MB');return}
 if(!f)return
 const src=URL.createObjectURL(new Blob([f],{type:'application/pdf'}))
 const a=document.createElement('a')
 a.href=src;a.target='_blank';a.rel='noopener noreferrer';a.click()
 setTimeout(()=>URL.revokeObjectURL(src),120000)
}
$('single').onchange=()=>{discard('splitStatus');$('preview').disabled=!$('single').files.length}
$('preview').onclick=()=>preview($('single').files[0])
const counts=new WeakMap()
let pending=Promise.resolve()
function check(){
 const summary=$('summary')
 let total=0,issue='',waiting=false
 const order=[]
 files.forEach((f,i)=>{
   const row=list.children[i], field=row.querySelector('input'), n=counts.get(f)
   field.removeAttribute('aria-invalid')
   const note=row.querySelector('small')
   if(n===undefined){waiting=true;note.textContent='讀取頁數中…';return}
   if(typeof n!=='number'){note.textContent=n;issue ||= '第 '+(i+1)+' 份無法使用，請移除或換檔。';return}
   const raw=ranges.get(f)
   try {
     const size=raw?pagesFor(raw,n).length:n
     note.textContent=n+' 頁，選取 '+size+' 頁'
     order.push('第 '+(i+1)+' 份 → 輸出第 '+(total+1)+(size>1?'–'+(total+size):'')+' 頁')
     total+=size
   } catch {
     note.textContent='共 '+n+' 頁，請修正頁碼'
     field.setAttribute('aria-invalid','true')
     issue ||= '第 '+(i+1)+' 份頁碼不符，請填 1 至 '+n+' 內不重複的頁碼或範圍。'
   }
 })
 summary.hidden=!files.length
 summary.dataset.error=String(Boolean(issue))
 summary.textContent=issue||(waiting?'正在檢查檔案…':files.length+' 份 PDF，合併後共 '+total+' 頁。'+order.join('、'))
 merge.disabled=!files.length||waiting||!!issue
}
function inspect(f){
 pending=pending.then(async()=>{
   if(!files.includes(f))return
   try{
     const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer())
     const count=doc.getPageCount()
     if(!count)throw Error('empty')
     counts.set(f,count)
   } catch(e){counts.set(f,errorText(e))}
   if(files.includes(f))check()
 })
}
function render(){list.replaceChildren();files.forEach((f,i)=>{const row=document.createElement('div');row.className='file';const name=document.createElement('strong');name.textContent=f.name;const size=document.createElement('small');size.textContent=`${(f.size/1024).toFixed(0)} KB`;const range=document.createElement('input'),view=document.createElement('button')
 range.type='text';range.placeholder='全部或 1-3, 5';range.setAttribute('aria-label','頁碼 '+f.name)
 range.value=ranges.get(f)||'';range.oninput=()=>{ranges.set(f,range.value.trim());discard('mergeStatus');check()}
 view.textContent='預覽';view.type='button';view.className='secondary';view.onclick=()=>preview(f)
 row.append(name,size,range,view);[['↑',i-1,'上移'],['↓',i+1,'下移'],['移除',-1,'移除檔案']].forEach(([label,target,aria])=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.setAttribute('aria-label',`${aria} ${f.name}`);b.disabled=label==='↑'?i===0:label==='↓'?i===files.length-1:false;b.onclick=()=>{if(target===-1)files.splice(i,1);else [files[i],files[target]]=[files[target],files[i]];render()};row.append(b)});list.append(row)});discard('mergeStatus');check();clear.disabled=!files.length}picker.addEventListener('change',()=>{discard('mergeStatus');const items=files.concat(Array.from(picker.files));if(items.length>30||items.reduce((n,f)=>n+f.size,0)>80000000){picker.value='';document.getElementById('mergeStatus').textContent='請分批合併，每次最多 30 份、合計 80 MB。';return}for(const f of picker.files){files.push(f);inspect(f)}picker.value='';render()});clear.onclick=()=>{files.splice(0);render();discard('mergeStatus')};
function errorText(e){if(['range','duplicate'].includes(e.message))return '請檢查各檔案頁碼，不能重複、逆序或超出頁數。';return /encrypt|password/i.test(String(e))?'此 PDF 受到密碼保護，請先解除保護後再試。':'無法讀取 PDF。檔案可能已損毀或格式不受支援。'}merge.onclick=async()=>{const s=$('mergeStatus');discard('mergeStatus');s.textContent='正在合併…';merge.disabled=true;picker.disabled=clear.disabled=true;list.inert=true;try{if(!window.PDFLib)throw Error('PDF library unavailable');const out=await PDFLib.PDFDocument.create();for(const f of files.slice()){const src=await PDFLib.PDFDocument.load(await f.arrayBuffer());const pages=await out.copyPages(src,ranges.get(f)?pagesFor(ranges.get(f),src.getPageCount()):src.getPageIndices());pages.forEach(p=>out.addPage(p))}download(await out.save(),'merged.pdf','mergeStatus',`已合併 ${files.length} 份 PDF。`)}catch(e){window.gtMetric?.("tool_error");s.textContent=errorText(e)}finally{list.inert=false;picker.disabled=false;check();clear.disabled=!files.length}};$('split').onclick=async()=>{const input=$('single'),s=$('splitStatus'),f=input.files[0],raw=$('ranges').value.trim();if(!f){s.textContent='請先選擇 PDF 檔案。';return}if(f.size>50000000){s.textContent='請選擇 50 MB 內的檔案。';return}if(!raw){s.textContent='請輸入要擷取的頁碼範圍。';return}discard('splitStatus');s.textContent='正在擷取頁面…';input.disabled=$('ranges').disabled=$('split').disabled=true;try{const src=await PDFLib.PDFDocument.load(await f.arrayBuffer()),count=src.getPageCount(),indices=pagesFor(raw,count);const out=await PDFLib.PDFDocument.create(),pages=await out.copyPages(src,indices);pages.forEach(p=>out.addPage(p));download(await out.save(),'extracted-pages.pdf','splitStatus',`已擷取 ${indices.length} 頁。`)}catch(e){window.gtMetric?.('tool_error');s.textContent=e.message==='range'?'頁碼格式錯誤，或超出文件頁數；請檢查後再試。':e.message==='duplicate'?'頁碼範圍不可重複。':errorText(e)}finally{input.disabled=$('ranges').disabled=$('split').disabled=false}}})();
