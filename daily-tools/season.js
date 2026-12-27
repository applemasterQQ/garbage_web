const f=document.querySelector('#season'),o=document.querySelector('#answer'),b=f.querySelector('button'),names=f.querySelector('textarea')
let people=[],order=[],i=0,shown=false
function resetDraw(){people=[];order=[];i=0;shown=false;if(names){names.readOnly=false;b.textContent='開始抽籤'}o.textContent=''}
f.onreset=resetDraw
f.oninput=()=>o.textContent=''
f.onsubmit=e=>{
 e.preventDefault()
 if(names){
 if(!order.length){
 let arr=names.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 if(arr.length<2||new Set(arr).size!==arr.length){o.textContent='請輸入至少兩位不同暱稱，重名請加編號。';window.gtMetric?.('tool_error');return}
 people=arr;order=arr.slice()
 for(let j=order.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[k],order[j]]=[order[j],order[k]]}
 names.readOnly=true
 }else if(!shown){o.textContent=people[i]+'，請送給 '+order[(order.indexOf(people[i])+1)%order.length];shown=true;b.textContent='隱藏並換人';return}
 else {shown=false;i++}
 if(i===order.length){resetDraw();o.textContent='全部完成，配對已清除。';window.gtMetric?.('tool_complete');return}
 o.textContent='請交給 '+people[i]+'（'+(i+1)+' / '+order.length+'）';b.textContent='查看我的對象';return
 }
 let [a,x,y,z,w]=Array.from(f.querySelectorAll('input,select'),el=>el.tagName==='SELECT'?el.selectedIndex:el.type==='number'?el.valueAsNumber:el.value)
 let valid=true
 if(f.dataset.id==='spring-rail'){
 let start=x?2:1
 valid=a>='2027-02-0'+start&&a<='2027-02-11'
 o.textContent=!valid?'不在這條路線的春節預售範圍，請查下方官方時程。':a+' 搭車｜2027 年 1 月 '+['4 日 00:00','5 日 00:00','5 日'][x]+' 開賣（台灣時間）'
 }else if(f.dataset.id==='midnight-trip'){
 let t=new Date(Date.parse(a+'Z')-(x+y+z)*60000)
 o.textContent='最晚 '+t.toISOString().slice(0,16).replace('T',' ')+' 離場，合計預留 '+(x+y+z)+' 分鐘'
 }else{
 let n=Math.ceil((a+x/2)/y),total=n*z+w
 valid=!!n
 o.textContent=n?'訂 '+n+' 套，共 '+(n*y)+' 人份｜總價 NT$'+total.toLocaleString('zh-TW')+'，每人約 '+Math.round(total/(a+x))+' 元':'請填入用餐人數'
 }
 if(e.submitter)window.gtMetric?.(valid?'tool_complete':'tool_error')
}
if(!names)f.requestSubmit()