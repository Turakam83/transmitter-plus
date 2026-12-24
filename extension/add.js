'use strict'
const requests=new Map()
function addArgs(link,folder){
 let u
 try{u=new URL(link)}catch{throw Error(tr("Lien incompatible."))}
 if(!['http:','https:','magnet:'].includes(u.protocol)||u.username||u.password||
   (u.protocol==='magnet:'&&!u.searchParams.has('xt')))throw Error(tr("Lien incompatible."))
 const args={filename:link}
 if(folder){
  if(!/^(\/|[a-z]:[\\/])/i.test(folder)||folder.split(/[\\/]/).includes('..'))throw Error(tr("Indique un chemin absolu du serveur."))
  args['download-dir']=folder
 }
 return args
}
async function sendTorrent(req,folder){
 const cfg=await browser.storage.local.get(['url','loginId'])
 if(cfg.url!==req.url||cfg.loginId!==req.loginId)throw Error(tr("Configuration modifiée. Recommence depuis le lien."))
 const result=await rpc(req.url,'torrent-add',addArgs(req.link,folder),true,undefined,req)
 if(result['torrent-duplicate']){
  showAddFeedback(true)
  return tr("Ce torrent est déjà présent.")
 }
 if(!result['torrent-added'])throw Error(tr("Ajout non confirmé."))
 showAddFeedback(false)
 return 'Torrent ajouté.'
}
async function folderChoices(req){
 const [session,list]=await Promise.all([rpc(req.url,'session-get',{fields:['download-dir']},true,undefined,req),rpc(req.url,'torrent-get',{fields:['downloadDir']},true,undefined,req)])
 return {base:session['download-dir'],dirs:[...new Set(list.torrents.map(t=>t.downloadDir).filter(Boolean))].sort()}
}
async function addWindow(request){
 const id=crypto.randomUUID()
 requests.set(id,request)
 try{
  const win=await browser.windows.create({type:'popup',width:550,height:410,url:browser.runtime.getURL('folder.html#'+id)})
  request.win=win.id
 }catch{requests.delete(id)}
}
browser.windows.onRemoved.addListener(win=>{for(const [id,r] of requests)if(r.win===win)requests.delete(id)})
function getRequest(id){return requests.get(id)}
browser.contextMenus.create({id:'sendTorrent',title:tr("Ajouter à Transmission"),contexts:['link']})
browser.contextMenus.onClicked.addListener(async info=>{
 if(info.menuItemId!=='sendTorrent')return
 const {url,loginId,askFolder}=await browser.storage.local.get(['url','loginId','askFolder'])
 if(!url)return browser.runtime.openOptionsPage()
 const req={url,loginId,link:info.linkUrl}
 try{
  addArgs(req.link)
  if(askFolder)return addWindow(req)
  await sendTorrent(req,'')
 }catch(err){return addWindow({message:tr("Ajout impossible.")+' '+err.message})}
})

window.addEventListener('storage',e=>{
 if(e.key==='tp.language')browser.contextMenus.update('sendTorrent',{title:tr('Ajouter à Transmission')})
})
