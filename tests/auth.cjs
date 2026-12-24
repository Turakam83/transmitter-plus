const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const url='https://demo.example/transmission/rpc'
let state={},calls=[],record,fail=false
const context={URL,AbortController,setTimeout,clearTimeout,TextEncoder,TextDecoder,crypto,btoa,
 browser:{storage:{local:{get:async()=>({...state}),set:async cfg=>Object.assign(state,cfg)}},extension:{getBackgroundPage:()=>context}},
 async fetch(target,opts){
  assert.equal(target,url)
  calls.push(opts)
  if(fail)return {status:401}
  if(!opts.headers['X-Transmission-Session-Id'])return {status:409,headers:{get:()=> 'test-session'}}
  return {ok:true,json:async()=>({result:'success',arguments:{activeTorrentCount:42,torrents:[]}})}
 }}
Object.assign(context,{window:context.window||{addEventListener(){}},document:context.document||{},localStorage:{getItem:()=>null}})
context.browser.i18n={getUILanguage:()=>'fr-FR'}
vm.createContext(context)
vm.runInContext(fs.readFileSync('extension/locale.js','utf8'),context)
for(const name of ['rpc','credentials'])vm.runInContext(fs.readFileSync('extension/'+name+'.js','utf8'),context)
context.vault=async(action,r)=>{if(action==='get')return record;record=r}
;(async()=>{
 for(const path of ['','/transmission','/transmission/','/transmission/web/','/transmission/rpc'])assert.equal(context.rpcAddress('https://demo.example'+path).href,url)
 assert.equal(context.rpcAddress('https://demo.example/prefix/transmission/').pathname,'/prefix/transmission/rpc')
 const username='démo',password='éxemple : /+'
 const auth={username,password,url}
 const result=await context.rpc(url,'session-stats',{},true,auth)
 assert.equal(result.activeTorrentCount,42)
 assert.equal(calls.length,2)
 await context.saveConnection(url,'',username,password,true)
 assert(!JSON.stringify(state).includes(password))
 assert.equal(record.key.extractable,false)
 vm.runInContext('currentLogin=null',context)
 await context.rpc(url,'session-stats')
 await context.torrents(url)
 await context.mutate(url,'torrent-stop','a'.repeat(40))
 for(const o of calls){
  assert.equal(o.headers.Authorization,'Basic '+Buffer.from(username+':'+password).toString('base64'))
  assert.equal(o.redirect,'error')
  assert.equal(o.credentials,'omit')
  assert(!o.body.includes(password))
 }
 const before=calls.length
 await assert.rejects(context.getLogin({...state,url:url+'/other'}))
 await assert.rejects(context.rpc(url+'/other','session-stats',{},true,auth))
 await assert.rejects(context.rpc('http://demo.example/','session-stats',{},true,auth))
 assert.equal(before,calls.length)
 fail=true
 await assert.rejects(context.rpc(url,'session-stats'),/Accès refusé/)
 fail=false
 await context.saveConnection(url,'',username,password,false)
 assert.equal(record,undefined)
 await context.rpc(url,'session-stats')
 vm.runInContext('currentLogin=null',context)
 await assert.rejects(context.rpc(url,'session-stats'),/mot de passe/)
 await context.saveConnection(url,'','','',false)
 await context.rpc(url,'session-stats')
 assert.equal(calls.at(-1).headers.Authorization,undefined)
 const fields={}
 const field=id=>fields[id]??={value:'',dataset:{}}
 let scrolled=0
 field('output').scrollIntoView=()=>scrolled++
 field('form').querySelectorAll=()=>[field('username'),field('password')]
 context.document={getElementById:field,querySelector:field}
 context.browser.permissions={request:async()=>true}
 vm.runInContext(fs.readFileSync('extension/options.js','utf8'),context)
 await new Promise(resolve=>setImmediate(resolve))
 field('rpcUrl').value='https://demo.example/transmission/'
 field('rpcUrl').oninput()
 field('username').value=username
 field('password').value=password
 field('remember').checked=true
 const submit=()=>field('form').onsubmit({preventDefault(){}})
 const checking=submit()
 assert.equal(field('output').className,'pending')
 assert.equal(field('[type=submit]').disabled,true)
 await checking
 assert.equal(field('output').hidden,false)
 assert.equal(field('headline').textContent,'Connexion réussie')
 assert.match(field('detail').textContent,/42 torrents/)
 assert.equal(scrolled,1)
 assert.equal(field('[type=submit]').textContent,'✓ Réglages enregistrés')
 field('form').oninput()
 assert.equal(field('output').hidden,true)
 assert.equal(field('[type=submit]').textContent,'Tester et enregistrer')
 assert.equal(field('password').value,'')
 assert.equal(state.username,username)
 const savedId=state.loginId
 fail=true
 field('password').value='invalid'
 await submit()
 assert.equal(state.loginId,savedId)
 assert.match(field('detail').textContent,/Accès refusé/)
 assert.equal(field('output').className,'error')
 assert.equal(scrolled,2)
 field('rpcUrl').value='https://other.example/'
 field('rpcUrl').oninput()
 const n=calls.length
 await submit()
 assert.equal(n,calls.length)
 assert.equal(field('password').value,'')
 console.log('OK: URL, Basic, 409, 401, scope, session, encrypted persistence, anonymous mode')
})().catch(err=>{console.error(err);process.exitCode=1})