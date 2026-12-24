'use strict'
const ask=field('ask'),statusText=field('prefStatus')
ask.disabled=true
browser.storage.local.get('askFolder').then(p=>{ask.checked=!!p.askFolder;ask.disabled=false})
ask.onchange=async()=>{
 ask.disabled=true
 try{
  await browser.storage.local.set({askFolder:ask.checked})
  field('askStatus').textContent=tr("Préférence enregistrée.")
 }catch{ask.checked=!ask.checked;field('askStatus').textContent=tr("Enregistrement impossible.")}
 finally{ask.disabled=false}
}
let generation=0
async function showColors(){
 const id=++generation
 const {url}=await browser.storage.local.get('url')
 if(!url||generation!==id)return
 const note=field('colorNote'),box=field('colors')
 box.replaceChildren()
 note.textContent=tr("Recherche des labels…")
 try{
  const result=await rpc(url,'torrent-get',{fields:['labels']})
  const tags=[...new Set(result.torrents.flatMap(t=>t.labels||[]))].sort()
  const key=prefKey(url,'colors')
  const entries=(await browser.storage.local.get(key))[key]||[]
  if(id!==generation)return
  const colors=assignColors(tags,entries)
  if(colors.size!==entries.length)await browser.storage.local.set({[key]:[...colors]})
  if(id!==generation)return
  note.textContent=tags.length?tr("Clique sur une couleur pour la modifier. Les changements sont enregistrés automatiquement."):tr("Aucun label sur ce serveur.")
  for(const tag of tags){
   const label=document.createElement('label'),input=document.createElement('input')
   input.type='color'
   input.value=colors.get(tag)
   input.onchange=async()=>{
    colors.set(tag,input.value)
    const latest=new Map((await browser.storage.local.get(key))[key]||[])
    latest.set(tag,input.value)
    await browser.storage.local.set({[key]:[...latest]})
    statusText.textContent=tr("Couleur enregistrée pour")+' '+tag+'.'
   }
   label.append(tag,input)
   box.append(label)
  }
 }catch{if(generation===id)note.textContent=tr("Labels indisponibles. Vérifie la connexion à Transmission.")}
}
browser.storage.onChanged.addListener(changes=>{if(changes.loginId)showColors()})
showColors()

const warningSwitch=field('warnings')
browser.storage.local.get('trackerWarningsEnabled').then(p=>{
 warningSwitch.checked=p.trackerWarningsEnabled!==false
 warningSwitch.disabled=false
})
warningSwitch.onchange=async()=>{
 warningSwitch.disabled=true
 try{
  await browser.storage.local.set({trackerWarningsEnabled:warningSwitch.checked})
  field('warnStatus').textContent=warningSwitch.checked?tr("Avertissements activés."):tr("Avertissements désactivés.")
 }catch{
  warningSwitch.checked=!warningSwitch.checked
  field('warnStatus').textContent=tr("Enregistrement impossible.")
 }finally{warningSwitch.disabled=false}
}

const deleteBox=field('deleteFiles')
const deleteStatus=field('deleteStatus')
const deletionKeys=['url','username','fileRemoval']
let deletionScope
async function syncDeletion(){
 deleteBox.disabled=true
 deletionScope=await browser.storage.local.get(deletionKeys)
 deleteBox.checked=removesFiles(deletionScope)
 deleteBox.disabled=!deletionScope.url
 deleteStatus.classList.toggle('danger',deleteBox.checked)
 deleteStatus.textContent=!deletionScope.url?tr("Configure d’abord ton serveur."):deleteBox.checked?tr("Suppression des fichiers activée pour ce serveur et ce compte."):tr("Les fichiers resteront sur le serveur.")
}
deleteBox.onchange=async()=>{
 deleteBox.disabled=true
 const enabled=deleteBox.checked
 const scope=deletionScope
 try{
  const {url,username}=await browser.storage.local.get(deletionKeys)
  if(!url||url!==scope.url||username!==scope.username)return await syncDeletion()
  await browser.storage.local.set({fileRemoval:{enabled,url,username:username||''}})
  await syncDeletion()
 }catch{
  deleteBox.checked=removesFiles(scope)
  deleteBox.disabled=false
  deleteStatus.textContent=tr("Impossible d’enregistrer ce réglage.")
 }
}
browser.storage.onChanged.addListener(changes=>{
 if(deletionKeys.some(k=>changes[k]))syncDeletion()
})
syncDeletion()
