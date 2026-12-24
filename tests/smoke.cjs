const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync('extension/'+file,'utf8')
const url='https://nas.example/transmission/rpc',hash='a'.repeat(40)
let opened=0
const calls=[],events={},els={},prefs={}
const el=id=>els[id]??={setAttribute(){},focus(){},value:'',selectedIndex:0,classList:{toggle(key,on){this[key]=on}},add(){},replaceChildren(){},insertAdjacentHTML(){}}
const env={URL,AbortController,setTimeout,clearTimeout,setInterval(){},Option:function(){},window:{innerWidth:780,innerHeight:560,addEventListener(){}},
 document:{getElementById:el,querySelector:el,documentElement:{},body:{...el('body'),querySelectorAll:()=>[]},addEventListener:(k,f)=>events[k]=f},
 browser:{runtime:{openOptionsPage(){opened++}},storage:{local:{get:async()=>({url,...prefs}),set:async v=>Object.assign(prefs,v)}},extension:{getBackgroundPage:()=>({getRates:()=>[{time:Date.now()-60000,dl:0,ul:0},{time:Date.now(),dl:6.1,ul:0.2}],badge:async()=>1,trackerWarnings:async()=>({})})}},
 async fetch(target,opts){
  assert.equal(target,url)
  const msg=JSON.parse(opts.body)
  if(!opts.headers['X-Transmission-Session-Id'])return {status:409,headers:{get:()=> 'demo'}}
  if(msg.jsonrpc)return {ok:true,json:async()=>({result:'method name not recognized'})}
  calls.push(msg)
  const torrent={name:'<test>',status:6,labels:['<unsafe>'],uploadRatio:1.9,rateUpload:50,rateDownload:0,totalSize:1e9,percentDone:1,hashString:hash,trackers:[{announce:'https://demo.example/private-key'},{announce:'udp://backup.example:123/hidden-token'},{announce:'https://demo.example/private-key'}]}
  return {ok:true,json:async()=>({result:'success',arguments:{torrents:[torrent]}})}
 }}
Object.assign(env,{window:env.window||{addEventListener(){}},document:env.document||{},localStorage:{getItem:()=>null}})
env.browser.i18n={getUILanguage:()=>'fr-FR'}
vm.createContext(env)
vm.runInContext(fs.readFileSync('extension/locale.js','utf8'),env)
for(const name of ['background.js','options.js','rpc.js','popup.js'])new vm.Script(read(name))
vm.runInContext(read('rpc.js')+'\n'+read('preferences.js')+'\n'+read('popup.js'),env)
const tick=()=>new Promise(r=>setImmediate(r))
;(async()=>{
 await tick()
 const markup=read('popup.html')
 assert.equal(markup.match(/id="options"/g)?.length,1)
 assert.match(markup,/<header>[^]*id="theme"[^]*id="options"[^>]*aria-label="Réglages">\s*<svg[^]*?<\/svg>\s*<\/button><\/header>/)
 assert(!markup.split('<footer>')[1].includes('id="options"'))
 el('options').onclick()
 assert.equal(opened,1)
 assert.equal(env.webAddress({url}),'https://nas.example/transmission/web/')
 assert.equal(env.webAddress({url:'http://nas.example:9091/proxy/transmission/rpc/'}),'http://nas.example:9091/proxy/transmission/web/')
 assert.equal(env.webAddress({url,webUrl:'https://custom.example/'}),'https://custom.example/')
 assert.equal(env.webAddress({url,flood:'https://legacy.example/'}),'https://legacy.example/')
 assert.equal(env.webAddress({url,webUrl:'',flood:'https://legacy.example/'}),'https://nas.example/transmission/web/')
 assert.equal(env.webAddress({url:'https://nas.example/api'}),null)
 assert.throws(()=>env.webAddress({url,webUrl:'javascript:void(0)'}))
 assert.equal(el('badge').textContent,1)
 assert.equal(el('stats').innerHTML.match(/class="spark"/g).length,2)
 assert(el('stats').innerHTML.includes('6,1')&&el('stats').innerHTML.includes('0,2'))
 assert(!el('stats').innerHTML.includes('NaN'))
 const html=el('list').innerHTML
 assert(html.includes('demo.example')&&html.includes('&lt;test&gt;')&&!html.includes('private-key')&&!html.includes('<unsafe>'))
 assert(html.includes('demo.example +1')&&html.includes('data-tracker="0"'))
 const multi=vm.runInContext('data[0].hosts',env)
 for(const single of [[],['demo.example']]){
  env.sample=single
  vm.runInContext('data[0].hosts=sample;render()',env)
  assert(!el('list').innerHTML.includes('data-tracker='))
  assert(!el('list').innerHTML.includes('aria-controls="trackerTip"'))
  assert(el('list').innerHTML.includes(single.length?'demo.example':'Aucun tracker'))
 }
 env.sample=multi
 vm.runInContext('data[0].hosts=sample;render()',env)
 const tr={dataset:{tracker:'0'},closest(){return this},contains(x){return x===this},setAttribute(){},getBoundingClientRect(){return {left:650,top:460,bottom:480}}}
 const tip=el('trackerTip')
 Object.assign(tip,{offsetWidth:220,offsetHeight:100,style:{},contains:()=>false})
 el('list').onmouseover({target:tr,relatedTarget:null})
 assert.equal(tip.hidden,false)
 assert(tip.innerHTML.includes('demo.example<br>backup.example')&&!tip.innerHTML.includes('hidden-token')&&!tip.innerHTML.includes('private-key'))
 assert.equal(tip.style.top,'354px')
 el('list').onclick({target:tr})
 el('list').onmouseout({target:tr,relatedTarget:null})
 assert.equal(tip.hidden,false)
 el('list').onclick({target:tr})
 assert.equal(tip.hidden,true)
 el('list').onkeydown({target:tr,key:'Enter',preventDefault(){}})
 assert.equal(tip.hidden,false)
 events.keydown({key:'Escape'})
 assert.equal(tip.hidden,true)
 assert.equal(calls.length,1)
 const full={dataset:{full:''},scrollWidth:350,clientWidth:100,textContent:'Long <title>',closest(){return this},contains(){return false},setAttribute(){},getBoundingClientRect:tr.getBoundingClientRect}
 el('list').onmouseover({target:full,relatedTarget:null})
 assert.equal(tip.innerHTML,'Long &lt;title&gt;')
 events.keydown({key:'Escape'})
 vm.runInContext("data[0].warning={level:'red',message:'Refus'};render()",env)
 assert(el('list').innerHTML.includes('class="warning red"'))
 const mark={...tr,dataset:{warning:'0'}}
 el('list').onmouseover({target:mark,relatedTarget:null})
 assert.equal(tip.innerHTML,'Refus')
 events.keydown({key:'Escape'})
 const btn={dataset:{id:'0'},classList:{add(){},remove(){},contains:()=>true},setAttribute(){},contains(x){return x===this},closest(){return this}}
 function click(){events.click({target:btn});el('list').onclick({target:btn})}
 click();assert.equal(btn.textContent,'?');events.keydown({key:'Escape'});click()
 assert.equal(calls.length,1)
 click();await tick()
 assert.deepEqual(calls[1],{method:'torrent-remove',arguments:{ids:[hash],'delete-local-data':false}})
 assert.equal(calls[2].method,'torrent-get')
 assert.throws(()=>env.mutate(url,'torrent-remove',''))
 assert(!read('options.html').match(/id="deleteFiles"[^>]*checked/))
 const rule={url,username:'',enabled:true}
 assert.equal(env.removesFiles({url,fileRemoval:{...rule,enabled:'true'}}),false)
 assert.equal(env.removesFiles({url,username:'other',fileRemoval:rule}),false)
 assert.equal(env.removesFiles({url:url+'/other',fileRemoval:rule}),false)
 prefs.fileRemoval=rule
 env.rule=rule
 vm.runInContext('cfg.fileRemoval=rule;render()',env)
 assert.match(el('list').innerHTML,/remove destructive/)
 assert.equal(el('removeNote').textContent,'')
 assert.equal(el('removeNote').className,'')
 click()
 assert.match(el('removeNote').textContent,/ET ses fichiers/)
 assert.equal(el('removeNote').className,'danger')
 assert.equal(calls.length,3)
 events.keydown({key:'Escape'})
 assert.equal(el('removeNote').textContent,'')
 assert.equal(el('removeNote').className,'')
 click()
 events.click({target:{}})
 assert.equal(el('removeNote').textContent,'')
 click()
 await new Promise(resolve=>setTimeout(resolve,5100))
 assert.equal(el('removeNote').textContent,'')
 assert.equal(el('removeNote').className,'')
 assert.equal(calls.length,3)
 click()
 prefs.fileRemoval={...rule,enabled:false}
 click();await tick()
 assert.equal(calls.length,3)
 prefs.fileRemoval=rule
 click();click();await tick()
 assert.deepEqual(calls[3],{method:'torrent-remove',arguments:{ids:[hash],'delete-local-data':true}})
 assert.equal(calls[4].method,'torrent-get')
 assert.equal(el('removeNote').textContent,'')
 prefs.fileRemoval={...rule,enabled:false}
 vm.runInContext('cfg.fileRemoval=undefined;render()',env)
 click();click();await tick()
 assert.deepEqual(calls[5],{method:'torrent-remove',arguments:{ids:[hash],'delete-local-data':false}})
 for(const method of ['torrent-stop','torrent-start'])await env.mutate(url,method,hash)
 assert.deepEqual(calls.slice(-2).map(c=>c.method),['torrent-stop','torrent-start'])
 el('tabs').onclick({target:{dataset:{tab:'2'}}})
 assert.equal(prefs['filters:'+url].tab,2)
 assert.equal(el('clearFilters').disabled,false)
 el('labels').value='<unsafe>'
 const pick=i=>el('orderMenu').onclick({target:{dataset:{sort:String(i)}}})
 const flip=()=>el('reverseOrder').onclick()
 const sorted=()=>vm.runInContext("(()=>{const r=[{name:'B',size:3,ratio:1},{name:'A',size:1,ratio:2}];sortRows(r);return r.map(t=>t.name).join('')})()",env)
 for(const [i,first] of ['BA','AB','BA','AB'].entries()){
  if(i)pick(i)
  assert.equal(sorted(),first)
  flip()
  assert.equal(sorted(),first==='AB'?'BA':'AB')
  assert.equal(prefs['filters:'+url].reversed,true)
  pick(i)
  assert.equal(sorted(),first)
 }
 pick(2)
 flip()
 el('filters').oninput({target:el('labels')})
 assert.equal(el('labels').classList.filtered,true)
 assert.equal(el('hosts').classList.filtered,false)
 assert.equal(el('order').classList.filtered,true)
 el('query').value='missing'
 el('hosts').value='demo.example'
 el('filters').reset=el('clearFilters')
 el('clearFilters').onclick()
 assert.equal(el('clearFilters').disabled,true)
 assert.equal(el('labels').classList.filtered,false)
 assert.equal(prefs['filters:'+url].tab,0)
 assert.equal(prefs['filters:'+url].reversed,false)
 assert.equal(prefs['filters:'+url].order,0)
 for(const id of ['query','hosts','labels'])assert.equal(el(id).value,'')
 assert.equal(el('reverseOrder').textContent,'Plus récents ↓')
 assert(!read('popup.html').includes('id="reset"'))
 const prev=calls.length
 el('reload').onclick()
 await tick()
 assert.equal(calls.length,prev+1)
 vm.runInContext("data=Array.from({length:10000},(_,i)=>({...data[0],name:'item'+i,position:i}));order=0;reversed=true;render()",env)
 el('list').scrollTop=799690
 el('list').onscroll()
 assert.equal(el('list').innerHTML.match(/<article/g).length,16)
 assert.match(el('list').innerHTML,/data-id="0"/)
 assert(!el('list').innerHTML.includes('data-id="9999"'))
 el('list').scrollTop=0
 el('list').onscroll()
 assert.match(el('list').innerHTML,/data-id="9999"/)
 console.log('OK: session, list, escaping, tracker privacy, cancel, two clicks, keep files, target, pause/resume')
})().catch(err=>{console.error(err);process.exitCode=1})