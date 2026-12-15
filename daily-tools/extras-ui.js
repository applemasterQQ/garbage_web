
const cfg=JSON.parse(document.querySelector('#tool-config').textContent),form=document.querySelector('#tool-form'),out=document.querySelector('#tool-results'),status=document.querySelector('#tool-status'),L=cfg.labels;
const lang=cfg.lang,number=new Intl.NumberFormat(['zh-TW','en','ja-JP'][lang],{maximumFractionDigits:6});
function show(values){out.replaceChildren();for(let [key,value] of Object.entries(values)){let row=document.createElement('span'),strong=document.createElement('strong');row.append(L[key]||key);strong.textContent=typeof value==='number'?(['roc','ad'].includes(key)?String(value):number.format(value)):value;row.append(strong);out.append(row)}}
function dateAt(offset){return new Date(Date.now()+28800000+offset*86400000).toISOString().slice(0,10)}
function addField(field){let [key,val,min,max,step,opts]=field;let label=document.createElement('label');label.append(L[key]||key);let el;
if(opts){el=document.createElement('select');opts.forEach((o,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=L[o]||o;el.append(opt)});el.value=val}
else {el=document.createElement('input');el.required=true;if(val==='today'||val==='week'){el.type='date';el.value=dateAt(val==='week'?7:0)}else{el.type='number';el.min=min;el.max=max;el.step=step||'any';el.value=val}}
el.name=key;label.append(el);form.append(label)}
function numeric(){if(!form.checkValidity()){out.replaceChildren();status.textContent=L.invalid;return}
try{let vals=[...form.querySelectorAll('input,select')].map(el=>el.type==='date'?el.value:Number(el.value));let result=calculate(cfg.id,vals);if(Object.values(result).some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error();show(result);status.textContent=''}catch(e){out.replaceChildren();status.textContent=L.invalid}}
function button(label,fn,type='button'){let b=document.createElement('button');b.type=type;b.textContent=label;b.onclick=fn;return b}
if(cfg.id==='kana-converter'||cfg.id==='text-counter'){
 let label=document.createElement('label');label.append(L.input);let input=document.createElement('textarea');input.rows=5;input.maxLength=20000;input.placeholder=cfg.id==='kana-converter'?'你好 / coffee / konnichiwa':'';label.append(input);
 let mode;if(cfg.id==='kana-converter'){let ml=document.createElement('label');ml.append(L.mode);mode=document.createElement('select');for(let k of ['dictionary','romaji','kana']){let op=document.createElement('option');op.value=k;op.textContent=L[k];mode.append(op)}ml.append(mode);form.append(ml)}
 form.append(label);let actions=document.createElement('div');actions.className='extra-actions';form.append(actions);
 function update(){let s=input.value;if(cfg.id==='text-counter'){show(countText(s));status.textContent='';return}
 let result=mode.value==='dictionary'?dictionaryConvert(s,kanaDictionary):mode.value==='romaji'?romaji(s):{out:hira(s),unknown:[...new Set([...s.normalize('NFKC')].filter(c=>/[\p{L}]/u.test(c)&&!/[ぁ-ゖァ-ヺー]/u.test(c)))]};
 show({hira:hira(result.out),kata:kata(result.out)});status.textContent=result.unknown.length?L.unknown+' · '+result.unknown.join(' '):''}
 if(mode)mode.onchange=()=>{input.value='';update()};
 actions.append(button(L.example,()=>{input.value=cfg.id==='text-counter'?'Hello world\n你好世界':mode.value==='dictionary'?'你好 coffee 東京':mode.value==='romaji'?'konnichiwa arigatou':'こんにちは カタカナ';update()}));
 if(mode)for(let k of ['hira','kata'])actions.append(button(L[k]+' · '+L.copy,async()=>{let val=out.querySelectorAll('strong')[k==='hira'?0:1]?.textContent||'';try{await navigator.clipboard.writeText(val);status.textContent=L.copied}catch{status.textContent=L.copyFail}}));
 input.oninput=update;form.onsubmit=e=>e.preventDefault();update()
}else{
 cfg.fields.forEach(addField);form.append(button(L.reset,()=>setTimeout(numeric,0),'reset'));form.oninput=numeric;form.onsubmit=e=>e.preventDefault();numeric()
}
