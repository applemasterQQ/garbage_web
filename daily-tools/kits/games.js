(()=>{
function add(d,t,s='',f){let a=document.createElement(t);a.textContent=s;d.append(a);if(t==='button'){a.type='button';a.onclick=f}return a}
function field(d,l,v,t='text'){let a=add(add(d,'label',l),'input');a.type=t;a.value=v;return a}
function tick(d,fn){fn();let h=setInterval(()=>d.isConnected?fn():clearInterval(h),1000)}

function names(v){return v.split(/[、,\n]/).map(x=>x.trim()).filter(Boolean)}
function score(d,mode){
 const n=field(d,'玩家（以逗號分開）','甲,乙,丙,丁')
 let area=add(d,'div')
 function start(){
 const list=names(n.value)
 area.replaceChildren()
 if(list.length<2||list.length>20||new Set(list).size!==list.length||mode===1&&list.length!==4){add(area,'p',mode===1?'請輸入四個不同名稱':'請填 2～20 個不同名稱');return}
 const history=[],scores=list.map(()=>0),v=add(area,'p'),p=add(area,'p')
 function show(){v.textContent=list.map((x,i)=>x+' '+scores[i]).join(' ｜ ');p.textContent='已記 '+history.length+' 局'}
 function record(diff){history.push(diff);diff.forEach((x,i)=>scores[i]+=x);show()}
 if(mode===1){
 function pick(label,items){let a=add(add(area,'label',label),'select');items.forEach(x=>add(a,'option',x));return a}
 const w=pick('胡牌',list),l=pick('支付',[...list,'自摸（其餘三人支付）']);l.selectedIndex=1
 let base=field(area,'底分',30,'number'),step=field(area,'每台分',10,'number'),count=field(area,'台數',2,'number')
 add(area,'button','記一局',()=>{let j=w.selectedIndex,k=l.selectedIndex
 if(j===k||[base,step,count].some(x=>!x.value||!Number.isInteger(+x.value)||+x.value<0))return p.textContent='請檢查台數與玩家'
 let a=+base.value+step.value*count.value;record(list.map((_,i)=>i===j?a*(k===4?3:1):k===4||i===k?-a:0))})
 }else{
 const boxes=list.map(x=>field(area,x,0,'number'))
 add(area,'button','加入本局分數',()=>{const diff=boxes.map(x=>+x.value);if(diff.some(x=>!Number.isSafeInteger(x))||mode===2&&diff.reduce((a,b)=>a+b,0)!==0)return p.textContent='請核對整數分數與總和';record(diff);boxes.forEach(x=>x.value=0)})}
 add(area,'button','復原上一局',()=>{history.pop()?.forEach((x,i)=>scores[i]-=x);show()});show()}
 add(d,'button','依名單重新開局（清除分數）',start);start()}
register([
{id:'pull-odds',title:'抽卡機率與保底預算',intro:'以固定機率、每抽獨立計算至少一次命中。保底另按指定抽數必得目標試算，未納入機率遞增或歪卡。',fields:[['每抽機率 %',1],['預計抽數',50],['保底抽數',100],['已累積未中抽數',30],['可用免費抽數',10],['每抽台幣',40]],calc:(p,n,k,m,f,c)=>{if(p>100||![n,k,m,f].every(Number.isInteger)||k<1||m>=k)return '請核對機率與保底進度';return '不含保底命中率 '+(100*(1-(1-p/100)**n)).toFixed(3)+'%'+(n>=k-m?'（含指定保底為 100%）':'')+'。保底還差 '+(k-m)+' 抽，扣免費額度最多需 '+(Math.max(0,k-m-f)*c).toFixed(2)+' 元'}},
{id:'game-rate',title:'遊戲課金匯率換算',intro:'以自填匯率換算台幣，含加贈點數及手續費。',fields:[['外幣售價',1000],['每單位外幣折台幣',0.21],['刷卡費率 %',1.5],['總點數',550]],calc:(a,b,c,d)=>{let t=a*b*(1+c/100);return b&&d?'台幣 '+t.toFixed(2)+' 元，每點約 '+(t/d).toFixed(3)+' 元':'請填匯率與點數'}},
{id:'game-clock',title:'遊戲每日任務重置倒數',intro:'輸入台灣時間的每日重置時刻，依本機時鐘更新。',mount(d){let a=field(d,'重置時間','05:00','time'),p=add(d,'p');tick(d,()=>{if(!a.value)return p.textContent='請填時間';let [h,m]=a.value.split(':').map(Number),s=(86400+h*3600+m*60-(Math.floor(Date.now()/1000)+28800)%86400)%86400;p.textContent='還有 '+Math.floor(s/3600)+' 時 '+Math.floor(s/60)%60+' 分 '+s%60+' 秒'})},links:[['時差換算','/extras/timezone-planner']]},
{id:'team-draw',title:'隨機隊伍分配',intro:'輸入玩家後洗牌，隊伍人數最多相差一人。',mount(d){let n=field(d,'玩家（逗號分隔）','甲,乙,丙,丁,戊,己'),b=field(d,'隊數',2,'number'),p=add(d,'pre');p.style.whiteSpace='pre-wrap';p.style.overflowWrap='anywhere';add(d,'button','隨機分隊',()=>{let a=names(n.value),k=+b.value;if(!Number.isInteger(k)||k<1||k>a.length)return p.textContent='隊數需介於 1 與玩家數之間';for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}let teams=Array.from({length:k},()=>[]);a.forEach((x,i)=>teams[i%k].push(x));p.textContent=teams.map((t,i)=>'第 '+(i+1)+' 隊｜'+t.join('、')).join('\n')})}},
{id:'dice-roll',title:'線上骰子',intro:'適合桌遊，支援 1～30 顆、每顆 2～100 面。',mount(d){let n=field(d,'顆數',2,'number'),m=field(d,'面數',6,'number'),p=add(d,'p');add(d,'button','擲骰',()=>{let a=+n.value,b=+m.value;if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<2||a>30||b>100)return p.textContent='請檢查顆數和面數';let x=Array.from({length:a},()=>1+Math.floor(Math.random()*b));p.textContent=x.join(' ＋ ')+' ＝ '+x.reduce((u,v)=>u+v)})}},
...['桌遊計分板','四人麻將台數記帳','撲克牌計分器'].map((title,i)=>({id:['board-score','mahjong-score','poker-score'][i],title,intro:['每局輸入各人增減分。','每家按底分加台數乘每台分計，未計連莊加成。','每局各玩家增減分合計須為零。'][i]+'離開頁面即清除。',mount:d=>score(d,i)})),
{id:'game-fps',title:'FPS 與螢幕更新率換算',intro:'比較理論畫格時間與刷新間隔，不含輸入延遲。',fields:[['遊戲 FPS',120],['螢幕 Hz',144]],calc:(a,b)=>a&&b?'每幀 '+(1000/a).toFixed(2)+' ms，每次刷新間隔 '+(1000/b).toFixed(2)+' ms':'請輸入正數'},
{id:'mouse-dpi',title:'滑鼠 DPI 靈敏度換算',intro:'同款遊戲、線性靈敏度、加速設定不變時，保持 DPI × 靈敏度相同。',fields:[['原 DPI',800],['原靈敏度',1.2],['新 DPI',1600]],calc:(a,b,c)=>a&&b&&c?'有效 DPI '+(a*b).toFixed(2)+'，新靈敏度 '+(a*b/c).toFixed(4):'請填入正數'}
])})()
