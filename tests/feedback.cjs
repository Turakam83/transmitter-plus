const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
let timer=0,click,count=94,mode='added',askFolder=false
const timers=new Map(),paint={},windows=[]
const url='https://demo.example/transmission/rpc'
const env={URL,crypto,
 setTimeout(fn,delay){assert.equal(delay,3000);timers.set(++timer,fn);return timer},
 clearTimeout(id){timers.delete(id)},
 browser:{
  browserAction:{
   setBadgeText({text}){paint.text=text},
   setBadgeBackgroundColor({color}){paint.color=color},
   setTitle({title}){paint.title=title}
  },
  runtime:{getURL:v=>v},
  alarms:{create(){},onAlarm:{addListener(){}}},
  storage:{local:{get:async()=>({url,askFolder})},onChanged:{addListener(){}}},
  windows:{onRemoved:{addListener(){}},create:async opts=>{windows.push(opts);return {id:1}}},
  contextMenus:{create(){},onClicked:{addListener(fn){click=fn}}}
 },
 rpc:async(_,method)=>{
  if(method==='session-stats')return {activeTorrentCount:count}
  assert.equal(method,'torrent-add')
  if(mode==='error')throw Error('Échec simulé')
  if(mode==='added')count++
  return {['torrent-'+mode]:{}}
 }}
vm.createContext(env)
for(const name of ['background','add'])vm.runInContext(fs.readFileSync('extension/'+name+'.js','utf8'),env)
const send=()=>click({menuItemId:'sendTorrent',linkUrl:'https://demo.example/test.torrent'})
const expire=()=>{assert.equal(timers.size,1);const fn=timers.get(timer);timers.clear();fn()}
;(async()=>{
 await env.badge()
 assert.equal(paint.text,'94')
 await send()
 assert.equal(paint.text,'✓')
 assert.equal(paint.color,'#087c48')
 assert.equal(await env.badge(),'95')
 assert.equal(paint.text,'✓')
 await send()
 await env.badge()
 expire()
 assert.deepEqual(paint,{text:'96',color:null,title:'Transmitter+'})
 mode='duplicate'
 await send()
 assert.equal(paint.text,'Déjà')
 assert.equal(windows.length,0)
 expire()
 mode='error'
 await send()
 assert.equal(windows.length,1)
 assert.equal(timers.size,0)
 mode='added'
 askFolder=true
 await send()
 assert.equal(timers.size,0)
 const req=env.getRequest(windows[1].url.split('#')[1])
 await env.sendTorrent(req,'/downloads')
 assert.equal(paint.text,'✓')
 await env.badge()
 expire()
 assert.equal(paint.text,'97')
 console.log('OK: confirmed adds, overlapping timers, badge refresh, duplicate, error, folder confirmation')
})().catch(err=>{console.error(err);process.exitCode=1})