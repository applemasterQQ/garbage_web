// Call only after explicit permission. No background tile fetches, libraries or persistent state.
;(()=>{
 const cleanups=new WeakMap()
 const element=(tag,style,text)=>{
   const e=document.createElement(tag)
   if(style)Object.assign(e.style,style)
   if(text!==undefined)e.textContent=text
   return e
 }
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 const base={boxSizing:'border-box',font:'inherit',fontWeight:'600',padding:'7px 12px',minHeight:'42px',width:'auto',margin:'0',background:'#fff',color:'#122348',border:'1px solid #a7b8c4',borderRadius:'12px',cursor:'pointer'}
 const btn=(title,fn)=>{
   const b=element('button',base,title)
   b.type='button';b.addEventListener('click',fn)
   return b
 }
 window.clearLocalMap=div=>{cleanups.get(div)?.();cleanups.delete(div)}
 window.showLocalMap=(div,rows)=>{
   cleanups.get(div)?.()
   div.replaceChildren()
   const points=rows.filter(r=>Number.isFinite(+r.lat)&&Number.isFinite(+r.lng)&&Math.abs(+r.lat)<=85&&Math.abs(+r.lng)<=180&&r.lat!=null&&r.lng!=null).slice(0,25).map(r=>({
     row:r,x:(+r.lng+180)/360,y:(1-Math.asinh(Math.tan(+r.lat*Math.PI/180))/Math.PI)/2
   }))
   if(!points.length){div.textContent='目前沒有可定位的地點。';return}
   let z=15,cx,cy,selected=0,initial=true,stopped=false
   const tools=element('div',{display:'flex',flexWrap:'wrap',gap:'6px',margin:'10px 0'})
   const view=element('div',{position:'relative',isolation:'isolate',overflow:'hidden',background:'#e6edec',borderRadius:'16px',width:'100%',height:'clamp(260px,50vh,420px)',padding:'0'})
   view.setAttribute('role','group')
   view.setAttribute('aria-label','地點地圖。使用方向鍵平移，按加減鍵縮放。')
   view.tabIndex=0
   const layer=element('div',{position:'absolute',inset:'0'})
   const markers=element('div',{position:'absolute',inset:'0'})
   const credit=element('a',{position:'absolute',bottom:'0',right:'0',zIndex:'3',padding:'3px 7px',background:'#fff',color:'#122348',font:'13px/18px system-ui',textDecoration:'underline'},'© OpenStreetMap contributors')
   credit.href='https://www.openstreetmap.org/copyright'
   credit.target='_blank';credit.rel='noopener'
   const warning=element('p',{margin:'8px 0',color:'#824300'},'部分底圖無法載入。仍可用下方選單查閱地點或開啟外部地圖。')
   warning.hidden=true;warning.setAttribute('role','status')
   const picker=element('select',{...base,width:'100%',maxWidth:'100%',margin:'10px 0'})
   picker.setAttribute('aria-label','選擇並置中地點')
   const details=element('div',{whiteSpace:'pre-line',overflowWrap:'anywhere',lineHeight:'1.6'})
   details.setAttribute('aria-live','polite')
   const open=element('a',{display:'inline-block',padding:'8px 0',textDecoration:'underline'},'在 OpenStreetMap 查看 ↗')
   open.target='_blank';open.rel='noopener'
   const scale=()=>256*2**z
   function update(){
     picker.selectedIndex=selected
     const r=points[selected].row
     details.textContent=[r.name,r.detail,r.time].filter(Boolean).join('\n')
     open.href='https://www.openstreetmap.org/?mlat='+Number(r.lat)+'&mlon='+Number(r.lng)+'#map=17/'+Number(r.lat)+'/'+Number(r.lng)
   }
   function choose(index){
     selected=index
     cx=points[index].x;cy=points[index].y
     update();render()
   }
   points.forEach((p,i)=>{
     const label=(i+1)+' · '+p.row.name
     picker.add(new Option(label,String(i)))
     const b=btn(String(i+1),()=>choose(i))
     b.title=label;b.setAttribute('aria-label',label)
     Object.assign(b.style,{position:'absolute',width:'34px',height:'34px',minHeight:'34px',borderRadius:'50%',border:'2px solid white',boxShadow:'0 2px 5px #0005',font:'bold 14px/1 system-ui',padding:'0',transform:'translate(-50%,-50%)',color:'#fff'})
     markers.append(b);p.marker=b
   })
   picker.onchange=()=>choose(picker.selectedIndex)
   function fit(){
     const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
     const dx=Math.max(...xs)-Math.min(...xs),dy=Math.max(...ys)-Math.min(...ys)
     cx=Math.min(...xs)+dx/2;cy=Math.min(...ys)+dy/2
     z=16
     while(z>2&&(dx*scale()>view.clientWidth-54||dy*scale()>view.clientHeight-92))z--
     cy+=12/scale()
   }
   const zoom=d=>{z=clamp(z+d,2,18);render()}
   const pan=(x,y)=>{cx+=x*view.clientWidth*.35/scale();cy+=y*view.clientHeight*.35/scale();render()}
   const minus=btn('縮小',()=>zoom(-1)),plus=btn('放大',()=>zoom(1))
   tools.append(minus,plus,btn('選取置中',()=>choose(selected)),btn('顯示全部',()=>{fit();render()}))
   const arrows=element('div',{display:'flex',gap:'5px',flexWrap:'wrap',marginTop:'8px'})
   const keys={'+':()=>zoom(1),'-':()=>zoom(-1)}
   for(const [dir,char,x,y] of [['Left','西',-1,0],['Up','北',0,-1],['Down','南',0,1],['Right','東',1,0]]){
     const fn=()=>pan(x,y);keys['Arrow'+dir]=fn
     arrows.append(btn('往'+char,fn))
   }
   view.onkeydown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||!Object.hasOwn(keys,e.key))return;e.preventDefault();keys[e.key]()}
   view.append(layer,markers,credit)
   div.append(tools,view,arrows,warning,picker,details,open)
   const visible=new Map()
   function render(){
     const w=view.clientWidth,h=view.clientHeight
     if(stopped||!w||!h||!view.isConnected)return
     if(initial){fit();initial=false}
     const size=scale()
     cx=clamp(cx,0,1);cy=clamp(cy,0,1)
     minus.disabled=z<=2;plus.disabled=z>=18
     const left=Math.round(cx*size-w/2),top=Math.round(cy*size-h/2)
     const used=new Set()
     for(let x=Math.max(0,Math.floor(left/256));x<2**z&&x*256<left+w;x++){
       for(let y=Math.max(0,Math.floor(top/256));y<2**z&&y*256<top+h;y++){
         const key=z+'/'+x+'/'+y
         used.add(key)
         let img=visible.get(key)
         if(!img){
           img=element('img',{position:'absolute',width:'256px',height:'256px',maxWidth:'none',borderRadius:'0',margin:'0',padding:'0'})
           img.alt='';img.referrerPolicy='strict-origin-when-cross-origin'
           img.onerror=()=>{if(visible.has(key)){warning.hidden=false;img.style.visibility='hidden'}}
           img.src='https://tile.openstreetmap.org/'+key+'.png'
           layer.append(img);visible.set(key,img)
         }
         img.style.left=x*256-left+'px';img.style.top=y*256-top+'px'
       }
     }
     for(const [key,img] of visible)if(!used.has(key)){img.remove();visible.delete(key)}
     warning.hidden=true
     for(const img of visible.values())if(img.style.visibility==='hidden')warning.hidden=false
     points.forEach((p,i)=>{
       const active=i===selected,x=p.x*size-left,y=p.y*size-top
       p.marker.hidden=x<0||y<0||x>w||y>h
       Object.assign(p.marker.style,{left:x+'px',top:y+'px',background:active?'#aa3c0b':'#173e88',zIndex:active?'2':'1'})
       p.marker.setAttribute('aria-pressed',String(active))
     })
   }
   update()
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(render):null
   observer?.observe(view)
   cleanups.set(div,()=>{stopped=true;observer?.disconnect()})
   render()
 }
})()
