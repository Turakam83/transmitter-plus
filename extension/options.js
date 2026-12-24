const server=document.querySelector('#rpcUrl'),web=document.querySelector('#webUrl'),out=document.querySelector('output')
browser.storage.local.get(['url','webUrl','flood']).then(cfg=>{server.value=cfg.url||'';web.value=cfg.webUrl??cfg.flood??''})
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 try{
  const u=endpoint(server.value)
  const url=u.href,link=web.value?endpoint(web.value).href:''
  out.textContent='Connexion…'
  if(!await browser.permissions.request({origins:[u.protocol+'//'+u.hostname+'/*']}))throw Error('Accès à cet hôte refusé.')
  const stats=await rpc(url,'session-stats')
  if(!Number.isInteger(stats.activeTorrentCount))throw Error('Réponse inattendue.')
  await browser.storage.local.set({url,webUrl:link})
  out.textContent='Connexion réussie. '+stats.activeTorrentCount+' torrents actifs. Tu peux rouvrir Transmitter+.'
 }catch(err){out.textContent='Échec. '+err.message}
}