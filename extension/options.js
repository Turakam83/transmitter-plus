'use strict'
const field=id=>document.getElementById(id)
const server=field('rpcUrl'),web=field('webUrl'),user=field('username'),secret=field('password')
const remember=field('remember'),out=document.querySelector('output'),submit=document.querySelector('[type=submit]')
const bg=browser.extension.getBackgroundPage()
let saved={}
const form=document.querySelector('form')
function feedback(kind,detail){
 const success=kind==='success',pending=kind==='pending'
 out.className=kind
 out.hidden=false
 field('symbol').textContent=success?'✓':pending?'…':'!'
 field('headline').textContent=success?'Connexion réussie':pending?'Connexion en cours…':'Échec de la configuration'
 field('detail').textContent=detail
 submit.className=success?'saved':''
 submit.textContent=success?'✓ Réglages enregistrés':pending?'Test en cours…':'Réessayer'
 if(!pending)out.scrollIntoView({block:'nearest'})
}
form.oninput=()=>{
 out.hidden=true
 submit.className=''
 submit.textContent='Tester et enregistrer'
}
function resetSecret(){
 secret.value=''
 secret.type='password'
 field('show').textContent='Afficher'
 field('hint').textContent='Utilise les identifiants de Transmission avec une adresse HTTPS.'
 secret.placeholder=''
 if(saved.username&&saved.username===user.value&&saved.url===server.dataset.rpc){
  secret.placeholder='Laisser vide pour conserver le mot de passe'
  field('hint').textContent='Pour retirer les identifiants, efface également le nom d’utilisateur.'
 }
}
function populate(cfg){
 saved=cfg
 server.value=cfg.url||''
 server.dataset.rpc=server.value
 web.value=cfg.webUrl??cfg.flood??''
 user.value=cfg.username||''
 remember.checked=!!cfg.remember
 resetSecret()
 submit.disabled=false
}
browser.storage.local.get(['url','username','remember','loginId','webUrl','flood']).then(populate)
server.oninput=()=>{
 try{server.dataset.rpc=rpcAddress(server.value).href}catch{server.dataset.rpc=''}
 resetSecret()
}
user.oninput=resetSecret
field('show').onclick=()=>{
 secret.type=secret.type==='password'?'text':'password'
 field('show').textContent=secret.type==='password'?'Afficher':'Masquer'
}
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 if(submit.disabled)return
 submit.disabled=true
 for(const input of form.querySelectorAll('input'))input.disabled=true
 feedback('pending','Vérification du serveur Transmission…')
 try{
  const u=rpcAddress(server.value)
  const url=u.href,link=web.value?endpoint(web.value).href:''
  const username=user.value,keep=remember.checked
  let password=secret.value
  if(password&&!username)throw Error('Indique aussi le nom d’utilisateur.')
  if(username&&u.protocol!=='https:')throw Error('Utilise HTTPS pour transmettre les identifiants.')
  if(username&&!password&&(saved.url!==url||saved.username!==username))throw Error('Saisis le mot de passe de ce serveur.')
  if(!await browser.permissions.request({origins:[u.protocol+'//'+u.hostname+'/*']}))throw Error('Accès à cet hôte refusé.')
  if(username&&!password)password=(await bg.getLogin(saved)).password
  const login=username?{url,username,password}:null
  const stats=await rpc(url,'session-stats',{},true,login)
  if(!Number.isInteger(stats.activeTorrentCount))throw Error('Réponse inattendue.')
  await bg.saveConnection(url,link,username,password,keep)
  populate(await browser.storage.local.get(['url','username','remember','loginId','webUrl']))
  const n=stats.activeTorrentCount
  feedback('success','Réglages enregistrés. '+(n===0?'Aucun torrent actif':n===1?'1 torrent actif':n+' torrents actifs')+' sur Transmission.')
 }catch(err){
  feedback('error',err.name==='AbortError'?'Le serveur ne répond pas.':err.name==='TypeError'?'Vérifie l’adresse du serveur et sa disponibilité.':err.message)
 }finally{
  for(const input of form.querySelectorAll('input'))input.disabled=false
  submit.disabled=false
 }
}