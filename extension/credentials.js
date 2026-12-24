'use strict'
// Only the background page owns session credentials and the persistent vault.
let currentLogin=null
function vault(action,record){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('transmitter-credentials',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('logins')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result
   const tx=db.transaction('logins',action==='get'?'readonly':'readwrite')
   const store=tx.objectStore('logins')
   const op=action==='get'?store.get('current'):action==='put'?store.put(record,'current'):store.clear()
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function scope(cfg){
 return new TextEncoder().encode(JSON.stringify([cfg.url,cfg.username,cfg.loginId]))
}
async function seal(cfg,password){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:scope(cfg)},key,new TextEncoder().encode(password))
 return {key,iv,bytes}
}
async function getLogin(cfg){
 if(currentLogin&&currentLogin.loginId===cfg.loginId&&currentLogin.url===cfg.url&&currentLogin.username===cfg.username)return currentLogin
 try{
  if(cfg.remember===false)throw Error()
  const {key,iv,bytes}=await vault('get')
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:scope(cfg)},key,bytes)
  return {...cfg,password:new TextDecoder().decode(plain)}
 }catch{throw Error(tr("Saisis à nouveau ton mot de passe dans les réglages de Transmitter+."))}
}
async function saveConnection(url,webUrl,username,password,remember){
 const cfg={url,webUrl,username,remember:!!(username&&remember),loginId:crypto.randomUUID()}
 if(cfg.remember)await vault('put',await seal(cfg,password))
 else if((await browser.storage.local.get('remember')).remember)await vault('clear')
 currentLogin=username?{...cfg,password}:null
 await browser.storage.local.set(cfg)
}
