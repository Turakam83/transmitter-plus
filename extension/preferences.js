'use strict'
const palette=['#beabff','#ffbf73','#53e4ba','#77b7ff','#ff92c5','#f9de65','#ff897e','#65e8fa','#a7df75','#eb95ff','#91a2ff','#efbba1']
function assignColors(tags,entries=[]){
 const colors=new Map(entries.filter(([,v])=>/^#[0-9a-f]{6}$/i.test(v)))
 const preferred=t=>/sonarr/i.test(t)?0:/radarr/i.test(t)?1:/cross[-_ ]?seed/i.test(t)?2:12
 const ordered=[...new Set(tags)].sort((a,b)=>preferred(a)-preferred(b)||a.localeCompare(b))
 const used=new Set([...colors.values()].map(v=>v.toLowerCase()))
 for(const tag of ordered){
  if(colors.has(tag))continue
  const match=palette[preferred(tag)]
  colors.set(tag,(match&&!used.has(match)?match:palette.find(v=>!used.has(v)))||palette[colors.size%palette.length])
  used.add(colors.get(tag))
 }
 return colors
}
function chip(tag,colors){
 const hex=colors.get(tag)||'#aab6c9'
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
 const [r,g,b]=rgb.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 const ink=.2126*r+.7152*g+.0722*b>.179?'#080b10':'#ffffff'
 return 'background:'+hex+';color:'+ink
}
function prefKey(url,kind){return kind+':'+url}

function removesFiles(settings){
 const rule=settings.fileRemoval
 return !!settings.url&&rule?.enabled===true&&rule.url===settings.url&&rule.username===(settings.username||'')
}
