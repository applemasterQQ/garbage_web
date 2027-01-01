
const fmt=n=>Number(n.toFixed(6));
function mortgage(p,rate,years,grace){
 if(grace>=years)throw 'grace';
 const n=(years-grace)*12,r=rate/1200;
 function calc(g){let m=(years-g)*12, a=r?p*r/(1-Math.pow(1+r,-m)):p/m;
 let interest=p*r*g*12 + a*m-p;return [a,p*r,interest,p+interest]}
 let a=calc(grace),b=calc(0);return {payment:a[0],interestOnly:a[1],totalInterest:a[2],total:a[3],noGrace:b[0],extraInterest:a[2]-b[2]}
}
function calculate(id,v){
 let [a,b,c,d,e,f,g,h]=v;
 if(id==='mortgage-grace')return mortgage(a,b,c,d);
 if(id==='weekday-overtime'){let r=a/240;return {hourly:r,first:Math.min(b,2)*r*4/3,second:Math.max(0,b-2)*r*5/3,total:r*(Math.min(b,2)*4/3+Math.max(0,b-2)*5/3)}}
 if(id==='ac-extra'){let rates=c?[1.78,2.55,3.8,5.14,6.44,8.86]:[1.78,2.26,3.13,4.24,5.27,7.03];let cost=x=>[120,210,170,200,300,Infinity].reduce((s,w,i)=>{let q=Math.min(x,w*(b+1));x-=q;return s+q*rates[i]},0);let k=d*e*f/1000;return {kwh:k,before:cost(a),added:cost(a+k)-cost(a),total:cost(a+k)}}
 if(id==='stock-breakeven'){let [price,shares,feeRate,discount,min,tax]=v;let f=feeRate*discount/100,t=tax/100;if(f+t>=1)throw 'rate';let buy=price*shares+Math.max(min,price*shares*f);let target=Math.max((buy+min)/(1-t),buy/(1-t-f))/shares;return {buy,breakEven:target,buyFee:buy-price*shares}}
 if(id==='roc-year'){let [year,mode]=v;let roc=mode?year-1911:year,ad=mode?year:year+1911;if(roc<1||ad>9999)throw 'year';return {roc,ad}}
 if(id==='deposit-months'){let interest=a*b*c/1200;return {interest,monthly:a*b/1200,total:a+interest}}
 if(id==='ping-converter'){return b?{sqm:a/0.3025,ping:a}:{sqm:a,ping:a*0.3025}}
 if(id==='date-span'){let [start,end]=v;let x=Date.parse(start),y=Date.parse(end);if(!Number.isFinite(x)||!Number.isFinite(y)||y<x||y-x>36525*86400000)throw 'dates';let n=(y-x)/86400000,inc=n+1,weeks=Math.floor(inc/7),rest=inc%7,weekday=new Date(x).getUTCDay(),work=weeks*5;for(let i=0;i<rest;i++)if((weekday+i)%7!==0&&(weekday+i)%7!==6)work++;return {elapsed:n,inclusive:inc,weekdays:work,weekends:inc-work}}
 if(id==='savings-target'){let gap=Math.max(0,a-b);return {gap,needed:Math.ceil(gap/c)}}
 if(id==='discount-compare'){let second=a*(b-Math.floor(b/2)*c/100),all=a*b*(1-d/100);return {secondTotal:second,allTotal:all,difference:Math.abs(second-all)}}
 if(id==='trip-fuel-split'){let litres=2*a*b/100,cost=litres*c;return {litres,fuelCost:cost,total:cost+d,perPerson:(cost+d)/e}}
 if(id==='salary-hourly'){let annual=a*12;return {annual,hourPay:annual/(52*b*c)}}
 if(id==='annual-leave'){let y=a,d=y<0.5?0:y<1?3:y<2?7:y<3?10:y<5?14:y<10?15:Math.min(30,15+Math.floor(y-9));return {leaveDays:d}}
 if(id==='severance-pay'){let m=0.5*Math.min(b,12);return {monthsPaid:m,severance:a*m}}
 if(id==='compound-interest'){let r=c/1200,n=d*12,fv=r?a*Math.pow(1+r,n)+b*(Math.pow(1+r,n)-1)/r:a+b*n,tc=a+b*n;return {futureValue:fv,totalContrib:tc,totalInterest:fv-tc}}
 if(id==='gross-margin'){let p=b-a;return {profit:p,margin:b?p/b*100:0,markup:a?p/a*100:0}}
 if(id==='bmi-tdee'){let h=b/100,bmi=a/(h*h),bmr=10*a+6.25*b-5*c+(d?-161:5),mult=[1.2,1.375,1.55,1.725,1.9][e]||1.2;return {bmi,bmr,tdee:bmr*mult}}
 if(id==='ac-btu'){let mult=1+(b?0.2:0)+(c?0.15:0),kw=a*0.58*mult,btu=kw*3412.14,ton=kw/2.8;return {kw,btu,ton}}
 if(id==='jp-era'){const eras=[[2019,0],[1989,1],[1926,2]];if(b===0){let e=eras.find(x=>a>=x[0]);if(!e)throw 'era';return {ad:a,eraYear:a-e[0]+1}}let base=eras[c]?eras[c][0]:2019;return {ad:base+a-1,eraYear:a}}
 if(id==='tax-refund'){let net=a/(1+b/100),tax=a-net,fee=a*(c/100),refund=Math.max(0,tax-fee);return {netPrice:net,taxAmount:tax,refundAmount:refund,finalCost:a-refund}}
 if(id==='rent-vs-buy'){let loan=a*(1-b/100),r=c/1200,n=d*12,pmt=r?loan*r/(1-Math.pow(1+r,-n)):loan/n,buyTotal=a*(b/100)+pmt*n,rentTotal=e*n;return {monthlyMortgage:pmt,buyTotal,rentTotal,diff:buyTotal-rentTotal}}
 if(id==='car-loan'){let loan=Math.max(0,a-b),r=c/1200,n=d*12,pmt=r?loan*r/(1-Math.pow(1+r,-n)):loan/n,totalPay=pmt*n;return {loanAmount:loan,monthlyPay:pmt,totalInterest:totalPay-loan,totalPay}}
 if(id==='shopee-fee'){let fee=a*(c/100)+d,profit=a-b-fee,margin=a?profit/a*100:0;return {platformFee:fee,netProfit:profit,netMargin:margin}}
 if(id==='thr-estimate'){if(a<1||a>12)throw 'months';return {estimatedTHR:b*Math.min(a,12)/12}}
 if(id==='holiday-budget'){let plan=b+c+d+e+f;return {planned:plan,remaining:a-plan,perDay:g?plan/g:0,perPerson:h?plan/h:plan}}
 if(id==='currency-split'){let twd=a*b,per=twd/c;return {totalHome:twd,perPerson:per}}
 if(id==='br-13-salary'){let months=Math.min(12,Math.max(0,b)),gross=a*months/12,remaining=Math.max(0,gross-c),net=Math.max(0,remaining-d-e);return {eligibleGross:gross,remainingGross:remaining,estimatedNetRemainder:net}}
 if(id==='luggage-allowance'){let lb=a*2.20462,sumCm=b+c+d,sumIn=sumCm/2.54;return {pounds:lb,totalCm:sumCm,totalIn:sumIn}}
 if(id==='timezone-planner'){let diff=c-b,dest=((a+diff)%24+24)%24;return {hourDiff:diff,destHour:dest}}
 if(id==='credit-installment'){let total=a+b,rate=a?(b/a)*(12/c)*100:0;return {monthlyPay:total/c,totalPay:total,approxApr:rate}}
 if(id==='cbm-shipping'){let cbm=(a*b*c)/1000000,volAir=(a*b*c)/6000,billable=Math.max(d,volAir);return {cbm,volWeight:volAir,billableWeight:billable}}
 if(id==='paint-flooring'){let sqm=a/0.3025,litres=(sqm*b)/10*(1+c/100);return {sqm,paintLitres:litres}}
 if(id==='tpass-compare'){let mCost=a*b*c,diff=mCost-d;return {monthlyCommute:mCost,savings:diff}}
 if(id==='ev-vs-gas'){let ev=(a/b)*c,gas=(a/d)*e;return {evCost:ev,gasCost:gas,savings:gas-ev}}
 if(id==='roas-roi'){let rev=a*b,roas=a?rev/a:0,net=rev*(c/100)-a;return {revenue:rev,roas,netProfit:net}}
 if(id==='gpa-converter'){let g4=a>=80?4:a>=70?3:a>=60?2:a>=50?1:0,g43=a>=90?4.3:a>=85?4:a>=80?3.7:a>=77?3.3:a>=73?3:a>=70?2.7:a>=67?2.3:a>=63?2:a>=60?1.7:a>=50?1:0;return {gpa4:g4,gpa43:g43}}
 if(id==='study-planner'){let rem=Math.max(0,a-b),daily=c?rem/c:0;return {remaining:rem,perDay:daily}}
 if(id==='gift-exchange'){let total=a*b+c,per=b?total/b:0;return {totalBudget:total,perPerson:per}}
 if(id==='year-end-bonus'){let wh=a>=b?a*0.05:0;return {withheld:wh,netBonus:a-wh}}
 if(id==='red-envelope'){let total=a*b+c*d;return {totalRed:total,bills1000:Math.floor(total/1000),bills100:Math.ceil((total%1000)/100)}}
 if(id==='cny-leave-planner'){let total=a+b;return {totalDaysOff:total,efficiency:b?total/b:null}}
 if(id==='income-tax-tw'){let net=Math.max(0,a-b-c);let tax=net<=610000?net*0.05:net<=1380000?net*0.12-42700:net<=2770000?net*0.20-153100:net<=5190000?net*0.30-430100:net*0.40-949100;return {taxableIncome:net,estimatedTax:tax,effectiveRate:a?tax/a*100:0}}
 if(id==='dehumidifier-cost'){let kwh=(a*b*c)/1000;return {kwh,elecCost:kwh*d}}
 if(id==='bbq-calculator'){let meat=(a*300+b*150)/1000,total=a*c+b*d,people=a+b;return {meatKg:meat,totalCost:total,perPerson:people?total/people:0}}
 if(id==='promo-cashback'){let blocks=b?Math.floor(a/b):0,voucher=blocks*c,cardBack=a*(d/100),net=Math.max(0,a-voucher-cardBack);return {voucher,cardBack,netSpend:net,effectiveDiscount:a?net/a*10:10}}
 if(id==='nhi-premium'){const premium=base=>Math.round(Math.min(base,10000000)*211/10000);let mode=Number.isFinite(b)&&v.length>=4?b:0,yr=c===1?1:0,insured=Number.isFinite(d)?d:0,prior=Number.isFinite(e)?e:0;if(mode===2){let cap4=insured*4,before=Math.max(0,prior-cap4),after=Math.max(0,prior+a-cap4),base=Math.min(after-before,10000000),fee=premium(base);return {nhiFee:fee,threshold:cap4,netReceived:a-fee}}let thr=mode===1?(yr?30900:29500):(v.length===2?b:20000);let fee=a>=thr?premium(a):0;return {nhiFee:fee,threshold:thr,netReceived:a-fee}}
 if(id==='furusato-nozei'){let base=Math.max(0,Math.min(a*0.4,(b*0.2)/(0.9-(c/100)*1.021)));return {furusatoLimit:base+2000,selfBurden:2000}}
 if(id==='otoshidama'){let total=a*3000+b*5000+c*10000;return {totalYen:total}}
 if(id==='jp-bonus-net'){let social=a*(c/100),tax=(a-social)*(b/100);return {socialIns:social,incomeTax:tax,netPay:a-social-tax}}
 if(id==='jp-moving-cost'){let total=a*(1+b+c+d)+e;return {initialTotal:total,ratioToRent:a?total/a:0}}
 if(id==='jp-medical-tax'){let threshold=d<2000000?Math.min(100000,d*0.05):100000,ded=Math.min(2000000,Math.max(0,a-b-threshold)),saved=ded*(c/100);return {deductible:ded,taxSaved:saved,threshold}}
 if(id==='hydration-calc'){let base=a*35,extra=b*500,ml=base+extra;return {dailyMl:ml,dailyLiters:ml/1000}}
 if(id==='us-sales-tax'){let disc=a*(1-b/100),tax=disc*(c/100);return {discountedPrice:disc,salesTax:tax,finalTotal:disc+tax}}
 if(id==='tip-split'){let tip=a*(b/100),total=a+tip;return {tipAmount:tip,totalWithTip:total,perPerson:c?total/c:total}}
 if(id==='us-401k'){let requested=a*(b/100),limit=e===1?25500:24500,emp=Math.min(requested,limit),match=a*(Math.min(b,c)/100),saved=emp*(d/100);return {employeeContrib:emp,employerMatch:match,totalAnnual:emp+match,taxSaved:saved,contributionLimit:limit,overLimit:Math.max(0,requested-limit)}}
 if(id==='us-federal-tax'){let std=b?32200:16100,taxable=Math.max(0,a-std),brackets=b?[[24800,.10,0],[100800,.12,2480],[211400,.22,11600],[403550,.24,35932],[512450,.32,82048],[768700,.35,116896],[Infinity,.37,206583.5]]:[[12400,.10,0],[50400,.12,1240],[105700,.22,5800],[201775,.24,17966],[256225,.32,41024],[640600,.35,58448],[Infinity,.37,192979.25]];let tax=0;for(let i=brackets.length-1;i>=0;i--){const floor=i?brackets[i-1][0]:0;if(taxable>floor){tax=brackets[i][2]+(taxable-floor)*brackets[i][1];break}}return {taxableIncome:taxable,estFedTax:tax,effectiveRate:a?tax/a*100:0}}
 if(id==='us-road-trip'){let gal=b?a/b:0,cost=gal*c;return {gallons:gal,fuelCost:cost,perPerson:d?cost/d:cost}}
 if(id==='student-loan'){let r=b/1200,n=c*12,pmt=r?a*r/(1-Math.pow(1+r,-n)):a/n,total=pmt*n;return {monthlyPay:pmt,totalInterest:total-a,totalPay:total}}
 if(id==='in-gst'){let gst=c?a-a/(1+b/100):a*(b/100),net=c?a-gst:a,gross=c?a:a+gst;return {netAmount:net,gstAmount:gst,grossAmount:gross}}
 if(id==='in-emi'){let r=b/1200,n=c*12,emi=r?a*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):a/n,total=emi*n;return {monthlyEmi:emi,totalInterest:total-a,totalPayable:total}}
 if(id==='in-sip'){let r=b/1200,n=c*12,fv=r?a*((Math.pow(1+r,n)-1)/r)*(1+r):a*n,inv=a*n;return {investedAmt:inv,estReturns:fv-inv,totalValue:fv}}
 if(id==='uk-vat'){let vat=c?a-a/(1+b/100):a*(b/100),net=c?a-vat:a,gross=c?a:a+vat;return {netAmount:net,vatAmount:vat,grossAmount:gross}}
 if(id==='uk-isa'){let r=b/100,fv=r?a*(Math.pow(1+r,c)-1)/r*(1+r):a*c,inv=a*c;return {investedAmt:inv,taxFreeGain:fv-inv,totalValue:fv}}
 if(id==='au-super'){let sup=a*(b/100);return {annualSuper:sup,monthlySuper:sup/12,totalPkg:a+sup}}
 if(id==='au-gst'){let gst=b?a-a/1.1:a*0.1,net=b?a-gst:a,gross=b?a:a+gst;return {netAmount:net,gstAmount:gst,grossAmount:gross}}
 if(id==='ca-tfsa'){let r=b/100,fv=r?a*(Math.pow(1+r,c)-1)/r*(1+r):a*c,inv=a*c,annualLimit=d===1?7500:7000;return {investedAmt:inv,taxFreeGain:fv-inv,totalValue:fv,annualLimit}}
 if(id==='ca-rrsp'){let refund=a*(b/100);return {rrspContrib:a,estRefund:refund,netCost:a-refund}}
 return {};
}
function hira(s){return s.normalize('NFKC').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))}
function kata(s){return hira(s).replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))}
const romaMap={a:'あ',i:'い',u:'う',e:'え',o:'お',ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wo:'を',shi:'し',si:'し',chi:'ち',ti:'ち',tsu:'つ',tu:'つ',fu:'ふ',hu:'ふ',ji:'じ',zi:'じ',di:'ぢ',du:'づ',ja:'じゃ',ju:'じゅ',jo:'じょ',sha:'しゃ',shu:'しゅ',sho:'しょ',cha:'ちゃ',chu:'ちゅ',cho:'ちょ',shi:'し',she:'しぇ',che:'ちぇ',je:'じぇ',fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',va:'ゔぁ',vi:'ゔぃ',vu:'ゔ',ve:'ゔぇ',vo:'ゔぉ'};
for(let [k,row] of Object.entries({k:'かきくけこ',s:'さしすせそ',t:'たちつてと',n:'なにぬねの',h:'はひふへほ',m:'まみむめも',r:'らりるれろ',g:'がぎぐげご',z:'ざじずぜぞ',d:'だぢづでど',b:'ばびぶべぼ',p:'ぱぴぷぺぽ'})){[...'aiueo'].forEach((v,i)=>{if(!romaMap[k+v])romaMap[k+v]=row[i]})}
for(let [p,k] of Object.entries({ky:'き',gy:'ぎ',ny:'に',hy:'ひ',by:'び',py:'ぴ',my:'み',ry:'り',sy:'し',ty:'ち',zy:'じ',jy:'じ'})){for(let [v,small] of Object.entries({a:'ゃ',u:'ゅ',o:'ょ'}))romaMap[p+v]=k+small}
function romaji(s){s=s.replace(/\bkonnichiwa\b/gi,'konnichiha').replace(/\bkonbanwa\b/gi,'konbanha');let out='',unknown=[];s=s.normalize('NFKC').toLowerCase();for(let i=0;i<s.length;){let c=s[i],next=s[i+1];if(c===next&&/[bcdfghjklmpqrstvwxyz]/.test(c)&&c!=='n'){out+='っ';i++;continue}if(c==='n'&&(next===undefined||next==="'"||!/[aiueoyn]/.test(next))){out+='ん';i+=next==="'"?2:1;continue}if(c==='n'&&next==='n'){out+='ん';i+=/[aiueoy]/.test(s[i+2]||'')?1:2;continue}let hit='';for(let n=3;n>=1;n--){let k=s.slice(i,i+n);if(romaMap[k]){hit=k;break}}if(hit){out+=romaMap[hit];i+=hit.length}else{out+=c;if(/[a-z]/.test(c))unknown.push(c);i++}}return {out,unknown:[...new Set(unknown)]}}
function dictionaryConvert(s,dict){let keys=Object.keys(dict).sort((a,b)=>b.length-a.length),out=[],unknown=[];for(let i=0;i<s.length;){let hit=keys.find(k=>s.slice(i,i+k.length).toLowerCase()===k&&(!/^[a-z]/.test(k)||(!/[a-z]/i.test(s[i-1]||'')&&!/[a-z]/i.test(s[i+k.length]||''))));if(hit){out.push(dict[hit]);i+=hit.length}else{let c=String.fromCodePoint(s.codePointAt(i));i+=c.length;out.push(c);if(/[\p{L}]/u.test(c))unknown.push(c)}}return {out:out.join(''),unknown:[...new Set(unknown)]}}
function countText(s){let words=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'word'}).segment(s)].filter(x=>x.isWordLike).length:(s.match(/[\p{L}\p{N}]+/gu)||[]).length;return {chars:[...s].length,noSpace:[...s.replace(/\s/gu,'')].length,words,lines:s?s.split(/\r\n|\r|\n/).length:0,bytes:new TextEncoder().encode(s).length}}

function toChineseCurrency(s){
 const raw=String(s).trim().replace(/[０-９，]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw))return ''
 const a=Number(raw.replaceAll(',',''))
 if(!Number.isSafeInteger(a)||a<0||a>=1e12)return ''
 // Empty four-digit groups require a bridging zero even before a thousands digit.
 let digits='零壹貳參肆伍陸柒捌玖',words='',gap=false;for(let k=2;k>=0;k--){let n=Math.floor(a/10000**k)%10000;if(!n){if(words)gap=true;continue}if(words&&(gap||n<1000))words+='零';gap=false;let part='';for(let j=3;j>=0;j--){let z=Math.floor(n/10**j)%10;if(z){part+=(gap?'零':'')+digits[z]+['','拾','佰','仟'][j];gap=false}else if(part)gap=true}gap=false;words+=part+['','萬','億'][k]}
 return (words||'零')+'元整'
}
function toFullHalf(s,mode){if(mode==='toFull')return s.replace(/ /g,'\u3000').replace(/[\x21-\x7e]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0));return s.replace(/\u3000/g,' ').replace(/[\uff01-\uff5e]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0))}
const kanaDictionary={"你好":"こんにちは","hello":"こんにちは","早安":"おはようございます","good morning":"おはようございます","晚安":"おやすみなさい","good night":"おやすみなさい","謝謝":"ありがとう","thank you":"ありがとう","對不起":"ごめんなさい","sorry":"ごめんなさい","請":"おねがいします","please":"おねがいします","再見":"さようなら","goodbye":"さようなら","是":"はい","yes":"はい","不是":"いいえ","no":"いいえ","水":"みず","water":"みず","茶":"おちゃ","tea":"おちゃ","咖啡":"コーヒー","coffee":"コーヒー","牛奶":"ぎゅうにゅう","milk":"ぎゅうにゅう","米飯":"ごはん","rice":"ごはん","麵包":"パン","bread":"パン","雞蛋":"たまご","egg":"たまご","魚":"さかな","fish":"さかな","肉":"にく","meat":"にく","雞肉":"とりにく","chicken":"とりにく","豬肉":"ぶたにく","pork":"ぶたにく","牛肉":"ぎゅうにく","beef":"ぎゅうにく","蔬菜":"やさい","vegetables":"やさい","水果":"くだもの","fruit":"くだもの","蘋果":"りんご","apple":"りんご","香蕉":"バナナ","banana":"バナナ","橘子":"みかん","orange":"みかん","葡萄":"ぶどう","grapes":"ぶどう","草莓":"いちご","strawberry":"いちご","西瓜":"すいか","watermelon":"すいか","貓":"ねこ","cat":"ねこ","狗":"いぬ","dog":"いぬ","鳥":"とり","bird":"とり","兔子":"うさぎ","rabbit":"うさぎ","馬":"うま","horse":"うま","動物":"どうぶつ","animal":"どうぶつ","花":"はな","flower":"はな","山":"やま","mountain":"やま","海":"うみ","sea":"うみ","河川":"かわ","river":"かわ","天空":"そら","sky":"そら","雨":"あめ","rain":"あめ","雪":"ゆき","snow":"ゆき","風":"かぜ","wind":"かぜ","太陽":"たいよう","sun":"たいよう","月亮":"つき","moon":"つき","今天":"きょう","today":"きょう","明天":"あした","tomorrow":"あした","昨天":"きのう","yesterday":"きのう","現在":"いま","now":"いま","時間":"じかん","time":"じかん","星期一":"げつようび","monday":"げつようび","星期二":"かようび","tuesday":"かようび","星期三":"すいようび","wednesday":"すいようび","星期四":"もくようび","thursday":"もくようび","星期五":"きんようび","friday":"きんようび","星期六":"どようび","saturday":"どようび","星期日":"にちようび","sunday":"にちようび","上午":"ごぜん","morning":"ごぜん","下午":"ごご","afternoon":"ごご","晚上":"ばん","evening":"ばん","家":"いえ","home":"いえ","學校":"がっこう","school":"がっこう","老師":"せんせい","teacher":"せんせい","學生":"がくせい","student":"がくせい","朋友":"ともだち","friend":"ともだち","書":"ほん","book":"ほん","圖書館":"としょかん","library":"としょかん","工作":"しごと","work":"しごと","公司":"かいしゃ","company":"かいしゃ","電話":"でんわ","phone":"でんわ","電腦":"コンピューター","computer":"コンピューター","手機":"けいたいでんわ","mobile phone":"けいたいでんわ","網路":"インターネット","internet":"インターネット","電車":"でんしゃ","train":"でんしゃ","公車":"バス","bus":"バス","計程車":"タクシー","taxi":"タクシー","汽車":"くるま","car":"くるま","自行車":"じてんしゃ","bicycle":"じてんしゃ","飛機":"ひこうき","airplane":"ひこうき","機場":"くうこう","airport":"くうこう","車站":"えき","station":"えき","飯店":"ホテル","hotel":"ホテル","餐廳":"レストラン","restaurant":"レストラン","商店":"みせ","shop":"みせ","醫院":"びょういん","hospital":"びょういん","銀行":"ぎんこう","bank":"ぎんこう","郵局":"ゆうびんきょく","post office":"ゆうびんきょく","廁所":"トイレ","toilet":"トイレ","車票":"きっぷ","ticket":"きっぷ","地圖":"ちず","map":"ちず","入口":"いりぐち","entrance":"いりぐち","出口":"でぐち","exit":"でぐち","價格":"ねだん","price":"ねだん","錢":"おかね","money":"おかね","日本":"にほん","japan":"にほん","台灣":"たいわん","taiwan":"たいわん","臺灣":"たいわん","美國":"アメリカ","united states":"アメリカ","中國":"ちゅうごく","china":"ちゅうごく","東京":"とうきょう","tokyo":"とうきょう","京都":"きょうと","kyoto":"きょうと","大阪":"おおさか","osaka":"おおさか","中文":"ちゅうごくご","chinese":"ちゅうごくご","英文":"えいご","english":"えいご","日文":"にほんご","japanese":"にほんご","一":"いち","one":"いち","二":"に","two":"に","三":"さん","three":"さん","四":"よん","four":"よん","五":"ご","five":"ご","六":"ろく","six":"ろく","七":"なな","seven":"なな","八":"はち","eight":"はち","九":"きゅう","nine":"きゅう","十":"じゅう","ten":"じゅう","紅色":"あか","red":"あか","藍色":"あお","blue":"あお","綠色":"みどり","green":"みどり","白色":"しろ","white":"しろ","黑色":"くろ","black":"くろ","大":"おおきい","big":"おおきい","小":"ちいさい","small":"ちいさい","新":"あたらしい","new":"あたらしい","好吃":"おいしい","delicious":"おいしい","快樂":"しあわせ","happy":"しあわせ","生日快樂":"おたんじょうびおめでとう","happy birthday":"おたんじょうびおめでとう","你好嗎":"おげんきですか","how are you":"おげんきですか","我愛你":"あいしています","i love you":"あいしています","早上好":"おはようございます","謝謝你":"ありがとう","請問":"すみません","excuse me":"すみません","蘋果派":"アップルパイ","apple pie":"アップルパイ","東京站":"とうきょうえき","tokyo station":"とうきょうえき","東京駅":"とうきょうえき","world":"せかい","世界":"せかい","早上":"あさ","早晨":"あさ","你好世界":"こんにちはせかい","謝謝您":"ありがとうございます","coffee shop":"きっさてん","train station":"えき","love":"あい","food":"たべもの"};