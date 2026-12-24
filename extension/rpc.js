'use strict'
function endpoint(raw){
 let url
 try{url=new URL(raw)}catch{throw Error(tr("Vérifie l’adresse du serveur et sa disponibilité."))}
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)
   throw Error(tr("Utilise une adresse HTTP ou HTTPS sans identifiants ni paramètres."))
 return url
}
function rpcAddress(raw){
 const url=endpoint(raw)
 let path=url.pathname.replace(/\/+$/,'')||'/transmission'
 if(/\/web$/i.test(path))path=path.slice(0,-4)
 if(!/\/rpc$/i.test(path))path+='/rpc'
 url.pathname=path
 return url
}
function basicHeader(user,password){
 if(user.includes(':'))throw Error(tr("Le nom d’utilisateur ne peut pas contenir deux-points."))
 const bytes=new TextEncoder().encode(user+':'+password)
 return 'Basic '+btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''))
}
const sessions=new Map(),protocols=new Map()
let serial=0
const snake=k=>k.replace(/-/g,'_').replace(/[A-Z]/g,c=>'_'+c.toLowerCase())
function paramsFor(args){
 return Object.fromEntries(Object.entries(args).map(([k,v])=>[snake(k),k==='fields'?v.map(snake):v]))
}
// Keep only the response fields used by the UI and warning classifier.
function fromModern(r){
 if(!r.torrents)return {
  activeTorrentCount:r.active_torrent_count,downloadSpeed:r.download_speed,uploadSpeed:r.upload_speed,
  'download-dir':r.download_dir,'torrent-added':r.torrent_added,'torrent-duplicate':r.torrent_duplicate
 }
 return {torrents:r.torrents.map(t=>({
  hashString:t.hash_string,name:t.name,status:t.status,labels:t.labels,trackers:t.trackers,
  uploadRatio:t.upload_ratio,totalSize:t.total_size,percentDone:t.percent_done,eta:t.eta,
  rateDownload:t.rate_download,rateUpload:t.rate_upload,addedDate:t.added_date,downloadDir:t.download_dir,
  trackerStats:t.tracker_stats?.map(x=>({
   id:x.id,host:x.host,tier:x.tier,hasAnnounced:x.has_announced,isBackup:x.is_backup,
   lastAnnounceTime:x.last_announce_time,lastAnnounceSucceeded:x.last_announce_succeeded,
   lastAnnounceTimedOut:x.last_announce_timed_out,lastAnnounceResult:x.last_announce_result
  }))
 }))}
}
async function exchange(url,method,args,login,modern,retry=true){
 const key='X-Transmission-Session-Id'
 const headers={'Content-Type':'application/json'}
 if(login)headers.Authorization=basicHeader(login.username,login.password)
 if(sessions.has(url))headers[key]=sessions.get(url)
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),10000)
 const msg=modern?{jsonrpc:'2.0',method:snake(method),params:paramsFor(args),id:++serial}:{method,arguments:args}
 try{
  const res=await fetch(url,{method:'POST',headers,credentials:'omit',redirect:'error',cache:'no-store',signal:ac.signal,body:JSON.stringify(msg)})
  if(res.status===409&&retry&&res.headers.get(key)){
   sessions.set(url,res.headers.get(key))
   return exchange(url,method,args,login,modern,false)
  }
  if(res.status===401)throw Error(tr("Accès refusé. Vérifie le nom d’utilisateur et le mot de passe Transmission."))
  if(!res.ok)throw Error(tr("Erreur HTTP")+' '+res.status)
  const json=await res.json().catch(()=>{throw Error(tr("Réponse inattendue. Vérifie l’adresse du serveur Transmission."))})
  if(modern&&json?.jsonrpc!=='2.0'&&typeof json?.result==='string'&&method==='session-stats')return null
  if(modern){
   if(json?.jsonrpc==='2.0'&&json.id===msg.id&&!json.error&&json.result===null&&['torrent-start','torrent-stop','torrent-remove'].includes(method))return {}
   if(json?.jsonrpc!=='2.0'||json.id!==msg.id||json.error||!json.result||typeof json.result!=='object')throw Error(tr("Requête refusée par Transmission."))
   return fromModern(json.result)
  }
  if(json?.result!=='success')throw Error(tr("Requête refusée par Transmission."))
  return json.arguments
 }finally{clearTimeout(timer)}
}
// Only negotiate using a read. Never replay a mutation on protocol mismatch.
async function protocolFor(url,login){
 if(!protocols.has(url)){
  const probe=exchange(url,'session-stats',{},login,true).then(r=>r!==null)
  protocols.set(url,probe)
  try{await probe}catch(e){protocols.delete(url);throw e}
 }
 return protocols.get(url)
}
function forgetProtocol(url){protocols.delete(url)}
async function rpc(url,method,args={},retry=true,login,expected){
 const target=endpoint(url),bg=browser.extension.getBackgroundPage()
 if(login===undefined){
  const cfg=await browser.storage.local.get(['url','username','loginId','remember'])
  if(cfg.url!==url||expected&&cfg.loginId!==expected.loginId)throw Error(tr("Serveur modifié. Rouvre Transmitter+."))
  login=cfg.username?await bg.getLogin(cfg):null
 }
 if(login&&(login.url!==target.href||target.protocol!=='https:'))throw Error(tr("Les identifiants nécessitent une adresse HTTPS correspondant au serveur enregistré."))
 const shared=bg.protocolFor?bg:{protocolFor,forgetProtocol}
 const modern=await shared.protocolFor(url,login)
 try{
  const result=await exchange(url,method,args,login,modern,retry)
  if(!result)throw Error(tr("Réponse inattendue."))
  return result
 }catch(e){shared.forgetProtocol(url);throw e}
}
function mutate(url,method,hash,deleteFiles=false,loginId){
 if(!['torrent-start','torrent-stop','torrent-remove'].includes(method)||!/^[a-f0-9]{40}$/i.test(hash)||typeof hash!=='string')throw Error(tr("Cible invalide."))
 const args={ids:[hash]}
 if(method==='torrent-remove')args['delete-local-data']=deleteFiles===true
 return rpc(url,method,args,true,undefined,arguments.length>=5?{loginId}:undefined)
}
function normalize(t){
 const hosts=[]
 const number=(x,fallback=0)=>Number.isFinite(x)?x:fallback
 for(const tracker of t.trackers||[]){
  try{const h=new URL(tracker.announce).hostname;if(h&&!hosts.includes(h))hosts.push(h)}catch{}
 }
 return {hash:t.hashString,name:String(t.name??""),tags:Array.isArray(t.labels)?t.labels.filter(x=>typeof x==="string"):[],hosts,ratio:number(t.uploadRatio,-1),size:number(t.totalSize)/1e9,
  state:number(t.status),paused:t.status===0,pct:Math.min(100,Math.max(0,Math.floor(number(t.percentDone)*100))),dl:number(t.rateDownload)/1e6,ul:number(t.rateUpload)/1e6,eta:number(t.eta,-1)}
}
async function torrents(url,monitor){
 const fields=['hashString','name','labels','trackers','uploadRatio','totalSize','status','percentDone','rateDownload','rateUpload','addedDate','eta']
 const enabled=monitor&&(await browser.storage.local.get('trackerWarningsEnabled')).trackerWarningsEnabled!==false
 if(enabled)fields.push('trackerStats')
 const result=await rpc(url,'torrent-get',{fields})
 const warnings=enabled?await monitor.trackerWarnings(url,result.torrents):{}
 return result.torrents.sort((a,b)=>b.addedDate-a.addedDate).map(t=>({...normalize(t),warning:warnings[t.hashString]}))
}
function webAddress(cfg){
 // Keep the address saved by version 0.1.0 until the next settings change.
 const custom=cfg.webUrl??cfg.flood
 if(custom)return endpoint(custom).href
 if(!cfg.url)return null
 const url=endpoint(cfg.url)
 if(!/\/rpc\/?$/.test(url.pathname))return null
 url.pathname=url.pathname.replace(/\/rpc\/?$/,'/web/')
 return url.href
}
