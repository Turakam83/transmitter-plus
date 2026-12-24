'use strict'
function endpoint(raw){
 const url=new URL(raw)
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)
   throw Error('Utilise une adresse HTTP ou HTTPS sans identifiants ni paramètres.')
 return url
}
const sessions=new Map()
async function rpc(url,method,args={},retry=true){
 endpoint(url)
 const key='X-Transmission-Session-Id'
 const headers={'Content-Type':'application/json'}
 if(sessions.has(url))headers[key]=sessions.get(url)
 const ac=new AbortController()
 const timer=setTimeout(()=>ac.abort(),10000)
 try{
  const res=await fetch(url,{method:'POST',headers,credentials:'include',redirect:'error',cache:'no-store',signal:ac.signal,body:JSON.stringify({method,arguments:args})})
  if(res.status===409&&retry&&res.headers.get(key)){
   sessions.set(url,res.headers.get(key))
   return rpc(url,method,args,false)
  }
  if(res.status===401)throw Error('Authentification requise. Connecte-toi à Transmission dans Firefox.')
  if(!res.ok)throw Error('Erreur HTTP '+res.status)
  const json=await res.json()
  if(json.result!=='success')throw Error('Requête refusée par Transmission.')
  return json.arguments
 }finally{clearTimeout(timer)}
}
function mutate(url,method,hash){
 if(!['torrent-start','torrent-stop','torrent-remove'].includes(method)||!/^[a-f0-9]{40}$/i.test(hash)||typeof hash!=='string')throw Error('Cible invalide.')
 const args={ids:[hash]}
 if(method==='torrent-remove')args['delete-local-data']=false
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
async function torrents(url){
 const fields=['hashString','name','labels','trackers','uploadRatio','totalSize','status','percentDone','rateDownload','rateUpload','addedDate','eta']
 const result=await rpc(url,'torrent-get',{fields})
 return result.torrents.sort((a,b)=>b.addedDate-a.addedDate).map(normalize)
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
