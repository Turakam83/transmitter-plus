const dom=require('./dom.cjs')
// Offline benchmark. Run with node --expose-gc tests/bench.cjs [extension directory].
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync((process.argv[2]||'extension')+'/'+name+'.js','utf8')
const els={},el=id=>els[id]??={selectedIndex:0,value:'',scrollTop:0,clientHeight:310,setAttribute(){},add(){},replaceChildren(){},classList:{toggle(){}},insertAdjacentHTML(){},...dom.methods,querySelectorAll:()=>[]}
let wire
const url='https://demo.example/transmission/rpc'
const bg={badge:async()=>95,getRates:()=>[],trackerWarnings:async()=>({}),rpc:async()=>JSON.parse(wire)}
const ctx={URL,AbortController,setTimeout,clearTimeout,setInterval(){},Option:function(){},window:{addEventListener(){}},document:{...dom.document,body:el('body'),documentElement:{},getElementById:el,querySelector:el,addEventListener(){}},
 browser:{storage:{local:{get:async()=>({url}),set:async()=>{}}},i18n:{getUILanguage:()=>'fr'},extension:{getBackgroundPage:()=>bg},runtime:{}},
 fetch:async()=>({ok:true,json:async()=>({result:'success',arguments:JSON.parse(wire)})})}
vm.createContext(ctx)
function input(n){
 return JSON.stringify({torrents:Array.from({length:n},(_,i)=>({hashString:i.toString(16).padStart(40,'0'),status:i%3===0?4:6,name:'Public.Archive.Sample.'+i+'.mkv',labels:['Group '+i%12],uploadRatio:i%451/100,totalSize:1e9+i,percentDone:i%3===0?.81:1,rateDownload:10,rateUpload:20,addedDate:i,eta:95,trackers:[{announce:'https://demo.example/announce'}],trackerStats:[{hasAnnounced:true,lastAnnounceSucceeded:true}]}))})
}
wire=input(10)
for(const name of ['locale','rpc','preferences','popup'])vm.runInContext(read(name),ctx)
const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]
;(async()=>{
 await new Promise(resolve=>setImmediate(resolve))
 for(const n of [100,1000,5000,10000]){
  const times=[],memory=[]
  wire=input(n)
  for(let i=0;i<3;i++){
   vm.runInContext("data=[];if(typeof visibleRows!=='undefined')visibleRows=[]",ctx)
   el('list').innerHTML=''
   global.gc()
   const before=process.memoryUsage().heapUsed,t=performance.now()
   await ctx.load()
   times.push(+(performance.now()-t).toFixed(1))
   assert.equal(vm.runInContext('data.length',ctx),n)
   global.gc()
   memory.push(+((process.memoryUsage().heapUsed-before)/1048576).toFixed(2))
  }
  const html=el('list').innerHTML
  console.log(JSON.stringify({n,ms:median(times),heapMiB:median(memory),rows:(html.match(/<article/g)||[]).length,bytes:Buffer.byteLength(html)}))
 }
})().catch(err=>{console.error(err);process.exitCode=1})
