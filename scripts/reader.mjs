import {privateDecrypt,createDecipheriv} from 'node:crypto'
import {parseBackup} from '../src/backup.js'
import {archive} from './results.mjs'
import {join} from 'node:path'
import {stat} from 'node:fs/promises'

export function decrypt(row,privateKey){
  const [wrapped,iv,data]=row.data.split('.').map(s=>Buffer.from(s,'base64'))
  const key=privateDecrypt({key:privateKey,oaepHash:'sha256'},wrapped)
  const cipher=createDecipheriv('aes-256-gcm',key,iv)
  cipher.setAuthTag(data.subarray(-16))
  const plain=Buffer.concat([cipher.update(data.subarray(0,-16)),cipher.final()])
  const {snapshot,rev,stamp}=JSON.parse(plain)
  if(rev!==row.rev||stamp!==row.stamp)throw Error('invalid')
  return {rev,stamp,snapshot:parseBackup(JSON.stringify(snapshot))}
}
export async function collect(dir,reader,transport=fetch){
  async function request(mode,id){
    const res=await transport('https://tajna-akademie.soukupvaclav.chatgpt.site/api/progress',{
      method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',cache:'no-store',
      signal:AbortSignal.timeout(15000),body:JSON.stringify({token:reader.token,mode,rev:0,id})
    })
    if(!res.ok)throw Error('server')
    return res.json()
  }
  const {items}=await request('archive-list')
  const sources=[]
  let errors=0
  for(const item of items){
    try{
      const {id,rev,stamp}=item
      if(!/^[a-f0-9]{32}$/.test(id)||!Number.isSafeInteger(rev)||!Number.isSafeInteger(stamp))throw Error('invalid')
      const root=join(dir,'Zalohy')
      const file=join(root,id,'sardinka-'+stamp+'-v'+rev+'.json')
      if((await stat(file).catch(()=>null))?.size){
        sources.push({id,rev,stamp,file})
        continue
      }
      const row=decrypt(await request('archive-get',id),reader.privateKey)
      sources.push({id,rev:row.rev,stamp:row.stamp,file:await archive(row,id,root)})
    }catch{errors++}
  }
  return {sources,errors}
}
