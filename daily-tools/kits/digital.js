(()=>{
function add(d,t,s='',f){let a=document.createElement(t);a.textContent=s;d.append(a);if(t==='button'){a.type='button';a.onclick=f}return a}
function field(d,l,v,t='text'){let a=add(add(d,'label',l),'input');a.type=t;a.value=v;return a}
function tick(d,fn){fn();let h=setInterval(()=>d.isConnected?fn():clearInterval(h),1000)}

function download(canvas,name){
 canvas.toBlob(blob=>{
  if(!blob)return
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob);link.download=name+'.png';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 },'image/png')
}
function photo(d,mark){
 const picker=field(d,'選擇 PNG、JPEG 或 WebP（20 MB 內）','','file')
 picker.accept='image/jpeg,image/png,image/webp'
 const msg=mark&&field(d,'斜線浮水印文字','僅供本次申請使用')
 if(msg)msg.maxLength=42
 const p=add(d,'p'),c=add(d,'canvas');c.style.cssText='display:block;width:100%;max-width:480px;margin:1rem auto'
 const g=c.getContext('2d')
 let pic=null,serial=0
 const save=add(d,'button','另存 PNG',()=>{if(pic&&(!msg||msg.value.trim()))download(c,mark?'watermarked':'clean')})
 function clear(){serial++;if(pic)pic.close();pic=null;c.width=1;c.height=1;c.hidden=true;c.style.display='none';save.disabled=true;p.textContent=''}
 add(d,'button','清除照片',()=>{picker.value='';clear()});clear()
 function draw(){
 if(!pic)return
 const w=c.width,h=c.height
 g.clearRect(0,0,w,h);g.drawImage(pic,0,0,w,h)
 save.disabled=!!msg&&!msg.value.trim()
 p.textContent=save.disabled?'請填浮水印文字。':'輸出尺寸 '+w+' × '+h+' 像素。請先檢查預覽。'
 if(!msg)return
 const size=Math.max(1,Math.max(w,h)/28),radius=Math.hypot(w,h)
 g.save();g.translate(w/2,h/2);g.rotate(-Math.PI/6);g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(20,35,60,.42)';g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=size*.08
 for(let x=-radius;x<=radius;x+=radius/2)for(let y=-radius;y<=radius;y+=radius/8){g.strokeText(msg.value,x,y,radius*.45);g.fillText(msg.value,x,y,radius*.45)}
 g.restore()
 }
 picker.onchange=async()=>{
 clear()
 const f=picker.files[0],n=serial
 if(!f)return
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20000000){p.textContent='請使用 20 MB 內的 JPEG、PNG 或 WebP。';return}
 try{
 const image=await createImageBitmap(f)
 if(n!==serial){image.close();return}
 if(image.width*image.height>48000000){image.close();p.textContent='圖片上限為 4800 萬像素。';return}
 pic=image
 const ratio=Math.min(1,4096/Math.max(pic.width,pic.height),Math.sqrt(12000000/(pic.width*pic.height)))
 c.width=Math.max(1,Math.round(pic.width*ratio));c.height=Math.max(1,Math.round(pic.height*ratio));c.hidden=false;c.style.display='block';draw()
 }catch{if(n===serial){clear();p.textContent='無法讀取。請先轉為較小的 JPEG 再試。'}}
 }
 if(msg)msg.oninput=draw
}
function dates(s,mode){
 const roc=mode==='民國轉西元'
 return s.replace(/\r/g,'').split('\n').map(line=>line.split('\t').map(cell=>{
 let v=cell.trim().replace(/[０-９]/g,x=>String.fromCharCode(x.charCodeAt(0)-65248))
 if(!v)return ''
 const m=v.match(/^(民國)?(\d{1,4})[年./-](\d{1,2})[月./-](\d{1,2})日?$/)
 if(!m||(!roc&&m[1])||(roc&&m[2].length>3))return '格式錯誤'
 const y=+m[2]+(roc?1911:0),month=+m[3],day=+m[4],d=new Date(Date.UTC(y,month-1,day))
 if(y<1912||y>2910||d.getUTCFullYear()!==y||d.getUTCMonth()!==month-1||d.getUTCDate()!==day)return '日期無效'
 return (roc?y:y-1911)+'/'+String(month).padStart(2,'0')+'/'+String(day).padStart(2,'0')
 }).join('\t')).join('\n')
}
function kana(s,m){
 const text=s.replace(/[ｦ-ﾟ｡-･]+/g,x=>x.normalize('NFKC')).replace(/[ぁ-ヿ\u3099\u309a]+/g,x=>x.normalize('NFC'))
 return m==='轉平假名'?text.replace(/[ァ-ヶヽヾ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96)):m==='轉片假名'?text.replace(/[ぁ-ゖゝゞ]/g,x=>String.fromCharCode(x.charCodeAt(0)+96)):text
}
register([
...['圖片與證件斜線浮水印','移除照片 EXIF 與定位資訊'].map((title,i)=>({id:i?'image-clean':'image-mark',title,intro:'本機重新繪製成靜態 PNG，不附帶原檔 EXIF，不上傳照片。長邊上限 4096 像素、總像素上限 1,200 萬。'+(i?'畫面中的地址、人臉仍會保留。':'請先遮蔽不必要的個資，浮水印不能防止所有盜用。'),mount:d=>photo(d,!i),links:[['另做圖片縮放或轉檔','/extras/image-studio']]})),
{id:'excel-date',title:'Excel 民國日期批次轉西元',intro:'從試算表貼上日期，可保留換行與欄位定位字元。支援民國 1～999 年與對應西元年。貼回前將儲存格設成文字，避免 Excel 自動變更格式。',fields:[['日期清單','115/12/31\n民國113年2月29日','textarea'],['方向','民國轉西元',['民國轉西元','西元轉民國']]],calc:dates,links:[['民國西元年份換算','/extras/roc-year']]},
{id:'download-time',title:'檔案下載與上傳時間計算',intro:'以十進位換算，1 GB 等於 1,000 MB。每秒 MB 為 Mbps 除以 8，再按可用比例調整。',fields:[['檔案大小',2],['單位','GB',['GB','MB','TB']],['實測或標稱速度 Mbps',100],['可用比例 %',85]],calc:(s,u,v,r)=>{let rate=v*r/800,t=Math.ceil(s*({GB:1000,MB:1,TB:1e6})[u]/rate);return !v||!r||r>100||!Number.isSafeInteger(t)?'請確認速度與可用比例。':'估計 '+rate.toFixed(3)+' MB/s，需 '+Math.floor(t/3600)+' 小時 '+Math.floor(t/60)%60+' 分 '+t%60+' 秒'}},
{id:'kana-batch',title:'整批日文平假名與片假名統一',intro:'逐行保留漢字與英數，將半形日文轉為全形，再轉換常用假名及濁音。不推測漢字讀音，無對應字形的特殊假名保留。',fields:[['貼上多行日文','ｶﾞﾗｽ\nさくら\nホテル A12','textarea'],['統一格式','轉平假名',['轉平假名','轉片假名','只統一日文寬度']]],calc:kana,links:[['姓名轉片假名','/extras/kana-converter#names']]},
{id:'wifi-share',title:'Wi-Fi 分享 QR Code',intro:'僅供有權分享的訪客網路使用。網路名稱與密碼在瀏覽器中編碼，圖檔可直接讀出密碼。請勿公開張貼私人網路的圖檔。',mount(d){
 const id=field(d,'Wi-Fi 名稱（SSID）',''),pass=field(d,'密碼','','password'),type=add(add(d,'label','安全性'),'select')
 id.autocomplete='off';pass.autocomplete='new-password'
 for(let name of ['WPA / WPA2 個人','開放網路'])add(type,'option',name)
 const status=add(d,'p'),out=add(d,'div')
 const encode=s=>s.replace(/[\\;,:"]/g,x=>'\\'+x)
 let req=0
 const clear=()=>{req++;out.replaceChildren();status.textContent=''}
 type.onchange=()=>{clear();pass.value='';pass.disabled=type.selectedIndex===1}
 id.oninput=pass.oninput=clear
 add(d,'button','產生分享碼',async()=>{
 clear();let n=req
 if(!id.value||new TextEncoder().encode(id.value).length>32||(!pass.disabled&&!pass.value)){status.textContent='請確認名稱在 32 位元組以內，並填寫所需密碼。';return}
 try{
 const q=window.kitQR
 if(n!==req)return
 const data='WIFI:T:'+(pass.disabled?'nopass':'WPA')+';S:'+encode(id.value)+';'+(pass.disabled?'':'P:'+encode(pass.value)+';')+';'
 const c=await q.toCanvas(data)
 if(n!==req)return
 c.style.maxWidth='100%';out.append(c);add(out,'button','下載分享碼',()=>download(c,'wifi'))
 }catch{if(n===req)status.textContent='無法產生，請檢查輸入長度或重新開啟頁面。'}
 })
 add(d,'button','清除名稱、密碼及圖片',()=>{clear();pass.value=id.value=''})
}}
])})()
