'use strict'
// Keep observation times in memory only. Never persist or display raw tracker replies.
const outageHistory=new Map()
const HOUR=3600
let monitorVersion=0,latestSample=0
function failureKind(s){
 if(!s.hasAnnounced||!s.lastAnnounceTime||s.lastAnnounceSucceeded!==false)return ''
 const msg=String(s.lastAnnounceResult||'').toLowerCase()
 if(/unregistered torrent|torrent (?:is )?(?:not registered|not found|deleted|removed|unregistered)|unknown (?:torrent|info[_ -]?hash)|info[_ -]?hash not found|torrent (?:inconnu|supprimé|non enregistré|introuvable)/.test(msg))return 'removed'
 if(/(?:invalid|bad|incorrect|missing|unknown|expired|disabled|wrong) (?:passkey|pass key|credentials|auth key|api key|token)|passkey (?:is )?(?:invalid|not found|disabled|expired|invalide)|authentication (?:failed|required)|unauthorized|http[^0-9]{0,15}401\b|identifiants (?:invalides|refusés)|clé d’accès invalide/.test(msg))return 'auth'
 return s.lastAnnounceTimedOut||/timed? ?out|timeout|could not connect|couldn't connect|connection (?:refused|failed|reset)|could not resolve|couldn't resolve|unreachable|unavailable|no route|network error|name resolution|http[^0-9]{0,15}50[0234]\b|délai|injoignable|connexion refusée|indisponible/.test(msg)?'offline':''
}
function evaluateWarnings(list,now){
 const next=new Map(),warnings=Object.create(null)
 for(const t of list){
  if(![4,6].includes(t.status)||!t.hashString)continue
  const stats=t.trackerStats||[]
  if(!stats.length)continue
  const failures=stats.map(failureKind)
  // Never report a backup failure when a primary tracker works.
  const primary=stats.some(s=>!s.isBackup)
  const relevant=failures.filter((_,i)=>!primary||!stats[i].isBackup)
  const hard=relevant.find(k=>k==='auth'||k==='removed')
  if(hard){
   warnings[t.hashString]={level:'red',message:hard==='auth'?tr("Un tracker refuse les identifiants."):tr("Un tracker indique que ce torrent est supprimé ou non enregistré.")}
   continue
  }
  if(!failures.every(k=>k==='offline'))continue
  const signature=JSON.stringify(stats.map(s=>[s.id,s.host,s.tier]).sort())
  const times=stats.map(s=>s.lastAnnounceTime)
  const old=outageHistory.get(t.hashString)
  const keep=old&&old.signature===signature&&now>=old.seen&&now-old.seen<=30*60
  const since=keep?old.since:now
  next.set(t.hashString,{signature,since,seen:now})
  // A stale timeout, even after three hours, is not a second failed attempt.
  if(now-since>=3*HOUR&&times.every(time=>time>since&&time>=now-HOUR)){
   warnings[t.hashString]={level:'orange',message:tr("Tous les trackers sont injoignables depuis au moins 3 heures.")}
  }
 }
 outageHistory.clear()
 for(const [key,value] of next)outageHistory.set(key,value)
 return warnings
}
async function trackerWarnings(expectedUrl,rows){
 const version=monitorVersion
 const {url,trackerWarningsEnabled}=await browser.storage.local.get(['url','trackerWarningsEnabled'])
 if(!url||trackerWarningsEnabled===false||(expectedUrl&&url!==expectedUrl)||version!==monitorVersion)return {}
 const sample=++latestSample
 try{
  const result=rows?{torrents:rows}:await rpc(url,'torrent-get',{fields:['hashString','status','trackerStats']})
  if(version!==monitorVersion||sample!==latestSample)return {}
  return evaluateWarnings(result.torrents,Math.floor(Date.now()/1000))
 }catch{return {}}
}
browser.alarms.onAlarm.addListener(a=>{if(a.name==='trackers')trackerWarnings()})
browser.alarms.create('trackers',{periodInMinutes:15})
browser.storage.onChanged.addListener(changes=>{
 if(changes.url||changes.loginId||changes.trackerWarningsEnabled){
  monitorVersion++
  outageHistory.clear()
  trackerWarnings()
 }
})
trackerWarnings()
