(()=>{
function add(d,t,s='',f){let a=document.createElement(t);a.textContent=s;d.append(a);if(t==='button'){a.type='button';a.onclick=f}return a}
function field(d,l,v,t='text'){let a=add(add(d,'label',l),'input');a.type=t;a.value=v;return a}
function tick(d,fn){fn();let h=setInterval(()=>d.isConnected?fn():clearInterval(h),1000)}

function gift(occasion,base){return {id:occasion==='婚禮'?'wedding-gift':'baby-gift',title:occasion+'紅包預算比較',intro:'自行填入親友間常見金額與預算。預填為示例，非市場行情或禮俗標準。',fields:[['每戶參考金額',base],['送禮戶數',1],['每戶額外心意',200],['可用總預算',4000]],calc:(a,b,c,d)=>{let t=(a+c)*b;return '每戶 '+(a+c)+' 元，共 '+t+' 元，'+(t>d?'超支 '+(t-d):'餘額 '+(d-t))+' 元'}}}
register([gift('婚禮',2200),
{id:'wedding-table',title:'婚宴桌數與婚禮總預算',intro:'依確認人數無條件進位，預備桌按全額估列。服務費僅計桌菜。',fields:[['出席人數',125],['每桌座位',10],['預備桌',1],['每桌餐費',16800],['服務費 %',10],['攝影、佈置與其他支出',80000]],calc:(a,b,c,d,e,f)=>{if(!b||![a,b,c].every(Number.isInteger))return '請確認座位與人數';let n=Math.ceil(a/b),t=(n+c)*d*(1+e/100);return '開席 '+n+' 桌，含備桌 '+(n+c)+' 桌，餐費約 '+Math.round(t)+' 元，總預算約 '+Math.round(t+f)+' 元'}},
{id:'wedding-seat',title:'婚宴座位表產生器',intro:'依輸入順序排位，將想同桌的親友寫在一起。姓名可用暱稱，一行一位。',fields:[['來賓','阿青\n阿紫\n小綠\n小藍\n小橙','textarea'],['每桌人數',4]],calc:(a,b)=>{if(!Number.isInteger(b)||b<1)return '每桌至少一位';let x=a.split('\n').map(s=>s.trim()).filter(Boolean);return x.map((s,i)=>i%b===0?'第 '+(i/b+1)+' 桌｜'+x.slice(i,i+b).join('、'):'').filter(Boolean).join('\n')||'請輸入來賓'}},
{id:'cake-count',title:'喜餅數量與訂購費',intro:'以收禮戶數為準，分開計算親友、同事與備用盒。',fields:[['親友戶數',35],['同事盒數',15],['預留盒數',3],['單盒金額',650]],calc:(a,b,c,p)=>'需 '+Math.ceil(a+b+c)+' 盒，共 '+Math.ceil(a+b+c)*p+' 元'},
gift('滿月',1200),
{id:'baby-box',title:'彌月禮物與配送預算',intro:'多盒寄同一地址時，另填實際包裹數。',fields:[['盒數',30],['每盒價格',380],['寄件數',12],['每件運費',140]],calc:(a,b,c,d)=>'禮盒 '+a*b+' 元，運費 '+c*d+' 元，合計 '+(a*b+c*d)+' 元'},
{id:'wedding-wish',title:'婚禮賀詞產生器',intro:'選擇語氣後複製給新人，亦可用來製作卡片。',fields:[['新人稱呼','小安與阿禾','text'],['語氣','溫暖',['溫暖','典雅','幽默']],['落款','老同學','text']],calc:(a,b,c)=>a+'，'+({溫暖:'願你們把平凡的日子，過成彼此最喜歡的模樣。新婚快樂！',典雅:'佳偶天成，琴瑟和鳴。敬祝百年好合，歲歲相知。',幽默:'祝兩位永遠有人分甜點，也永遠分得到最後一口！'})[b]+'\n'+c+' 敬賀',links:[['製作賀卡','/extras/holiday-cards']]},
{id:'invite-card',title:'電子喜帖產生器',intro:'製作直式 PNG，請私下傳給受邀親友。每欄建議 18 字內。',mount(d){
 let a=[['新人姓名','阿禾 ＆ 小安'],['日期','2027 年 5 月 1 日'],['時間','中午十二時'],['地點','春日花園'],['邀請語','想和你一起分享我們的好日子']].map(x=>field(d,...x))
 let c=add(d,'canvas');c.width=900;c.height=1200;c.style.cssText='width:100%;max-width:380px;display:block;margin:1rem auto'
 let g=c.getContext('2d');function draw(){g.fillStyle='#fff5e7';g.fillRect(0,0,900,1200);g.strokeStyle='#b68955';g.lineWidth=4;g.strokeRect(42,42,816,1116);g.textAlign='center';g.fillStyle='#952e40';g.font='50px serif';g.fillText('囍',450,200);a.forEach((e,i)=>{g.font=(i===0?'bold 85':'44')+'px serif';g.fillText(e.value,450,[410,620,710,800,1010][i],740)})}a.forEach(x=>x.oninput=draw);draw();add(d,'button','下載電子喜帖',()=>{let l=document.createElement('a');l.href=c.toDataURL();l.download='invitation.png';l.click()})
}},
{id:'anniversary',title:'結婚紀念日計算',intro:'從結婚日算起，當天為第 0 天。閏日結婚在平年以 2 月 28 日紀念。',fields:[['結婚日期','2020-02-29','date'],['計算至',new Date(Date.now()+28800000).toISOString().slice(0,10),'date']],calc:(a,b)=>{let d=new Date(a),e=new Date(b);if(!(e>=d))return '請確認日期順序';let m=d.getUTCMonth(),t=d.getUTCDate(),y=e.getUTCFullYear(),date=n=>Date.UTC(n,m,Math.min(t,new Date(Date.UTC(n,m+1,0)).getUTCDate())),r=y-d.getUTCFullYear()-(date(y)>e?1:0);return '滿 '+r+' 年，經過 '+(e-d)/86400000+' 天。下一次紀念日 '+new Date(date(y+(date(y)<=e?1:0))).toISOString().slice(0,10)}}
])})()
