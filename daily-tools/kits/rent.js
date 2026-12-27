(()=>{
const n=x=>Math.round(x).toLocaleString('zh-TW')+' 元'
register([
{id:'deposit',title:'押金與入住預算',intro:'列出簽約前要準備的現金，押金另列。',fields:[['每月租金',16000],['約定押金月數',2],['預付租金月數',1],['仲介與搬家費',5000]],calc:(r,d,m,f)=>'押金 '+n(r*d)+'\n入住共備 '+n(r*(d+m)+f)},
{id:'exit',title:'提前解約結算',intro:'依雙方議定條件估計，不判定扣款是否合法。',fields:[['已付押金',32000],['月租',16000],['約定違約金月數',1],['未繳帳款',800],['預付應退租金',0]],calc:(d,r,m,f,p)=>{let s=d+p-r*m-f;return '違約金 '+n(r*m)+'\n'+(s>=0?'可退 ':'尚欠 ')+n(Math.abs(s))}},
{id:'checkout',title:'退租點交清單與照片 PDF',intro:'照片僅在此頁顯示，列印時選另存 PDF。離開前請保存，勿拍到證件。',mount:d=>{
for(let item of ['牆面與地板','水電表與讀數','家具家電測試','清潔與垃圾','鑰匙及門禁卡','租金、水電與押金結清']){
const l=document.createElement('div')
l.innerHTML='<label><input type="checkbox"> '+item+'</label><textarea aria-label="'+item+'備註" placeholder="記錄現況、日期與雙方確認內容"></textarea><p style="white-space:pre-wrap" hidden></p><input aria-label="'+item+'照片" type="file" accept="image/*" multiple><div></div>'
const f=l.querySelector('[type=file]')
f.onchange=()=>{l.lastChild.replaceChildren();if(f.files.length>4||Array.from(f.files).reduce((t,x)=>t+x.size,0)>24000000){l.lastChild.textContent="每項最多 4 張、合計 24 MB";return}for(const file of f.files){const img=new Image();img.alt=item;img.style.cssText='max-width:100%;max-height:240px';img.onload=()=>URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(file);l.lastChild.append(img)}}
d.append(l)}
const b=document.createElement('button');b.textContent='列印點交紀錄 / PDF';b.onclick=()=>{const w=window.open('','_blank');if(!w){b.textContent='請允許開啟列印視窗後重試';return}const doc=w.document;doc.title='退租點交紀錄';for(const l of d.querySelectorAll('textarea')){const h=doc.createElement('h3'),p=doc.createElement('p');h.textContent=(l.parentNode.querySelector('input').checked?'☑ ':'☐ ')+l.previousSibling.textContent;p.style.whiteSpace='pre-wrap';p.textContent=l.value;doc.body.append(h,p);for(const i of l.parentNode.querySelectorAll('img')){const c=doc.createElement('canvas');c.width=320;c.height=i.naturalWidth?320*i.naturalHeight/i.naturalWidth:0;if(c.height){c.getContext('2d').drawImage(i,0,0,c.width,c.height);doc.body.append(c)}}}w.print()};d.append(b)}},
{id:'meter',title:'租屋電表讀數試算',intro:'按帳單提供的每度單價估算，電表重設時請分段計。',fields:[['上期讀數',1710],['本期讀數',1900],['每度單價（元）',3.2]],calc:(a,b,c)=>b<a?'讀數倒退，請確認電表。':(b-a).toFixed(2)+' 度，電費 '+n((b-a)*c)},
{id:'share',title:'室友水電費分攤',intro:'每人輸入一個住宿天數，依人日比例分配整元，尾差按累計額處理。',fields:[['水電費合計',1550],['天數（逗號分隔）','30,20,15','text']],calc:(f,s)=>{const a=s.trim().split(/[，,\s]+/).map(Number),t=a.reduce((x,y)=>x+y,0);if(!t||a.some(x=>!Number.isInteger(x)||x<0))return '請輸入有效的住宿天數';let c=0;return a.map((x,i)=>'室友 '+(i+1)+'：'+n(Math.round((c+=x)*f/t)-Math.round((c-x)*f/t))).join('\n')}},
{id:'move',title:'搬家報價拆解',intro:'以下是假設單價，請改填搬家公司的報價。',fields:[['起步費',1500],['公里數',10],['每公里',40],['兩地需爬樓層總數',3],['每層費用',200],['大型家具件數',2],['每件加價',300]],calc:(a,b,c,d,e,f,g)=>'里程 '+n(b*c)+'，樓層 '+n(d*e)+'，家具 '+n(f*g)+'\n合計 '+n(a+b*c+d*e+f*g)},
{id:'subsidy',title:'115 年中央租金補貼所得初篩',intro:'台灣 2026 年一般戶，依租屋地比較每人月均所得。特殊加碼門檻、家庭成員與住宅資格請查官方，非核定結果。',fields:[['租屋地','臺北市',['臺北市','新北市','桃園市','臺中市','其他']],['家庭年度所得合計',600000],['家庭成員人數',2],['其他地區請填官方每人月門檻',0]],calc:(c,a,b,t)=>{let m=({'臺北市':61137,'新北市':50700,'桃園市':50304,'臺中市':48231})[c]||t;return b>0&&Number.isInteger(b)&&m?'每人每月約 '+n(a/b/12)+'，'+(a/b/12<m?'低於':'達到或超過')+'一般門檻 '+n(m):'請確認人數及當地門檻'},links:[['政府申請資格','https://www.gov.tw/News_Content_37_561179?projectId=Q1VTMDE0Mg%3D%3D'],['115 年申請書與門檻表','https://www.planning.ntpc.gov.tw/userfiles/1090400/files/115%E5%B9%B4%E5%BA%A6%E7%A7%9F%E9%87%91%E8%A3%9C%E8%B2%BC%E7%94%B3%E8%AB%8B%E6%9B%B8.pdf#page=5']]}
])
})()
