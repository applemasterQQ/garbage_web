(()=>{
 const {sets,others,map}=window.twReadings,byChar=new Map()
 for(const [key,chars] of Object.entries(sets))for(const ch of chars)byChar.set(ch,key)
 const lang=document.documentElement.lang.slice(0,2)
 const [title,hint,edit,bad,copy,done]={
 zh:['中文姓名 → 日文假名','依國語發音近似音譯，非日語漢字讀音。多音字請逐字選擇，例如「崴」可選 wēi 或 wǎi。','修正片假名','無法判斷此字，請改填下方假名欄。','複製','已複製'],
 ja:['中国語名のカナ表記','中国語の発音をもとにした目安です。複数の読みがある字は選び直してください。','カナを修正','読みが不明です。かなを直接入力してください。','コピー','コピー済み'],
 en:['Chinese name to kana','Approximate Mandarin sounds, not Japanese kanji readings. Select the intended pronunciation of each character.','Edit katakana','Unknown character. Enter kana manually below.','Copy','Copied']
 }[lang]
 const options=c=>[...new Set([c==='崴'?'wei':byChar.get(c),byChar.get(c),...others[c]||[]].filter(Boolean))]
 window.gtKanaChoices=c=>options(c).map(k=>[k,map[k]])
 const split=v=>Array.from(v.normalize('NFKC').replace(/[\s·・]/g,''))
 window.twNameKana=v=>{const chars=split(v);return chars.length<=12&&chars.every(c=>byChar.has(c))?chars.map(c=>map[options(c)[0]]).join(''):''}
 function attach(parent,input,standalone){
  const box=document.createElement('div')
  box.className='readingPicker'
  box.innerHTML='<p>'+hint+'</p><div class="syllables"></div><label>'+edit+'<input maxlength="60"></label><div class="nameRow"><button type="button">'+copy+'</button><output></output></div>'
  parent.append(box)
  const editBox=box.querySelector('input'),list=box.querySelector('.syllables'),btn=box.querySelector('button'),out=box.querySelector('output')
  function refresh(sync=false){
   const val=kata(editBox.value)
   if(!standalone&&sync===true){input.dataset.reading=val;input.dispatchEvent(new Event('input'))}
   btn.textContent=copy;btn.disabled=!/^[ァ-ヶー・]+$/.test(val);out.textContent=btn.disabled?bad:hira(val)
   if(sync)window.gtMetric?.(btn.disabled?'tool_error':'tool_complete')
  }
  function combine(sync=false){editBox.value=Array.from(list.querySelectorAll('select'),s=>map[s.value]).join('');refresh(sync)}
  editBox.oninput=()=>refresh(true)
  btn.onclick=async()=>{editBox.value=kata(editBox.value);try{await navigator.clipboard.writeText(editBox.value);btn.textContent=done}catch{editBox.select()}}
  function update(e){if(e?.type==="input"&&input.dataset.reading)return;
   const chars=split(input.value)
   list.replaceChildren();box.hidden=!chars.length||(!standalone&&(!twNameKana(input.value)||Object.hasOwn(kanaDictionary,input.value.trim())))
   if(box.hidden)return
   if(!twNameKana(input.value)){editBox.value='';refresh();if(e&&standalone)window.gtMetric?.('tool_error');return}
   for(const c of chars){
    const label=document.createElement('label'),sel=document.createElement('select')
    label.textContent=c
    for(const key of options(c))sel.add(new Option(key.replace('v','ü')+' · '+map[key],key))
    sel.onchange=()=>combine(true);label.append(sel);list.append(label)
   }
   combine()
   if(e&&standalone)window.gtMetric?.('tool_complete')
  }
  input.addEventListener('beforeinput',()=>delete input.dataset.reading);input.addEventListener('input',update);
  parent.closest('form')?.querySelector('select')?.addEventListener('change',update)
  update()
 }
 const head=document.querySelector('#names h2'),wrap=document.createElement('div')
 wrap.innerHTML='<label>'+title+'<input autocomplete="off" maxlength="12" placeholder="林小明"></label>'
 head.after(wrap);attach(wrap,wrap.querySelector('input'),true)
 const main=document.querySelector('#tool-form textarea')
 if(main)attach(main.closest('form'),main,false)
})()
