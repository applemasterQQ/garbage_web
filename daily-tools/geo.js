;(()=>{
 const get=id=>document.getElementById(id)
 function bind(id,run){
   const form=get(id),out=form.querySelector('output'),code=form.querySelector('[readonly]')
   form.oninput=()=>{out.textContent='';if(code)code.hidden=true}
   form.onsubmit=e=>{
     e.preventDefault()
     const result=run([...form.querySelectorAll('input,textarea:not([readonly])')].map(el=>el.value.trim()),code)
     out.textContent=result.error || result
     if(e.isTrusted && !form.dataset.preview)window.gtMetric?.(result.error?'tool_error':'tool_complete')
   }
 }
 get('example').onclick=()=>{
   get('review').querySelector('textarea').value='新竹市 1-10 龍山光復路下午班的關東路 187 巷沿線，2026 年 12 月 26 日擷取的時刻表列出預估 13:07 到。實際車位請查市府。來源 https://data.gov.tw/dataset/67582'
   const form=get('review')
   form.dataset.preview='true'
   try{form.requestSubmit()}finally{delete form.dataset.preview}
 }
 bind('review',([s])=>{
   if(!s)return {error:'請先輸入段落。'}
   const body=s.replace(/https?:\/\/\S+/gi,'')
   return [
     /https?:\/\/[\w.-]+\.[a-z]{2,}/i.test(s)?'找到網址，請開啟核對原始資料。':'補上可查證的原始網址。',
     /(?:19|20)\d\d[年./-]/.test(body)?'找到年份，請區分發布、擷取和生效日期。':'若內容會變動，補上資料日期。',
     /預估|預定|不含|僅限|適用|假設|可能|以.+為準/.test(body)?'找到條件用語，請確認它緊鄰結論。':'說明哪些情況不適用，特別是估算值。',
     '人工複核：去掉頁面標題後，還看得出適用對象和地區嗎？'
   ].join('\n')
 })
 bind('measure',values=>{
   const [n,m,c,b]=values.map(Number)
   if(b>Math.min(m,c)||m+c-b>n)return {error:'請檢查重疊次數。兩者都有不能超過任一項，扣除重疊後也不能超過總回答數。'}
   const rate=x=>x+' / '+n+'（'+(100*x/n).toFixed(1)+'%）'
   return '品牌提及率 '+rate(m)+'\n本站引用率 '+rate(c)+'\n兩者都沒有 '+(n-m-c+b)+' 次。僅代表這組回答，無法推算流量。'
 })
 bind('schema',([headline,name,url],code)=>{
   let u
   try{u=new URL(url)}catch{return {error:'請填寫完整網址。'}}
   if(!headline||!name||!/^https?:$/.test(u.protocol)||u.username||u.password)return {error:'請填寫標題、署名及不含帳密的 HTTP 或 HTTPS 網址。'}
   const data={'@context':'https://schema.org','@type':'BlogPosting',headline,author:{'@type':'Person',name},url:u.href}
   code.value='<script type="application/ld+json">\n'+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+'\n</script>'
   code.hidden=false
   code.select()
   return '已選取草稿，可直接複製。'
 })
})()
