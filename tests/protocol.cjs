const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const url='http://demo.example:9091/transmission/rpc',hash='b'.repeat(40)
let online=true,mode='modern',loginId='A',calls=[],failWrite=false
const env={URL,tr:x=>x,setTimeout,clearTimeout,AbortController,
 browser:{extension:{getBackgroundPage:()=>env},storage:{local:{get:async()=>({url,loginId})}}},
 async fetch(target,o){
  assert.equal(target,url)
  assert.equal(o.credentials,'omit')
  assert.equal(o.headers.Authorization,undefined)
  const m=JSON.parse(o.body)
  calls.push(m)
  if(!online)throw Error('offline')
  if(mode==='legacy')return {ok:true,json:async()=>m.jsonrpc?{result:'method name not recognized'}:{result:'success',arguments:{activeTorrentCount:3}}}
  assert.equal(m.jsonrpc,'2.0')
  const result={
   session_stats:{active_torrent_count:12,download_speed:10,upload_speed:15},
   session_get:{download_dir:'/downloads'},
   torrent_get:{torrents:[{hash_string:hash,labels:['📂'],name:'海',percent_done:.75,status:4,rate_download:2500000,tracker_stats:[{last_announce_time:10}]}]},
   torrent_add:{torrent_duplicate:{hash_string:hash}},torrent_remove:{},torrent_stop:null
  }[m.method]
  assert.notEqual(result,undefined)
  if(failWrite&&m.method==='torrent_remove')throw Error('lost response')
  return {ok:true,json:async()=>({id:m.id,jsonrpc:'2.0',result})}
 }}
vm.createContext(env)
vm.runInContext(fs.readFileSync('extension/rpc.js','utf8'),env)
;(async()=>{
 const [stats,session]=await Promise.all([env.rpc(url,'session-stats'),env.rpc(url,'session-get',{fields:['download-dir']})])
 assert.equal(calls.length,3)
 assert.equal(stats.activeTorrentCount,12)
 assert.equal(session['download-dir'],'/downloads')
 const rows=await env.torrents(url,{trackerWarnings:async(_,raw)=>{
  assert.equal(raw[0].trackerStats[0].lastAnnounceTime,10)
  return {}
 }})
 assert(calls.at(-1).params.fields.includes('tracker_stats'))
 assert.equal(rows[0].dl,2.5)
 assert.equal(rows[0].pct,75)
 assert.equal(rows[0].tags[0],'📂')
 assert((await env.rpc(url,'torrent-add',{filename:'magnet:?xt=test','download-dir':'/tmp'}))['torrent-duplicate'])
 assert.equal(calls.at(-1).params.download_dir,'/tmp')
 await env.mutate(url,'torrent-stop',hash)
 await env.mutate(url,'torrent-remove',hash,false,'A')
 assert.deepEqual(calls.at(-1).params,{ids:[hash],delete_local_data:false})
 loginId='B'
 const n=calls.length
 await assert.rejects(env.mutate(url,'torrent-remove',hash,true,'A'))
 assert.equal(calls.length,n)
 failWrite=true
 await assert.rejects(env.mutate(url,'torrent-remove',hash,true,'B'))
 assert.equal(calls.length,n+1)
 online=false
 await assert.rejects(env.rpc(url,'session-stats'))
 online=true
 mode='legacy'
 assert.equal((await env.rpc(url,'session-stats')).activeTorrentCount,3)
 assert.equal(calls.at(-1).method,'session-stats')
 assert.equal(env.normalize({eta:'bad',percentDone:4}).eta,-1)
 assert.equal(env.normalize({percentDone:4}).pct,100)
 console.log('OK: JSON-RPC, legacy recovery, anonymous HTTP, scope, single negotiation, no replay')
})().catch(err=>{console.error(err);process.exitCode=1})
