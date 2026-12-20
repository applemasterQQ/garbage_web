(()=>{
const root=document.getElementById('names'),q=id=>root.querySelector('#'+id)
const [invalid,copy,done,again,correct,next]={
 zh:['請填假名或日文羅馬字，漢字請先確認讀音。','複製','已複製','再試一次','答對了','下一題'],
 en:['Use kana or Japanese romaji. Confirm kanji readings first.','Copy','Copied','Try again','Correct','Next'],
 ja:['読みをかな・ローマ字で入力してください。','コピー','コピー済み','もう一度','正解','次へ']
}[document.documentElement.lang.slice(0,2)]
const half=new Map()
for(let i=0xff66;i<=0xff9d;i++)for(let mark of ['','ﾞ','ﾟ']){
 const s=String.fromCharCode(i)+mark,k=s.normalize('NFKC')
 if(k.length===1)half.set(k,s)
}
function readings(id) {
 const target=q(id+'Options'), raw=q(id).value.normalize('NFKC').replace(/[s·・]/g,'')
 target.replaceChildren()
 if(!window.twNameKana(raw))return
 for(const char of raw){
  const label=document.createElement('label'),sel=document.createElement('select')
  label.textContent=char
  for(const [reading,kana] of window.gtKanaChoices(char))sel.add(new Option(reading.replace('v','ü')+' · '+kana,kana))
  sel.onchange=update; label.append(sel);target.append(label)
 }
}
function format(value,id){
 const raw=value.normalize('NFKC').trim().replace(/[-‐]/g,'ー')
 if(!raw)return ''
 const full=Array.from(q(id+'Options').querySelectorAll('select'),el=>el.value).join('')||kata(romaji(raw).out)
 if(!/^[ァ-ヴー]+$/.test(full))return null
 return q('nameFormat').value==='h'?hira(full):q('nameFormat').value==='n'?[...full].map(k=>half.get(k)).join(''):full
}
function update(){
 for(const id of ['family','given']){
  const value=format(q(id).value,id),out=q(id+'Result'),button=q(id+'Copy')
  out.value=value||'';button.disabled=!value;button.textContent=copy
  q(id+'Error').textContent=value===null?invalid:''
 }
 const names=[q('familyResult').value,q('givenResult').value]
 const valid=names.every(Boolean)
 if(q('nameOrder').selectedIndex)names.reverse()
 q('combinedResult').value=valid?names.join(['　',' ',''][q('nameSpace').selectedIndex]):''
 q('combinedCopy').disabled=!valid;q('combinedCopy').textContent=copy
 if(valid)window.gtMetric?.('tool_complete')
}
for(const id of ['family','given']){
 q(id).oninput=()=>{readings(id);update()};readings(id)
 q(id+'Copy').onclick=async e=>{
  const out=q(id+'Result'),b=e.currentTarget
  try{await navigator.clipboard.writeText(out.value);b.textContent=done}catch{out.focus();out.select()}
 }
}
for(const id of ['nameOrder','nameSpace','nameFormat'])q(id).onchange=update
q('combinedCopy').onclick=async()=>{
 const el=q('combinedResult')
 try{await navigator.clipboard.writeText(el.value);q('combinedCopy').textContent=done}catch{el.focus();el.select()}
}
update()
const deck=Array.from('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん')
const queue=[],random=a=>a[Math.floor(Math.random()*a.length)]
function question(){
 const key=queue.shift()||random(deck),options=new Set([key])
 while(options.size<4)options.add(random(deck))
 q('promptKana').textContent=key;q('feedbackKana').textContent='';q('answersKana').replaceChildren()
 let missed=false
 const pool=[...options]
 while(pool.length){
  const k=pool.splice(Math.floor(Math.random()*pool.length),1)[0],b=document.createElement('button')
  b.type='button';b.textContent=kata(k)
  b.onclick=()=>{
   if(k!==key){missed=true;b.disabled=true;q('feedbackKana').textContent=again;return}
   if(missed)queue.push(random(deck.filter(x=>x!==key)),key)
   q('feedbackKana').textContent=correct+' · '+key+' → '+kata(key)
   const n=document.createElement('button');n.textContent=next;n.onclick=question;q('answersKana').replaceChildren(n)
  }
  q('answersKana').append(b)
 }
}
question()
})()
