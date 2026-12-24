// Minimal DOM serializer for offline tests. Only production DOM operations are mocked.
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const join=nodes=>nodes.map(n=>typeof n==='object'?n.outerHTML:escape(n)).join('')
function createElement(tag){
 const attrs={}
 return {innerHTML:'',setAttribute(k,v){attrs[k]=v},append(...nodes){this.innerHTML+=join(nodes)},
 get outerHTML(){return '<'+tag+Object.entries(attrs).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>'+this.innerHTML+(tag==='br'?'':'</'+tag+'>')}}
}
module.exports={document:{createElement,createElementNS:(_,tag)=>createElement(tag)},methods:{
 append(...nodes){this.innerHTML=(this.innerHTML||'')+join(nodes)},
 prepend(...nodes){this.innerHTML=join(nodes)+(this.innerHTML||'')},
 replaceChildren(...nodes){this.innerHTML=join(nodes)}
}}
