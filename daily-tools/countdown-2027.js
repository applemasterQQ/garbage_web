;(()=>{
'use strict'
const get=id=>document.getElementById(id)

const stage=get('stage'),digits=get('digits'),boxes=digits.querySelectorAll('b'),final=get('final'),demo=get('demo')
const pad=n=>String(n).padStart(2,'0')
const picker=get('zone')
const cities=new Map(Object.entries({
 'Asia/Taipei':'台北','Asia/Tokyo':'東京','Asia/Seoul':'首爾','Asia/Hong_Kong':'香港',
 'Asia/Singapore':'新加坡','Asia/Bangkok':'曼谷','Asia/Ho_Chi_Minh':'胡志明市','Asia/Kathmandu':'加德滿都',
 'Asia/Kolkata':'新德里','Asia/Dubai':'杜拜','Pacific/Auckland':'奧克蘭','Australia/Sydney':'雪梨',
 'Europe/London':'倫敦','Europe/Paris':'巴黎','Europe/Berlin':'柏林','America/New_York':'紐約',
 'America/Los_Angeles':'洛杉磯','America/Toronto':'多倫多','America/Vancouver':'溫哥華','Pacific/Honolulu':'檀香山','UTC':'UTC'
}))
let target,time,zone,label
function localZone(){return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}
function addZone(id){
  if(!cities.has(id))cities.set(id,id.replaceAll('_',' '))
}
function setup(){
  addZone(localZone())
  const shared=new URLSearchParams(location.search).get('tz')
  if(shared&&/^[A-Za-z0-9_+\/-]{1,64}$/.test(shared)){
    try{new Intl.DateTimeFormat('en',{timeZone:shared});addZone(shared)}catch{}
  }
  for(const [id,name] of cities)picker.add(new Option(name,id))
  if(cities.has(shared))picker.value=shared
  configure()
}
function configure(){
  zone=picker.value||localZone()
  addZone(zone)
  label=cities.get(zone)
  picker.options[0].textContent='裝置時區 · '+cities.get(localZone())
  time=new Intl.DateTimeFormat('zh-TW',{timeZone:zone,hourCycle:'h23',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})
  // Resolve the offset at New Year, including summer time in the southern hemisphere.
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'})
  const midnight=Date.UTC(2027,0,1)
  target=midnight
  for(let i=0;i<3;i++){
    const d=Object.fromEntries(parts.formatToParts(target).map(x=>[x.type,Number(x.value)]))
    const delta=midnight-Date.UTC(d.year,d.month-1,d.day,d.hour,d.minute,d.second)
    if(!delta)break
    target+=delta
  }
  rehearsal=0;lastState='';prevSecond=undefined
  put(get('notice'),'')
  tick()
}
picker.onchange=e=>{
  const link=new URL(location.href)
  if(picker.value)link.searchParams.set('tz',picker.value)
  else link.searchParams.delete('tz')
  try{history.replaceState(null,'',link)}catch{}
  configure()
  if(e?.isTrusted)window.gtMetric?.('tool_complete')
}
function resume(){
  if(!picker.value&&zone!==localZone())configure()
  else tick()
}
let rehearsal=0,timeout,lastState='',prevSecond
function put(el,value){if(el.textContent!==value)el.textContent=value}
function tick(){
  clearTimeout(timeout)
  const now=Date.now(),real=target-now
  if(rehearsal&&(now>=rehearsal+5000||(real<=10000&&real>=-15000)))rehearsal=0
  const left=(rehearsal||target)-now
  const sec=Math.max(0,Math.ceil(left/1000))
  const end=!sec,large=sec<=10
  const locked=real<=10000&&real>=-15000
  demo.disabled=locked
  put(demo,rehearsal?'結束預演':'預演 10 秒')
  put(get('mode'),rehearsal?'預演中 · 非正式時間':'')
  put(get('clock'),label+'現在　'+time.format(now))
  const state=(rehearsal?'demo':'live')+(end?'end':large?'last':'normal')
  if(state!==lastState){
    lastState=state
    digits.hidden=large
    final.hidden=!large
    stage.classList.toggle('wish',end)
    put(get('heading').lastChild,end?' 元旦':' 跨年倒數')
    put(get('target'),end?label+'已迎來 2027 年':'2027 年 1 月 1 日　00:00:00')
    if(rehearsal&&end)put(get('target'),'煙火預演 · 即將回到實際時間')
    if(end&&left>-12000)celebrate()
    else stop()
  }
  if(sec!==prevSecond||end){
    if(large)put(final,end?'新年快樂！':String(sec))
    else [Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].forEach((v,i)=>put(boxes[i],pad(v)))
    prevSecond=sec
  }
  timeout=setTimeout(tick,Math.max(20,Math.min(1000-now%1000,((left%1000)+1000)%1000||1000)+4))
}
demo.onclick=()=>{rehearsal=rehearsal?0:Date.now()+10000;tick()}
document.addEventListener('visibilitychange',resume)
window.addEventListener('pageshow',resume)
const screen=get('screen')
function sync(){put(screen.querySelector('span'),document.fullscreenElement||stage.classList.contains('full')?'退出滿版':'全螢幕')}
screen.onclick=async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(stage.classList.contains('full'))stage.classList.remove('full')
  else try{await stage.requestFullscreen()}catch{stage.classList.add('full')}
  sync()
}
document.addEventListener('fullscreenchange',sync)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stage.classList.remove('full');sync()}})
get('share').onclick=async()=>{
  const url='https://garbagetools.com/countdown-2027?tz='+encodeURIComponent(zone)
  const msg=get('notice')
  try{
    if(navigator.share)await navigator.share({title:'2027 '+label+'跨年倒數',url})
    else{await navigator.clipboard.writeText(url);put(msg,'已複製倒數網址')}
  }catch(e){if(e.name!=='AbortError')put(msg,url)}
}
const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,frame,start
function scene(){
  let seed=2027
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  ctx.clearRect(0,0,w,h)
  function rect(x,y,a,b,color){ctx.fillStyle=color;ctx.fillRect(x,y,a,b)}
  for(let i=0;i<w*.24;i++){
    const x=rand()*w,y=rand()*h*.9,r=rand()
    if(y<h*.8&&y>h*.12&&Math.abs(x-w/2)<Math.min(255,w*.36))continue
    rect(x,y,1+r,1+r,'#fff9')
    if(r>.93){rect(x-3,y,8,1,'#ffdf96');rect(x,y-3,1,8,'#ffdf96')}
  }
  for(const color of ['#252952','#101b3e','#081330']){
    for(let x=0;x<w;){
      const a=12+rand()*34,b=h*(.025+rand()*.085)*(color==='#081330'?.6:1)
      rect(x,h-b,a+1,b+1,color)
      for(let i=x+4;i<x+a-3;i+=6)for(let j=h-b+5;j<h;j+=8)if(rand()<.31)rect(i,j,2,3,rand()<.5?'#ffcb7880':'#9be7ff66')
      x+=a
    }
  }
  const x=w*.78,u=Math.min(h/630,1.7)
  ctx.save();ctx.translate(x,h);ctx.scale(u,u)
  rect(-11,-100,22,100,'#071832')
  rect(-1,-150,2,45,'#ffc66f')
  rect(-4,-128,8,26,'#163756')
  for(let k=0;k<8;k++){
    const y=-114+k*11
    ctx.fillStyle='#0b2548';ctx.beginPath();ctx.moveTo(-14,y);ctx.lineTo(14,y);ctx.lineTo(10,y+12);ctx.lineTo(-10,y+12);ctx.fill()
    rect(-13,y,26,1.5,'#8bf5dd')
    rect(-6,y+4,12,1,'#fadc87')
  }
  rect(-2,-151,4,3,'#ff937e')
  ctx.restore()
}
function resize(){
  const d=Math.min(2,devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  scene()
}
function stop(){cancelAnimationFrame(frame);scene()}
function celebrate(){
  stop()
  if(reduced.matches)return
  start=performance.now()
  function draw(t){
    const dt=(t-start)/1000
    scene()
    if(dt>8||reduced.matches)return
    for(let i=0;i<14;i++){
      const age=dt-i*.46
      if(age<0||age>1.45)continue
      const x=w*([.17,.82,.28,.71][i%4]),y=h*(.17+(i*7%12)*.054)
      ctx.globalAlpha=1-age/1.45
      ctx.strokeStyle=['#ffcf71','#a0ffea','#ffa2be'][i%3]
      ctx.lineWidth=2
      for(let n=0;n<40;n++){
        const angle=Math.PI*n/20+i,r=Math.min(w*.23,154)*(1-Math.exp(-age*2.7))*(n%2?.72:1)
        ctx.beginPath()
        ctx.moveTo(x+Math.cos(angle)*r,y+Math.sin(angle)*r+age*age*36)
        ctx.lineTo(x+Math.cos(angle)*r*.88,y+Math.sin(angle)*r*.88+age*age*31);ctx.stroke()
      }
      ctx.globalAlpha=1
    }
    frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
}
new ResizeObserver(resize).observe(stage)
resize();setup()
})()
