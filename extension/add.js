'use strict'
const requests=new Map()
function addArgs(link,folder){
 const u=new URL(link)
 if(!['http:','https:','magnet:'].includes(u.protocol)||u.username||u.password||
   (u.protocol==='magnet:'&&!u.searchParams.has('xt')))throw Error('Lien incompatible.')
 const args={filename:link}
 if(folder){
  if(!/^(\/|[a-z]:[\\/])/i.test(folder)||folder.split(/[\\/]/).includes('..'))throw Error('Indique un chemin absolu du serveur.')
  args['download-dir']=folder
 }
 return args
}
async function sendTorrent(req,folder){
 const cfg=await browser.storage.local.get(['url','loginId'])
 if(cfg.url!==req.url||cfg.loginId!==req.loginId)throw Error('Configuration modifiée. Recommence depuis le lien.')
 const result=await rpc(req.url,'torrent-add',addArgs(req.link,folder))
 if(result['torrent-duplicate'])return 'Ce torrent est déjà présent.'
 if(!result['torrent-added'])throw Error('Ajout non confirmé.')
 badge()
 return 'Torrent ajouté.'
}
async function folderChoices(req){
 const [session,list]=await Promise.all([rpc(req.url,'session-get',{}),rpc(req.url,'torrent-get',{fields:['downloadDir']})])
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
browser.contextMenus.create({id:'sendTorrent',title:'Ajouter à Transmission',contexts:['link']})
browser.contextMenus.onClicked.addListener(async info=>{
 if(info.menuItemId!=='sendTorrent')return
 const {url,loginId,askFolder}=await browser.storage.local.get(['url','loginId','askFolder'])
 if(!url)return browser.runtime.openOptionsPage()
 const req={url,loginId,link:info.linkUrl}
 try{
  addArgs(req.link)
  if(askFolder)return addWindow(req)
  const msg=await sendTorrent(req,'')
  if(msg!=='Torrent ajouté.')return addWindow({message:msg})
 }catch(err){return addWindow({message:'Ajout impossible. '+err.message})}
})
