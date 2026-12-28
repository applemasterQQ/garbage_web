const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
function run(name,samples){
 const file=ext=>fs.readFileSync(__dirname+'/../daily-tools/'+name+'.'+ext,'utf8')
 const source=file('js'),html=file('html')
 assert(html.includes('href="https://garbagetools.com/'+name+'"'))
 const inputs=[...html.matchAll(/<input [^>]*name="([^"]+)" value="([^"]+)"/g)].map(([,name,value])=>({name,valueAsNumber:+value}))
 const output={},handlers={},month={addEventListener:(name,handler)=>handlers[name]=handler}
 const fruits=[...html.matchAll(/data-months="([^"]+)"/g)].map(([,months])=>({dataset:{months}}))
 const form={querySelector:()=>output,querySelectorAll:()=>inputs,checkValidity:()=>true,addEventListener:(name,handler)=>handlers[name]=handler}
 vm.runInNewContext(source,{document:{getElementById:id=>id==='month'?month:form,querySelectorAll:()=>fruits}})
 for(const [values,expect] of samples){
   for(const [key,value] of Object.entries(values))inputs.find(x=>x.name===key).valueAsNumber=value
   handlers.input()
   assert.match(output.textContent,expect)
   assert.doesNotMatch(output.textContent,/NaN|Infinity|undefined/)
 }
 if(fruits.length){
  for(let i=1;i<=12;i++){month.value=String(i);handlers.change();assert(fruits.some(x=>!x.hidden))}
  month.value='1';handlers.change();assert.equal(fruits.filter(x=>!x.hidden).length,2)
  month.value='0';handlers.change();assert.equal(fruits.filter(x=>!x.hidden).length,6)
 }
}
run('ski',[[{},/30,320[\s\S]+42,640[\s\S]+17 天/],[{days:17},/費用相同/],[{days:18},/購買省/],[{gear:500},/無法靠/],[{buy:0},/首日/]])
run('agriculture',[[{},/90 公斤[\s\S]+4,050 元[\s\S]+45 元[\s\S]+差額 900 元/],[{loss:100},/沒有可售量[\s\S]+-3,600 元/],[{loss:0,kg:3,cost:1,fee:0,fixed:0},/0.34 元/]])
console.log('Ski, crop and month filters passed')
