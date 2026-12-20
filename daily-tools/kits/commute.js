(()=>{
const n=x=>x.toLocaleString('zh-TW',{maximumFractionDigits:2})
const money=x=>n(x)+' 元'
const positive=x=>Number.isInteger(x)&&x>0
const rounds=x=>Math.ceil(Number(x.toPrecision(13)))
function minutes(date,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))return NaN
 return Date.parse(date+'T'+time+':00Z')/60000
}
register([
{id:'pass-break-even',title:'TPASS 折扣後回本趟數',intro:'只算月票涵蓋的行程。一般票每趟優惠自行折成平均折抵金額，月票價格填實際自付額。以下均為假設票價。',fields:[['月票實付（元）',1200],['一般單程（元）',40],['平均每趟優惠（元）',5],['預計單程趟數',44]],calc:(p,t,d,k)=>{
 if(!Number.isInteger(k)||d>t)return '請輸入整數趟數，折抵不得超過原價。'
 const fare=t-d
 if(!fare)return '一般票折抵後免費。'+(p?'月票無法靠這些行程回本。':'兩者均免費。')
 const diff=Math.round((fare*k-p)*100)/100
 return '折後每趟 '+money(fare)+'，搭 '+rounds(p/fare)+' 趟可打平或省錢。\n預計一般票共 '+money(fare*k)+'，'+(diff===0?'兩者相同。':(diff>0?'月票':'一般票')+'可省 '+money(Math.abs(diff))+'。')
}},
{id:'road-share',title:'自駕油錢、過路費與停車分攤',intro:'填整趟來回總里程與實際費用。均分後若有尾差，整元收款方案讓部分乘客多付 1 元。',fields:[['總公里',360],['每公升公里',15],['每公升油價（元）',31],['過路費（元）',320],['停車費（元）',150],['分攤人數',4]],calc:(km,eff,gas,toll,park,p)=>{
 if(!eff||!positive(p))return '油耗需大於零，請填整數人數。'
 const fuel=km/eff*gas,total=Math.round(fuel+toll+park),v=Math.floor(total/p),r=total%p
 return '預估油錢 '+money(fuel)+'，整趟四捨五入 '+money(total)+'。\n'+(r?r+' 人各付 '+money(v+1)+'，'+(p-r)+' 人各付 '+money(v):'每人 '+money(v))
}},
{id:'parking-blocks',title:'跨日停車費與計費級距',intro:'以台灣當地時間計。免計分鐘只在入場時扣一次，不足一段進位。可比較跨夜連續計費與午夜重新起算兩種場規，不適用離峰差別費率。',fields:[['入場日期','2027-01-01','date'],['入場時間','23:40','time'],['出場日期','2027-01-02','date'],['出場時間','01:05','time'],['入場免計分鐘',0],['每段分鐘',30],['每段金額（元）',25],['午夜重算時每日上限（元，0 不限）',200]],calc:(a,b,c,d,free,step,fee,cap)=>{
 const start=minutes(a,b),end=minutes(c,d)
 if(!(end>start)||!positive(step)||!Number.isInteger(free))return '請確認出場晚於入場，分鐘為整數且每段大於零。'
 const paidStart=Math.min(end,start+free), blocks=Math.ceil((end-paidStart)/step)
 const price=m=>Math.min(cap||Infinity,Math.ceil(m/step)*fee)
 const first=Math.min(end,(Math.floor(paidStart/1440)+1)*1440)
 const left=end-first
 const perDay=price(first-paidStart)+Math.floor(left/1440)*price(1440)+price(left%1440)
 return '停放 '+n(end-start)+' 分鐘，扣除後 '+n(end-paidStart)+' 分鐘。\n連續計費（無上限）'+blocks+' 段，共 '+money(blocks*fee)+'。\n午夜重算（含所填上限）共 '+money(perDay)+'。'
}},
{id:'scooter-fuel',title:'機車實測油耗與每公里油錢',intro:'兩次均加到相同滿油程度，中間未補油。輸入第二次加油的公升數與總價。',fields:[['上次里程表 km',12350],['本次里程表 km',12518],['補油公升',4.2],['實付（元）',130]],calc:(a,b,l,p)=>b>a&&l?'本次行駛 '+n(b-a)+' km，每公升 '+n((b-a)/l)+' km。\n每百公里 '+n(l/(b-a)*100)+' L，每公里 '+money(p/(b-a))+'。':'請確認本次里程較大且已填補油量。'},
{id:'hsr-discount',title:'高鐵早鳥與原價差多少',intro:'使用訂票頁同區間單程報價，往返折扣不同時分開算。此處不查即時席次或核定票價。',fields:[['每人原價（元）',1000],['每人早鳥實價（元）',800],['購票人數',2],['為搭早班增加的全團交通費（元）',150]],calc:(a,b,k,c)=>{
 if(!positive(k)||!a||a<b)return '請輸入正整數人數、正原價，且早鳥價不可超過原價。'
 const s=(a-b)*k-c
 return '票面省 '+n((a-b)/a*100)+'%，全團省 '+money((a-b)*k)+'。\n早鳥含額外交通共 '+money(b*k+c)+'。'+(s===0?'與原價相同。':s>0?'仍可省 '+money(s)+'。':'反而多花 '+money(-s)+'。')
}},
{id:'drive-annual',title:'電動車與油車一年開銷比較',intro:'輸入含充電損耗的每百公里用電量及混合充電均價。僅比較能源與年度保養，不含折舊、保費、稅費及充電設備。',fields:[['年里程 km',15000],['電車每百公里用電（度）',18],['每度均價（元）',5],['電車年保養（元）',5000],['油車每公升公里',14],['每公升油價（元）',31],['油車年保養（元）',9000]],calc:(km,wh,unit,ev,eff,gas,ice)=>{
 if(!eff||!wh)return '請填大於零的耗電量及油耗。'
 const power=km*wh/100*unit,fuel=km/eff*gas,diff=power+ev-fuel-ice
 return '電車充電 '+money(power)+'，含保養 '+money(power+ev)+'。\n油車加油 '+money(fuel)+'，含保養 '+money(fuel+ice)+'。\n'+(Math.abs(diff)<0.005?'年度開銷相同。':(diff>0?'油車':'電車')+'每年少花 '+money(Math.abs(diff))+'。')
}},
{id:'cab-meter',title:'計程車跳表車資估算',intro:'請以乘車地區公告自行填費率。預設為虛構例子。里程與低速時間分開輸入不重複計價的部分，僅完整級距跳表。',fields:[['計程公里',6],['起跳包含公里',1],['起跳價（元）',100],['續程每跳公尺',200],['每跳金額（元）',5],['計時秒數',180],['計時每跳秒數',60],['計時每跳金額（元）',5],['附加費合計（元）',0]],calc:(km,base,fare,dist,inc,t,sec,timeFee,extra)=>{
 if(!dist||!sec)return '請填大於零的跳表距離和秒數。'
 const a=Math.floor(Number((Math.max(0,km-base)*1000/dist).toPrecision(13))),b=Math.floor(t/sec)
 return '里程 '+a+' 跳，加 '+money(a*inc)+'；時間 '+b+' 跳，加 '+money(b*timeFee)+'。\n含起跳與附加費約 '+money(fare+a*inc+b*timeFee+extra)+'，實際以車上計費表為準。'
}}
])
})()
