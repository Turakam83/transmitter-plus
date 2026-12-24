const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync('extension/'+file,'utf8')
const url='https://nas.example/transmission/rpc',hash='a'.repeat(40)
const calls=[],events={},els={}
const el=id=>els[id]??={value:'',selectedIndex:0,classList:{toggle(){}},add(){},replaceChildren(){},insertAdjacentHTML(){}}
const env={URL,AbortController,setTimeout,clearTimeout,setInterval(){},Option:function(){},window:{addEventListener(){}},
 document:{getElementById:el,querySelector:el,body:el('body'),addEventListener:(k,f)=>events[k]=f},
 browser:{runtime:{},storage:{local:{get:async()=>({url})}},extension:{getBackgroundPage:()=>({badge:async()=>1})}},
 async fetch(target,opts){
  assert.equal(target,url)
  const msg=JSON.parse(opts.body)
  if(!opts.headers['X-Transmission-Session-Id'])return {status:409,headers:{get:()=> 'demo'}}
  calls.push(msg)
  const torrent={name:'<test>',status:6,labels:['<unsafe>'],uploadRatio:1.9,rateUpload:50,rateDownload:0,totalSize:1e9,percentDone:1,hashString:hash,trackers:[{announce:'https://demo.example/private-key'}]}
  return {ok:true,json:async()=>({result:'success',arguments:{torrents:[torrent]}})}
 }}
vm.createContext(env)
for(const name of ['background.js','options.js','rpc.js','popup.js'])new vm.Script(read(name))
vm.runInContext(read('rpc.js')+'\n'+read('popup.js'),env)
const tick=()=>new Promise(r=>setImmediate(r))
;(async()=>{
 await tick()
 assert.equal(env.webAddress({url}),'https://nas.example/transmission/web/')
 assert.equal(env.webAddress({url:'http://nas.example:9091/proxy/transmission/rpc/'}),'http://nas.example:9091/proxy/transmission/web/')
 assert.equal(env.webAddress({url,webUrl:'https://custom.example/'}),'https://custom.example/')
 assert.equal(env.webAddress({url,flood:'https://legacy.example/'}),'https://legacy.example/')
 assert.equal(env.webAddress({url,webUrl:'',flood:'https://legacy.example/'}),'https://nas.example/transmission/web/')
 assert.equal(env.webAddress({url:'https://nas.example/api'}),null)
 assert.throws(()=>env.webAddress({url,webUrl:'javascript:void(0)'}))
 assert.equal(el('badge').textContent,1)
 const html=el('list').innerHTML
 assert(html.includes('demo.example')&&html.includes('&lt;test&gt;')&&!html.includes('private-key')&&!html.includes('<unsafe>'))
 const btn={dataset:{id:'0'},classList:{add(){},remove(){},contains:()=>true},setAttribute(){},contains(x){return x===this},closest(){return this}}
 function click(){events.click({target:btn});el('list').onclick({target:btn})}
 click();assert.equal(btn.textContent,'?');events.keydown({key:'Escape'});click()
 assert.equal(calls.length,1)
 click();await tick()
 assert.deepEqual(calls[1],{method:'torrent-remove',arguments:{ids:[hash],'delete-local-data':false}})
 assert.equal(calls[2].method,'torrent-get')
 assert.throws(()=>env.mutate(url,'torrent-remove',''))
 for(const method of ['torrent-stop','torrent-start'])await env.mutate(url,method,hash)
 assert.deepEqual(calls.slice(-2).map(c=>c.method),['torrent-stop','torrent-start'])
 console.log('OK: session, list, escaping, tracker privacy, cancel, two clicks, keep files, target, pause/resume')
})().catch(err=>{console.error(err);process.exitCode=1})