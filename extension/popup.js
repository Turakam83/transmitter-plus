
const $=id=>document.getElementById(id)
// Text arguments to append() become text nodes, including all server data.
function element(tag,attrs={},...children){
 const el=['svg','path','circle','title'].includes(tag)
  ?document.createElementNS('http://www.w3.org/2000/svg',tag)
  :document.createElement(tag)
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value))
 el.append(...children.filter(c=>c!==null))
 return el
}
const icon=d=>element('svg',{'aria-hidden':true,viewBox:'0 0 24 24'},element('path',{d}))
const arrows='M7 4v16m-5-5 5 5 5-5M17 20V4m-5 5 5-5 5 5'
document.querySelector('.logo').prepend(icon(arrows))
$('theme').append(icon('M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'))
$('theme').onclick=()=>document.body.classList.toggle('light')
$('transmission').append(icon('M14 4h6v6m0-6L10 14M9 5H4v15h15v-5'))
let data=[],cfg={},active='…',busy=false,connected=false
let colors=new Map(),restored=false,retryAfter=0,failures=0
$('reload').append(icon('M20 11a8 8 0 1 0-2 7M20 4v7h-7'))
$('reload').onclick=()=>{hideTrackers();cancelRemoval();load()}
const bg=browser.extension.getBackgroundPage()
$('options').onclick=()=>browser.runtime.openOptionsPage()
$('transmission').onclick=()=>{
 const url=webAddress(cfg)
 return url?browser.tabs.create({url}):browser.runtime.openOptionsPage()
}

const filterIds=['labels','hosts']
const choiceCache=new Map()
let openFilter=null
function choices(id,values){
 const options=['',...new Set(values.filter(Boolean))].sort()
 choiceCache.set(id,options)
 if(!options.includes($(id).value))$(id).value=''
}
function closeFilter(restore=false){
 if(!openFilter)return
 const id=openFilter
 openFilter=null
 $(id+'Menu').hidden=true
 $(id).setAttribute('aria-expanded','false')
 if(restore)$(id).focus()
}
function filterCaption(id,value){
 return value||tr(id==='labels'?'Tous les labels':'Tous les trackers')
}
function showFilter(id,focus=false){
 const options=choiceCache.get(id)||['']
 closeFilter()
 menu(false)
 hideTrackers()
 cancelRemoval()
 openFilter=id
 const box=$(id+'Menu'),button=$(id)
 box.replaceChildren(...options.map((value,i)=>element('button',{type:'button','data-choice':i,'aria-pressed':value===button.value},filterCaption(id,value))))
 button.setAttribute('aria-expanded','true')
 box.hidden=false
 box.scrollTop=0
 const selected=box.querySelector('[aria-pressed=true]')
 if(selected)selected.scrollIntoView({block:'nearest'})
 if(focus)selected?.focus()
}
for(const id of filterIds){
 const picker=$(id+'Picker'),box=$(id+'Menu'),button=$(id)
 button.onclick=()=>openFilter===id?closeFilter():showFilter(id)
 box.onclick=e=>{
  const index=e.target.dataset.choice
  if(index===undefined||openFilter!==id)return
  button.value=choiceCache.get(id)?.[Number(index)]||''
  closeFilter(true)
  refresh()
 }
 picker.onfocusout=e=>{if(openFilter===id&&e.relatedTarget&&!picker.contains(e.relatedTarget))closeFilter()}
 picker.onkeydown=e=>{
  if(e.key==='Escape'&&openFilter===id){e.preventDefault();closeFilter(true);return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
  e.preventDefault()
  if(openFilter!==id)return showFilter(id,true)
  const items=Array.from(box.children)
  let index=items.indexOf(e.target)
  if(index<0)index=items.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const next=e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
  items[next]?.focus()
 }
}
window.addEventListener('blur',()=>closeFilter())
const tip=$('trackerTip')
let anchor=null,pinned=false,hideTimer
function hideTrackers(){
 clearTimeout(hideTimer)
 if(anchor)anchor.setAttribute('aria-expanded','false')
 tip.hidden=true
 anchor=null
 pinned=false
}
function showTrackers(el,lock=false){
 const hosts=data[Number(el.dataset.tracker)]?.hosts
 const warning=data[Number(el.dataset.warning)]?.warning
 const title=el.dataset.full!==undefined
 if(title&&el.scrollWidth<=el.clientWidth)return
 if(!warning&&!title&&(!hosts||hosts.length<2))return
 if(anchor===el&&pinned&&lock)return hideTrackers()
 if(pinned&&!lock)return
 hideTrackers()
 anchor=el
 pinned=lock
 el.setAttribute('aria-expanded','true')
 if(warning||title)tip.replaceChildren(warning?warning.message:el.textContent)
 else tip.replaceChildren(element('b',{},hosts.length+' '+tr("domaines de trackers")),...hosts.flatMap((host,i)=>i?[element('br'),host]:[host]))
 tip.hidden=false
 tip.scrollTop=0
 const r=el.getBoundingClientRect()
 tip.style.left='8px'
 tip.style.top='8px'
 tip.style.left=Math.max(8,Math.min(r.left,window.innerWidth-tip.offsetWidth-8))+'px'
 tip.style.top=Math.max(8,r.bottom+tip.offsetHeight+14<=window.innerHeight?r.bottom+6:r.top-tip.offsetHeight-6)+'px'
}
function scheduleHide(){
 if(!pinned)hideTimer=setTimeout(hideTrackers,180)
}
tip.onmouseenter=()=>clearTimeout(hideTimer)
tip.onmouseleave=scheduleHide
$('list').onmouseover=e=>{
 const el=e.target.closest('[data-tracker],[data-full],[data-warning]')
 if(el&&!el.contains(e.relatedTarget))showTrackers(el)
}
$('list').onmouseout=e=>{
 if(anchor&&anchor.contains(e.target)&&!anchor.contains(e.relatedTarget))scheduleHide()
}
$('list').onkeydown=e=>{
 if((e.target.dataset.tracker!==undefined||e.target.dataset.warning!==undefined)&&['Enter',' '].includes(e.key)){
  e.preventDefault()
  showTrackers(e.target,true)
 }
}
$('list').onscroll=()=>{hideTrackers();if(connected)drawWindow()}
window.addEventListener('blur',hideTrackers)
window.addEventListener('resize',()=>{if(connected){hideTrackers();cancelRemoval();drawWindow(true)}})
function notice(msg){
 closeFilter()
 hideTrackers()
 connected=false
 retryAfter=Date.now()+Math.min(60000,10000*2**Math.min(failures++,3))
 cancelRemoval()
 $('list').replaceChildren(element('div',{id:'empty'},msg,element('button',{id:'configure'},tr("Ouvrir les réglages"))))
 $('configure').onclick=$('options').onclick
 $('count').textContent=tr("Hors connexion")
 $('stats').replaceChildren()
 $('tabs').replaceChildren()
 $('badge').textContent='!'
}
function removeLabel(){
 return removesFiles(cfg)?tr("Supprimer le torrent et ses fichiers"):tr("Retirer le torrent en conservant les fichiers")
}
function removalNote(confirming=false){
 const danger=removesFiles(cfg)
 $('removeNote').className=confirming&&danger?'danger':''
 $('removeNote').textContent=confirming
  ?(danger?tr("Un autre clic supprimera le torrent ET ses fichiers"):tr("Un autre clic retirera le torrent sans toucher aux fichiers"))
  :''
}
async function load(method,t,deleteFiles=false){
 if(busy||pending||!cfg.url)return
 closeFilter()
 busy=true
 $('reload').disabled=true
 $('list').inert=true
 try{
  if(method){
   const current=await browser.storage.local.get(['url','username','loginId','fileRemoval'])
   if(current.url!==cfg.url||current.loginId!==cfg.loginId||current.username!==cfg.username)throw Error(tr("Serveur modifié. Rouvre la fenêtre."))
   if(method==='torrent-remove'&&removesFiles(current)!==deleteFiles){
    $('removeNote').textContent=tr("Réglages modifiés. Rouvre Transmitter+.")
    return
   }
   await mutate(cfg.url,method,t.hash,deleteFiles,cfg.loginId)
  }
  const [rows,count]=await Promise.all([torrents(cfg.url,bg),bg.badge()])
  const colorKey=prefKey(cfg.url,'colors'),filterKey=prefKey(cfg.url,'filters')
  const prefs=await browser.storage.local.get([colorKey,filterKey])
  const entries=prefs[colorKey]||[]
  colors=assignColors(rows.flatMap(t=>t.tags),entries)
  if(colors.size!==entries.length)await browser.storage.local.set({[colorKey]:[...colors]})
  closeFilter()
  rows.forEach((row,i)=>{row.position=i})
  data=rows
  active=count
  connected=true
  failures=0
  retryAfter=0
  choices('labels',data.flatMap(t=>t.tags))
  choices('hosts',data.flatMap(t=>t.hosts))
  if(!restored){
   restored=true
   const filters=prefs[filterKey]
   if(filters){
    tab=[0,1,2,3].includes(filters.tab)?filters.tab:0
    order=[0,1,2,3].includes(filters.order)?filters.order:0
    reversed=filters.reversed===true
    for(const id of filterIds)$(id).value=choiceCache.get(id).includes(filters[id])?filters[id]:''
   }
  }
  render()
 }catch(err){notice(err.message)}
 finally{$('reload').disabled=false;busy=false;$('list').inert=false}
}
browser.storage.local.get(['url','webUrl','flood','light','username','loginId','fileRemoval']).then(settings=>{
 cfg=settings
 document.body.classList.toggle('light',!!cfg.light)
 $('theme').onclick=()=>browser.storage.local.set({light:document.body.classList.toggle('light')})
 if(!cfg.url)$('reload').disabled=true
 if(!cfg.url)return notice(tr("Configure ton serveur Transmission pour commencer."))
 $('list').textContent=tr("Connexion…")
 load()
 setInterval(()=>{if(!document.hidden&&!anchor&&!openFilter&&Date.now()>=retryAfter&&$('orderMenu').hidden)load()},10000)
})
const globe=()=>icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20')
const formats=[1,2].map(n=>new Intl.NumberFormat(currentLocale,{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:false}))
const fmt=(x,n=1)=>formats[n-1].format(x)
const names=new Intl.Collator(currentLocale,{numeric:true,sensitivity:'base'})
const status=t=>t.paused?3:t.state>=5?2:1
const trash=()=>icon('M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7')
let pending=null
function cancelRemoval(){
 if(!pending)return
 const {button,timer}=pending
 clearTimeout(timer)
 button.classList.remove('confirm')
 button.replaceChildren(trash())
 button.title=removeLabel()
 removalNote()
 button.setAttribute('aria-label',button.title+' '+button.dataset.name)
 pending=null
}
function requestRemoval(button,t){
 if(pending?.button===button && pending.t===t && Date.now()<pending.until){
  const deleteFiles=pending.deleteFiles
  cancelRemoval()
  load('torrent-remove',t,deleteFiles)
  return
 }
 cancelRemoval()
 button.classList.add('confirm')
 button.textContent='?'
 removalNote(true)
 button.title=removeLabel()
 button.setAttribute('aria-label',button.title+' '+t.name)
 pending={button,t,deleteFiles:removesFiles(cfg),until:Date.now()+5000,timer:setTimeout(cancelRemoval,5000)}
}
document.addEventListener('click',e=>{
 if(anchor&&!anchor.contains(e.target)&&!tip.contains(e.target))hideTrackers()
 if(pending&&!pending.button.contains(e.target))cancelRemoval()
},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelRemoval();hideTrackers()}})
window.addEventListener('blur',cancelRemoval)
let tab=0,order=0,reversed=false
const captions=[[tr("Plus récents ↓"),tr("Plus anciens ↑")],[tr("Ratio décroissant ↓"),tr("Ratio croissant ↑")],[tr("Taille décroissante ↓"),tr("Taille croissante ↑")],[tr("Nom A à Z ↑"),tr("Nom Z à A ↓")]]
function drawSort(){
 $('reverseOrder').textContent=captions[order][Number(reversed)]
 $('reverseOrder').setAttribute('aria-label',captions[order][Number(reversed)]+', '+tr("Inverser le tri"))
 $('orderMenu').replaceChildren(...captions.map((pair,i)=>element('button',{type:'button','data-sort':i,'aria-pressed':i===order},pair[Number(i===order&&reversed)])))
}
function menu(open){
 if(open)closeFilter()
 $('pickOrder').setAttribute('aria-expanded',String(open))
 $('orderMenu').hidden=!open
}
function chooseSort(index){
 if(index===order)reversed=!reversed
 else{order=index;reversed=false}
 menu(false)
 refresh()
}
$('reverseOrder').onclick=()=>chooseSort(order)
$('pickOrder').onclick=()=>menu($('orderMenu').hidden)
$('orderMenu').onclick=e=>{
 if(e.target.dataset.sort===undefined)return
 chooseSort(Number(e.target.dataset.sort))
 $('pickOrder').focus()
}
document.addEventListener('pointerdown',e=>{if(openFilter&&!$(openFilter+'Picker').contains(e.target))closeFilter();if(!$('order').contains(e.target))menu(false)})
$('order').onfocusout=e=>{if(!$('order').contains(e.relatedTarget))menu(false)}
$('order').onkeydown=e=>{if(e.key==='Escape'){menu(false);$('pickOrder').focus()}}
function sortRows(rows){
 // RPC returns newest first. Reverse that list for oldest first.
 if(order===0){if(reversed)rows.reverse();return}
 const sign=reversed?-1:1
 rows.sort((a,b)=>{
  if(order===1){
   if(a.ratio===-1||b.ratio===-1)return Number(a.ratio===-1)-Number(b.ratio===-1)
   const ratio=x=>x.ratio===-2?Infinity:x.ratio
   return sign*(ratio(b)-ratio(a))
  }
  if(order===2)return sign*(b.size-a.size)
  return sign*names.compare(a.name,b.name)
 })
}
function highlightFilters(){
 for(const id of filterIds){
  const caption=filterCaption(id,$(id).value)
  $(id+'Text').textContent=caption
  $(id).title=caption
 }
 const fields={query:!!$('query').value.trim(),labels:!!$('labels').value,hosts:!!$('hosts').value,order:order!==0||reversed}
 for(const [id,active] of Object.entries(fields))$(id).classList.toggle('filtered',active)
 $('clearFilters').disabled=tab===0&&!Object.values(fields).some(Boolean)
}
function rateGraph(points,key,now){
 if(!points.length)return ''
 const peak=Math.max(0.001,...points.map(p=>p[key]))
 const paths=[]
 let previous=-Infinity,x,y
 for(const p of points){
  x=(2+72*Math.max(0,1-(now-p.time)/300000)).toFixed(2)
  y=(29-25*p[key]/peak).toFixed(2)
  if(p.time-previous>90000)paths.push({start:x,line:''})
  const segment=paths[paths.length-1]
  segment.line+=(segment.line?'L':'M')+x+' '+y
  segment.end=x
  previous=p.time
 }
 const title=tr("5 dernières minutes")
 return element('svg',{class:'spark',role:'img','aria-label':title,viewBox:'0 0 77 33'},
  element('title',{},title),element('path',{opacity:'.2',d:'M2 29H74'}),
  ...paths.flatMap(s=>[element('path',{fill:'currentColor',opacity:'.14',stroke:'none',d:s.line+'L'+s.end+' 30H'+s.start+'Z'}),element('path',{d:s.line})]),
  element('circle',{fill:'currentColor',stroke:'none',cx:x,cy:y,r:2.4}))
}
function render(){
 removalNote()
 highlightFilters()
 drawSort()
 hideTrackers()
 if(!connected)return
 cancelRemoval()
 const counts=[data.length,...[1,2,3].map(s=>data.filter(t=>status(t)===s).length)]
 $('badge').textContent=active
 const now=Date.now()
 const points=bg.getRates(cfg.url,now)
 const latest=points[points.length-1]
 const total=k=>fmt(latest&&now-latest.time<15000?latest[k]:data.reduce((s,t)=>s+(t.paused?0:t[k]),0))
 const totals=[total('dl'),total('ul'),counts[1],counts[2]]
 $('stats').replaceChildren(...['Réception','Envoi','Téléchargement','En partage'].map((l,i)=>
  element('div',{class:'stat '+['down','up','',''][i]},
   element('div',{},element('small',{},tr(l)),element('strong',{},String(totals[i]),i<2?' ':null,i<2?element('span',{},tr('Mo/s')):null)),
   i<2?rateGraph(points,i?'ul':'dl',now):null)))
 $('tabs').replaceChildren(...['Tous','En cours','En partage','En pause'].map((label,i)=>
  element('button',{'data-tab':i,'aria-pressed':tab===i,class:tab===i?'active':''},tr(label)+' · '+counts[i])))
 const q=$('query').value.toLowerCase().trim().replaceAll('.',' ')
 const label=$('labels').value,hostFilter=$('hosts').value
 const rows=data.filter(t=>(!tab||status(t)===tab)&&(!label||t.tags.includes(label))&&(!hostFilter||t.hosts.includes(hostFilter))&&(!q||[t.name,...t.tags,...t.hosts].join(' ').toLowerCase().replaceAll('.',' ').includes(q)))
 sortRows(rows)
 $('count').textContent=rows.length+' '+(currentLocale==='de'?'Torrent':'torrent')+(rows.length===1||currentLocale==='it'?'':'s')+' '+tr("sur")+' '+data.length
 visibleRows=rows
 drawWindow(true)
}
let visibleRows=[],firstIndex=-1
function drawWindow(force=false){
 const list=$('list')
 const height=window.innerWidth<=530?96:80
 const size=Math.ceil((list.clientHeight||310)/height)+12
 const start=Math.min(Math.max(0,visibleRows.length-size),Math.max(0,Math.floor((list.scrollTop||0)/height)-6))
 if(!force&&start===firstIndex)return
 firstIndex=start
 if(!force){hideTrackers();cancelRemoval()}
 const end=Math.min(start+size,visibleRows.length)
 const spacer=n=>element('div',{'aria-hidden':true,style:'height:'+n*height+'px'})
 const content=visibleRows.slice(start,end).map(t=>{
 const name=t.name,host=(t.hosts[0]||tr("Aucun tracker"))+(t.hosts.length>1?' +'+(t.hosts.length-1):'')
 const st=status(t),color=['','down','up',''][st],action=t.paused?tr("Reprendre"):tr("Mettre en pause")
 const rate=({1:tr("En attente"),2:tr("Vérification"),3:tr("En file"),5:tr("En file")})[t.state] || (st===3?tr("En pause"):st===1?'↓ '+fmt(t.dl)+' '+tr("Mo/s"):t.ul?'↑ '+fmt(t.ul)+' '+tr("Mo/s"):tr("En partage"))
 const eta=t.eta
 const tipAttrs={role:'button',tabindex:0,'aria-expanded':false,'aria-controls':'trackerTip'}
 const warning=t.warning?element('span',{...tipAttrs,class:'warning '+t.warning.level,'aria-label':t.warning.message,'data-warning':t.position},icon('M12 3 2 21h20L12 3ZM12 9v5m0 3v.2')):null
 const chips=(t.tags.length?t.tags:[tr('Sans label')]).map(label=>element('span',{class:'tag',style:chip(label,colors)},label))
 const tracker=element('span',{class:'tracker',...(t.hosts.length>1?{...tipAttrs,'data-tracker':t.position}:{})},globe(),host)
 const subtitle=st===1&&eta<0?tr('Estimation…'):st===1?tr('Reste')+' '+(eta>=60?Math.ceil(eta/60)+' min':eta+' s'):st===3?tr('Suspendu'):t.ul?tr('En partage'):tr('En attente')
 const div=(cls,...children)=>element('div',{class:cls},...children)
 const info=div('info',
  div('line',element('span',{class:'name','data-full':''},name),element('b',{class:color},t.pct+'%')),
  div('meta',div('chips',...chips),tracker,warning,
   element('span',{},tr('Ratio')+' ',element('b',{},t.ratio===-2?'∞':t.ratio<0?'?':fmt(t.ratio,2))),
   element('span',{class:'size'},fmt(t.size)+' '+tr('Go'))),
  div('track '+color,element('div',{style:'width:'+t.pct+'%'})))
 const actions=div('actions',
  element('button',{class:'square','data-id':t.position,title:action,'aria-label':action+' '+name},icon(t.paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')),
  element('button',{class:'square remove'+(removesFiles(cfg)?' destructive':''),'data-id':t.position,'data-name':name,title:removeLabel(),'aria-label':removeLabel()+' '+name},trash()))
 return element('article',{class:'row'},info,div('rate '+color,rate,element('small',{},subtitle)),actions)
 })
 if(start)content.unshift(spacer(start))
 if(end<visibleRows.length)content.push(spacer(visibleRows.length-end))
 if(!content.length)content.push(element('div',{id:'empty'},tr("Aucun torrent ne correspond à ces critères.")))
 list.replaceChildren(...content)
}
function refresh(e){
 $('list').scrollTop=0
 render()
 if(cfg.url&&restored&&e?.target!==$('query')){
  browser.storage.local.set({[prefKey(cfg.url,'filters')]:{tab,order,reversed,labels:$('labels').value,hosts:$('hosts').value}})
 }
}
$('tabs').onclick=e=>{if(e.target.dataset.tab!==undefined){tab=Number(e.target.dataset.tab);refresh()}}
$('filters').oninput=refresh
$('filters').onsubmit=e=>e.preventDefault()
$('clearFilters').onclick=()=>{
 closeFilter()
 menu(false)
 for(const id of ['query','labels','hosts'])$(id).value=''
 tab=0
 order=0
 reversed=false
 refresh()
}
$('list').onclick=e=>{
 const marker=e.target.closest('[data-warning]')
 if(marker&&marker.dataset.warning!==undefined)return showTrackers(marker,true)
 const tracker=e.target.closest('[data-tracker]')
 if(tracker&&tracker.dataset.tracker!==undefined)return showTrackers(tracker,true)
 const btn=e.target.closest('button')
 if(!btn)return
 if(busy)return
 if(btn.isConnected===false)return
 const t=data[Number(btn.dataset.id)]
 if(!t)return
 if(btn.classList.contains('remove'))return requestRemoval(btn,t)
 load(t.paused?'torrent-start':'torrent-stop',t)
}
