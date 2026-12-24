const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
let click,askFolder=false,adds=[],dialogs=[]
const url='https://nas.example/transmission/rpc',link='https://example.org/demo.torrent'
const env={URL,crypto,browser:{runtime:{getURL:x=>x},storage:{local:{get:async()=>({url,askFolder})}},
 contextMenus:{create(){},onClicked:{addListener:fn=>click=fn}},
 windows:{onRemoved:{addListener(){}},create:async x=>{dialogs.push(x);return {id:1}}}},
 showAddFeedback(duplicate){assert.equal(duplicate,false)},rpc:async(u,m,args)=>{assert.equal(u,url);if(m==='torrent-add'){adds.push(args);return {'torrent-added':{}}}
 if(m==='session-get')return {'download-dir':'/default'}
 return {torrents:[{downloadDir:'/movies'},{downloadDir:'/movies'}]}}}
Object.assign(env,{window:env.window||{addEventListener(){}},document:env.document||{},localStorage:{getItem:()=>null}})
env.browser.i18n={getUILanguage:()=>'fr-FR'}
vm.createContext(env)
vm.runInContext(fs.readFileSync('extension/locale.js','utf8'),env)
for(const name of ['preferences','add'])vm.runInContext(fs.readFileSync('extension/'+name+'.js','utf8'),env)
;(async()=>{
 const labels=['tv-sonarr','radarr','cross-seed',...Array.from({length:10},(_,i)=>'tag'+i)]
 const colors=env.assignColors(labels)
 assert.equal(new Set(colors.values()).size,12)
 assert.equal(colors.get('tv-sonarr'),'#beabff')
 colors.set('radarr','#123456')
 assert.equal(env.assignColors(labels,[...colors]).get('radarr'),'#123456')
 const send=linkUrl=>click({menuItemId:'sendTorrent',linkUrl})
 await send(link)
 assert.equal(adds.length,1)
 assert.equal(adds[0].filename,link)
 assert(!('download-dir' in adds[0]))
 assert.equal(dialogs.length,0)
 askFolder=true
 const magnet='magnet:?xt=urn:btih:'+'1'.repeat(40)
 await send(magnet)
 assert.equal(adds.length,1)
 const req=env.getRequest(dialogs[0].url.split('#')[1])
 assert.equal((await env.folderChoices(req)).dirs.length,1)
 await env.sendTorrent(req,'/movies')
 assert.equal(adds[1]['download-dir'],'/movies')
 assert.equal(adds[1].filename,magnet)
 assert.throws(()=>env.addArgs(link,'../x'))
 assert.throws(()=>env.addArgs('file:///etc/test'))
 console.log('OK: 12 colors, saved override, torrent URL, magnet, default and custom folders')
})().catch(err=>{console.error(err);process.exitCode=1})