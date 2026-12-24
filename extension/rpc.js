'use strict'
function endpoint(raw){
 const url=new URL(raw)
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
const sessions=new Map()
async function rpc(url,method,args={},retry=true,login){
 const target=endpoint(url)
 if(login===undefined){
  const cfg=await browser.storage.local.get(['url','username','loginId'])
  if(cfg.url!==url)throw Error(tr("Serveur modifié. Rouvre Transmitter+."))
  login=cfg.username?await browser.extension.getBackgroundPage().getLogin(cfg):null
 }
 const key='X-Transmission-Session-Id'
 const headers={'Content-Type':'application/json'}
 if(login){
  if(login.url!==target.href||target.protocol!=='https:')throw Error(tr("Les identifiants nécessitent une adresse HTTPS correspondant au serveur enregistré."))
  headers.Authorization=basicHeader(login.username,login.password)
 }
 if(sessions.has(url))headers[key]=sessions.get(url)
 const ac=new AbortController()
 const timer=setTimeout(()=>ac.abort(),10000)
 try{
  const res=await fetch(url,{method:'POST',headers,credentials:login?'omit':'include',redirect:'error',cache:'no-store',signal:ac.signal,body:JSON.stringify({method,arguments:args})})
  if(res.status===409&&retry&&res.headers.get(key)){
   sessions.set(url,res.headers.get(key))
   return rpc(url,method,args,false,login)
  }
  if(res.status===401)throw Error(tr("Accès refusé. Vérifie le nom d’utilisateur et le mot de passe Transmission."))
  if(!res.ok)throw Error(tr("Erreur HTTP")+' '+res.status)
  const json=await res.json().catch(()=>{throw Error(tr("Réponse inattendue. Vérifie l’adresse du serveur Transmission."))})
  if(json.result!=='success')throw Error(tr("Requête refusée par Transmission."))
  return json.arguments
 }finally{clearTimeout(timer)}
}
function mutate(url,method,hash,deleteFiles=false){
 if(!['torrent-start','torrent-stop','torrent-remove'].includes(method)||!/^[a-f0-9]{40}$/i.test(hash)||typeof hash!=='string')throw Error(tr("Cible invalide."))
 const args={ids:[hash]}
 if(method==='torrent-remove')args['delete-local-data']=deleteFiles===true
 return rpc(url,method,args)
}
function normalize(t){
 const hosts=[]
 for(const tracker of t.trackers||[]){
  try{const h=new URL(tracker.announce).hostname;if(h&&!hosts.includes(h))hosts.push(h)}catch{}
 }
 return {hash:t.hashString,name:t.name,tags:t.labels||[],hosts,ratio:t.uploadRatio,size:t.totalSize/1e9,
  state:t.status,paused:t.status===0,pct:Math.floor(t.percentDone*100),dl:t.rateDownload/1e6,ul:t.rateUpload/1e6,eta:t.eta}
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
