'use strict'
function navigate(){
 const selected=document.getElementById(location.hash.slice(1))
 const panel=selected?.tagName==='SECTION'?selected:field('connection')
 for(const part of document.querySelectorAll('section'))part.hidden=part!==panel
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+panel.id)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 document.title='Transmitter+ | '+panel.querySelector('h1').textContent
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate)
navigate()
for(const v of document.querySelectorAll('.version'))v.textContent='Transmitter+  v'+browser.runtime.getManifest().version
function theme(light){
 document.documentElement.classList.toggle('light',light)
 for(const i of [0,1])field('theme'+i).setAttribute('aria-pressed',String(!!i===light))
}
browser.storage.local.get('light').then(p=>theme(!!p.light))
for(const i of [0,1])field('theme'+i).onclick=()=>browser.storage.local.set({light:!!i})
const language=field('language')
language.value=languageSetting()
language.onchange=()=>{
 const prev=supportedLanguages.indexOf(currentLocale)
 const dynamic=['hint','show','stateText','colorNote','deleteStatus','askStatus','warnStatus','headline','detail']
 const elements=dynamic.map(field).concat(submit)
 const phrases=elements.map(el=>translations.find(row=>row[prev]===el.textContent))
 localStorage.setItem('tp.language',language.value)
 applyLanguage()
 elements.forEach((el,i)=>{if(phrases[i])el.textContent=tr(phrases[i][0])})
 if(secret.placeholder)secret.placeholder=tr('Laisser vide pour conserver le mot de passe')
 if(!out.hidden&&out.className==='success'){
  const n=Number(field('detail').dataset.count)
  field('detail').textContent=tr('Réglages enregistrés.')+' '+(n===0?tr('Aucun torrent actif'):n===1?tr('1 torrent actif'):n+' '+tr('torrents actifs'))+' '+tr('sur Transmission.')
 }
 field('prefStatus').textContent=''
 document.title='Transmitter+ | '+document.querySelector('section:not([hidden]) h1').textContent
}
let check=0
async function statusCheck(){
 const token=++check
 const {url}=await browser.storage.local.get('url')
 let state='Non configuré',style=''
 if(url){
  field('stateText').textContent=tr('Vérification…')
  try{
   const stats=await rpc(url,'session-stats')
   if(!Number.isInteger(stats.activeTorrentCount))throw Error()
   state='Connecté'
   style='ok'
  }catch{state='Hors connexion';style='fail'}
 }
 if(token!==check)return
 field('state').className=style
 field('stateText').textContent=tr(state)
}
browser.storage.onChanged.addListener(changes=>{
 if(changes.light)theme(!!changes.light.newValue)
 if(changes.loginId)statusCheck()
})
statusCheck()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)statusCheck()})
