import {parseBackup} from './backup.js'

const encode=s=>new TextEncoder().encode(s)
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')
export const newCode=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
export const formatCode=code=>code.match(/.{4}/g).join('-')
export function cleanCode(text){
  const code=text.replace(/[\s-]/g,'').toLowerCase()
  if(!/^[a-f0-9]{32}$/.test(code))throw Error('code')
  return code
}
export function base64(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
}
export async function vault(input,transport=fetch){
  const code=cleanCode(input)
  const secret=await crypto.subtle.importKey('raw',encode(code),'HKDF',false,['deriveBits','deriveKey'])
  const params=use=>({name:'HKDF',hash:'SHA-256',salt:encode('akademie.v1'),info:encode(use)})
  const token=hex(new Uint8Array(await crypto.subtle.deriveBits(params('access'),secret,256)))
  const key=await crypto.subtle.deriveKey(params('progress'),secret,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const aes=(iv,rev)=>({name:'AES-GCM',iv,additionalData:encode('akademie.v1/'+rev)})
  async function send(mode,rev,data,keepalive=false){
    const body=JSON.stringify({token,mode,rev,data})
    if(body.length>1600000)throw Error('size')
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),12000)
    try{
      const response=await transport('/api/progress',{
        method:'POST',headers:{'Content-Type':'application/json'},body,signal:abort.signal,
        mode:'same-origin',redirect:'error',cache:'no-store',keepalive:keepalive&&body.length<55000
      })
      if(response.status===409)throw Error('changed')
      if(response.status===404&&response.headers.get('content-type')?.includes('application/json'))throw Error('missing')
      if(!response.ok)throw Error('request')
      const row=await response.json()
      if(mode==='remove'&&row.removed)return
      if(!Number.isSafeInteger(row.rev)||row.rev<1||!Number.isSafeInteger(row.stamp))throw Error('invalid')
      return row
    }finally{clearTimeout(timer)}
  }
  return {
    archive:(mode,rev,data)=>send('archive-'+mode,rev,data),
    async read(rev=0){
      const row=await send('read',rev)
      if(row.rev===rev)return null
      try{
        const data=Uint8Array.from(atob(row.data),ch=>ch.charCodeAt(0))
        const plain=await crypto.subtle.decrypt(aes(data.slice(0,12),row.rev),key,data.slice(12))
        const {snapshot,writer}=JSON.parse(new TextDecoder().decode(plain))
        return {rev:row.rev,stamp:row.stamp,writer,snapshot:parseBackup(JSON.stringify(snapshot))}
      }catch{throw Error('invalid')}
    },
    async save(rev,snapshot,writer){
      const iv=crypto.getRandomValues(new Uint8Array(12))
      const bytes=encode(JSON.stringify({snapshot,writer}))
      const encrypted=await crypto.subtle.encrypt(aes(iv,rev+1),key,bytes)
      const data=new Uint8Array(12+encrypted.byteLength)
      data.set(iv)
      data.set(new Uint8Array(encrypted),12)
      const row=await send('save',rev,base64(data),true)
      if(row.rev!==rev+1)throw Error('invalid')
      return row
    },
    remove:rev=>send('remove',rev)
  }
}
