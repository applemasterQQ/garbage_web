
const cfg=JSON.parse(document.querySelector('#tool-config').textContent),form=document.querySelector('#tool-form'),out=document.querySelector('#tool-results'),status=document.querySelector('#tool-status'),L=cfg.labels;
const lang=cfg.lang,locale=cfg.locale||(['zh-TW','en','ja-JP','es','pt-BR'][lang]||'en'),number=new Intl.NumberFormat(locale,{maximumFractionDigits:6}),storeKey='gt_tool_'+cfg.id+'_'+locale;
const paymentFormat=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
const money=new Intl.NumberFormat(locale,{style:'currency',currency:cfg.currency||'USD',maximumFractionDigits:2});


function show(values){out.replaceChildren();for(let [key,value] of Object.entries(values)){if(key==='efficiency'&&value===null)value=['不適用','Not applicable','対象外'][lang]||'N/A';let row=document.createElement('span'),strong=document.createElement('strong');row.append(L[key]||key);strong.textContent=typeof value==='number'?(['roc','ad'].includes(key)?String(value):(cfg.currencyKeys||[]).includes(key)?money.format(value):cfg.id==='car-loan'&&lang===1&&['monthlyPay','totalInterest','totalPay','loanAmount'].includes(key)?paymentFormat.format(value):number.format(value)):value;row.append(strong);out.append(row)}}
function dateAt(offset){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function addField(field){let [key,val,min,max,step,opts]=field;let label=document.createElement('label');label.append(L[key]||key);let el;
if(opts){el=document.createElement('select');opts.forEach((o,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=L[o]||o;opt.defaultSelected=i===val;el.append(opt)});el.value=val}
else {el=document.createElement('input');el.required=true;if(val==='today'||val==='week'){el.type='date';let d=dateAt(val==='week'?7:0);el.defaultValue=d;el.value=d}else{el.type='number';el.inputMode='decimal';el.min=min;el.max=max;el.step=step||'any';el.defaultValue=val;el.value=val}}
el.name=key;label.append(el);form.append(label)
if(key==='extraFees'&&cfg.id==='jp-moving-cost'&&cfg.lang===2){
 const help=document.getElementById('rent-help')
 if(help){el.setAttribute('aria-describedby','rent-note');form.append(help)}
}
}
function prepareEra(){
 const {year,direction,era}=form.elements
 const reverse=direction.value==='1'
 era.closest('label').hidden=!reverse
 era.disabled=!reverse
 year.min=reverse?1:1926
 year.max=reverse?[82,31,64][era.selectedIndex]:2100
}
function displayEra(result,reverse,selected){
 const y=result.ad
 const dates={
  1926:'昭和元年（12月25日から。大正末期の日付は原本を確認）',
  1989:'1月7日まで昭和64年、1月8日から平成元年',
  2019:'4月30日まで平成31年、5月1日から令和元年'
 }
 const index=reverse?selected:y>=2019?0:y>=1989?1:2
 const label=['令和','平成','昭和'][index]+(result.eraYear===1?'元':result.eraYear)+'年'
 const boundary=dates[y]
 result.eraYear=boundary&&!reverse?boundary:label+(boundary?'（'+boundary+'）':'')
}
function numeric(){
 const jp=cfg.id==='jp-era'&&lang===2
 if(jp)prepareEra()
 if(!form.checkValidity()){out.replaceChildren();status.textContent=jp?'年を'+form.elements.year.min+'～'+form.elements.year.max+'の整数で入力してください。':L.invalid;return}
try{let vals=[...form.querySelectorAll('input,select')].map(el=>el.type==='date'?el.value:Number(el.value));let result=calculate(cfg.id,vals);if(jp)displayEra(result,vals[1]===1,vals[2]);if(Object.values(result).some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error();show(result);status.textContent=''}catch(e){out.replaceChildren();status.textContent=L.invalid}}
function revealPick(){
 const box=out.parentElement
 if(box.getBoundingClientRect().bottom>innerHeight)box.scrollIntoView({block:'nearest'})
}
function button(label,fn,type='button'){let b=document.createElement('button');b.type=type;b.textContent=label;b.onclick=fn;return b}
if(cfg.id==='kana-converter'||cfg.id==='text-counter'||cfg.id==='number-to-chinese'||cfg.id==='full-half-width'){
 let label=document.createElement('label');label.append(L.input);let input=document.createElement('textarea');input.rows=cfg.id==='number-to-chinese'?2:5;input.maxLength=20000;input.placeholder=cfg.id==='kana-converter'?'你好 / coffee / konnichiwa':cfg.id==='number-to-chinese'?'123456':'';label.append(input);
 let mode;if(cfg.id==='kana-converter'||cfg.id==='full-half-width'){let ml=document.createElement('label');ml.append(L.mode);mode=document.createElement('select');let opts=cfg.id==='kana-converter'?['dictionary','romaji','kana']:['toHalf','toFull'];for(let k of opts){let op=document.createElement('option');op.value=k;op.textContent=L[k];mode.append(op)}ml.append(mode);form.append(ml)}
 form.append(label);let actions=document.createElement('div');actions.className='extra-actions';form.append(actions);
 function update(){let s=input.value;if(cfg.id==='text-counter'){show(countText(s));status.textContent='';return}
 if(cfg.id==='number-to-chinese'){let res=s.trim()?toChineseCurrency(lang===0?s.trim().replace(/^(?:NT\$|新台幣|新臺幣)\s*/i,'').replace(/\s*元$/,''):s):'';const invalid=s.trim()&&!res
 const decimalError = lang===0 && invalid && /[.．]/.test(s)
 if(decimalError)out.replaceChildren()
 else show({chineseAmount:res||'-'})
 status.textContent=invalid?L.invalid:''
 if(decimalError){
   status.textContent='這裡只轉整數。例：12.35 元含 3 角 5 分，請保留小數。'
   const link=document.createElement('a')
   link.href='/amount'
   link.textContent='改用元角分換算（需重新輸入）'
   status.append(' ',link)
 }
 return}
 if(cfg.id==='full-half-width'){show({converted:toFullHalf(s,mode.value)});status.textContent='';return}
 let result=mode.value==='dictionary'?dictionaryConvert(s,kanaDictionary):mode.value==='romaji'?romaji(s):{out:hira(s),unknown:[...new Set([...s.normalize('NFKC')].filter(c=>/[\p{L}]/u.test(c)&&!/[ぁ-ゖァ-ヺー]/u.test(c)))]};
 const approx=window.twNameKana?.(s)
 if(approx&&mode.value==='dictionary'&&!Object.hasOwn(kanaDictionary,s.trim())){result={out:input.dataset.reading||approx,unknown:[]}}
 show({hira:hira(result.out),kata:kata(result.out)});status.textContent=result.unknown.length?L.unknown+' · '+result.unknown.join(' '):''
 if(lang===0&&result.unknown.length)status.append(mode.value==='dictionary'?'。姓名讀音請先向本人確認，再用羅馬字或直接輸入假名。':mode.value==='kana'?'。這個模式只轉假名，英文字母請選羅馬字。':'。請用羅馬字，例如 sakura。')
 }
 if(mode){const ph=cfg.id==='kana-converter'?{dictionary:'你好 / coffee / 東京',romaji:'konnichiwa arigatou',kana:'こんにちは / カタカナ'}:{toHalf:'Ｈｅｌｌｏ　１２３！',toFull:'Hello 123!'};const setPh=()=>{input.placeholder=ph[mode.value]||''
 const note=document.getElementById('kana-choice')
 if(note){
   input.setAttribute('aria-describedby',note.id)
   note.textContent={dictionary:'查詞可輸入「東京」。中文姓名僅提供近似音，請確認實際讀音。',romaji:'知道讀音就輸入羅馬字，例如 sakura → さくら／サクラ。',kana:'已有假名就直接轉換，例如 サクラ → さくら。'}[mode.value]
 }};setPh();mode.onchange=()=>{setPh();update()}};
 actions.append(button(L.example,()=>{input.value=cfg.id==='text-counter'?'Hello world\n你好世界':cfg.id==='number-to-chinese'?'128500':cfg.id==='full-half-width'?(mode.value==='toHalf'?'Ｈｅｌｌｏ　Ｗｏｒｌｄ　１２３！':'Hello World 123!'):mode.value==='dictionary'?'你好 coffee 東京':mode.value==='romaji'?'konnichiwa arigatou':'こんにちは カタカナ';update()}));
 if(cfg.id==='kana-converter'){for(let k of ['hira','kata'])actions.append(button(L[k]+' · '+L.copy,async()=>{let val=out.querySelectorAll('strong')[k==='hira'?0:1]?.textContent||'';try{await navigator.clipboard.writeText(val);status.textContent=L.copied}catch{status.textContent=L.copyFail}}))}
 else if(cfg.id!=='text-counter'){actions.append(button(L.copy,async()=>{let val=out.querySelector('strong')?.textContent||'';if(cfg.id==='number-to-chinese'&&(!val||val==='-')){if(!status.textContent)status.textContent=L.invalid;return}try{await navigator.clipboard.writeText(val);status.textContent=L.copied}catch{status.textContent=L.copyFail}}))}
  input.oninput=e=>{update();if(e.isTrusted&&input.value.trim())window.gtMetric?.(status.textContent?'tool_error':'tool_complete')};form.onsubmit=e=>e.preventDefault();update()
 }
else if(cfg.id==='random-picker'){
 const mode=document.createElement('select'),input=document.createElement('textarea')
 const modeLabel=document.createElement('label'),listLabel=document.createElement('label')
 const unique=['名單抽選（不重複）','List without repeats','リストから重複なしで抽選'][lang]
 for(const [key,title] of [['listMode',L.listMode],['numMode',L.numMode],['unique',unique]])mode.add(new Option(title,key))
 modeLabel.append(L.mode,mode)
 input.rows=4
 input.value=['牛肉麵\n水餃\n咖哩飯\n便當','Pizza\nSushi\nRamen\nBurger','そば\nカレー\nおにぎり\nラーメン'][lang]
 listLabel.append(L.input,input)
 const actions=document.createElement('div')
 actions.className='extra-actions'
 const draw=button(L.pick,choose),again=button(['重新開一輪','Restart round','最初からやり直す'][lang],reset)
 const hint=document.createElement('p')
 hint.id='draw-help'
 hint.textContent=['每個名稱每輪只抽一次。同名請加編號，編輯名單會重新開一輪。','Each name is drawn once per round. Number identical names. Editing the list restarts the round.','同じ名前は各回に一度だけ選ばれます。同名の人には番号を付けてください。リストを編集すると最初からになります。'][lang]
 input.autocomplete='off'
 actions.append(draw,again)
 form.append(modeLabel,listLabel,hint,actions)
 let pool=null
 function reset(){
  pool=null
  listLabel.hidden=mode.value==='numMode'
  listLabel.style.display=listLabel.hidden?'none':''
  hint.hidden=again.hidden=mode.value!=='unique'
  if(hint.hidden)input.removeAttribute('aria-describedby')
  else input.setAttribute('aria-describedby',hint.id)
  again.style.display=again.hidden?'none':''
  draw.disabled=false
  out.replaceChildren()
  status.textContent=''
 }
 function choose(){
  if(draw.disabled)return
  if(mode.value==='numMode')show({picked:Math.floor(Math.random()*100)+1})
  else{
   if(!pool){
    const items=input.value.split(/[\n,，]+/).map(x=>x.trim()).filter(Boolean)
    if(!items.length){
     out.replaceChildren()
     status.textContent=['請先輸入至少一個選項。','Enter at least one option.','候補を一つ以上入力してください。'][lang]
     revealPick()
     window.gtMetric?.('tool_error')
     return
    }
    pool=mode.value==='unique'?[...new Set(items)]:items
   }
   const i=Math.floor(Math.random()*pool.length)
   show({picked:pool[i]})
   if(mode.value==='unique'){
    pool[i]=pool[pool.length-1]
    pool.pop()
    draw.disabled=!pool.length
    status.textContent=pool.length?['本輪剩餘 '+pool.length+' 個','Remaining: '+pool.length,'残り '+pool.length+' 件'][lang]:['本輪已抽完。','Round complete.','すべて抽選しました。'][lang]
   }
  }
  revealPick()
  window.gtMetric?.('tool_complete')
 }
 mode.onchange=input.oninput=reset
 form.onsubmit=e=>e.preventDefault()
 reset()
}else if(cfg.id==='meal-picker'){
 let ml=document.createElement('label');ml.append(L.mode);let mode=document.createElement('select');
 let opts=['breakfast','lunch','tea','dinner'];
 for(let k of opts){let op=document.createElement('option');op.value=k;op.textContent=L[k];mode.append(op)}
 ml.append(mode);form.append(ml);
 const meals={breakfast:L.mBreakfast,lunch:L.mLunch,tea:L.mTea,dinner:L.mDinner};
 function pick(){
 let arr=(meals[mode.value]||'').split('|').filter(Boolean);show({picked:arr.length?arr[Math.floor(Math.random()*arr.length)]:'-'})}
 let actions=document.createElement('div');actions.className='extra-actions';function choose(){pick();revealPick();window.gtMetric?.('tool_complete')}
 actions.append(button(L.pick,choose));form.append(actions);
 mode.onchange=choose;form.onsubmit=e=>e.preventDefault();pick()
}else{
 const qVal=new URLSearchParams(location.hash.slice(1)).get('gt')||new URLSearchParams(location.search).get('gt');
 let saved=null;if(qVal&&qVal.length<2048){try{const v=JSON.parse(qVal);if(Array.isArray(v)&&v.length<=cfg.fields.length&&v.every(x=>['string','number'].includes(typeof x)&&String(x).length<=80))saved=v}catch{}}
 cfg.fields.forEach((f,idx)=>{addField(f);if(Array.isArray(saved)&&saved[idx]!==undefined){let el=form.elements[f[0]];if(el)el.value=saved[idx]}});
 let acts=document.createElement('div');acts.className='extra-actions';
 acts.append(button(L.copy||['複製結果','Copy','コピー'][lang],async()=>{let txt=[...out.querySelectorAll('span')].map(s=>s.textContent).join('\n');try{await navigator.clipboard.writeText(txt);status.textContent=L.copied||'OK'}catch{status.textContent=L.copyFail||''}}));
  acts.append(button(L.share||['分享連結','Share link','共有リンク'][lang]||'Share link',async()=>{if(!confirm(['分享網址會包含所有欄位數值，確定要複製嗎？','Copy a link containing all entered values?','入力値を含むリンクをコピーしますか？'][lang]||'Copy a link containing all entered values?'))return;let v=[...form.querySelectorAll('input,select')].map(el=>el.value);let u=location.origin+location.pathname+'#gt='+encodeURIComponent(JSON.stringify(v));try{await navigator.clipboard.writeText(u);status.textContent=L.copied||'OK'}catch{status.textContent=u}}));
 acts.append(button(L.reset,()=>{try{localStorage.removeItem(storeKey)}catch{};if(location.search||location.hash.startsWith('#gt='))history.replaceState(null,'',location.pathname);setTimeout(numeric,0)},'reset'));
 form.append(acts);
 if(cfg.id==='jp-era'&&lang===2){
   const {year,direction,era}=form.elements
   direction.addEventListener('input',()=>{
     if(!year.value||!year.validity.valid)return
     const n=year.valueAsNumber
     if(direction.value==='1'){
       if([1926,1989,2019].includes(n)){year.value='';return}
       era.value=n>=2019?'0':n>=1989?'1':'2'
       year.value=n-[2019,1989,1926][era.selectedIndex]+1
     }else year.value=n+[2019,1989,1926][era.selectedIndex]-1
   })
 }
 form.oninput=()=>{numeric();window.gtMetric?.(status.textContent?'tool_error':'tool_complete')};form.onsubmit=e=>e.preventDefault();numeric();

}
