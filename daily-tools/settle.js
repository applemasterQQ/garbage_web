;(()=>{
 const form=document.getElementById('settle')
 const vi=document.documentElement.lang==='vi'
 const scale=vi?1:100
 const fmt=new Intl.NumberFormat(vi?'vi-VN':'th-TH',{style:'currency',currency:vi?'VND':'THB'})
 const money=n=>fmt.format(n/scale)
 const count=form.querySelector('select'),rows=[...form.querySelectorAll('label[data-member]')]
 const out=form.querySelector('output'),list=form.querySelector('ol')
 const member=i=>(vi?'Người ':'คนที่ ')+(i+1)
 function render(){
   const n=Number(count.value)
   rows.forEach((row,i)=>{row.hidden=i>=n;row.querySelector('input').disabled=i>=n})
   const payments=rows.slice(0,n).map(row=>{
     const field=row.querySelector('input')
     return field.validity.valid&&field.value!==''?Math.round(field.valueAsNumber*scale):NaN
   })
   list.replaceChildren()
   if(!payments.every(Number.isSafeInteger)){
     out.textContent=vi?'Nhập số tiền nguyên từ 0 đến 999.999.999 ₫ cho mỗi người.':'กรอกยอด 0 ถึง 999,999,999 บาทต่อคน โดยใส่ทศนิยมได้ไม่เกิน 2 ตำแหน่ง'
     return
   }
   const total=payments.reduce((a,b)=>a+b,0),share=Math.floor(total/n),extra=total%n
   const net=payments.map((v,i)=>v-share-(i<extra?1:0))
   out.textContent=(vi?'Tổng cộng ':'รวม ')+money(total)+(vi?' · Mỗi người ':' · คนละ ')+money(share)+(extra?(vi?' · '+extra+' người đầu tiên mỗi người chịu thêm 1 ₫':' · '+extra+' คนแรกจ่ายเพิ่มคนละ 1 สตางค์'):'')
   function line(text){const li=document.createElement('li');li.textContent=text;list.append(li)}
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
     if(net[i]>=0||net[j]<=0)continue
     const amount=Math.min(-net[i],net[j])
     net[i]+=amount;net[j]-=amount
     line(member(i)+(vi?' chuyển cho ':' โอนให้ ')+member(j)+' · '+money(amount))
   }
   if(!list.children.length)line(vi?'Không ai cần chuyển thêm tiền.':'ไม่ต้องโอนเงินเพิ่ม')
 }
 form.addEventListener('input',render)
 form.addEventListener('submit',e=>{e.preventDefault();render()})
 form.addEventListener('reset',()=>setTimeout(render,0))
 render()
})()
