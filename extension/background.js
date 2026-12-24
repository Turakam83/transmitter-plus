'use strict'
let countText='',badgeRequest=0,feedbackTimer=null
const action=browser.browserAction
let iconUpdate=Promise.resolve()
function paintBadge(text,color,title,path='icon.svg'){
 iconUpdate=iconUpdate.then(()=>action.setIcon({path})).catch(()=>{})
 // Feedback is cosmetic. A failed UI update must not trigger a second add.
 Promise.allSettled([
  action.setBadgeText({text}),
  action.setBadgeBackgroundColor({color}),
  action.setTitle({title})
 ])
}
function showAddFeedback(duplicate){
 clearTimeout(feedbackTimer)
 if(duplicate)paintBadge('+0','#185ba3','Transmitter+ • Torrent déjà présent','duplicate.svg')
 else paintBadge('+1','#087c48','Transmitter+ • Torrent ajouté','added.svg')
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
  try{text=String((await rpc(url,'session-stats')).activeTorrentCount)}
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
browser.storage.onChanged.addListener(changes=>{if(changes.url||changes.loginId)badge()})
badge()
