'use strict'
async function badge(){
 const {url}=await browser.storage.local.get('url')
 let text=''
 if(url){
  try{text=String((await rpc(url,'session-stats')).activeTorrentCount)}
  catch{text='!'}
 }
 await browser.browserAction.setBadgeText({text})
 return text
}
browser.alarms.onAlarm.addListener(alarm=>{if(alarm.name==='badge')badge()})
browser.alarms.create('badge',{periodInMinutes:1})
browser.storage.onChanged.addListener(changes=>{if(changes.url||changes.loginId)badge()})
badge()