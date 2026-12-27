(() => {
  const form = document.querySelector('#amount, #tool-form')
  const input = form.querySelector('input, textarea')
  const integer = form.id === 'tool-form'
  const result = document.querySelector('main output')
  const [examples,copy,copied,manual,bad] = ({
    zh:['試填範例','複製國字金額','已複製','已選取，請手動複製','請貼上完整金額，最多兩位小數。'],
    en:['Try an example','Copy Chinese amount','Copied','Selected. Copy manually.','Paste a valid amount with up to two decimal places.'],
    ja:['入力例','漢数字をコピー','コピーしました','選択した文字をコピーしてください','小数点以下2桁までの金額を貼り付けてください。']
  })[document.documentElement.lang.split('-')[0]]
  const panel = document.createElement('div')
  panel.className='extra-actions'
  const note = document.createElement('p')
  note.setAttribute('role','status')
  const action=(text,fn)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=text
    b.onclick=fn
    b.style.cssText='width:auto;margin:4px;padding:8px 12px;font-size:15px'
    panel.append(b)
    return b
  }
  const load = value=>{
    input.value=value.replaceAll(',','')
    input.dispatchEvent(new Event('input',{bubbles:true}))
  }
  panel.append(examples+' ')
  for(const n of integer ? ['10,005','100,001,000'] : ['12.35','10,005.06']) action(n,()=>load(n))
  form.append(panel,note)
  input.addEventListener('input',()=>note.textContent='')
  form.addEventListener('reset',()=>note.textContent='')
  if(integer) return
  input.addEventListener('paste',e=>{
    if(!e.clipboardData)return
    const value=e.clipboardData.getData('text').trim().replace(/[０-９，．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
    e.preventDefault()
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value)||Number(value.replaceAll(',',''))>=1e12){
      load('')
      note.textContent=bad
      return
    }
    load(value)
  })
  const btn=action(copy,async()=>{
    const target=result.querySelector('strong')
    if(!target||!input.validity.valid)return
    try { await navigator.clipboard.writeText(target.textContent); note.textContent=copied }
    catch { const range=document.createRange(); range.selectNodeContents(target); const selection=getSelection(); selection.removeAllRanges(); selection.addRange(range); note.textContent=manual }
  })
  result.after(btn)
  function sync(){btn.disabled=!input.validity.valid||!result.querySelector('strong')}
  new MutationObserver(sync).observe(result,{childList:true,subtree:true})
  sync()
})()
