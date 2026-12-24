const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
let enabled,calls=0
const env={browser:{storage:{local:{get:async()=>({url:'https://demo.example',trackerWarningsEnabled:enabled})},onChanged:{addListener(){}}},alarms:{onAlarm:{addListener(){}},create(){}}},rpc:async()=>{calls++;return {torrents:[]}}}
Object.assign(env,{window:env.window||{addEventListener(){}},document:env.document||{},localStorage:{getItem:()=>null}})
env.browser.i18n={getUILanguage:()=>'fr-FR'}
vm.createContext(env)
vm.runInContext(fs.readFileSync('extension/locale.js','utf8'),env)
vm.runInContext(fs.readFileSync('extension/warnings.js','utf8'),env)
const start=500000
function sample(time,msg='timeout',extra={}){
 return {id:1,hasAnnounced:true,lastAnnounceTime:time,lastAnnounceSucceeded:false,lastAnnounceResult:msg,...extra}
}
const run=(now,stats,status=6)=>env.evaluateWarnings([{hashString:'demo',status,trackerStats:stats}],now).demo
;(async()=>{
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(calls,1)
 enabled=false;await env.trackerWarnings();assert.equal(calls,1)
 const bad=sample(start,'Invalid passkey PRIVATE')
 const ok=sample(start,'Success',{lastAnnounceSucceeded:true,lastAnnouncePeerCount:0})
 assert(!run(start,[ok]))
 assert(!run(start,[ok,{...bad,isBackup:true}]))
 assert(!run(start,[bad],0))
 assert(!run(start,[]))
 assert(!run(start,[sample(start,'Other message')]))
 assert.equal(run(start,[bad]).level,'red')
 assert(!JSON.stringify(run(start,[bad])).includes('PRIVATE'))
 assert.equal(run(start,[sample(start,'Unregistered torrent')]).level,'red')
 for(let i=0;i<12;i++){
  const now=start+i*900
  assert(!run(now,[sample(now),sample(now,'timeout',{id:2})]))
 }
 const end=start+10800
 assert(!run(end,[sample(end),sample(start,'timeout',{id:2})]))
 assert.equal(run(end,[sample(end),sample(end,'timeout',{id:2})]).level,'orange')
 assert(!run(end+1,[ok,sample(end,'timeout',{id:2})]))
 assert(!run(end+2,[sample(end),sample(end,'timeout',{id:2})]))
 assert(!run(end+20000,[sample(end+20000),sample(end+20000,'timeout',{id:2})]))
 console.log('OK: opt-out, backup, pause, zero peers, redaction, 3h threshold, stale timeout, recovery, sleep')
})().catch(err=>{console.error(err);process.exitCode=1})