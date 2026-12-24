const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=file=>fs.readFileSync('extension/'+file,'utf8')
let setting=null
const env={localStorage:{getItem:()=>setting},browser:{i18n:{getUILanguage:()=>'fr-CA'}},document:{documentElement:{}},window:{addEventListener(){}}}
vm.createContext(env)
vm.runInContext(read('locale.js'),env)
assert.equal(env.languageSetting(),'auto')
assert.equal(env.tr('Connexion'),'Connexion')
assert.equal(env.resolveLanguage('auto','pt-BR'),'en')
assert.equal(env.resolveLanguage('auto','de-AT'),'de')
for(const [lang,title] of Object.entries({fr:'Connexion',en:'Connection',it:'Connessione',es:'Conexión',de:'Verbindung'})){
 setting=lang
 env.applyLanguage()
 assert.equal(env.tr('Connexion'),title)
 assert.equal(env.document.documentElement.lang,lang)
}
assert(vm.runInContext("translations.every(row=>row.length===5&&row.every(Boolean))",env))
for(const name of ['popup','options','folder']){
 const html=read(name+'.html')
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>read(m[1]))
 new vm.Script(scripts.join('\n;\n'))
}
const manifest=JSON.parse(read('manifest.json'))
new vm.Script(manifest.background.scripts.map(read).join('\n;\n'))
assert.equal(manifest.browser_action.default_icon,'icon.svg')
assert.equal(read('options.html').match(/<section id=/g).length,5)
console.log('OK: 5 settings panels, 5 languages, automatic selection, fallback, script compatibility, icon')