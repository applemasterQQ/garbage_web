(()=>{
 const shelf=document.querySelector('#features')
 if(shelf){
 const search=document.querySelector('.hero input[type=search]'),filters=[...shelf.querySelectorAll('button')],cards=[...shelf.querySelectorAll('[data-topic]')]
 function filter(){
 const cat=filters.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.category
 let count=0
 for(const c of cards){c.hidden=!!((cat&&cat!==c.dataset.topic)||!c.textContent.toLowerCase().includes(search.value.toLowerCase().trim()));if(!c.hidden)count++}
 const empty=document.getElementById('empty'); if(count && empty)empty.hidden=true; shelf.querySelector('output').textContent=count+' / '+cards.length
 }
 for(const b of filters)b.onclick=()=>{filters.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));filter()}
 search.addEventListener('input',filter);filter()
 }
 const share=document.querySelector('#share-story')
 if(share)share.onclick=async()=>{
 const url=document.querySelector('link[rel=canonical]').href
 try{
 if(navigator.share){await navigator.share({title:document.title,url});return}
 await navigator.clipboard.writeText(url);share.textContent=share.dataset.done
 }catch(e){if(e.name!=='AbortError')window.prompt('URL',url)}
 }
})()
