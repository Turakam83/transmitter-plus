'use strict'
const bg=browser.extension.getBackgroundPage(),req=bg.getRequest(location.hash.slice(1))
const form=document.querySelector('form'),input=document.querySelector('input'),msg=document.getElementById('msg')
const closeButton=document.getElementById('close')
closeButton.onclick=document.getElementById('cancel').onclick=()=>window.close()
function finish(text){form.hidden=true;msg.textContent=text;closeButton.hidden=false}
if(!req||req.message)finish(req?.message||tr("Demande expirée."))
else{
 msg.textContent=tr("Recherche des dossiers…")
 form.hidden=false
 bg.folderChoices(req).then(({base,dirs})=>{
  if(form.hidden)return
  msg.textContent=base?tr('Par défaut')+' · '+base:tr("Dossier par défaut de Transmission")
  for(const dir of dirs)document.getElementById('dirs').append(new Option(dir,dir))
 }).catch(()=>{if(!form.hidden)msg.textContent=tr("Suggestions indisponibles. Saisis un chemin ou laisse le champ vide.")})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form.hidden)return
  form.hidden=true
  msg.textContent=tr("Ajout en cours…")
  try{const result=await bg.sendTorrent(req,input.value.trim());if(result==='Torrent ajouté.')window.close();else finish(result)}
  catch(err){finish(tr("Ajout impossible.")+' '+err.message)}
 }
}