(()=>{
function add(d,t,s='',f){let a=document.createElement(t);a.textContent=s;d.append(a);if(t==='button'){a.type='button';a.onclick=f}return a}
function field(d,l,v,t='text'){let a=add(add(d,'label',l),'input');a.type=t;a.value=v;return a}
function tick(d,fn){fn();let h=setInterval(()=>d.isConnected?fn():clearInterval(h),1000)}

function board(d,mode){
 const msg=mode===2?null:field(d,'應援文字','一起唱到最後！'),bg=field(d,'背景顏色','#192852','color'),fg=msg&&field(d,'文字顏色','#ffdf70','color')
 const box=add(d,'div');box.style.cssText='display:grid;place-items:center;overflow:hidden;min-height:160px;width:100%'
 const line=add(box,'strong');line.style.cssText='display:block;white-space:pre;font-size:clamp(32px,9vw,120px);line-height:1.5'
 const render=()=>{box.style.background=bg.value;if(msg){line.style.color=fg.value;line.textContent=msg.value}}
 for(const a of [msg,bg,fg])if(a)a.oninput=render
 render()
 if(mode===0){
 add(d,'button','下載 PNG 手幅',()=>{let c=document.createElement('canvas');c.width=1800;c.height=450;let g=c.getContext('2d');g.fillStyle=bg.value;g.fillRect(0,0,1800,450);g.fillStyle=fg.value;g.font='bold 230px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(msg.value,900,225,1700);let a=document.createElement('a');a.download='banner.png';a.href=c.toDataURL();a.click()})
 }else{
 if(mode===1){let anim;add(d,'button','播放／暫停',()=>{if(!anim)anim=line.animate([{transform:'translateX(calc(50vw + 50%))'},{transform:'translateX(calc(-50vw - 50%))'}],{duration:7500,iterations:Infinity});else if(anim.playState==='running')anim.pause();else anim.play()})}
 const exit=()=>{if(document.fullscreenElement===box)document.exitFullscreen();box.style.position='';box.style.inset='';box.style.zIndex=''}
 box.onclick=exit
 add(d,'button','全螢幕（點畫面退出）',async()=>{try{await box.requestFullscreen()}catch{Object.assign(box.style,{position:'fixed',inset:'0',zIndex:'2147483647'})}})
 }}
register([
{id:'ticket-refund',title:'退票手續費',intro:'從售票頁查退票期限及費率，填入可退票面金額。固定費填整單合計，不判斷是否能退。',fields:[['票面總額',3800],['手續費率 %',10],['另收固定費',0]],calc:(a,b,c)=>b>100?'費率不可超過 100%':'手續費約 '+(a*b/100+c).toFixed(2)+' 元，預計退回 '+Math.max(0,a-a*b/100-c).toFixed(2)+' 元'},
{id:'ticket-clock',title:'搶票倒數與海外開賣時間',intro:'選開賣地當天的 UTC 時差（注意夏令時間），直接換算台灣時間。倒數使用本機時鐘。',mount(d){
 let a=field(d,'開賣地日期時間',new Date(Date.now()+86400000).toISOString().slice(0,11)+'12:00','datetime-local'),b=field(d,'開賣地 UTC 時差（日本 9、台灣 8）',9,'number'),p=add(d,'p')
 b.step='0.25';tick(d,()=>{let t=Date.parse(a.value+'Z')-Number(b.value)*3600000,s=Math.ceil((t-Date.now())/1000)
 p.textContent=!Number.isFinite(s)||!b.value||+b.value< -12||+b.value>14?'請確認時間與時差':'台灣 '+new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false})+' ｜'+(s<=0?'已到指定時間':'還有 '+Math.floor(s/86400)+' 天 '+Math.floor(s/3600)%24+' 時 '+Math.floor(s/60)%60+' 分 '+s%60+' 秒')})},links:[['更多時區','/extras/timezone-planner']]},
{id:'tour-cost',title:'演唱會旅費與年度追星開銷',intro:'以每人新台幣估算，年度場次以相同預算估計。',fields:[['票價',3200],['來回交通',1800],['每晚住宿',1200],['晚數',1],['餐飲與周邊',900],['全年場次',3],['全年其他支出',500]],calc:(a,b,c,n,e,f,g)=>{let t=a+b+c*n+e;return '單場 '+t+' 元，全年 '+(t*f+g)+' 元'}},
...['應援手幅產生器','手機應援跑馬燈','純色應援螢幕'].map((title,i)=>({id:['fan-banner','fan-scroll','fan-color'][i],title,intro:i?'請遵守場館規定，調低亮度並避免遮擋其他觀眾。':'建議輸入 4～8 個字，下載 1800 × 450 像素手幅。',mount:d=>board(d,i)})),
{id:'concert-list',title:'演唱會行李與日本抽票檢查',intro:'依官方入場公告核對證件姓名。若欄位指定フリガナ，可使用下方片假名工具。勾選只保留到離開本頁。',links:[['日本抽票姓名片假名轉換','/extras/kana-converter#names']],mount(d){let p=add(d,'p'),a=['票券或取票序號','核對實名與讀音欄','身分證件或護照','手機與行動電源','交通票與回程安排','雨具及耳塞','核對包袋尺寸與禁帶物品'].map(s=>field(d,s,'','checkbox'));d.onchange=()=>p.textContent='未完成 '+a.filter(x=>!x.checked).length+' 項';d.onchange()}}
])})()
