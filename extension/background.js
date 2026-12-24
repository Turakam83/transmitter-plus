'use strict'
let countText='',badgeRequest=0,feedbackTimer=null
let samples=[],sampleUrl=''
function recordRates(url,stats,now=Date.now()){
 if(sampleUrl!==url){samples=[];sampleUrl=url}
 if(!Number.isFinite(stats.downloadSpeed)||!Number.isFinite(stats.uploadSpeed))return
 samples=samples.filter(p=>p.time>=now-300000&&p.time<=now)
 if(samples.length&&now-samples[samples.length-1].time<1000)samples.pop()
 samples.push({time:now,dl:Math.max(0,stats.downloadSpeed)/1e6,ul:Math.max(0,stats.uploadSpeed)/1e6})
}
function getRates(url,now=Date.now()){
 return sampleUrl===url?samples.filter(p=>p.time>=now-300000&&p.time<=now):[]
}
const action=browser.browserAction
function paintBadge(text,color,title){
 // Feedback is cosmetic. A failed UI update must not trigger a second add.
 Promise.allSettled([
  action.setBadgeText({text}),
  action.setBadgeBackgroundColor({color}),
  action.setTitle({title})
 ])
}
function showAddFeedback(duplicate){
 clearTimeout(feedbackTimer)
 if(duplicate)paintBadge('+0','#185ba3','Transmitter+ • '+tr('Torrent déjà présent'))
 else paintBadge('+1','#087c48','Transmitter+ • '+tr('Torrent ajouté'))
 feedbackTimer=setTimeout(()=>{
  feedbackTimer=null
  paintBadge(countText,null,'Transmitter+')
 },3000)
 badge()
}
async function badge(){
 const request=++badgeRequest
 const {url}=await browser.storage.local.get('url')
 let text=''
 if(url){
  try{
   const stats=await rpc(url,'session-stats')
   text=String(stats.activeTorrentCount)
   if(request===badgeRequest)recordRates(url,stats)
  }
  catch{text='!'}
 }
 if(request===badgeRequest){
  countText=text
  if(feedbackTimer===null)await action.setBadgeText({text})
 }
 return text
}
browser.alarms.onAlarm.addListener(alarm=>{if(alarm.name==='badge')badge()})
browser.alarms.create('badge',{periodInMinutes:1})
browser.storage.onChanged.addListener(changes=>{if(changes.url||changes.loginId){samples=[];badge()}})
badge()
