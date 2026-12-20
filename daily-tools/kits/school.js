(()=>{
const list=['名單（每行一人）','小美\n小安\n小華\n小文\n阿凱','textarea']
function shuffle(s){const a=s.split(/\n/).map(x=>x.trim()).filter(Boolean);for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
register([
{id:'gpa',title:'台大、師大與自訂績點 GPA',intro:'每行填「等第 學分」或「績點 學分」。預設兩校共用常見等第，特殊成績或其他學校請改填校方績點，免計科目勿填。',fields:[['課程','A+ 3\nB 2\n3.7 1','textarea']],calc:s=>{let f=0,t=0;for(const l of s.trim().split(/\n/)){const [g,w]=l.trim().split(/\s+/),v=({'A+':4.3,A:4,'A-':3.7,'B+':3.3,B:3,'B-':2.7,'C+':2.3,C:2,'C-':1.7,F:0})[g.toUpperCase()]??Number(g);if(!(w>0&&v>=0&&v<=5))return '請確認等第、績點與學分';f+=v*w;t+=Number(w)}return t+' 學分，GPA '+(f/t).toFixed(2)},links:[['台大對照表','https://webpageprod-ws.ntu.edu.tw/Download.ashx?icon=.pdf&n=MDItMDA3LnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvODUzL3JlbGZpbGUvNTAyNzAvNTI4NTIvMDItMDA3LnBkZg%3D%3D#page=3'],['師大對照表','https://www.aa.ntnu.edu.tw/uploads/asset/data/673d50f1843f75a255a77805/%E7%AD%89%E7%AC%AC%E8%88%87%E7%99%BE%E5%88%86%E5%88%B6%E5%96%AE%E7%A7%91%E6%88%90%E7%B8%BE%E5%B0%8D%E7%85%A7%E8%A1%A8.pdf']]},
{id:'final',title:'期末考要考幾分',intro:'平時與期末兩部分加權，以整數分保守估算。',fields:[['平時平均',72],['期末占比 %',40],['目標總分',60]],calc:(a,b,c)=>{let x=Math.ceil((100*c-a*(100-b))/b-1e-9);return !b||b>100||a>100||c>100?'請確認百分比與分數':x>100?'滿分仍不足':'至少 '+Math.max(0,x)+' 分'}},
{id:'scores',title:'學期成績加權',intro:'每行分數與權重，以空白隔開。權重可用學分或比例。',fields:[['分數 權重','85 3\n90 2','textarea']],calc:s=>{let f=0,t=0;for(const l of s.trim().split(/\n/)){const [a,b]=l.trim().split(/\s+/).map(Number);if(!(b>0&&a>=0&&a<=100))return '請確認分數與權重';f+=a*b;t+=b}return '加權平均 '+(f/t).toFixed(2)}},
{id:'credits',title:'畢業學分缺口',intro:'每行輸入類別、最低學分、已修學分。勿重複計入，另查必修科目與其他門檻。',fields:[['畢業總學分',128],['類別 最低 已修','必修 60 52\n選修 40 42\n通識 20 18','textarea']],calc:(a,s)=>{let t=0,u=0,r=[];for(const l of s.trim().split(/\n/)){let [k,b,c]=l.trim().split(/\s+/);if(!(b>=0&&c>=0))return '請核對格式';let x=Math.max(0,b-c);u+=x;t+=+c;r.push(k+' 尚缺 '+x)}return r.join('\n')+'\n至少再修 '+Math.max(u,a-t)+' 學分'}},
{id:'loan',title:'學貸還款月付',intro:'依自行輸入的固定年利率本息平均攤還，不含補貼或寬限。預設為示例。',fields:[['本金',300000],['年利率 %',2],['期數（月）',96]],calc:(a,r,m)=>{if(!m||!Number.isInteger(m))return '請填正整數期數';r/=1200;let x=r?a*r/(-Math.expm1(-m*Math.log1p(r))):a/m;return '月付約 '+Math.round(x)+' 元，總利息約 '+Math.round(x*m-a)+' 元'}},
...['學測','國中會考','四技二專統測'].map((k,i)=>({id:['gsat','cap','tcte'][i],title:k+'倒數',intro:'預填台灣 116 年首日，依簡章調整，按台北日期計算。',fields:[['考試日期',['2027-01-22','2027-05-15','2027-04-24'][i],'date']],calc:d=>{const t=(Date.parse(d)-Date.parse(new Date(Date.now()+28800000).toISOString().slice(0,10)))/86400000;return !Number.isFinite(t)?'請選日期':t>0?'還有 '+t+' 天':t===0?'今天考試':'日期已過'},links:[['考試資訊',['https://www.ceec.edu.tw/','https://school.tc.edu.tw/open-message/064336/view-news/14723','https://www.tcte.edu.tw/'][i]],['讀書安排','/extras/study-planner']]})),
...['隨機分組','班級座位表','抽籤輪盤','課堂倒數計時'].map((title,i)=>({id:['groups','seats','spin','timer'][i],title,intro:i===3?'倒數期間請保持頁面開啟。':'每行一個名字，資料僅在此頁使用。',mount:d=>{
d.innerHTML=(i===3?'':'<textarea aria-label="班級名單">'+list[1]+'</textarea>')+(i===2?'':'<label>'+['組數','每列人數','','秒數'][i]+'<input type="number" min="1" value="'+[2,3,0,60][i]+'"></label>')+'<button type="button">'+['重新分組','排座位','轉動輪盤','開始或重設'][i]+'</button><p role="status" style="white-space:pre-wrap"></p>'
const p=d.lastChild,b=p.previousSibling;let timer
if(i===2)p.style.cssText='border-radius:50%;background:conic-gradient(#bdf,#fea,#bfa,#bdf);color:#123;width:180px;height:180px;display:grid;place-items:center;text-align:center;overflow-wrap:anywhere'
b.onclick=()=>{clearInterval(timer);const a=i===3?[]:shuffle(d.firstChild.value),n=i===2?1:Number(d.querySelector('input').value)
if(!Number.isInteger(n)||n<1||n>86400||i!==3&&!a.length||i===0&&n>a.length){p.textContent='請檢查名單與數量';return}
if(i===0)p.textContent=Array.from({length:n},(_,j)=>'第 '+(j+1)+' 組　'+a.filter((_,k)=>k%n===j).join('、')).join('\n')
if(i===1)p.textContent='前方講台\n'+Array.from({length:Math.ceil(a.length/n)},(_,j)=>a.slice(j*n,j*n+n).join(' ｜ ')).join('\n')
if(i===2){p.textContent=a[0];p.animate?.([{transform:'rotate(-720deg)'},{transform:'rotate(0)'}],850)}
if(i===3){let end=Date.now()+1000*n;p.textContent=n+' 秒';timer=setInterval(()=>{let t=Math.ceil((end-Date.now())/1000);if(t<=0)clearInterval(timer);p.textContent=t<=0?'時間到':t+' 秒'},200)}
}}}))
])
})()
