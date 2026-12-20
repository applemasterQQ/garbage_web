let pending
window.kitQR = {
 async toCanvas(text) {
  if(!text || new TextEncoder().encode(text).length>1500) throw Error('QR text length')
  if (!window.qrcode) {
   pending ||= new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src='/qr.js';s.onload=resolve;s.onerror=()=>{pending=null;reject(Error('QR unavailable'))}
    document.head.append(s)
   })
   await pending
  }
  const qr=window.qrcode(0,'M')
  const previous=window.qrcode.stringToBytes
  try{
   window.qrcode.stringToBytes=s=>Array.from(new TextEncoder().encode(s))
   qr.addData(text,'Byte')
   qr.make()
  }finally{window.qrcode.stringToBytes=previous}
  const c=document.createElement('canvas'),g=c.getContext('2d'),n=qr.getModuleCount()
  c.width=c.height=480
  const size=Math.floor(480/(n+8)),offset=Math.floor((480-n*size)/2)
  g.fillStyle='#fff';g.fillRect(0,0,480,480);g.fillStyle='#000'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))g.fillRect(offset+x*size,offset+y*size,size,size)
  return c
 }
}
