import {recipient} from './recipient.js'
import {base64} from './vault.js'

// The recipient only gets the snapshot, never the family's access credentials.
export async function seal(snapshot,rev,stamp,publicKey=recipient){
  const key=await crypto.subtle.importKey('spki',Uint8Array.from(atob(publicKey),c=>c.charCodeAt(0)),{name:'RSA-OAEP',hash:'SHA-256'},false,['wrapKey'])
  const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const wrapped=await crypto.subtle.wrapKey('raw',aes,key,'RSA-OAEP')
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const plain=new TextEncoder().encode(JSON.stringify({snapshot,rev,stamp}))
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,plain)
  return [new Uint8Array(wrapped),iv,new Uint8Array(data)].map(base64).join('.')
}
