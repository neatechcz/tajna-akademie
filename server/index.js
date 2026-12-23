const readerHash='9de8dccd3bc0ba28f8267a3881f82282db4a5c42e2a792784714ba00b93dc9df'
// Opaque, per-family capability. Neither the family code nor readable game data
// is sent to this Worker. No account listing, URL tokens, cookies or public reads.
const limit=1600000
function reply(status,value={}){
  return Response.json(value,{status,headers:{
    'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
  }})
}
async function requestBody(request){
  if(Number(request.headers.get('content-length'))>limit)return null
  const reader=request.body?.getReader()
  if(!reader)return null
  const decoder=new TextDecoder()
  let text='',n=0
  while(true){
    const {value,done}=await reader.read()
    if(done)break
    n+=value.length
    if(n>limit){await reader.cancel();return null}
    text+=decoder.decode(value,{stream:true})
  }
  return JSON.parse(text+decoder.decode())
}
async function endpoint(request,db,managedFamily){
  if(request.method!=='POST')return reply(405)
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return reply(415)
  const origin=request.headers.get('origin')
  if(origin&&origin!==new URL(request.url).origin)return reply(403)
  const body=await requestBody(request).catch(()=>null)
  if(!body)return reply(400)
  const {token,mode,rev,data}=body
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return reply(403)
  if(!Number.isSafeInteger(rev)||rev<0)return reply(400)
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
  const id=btoa(String.fromCharCode(...new Uint8Array(bytes)))
  if(mode==='archive-list'||mode==='archive-get'){
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('archive:'+token))
    if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==readerHash)return reply(403)
    if(mode==='archive-list'){
      const rows=await db.prepare('SELECT archive_id AS id, archive_revision AS rev, archive_stamp AS stamp FROM family_backups WHERE archive_data IS NOT NULL ORDER BY archive_stamp DESC LIMIT 100').all()
      return reply(200,{items:rows.results})
    }
    if(typeof body.id!=='string'||!/^[a-f0-9]{32}$/.test(body.id))return reply(400)
    const row=await db.prepare('SELECT archive_data AS data, archive_revision AS rev, archive_stamp AS stamp FROM family_backups WHERE archive_id=? AND archive_data IS NOT NULL').bind(body.id).first()
    return row?reply(200,row):reply(404)
  }
  // Only an authenticated device for the configured family may use this policy.
  // An explicit opt-out survives restarts, other devices and in-flight writes.
  if(mode==='archive-policy'){
    if(!managedFamily||managedFamily!==id)return reply(200,{rev:1,stamp:0,managed:false})
    const row=await db.prepare('SELECT revision AS rev, updated_ms AS stamp, archive_revision AS copied FROM family_backups WHERE access_hash=?').bind(id).first()
    return row?reply(200,{...row,managed:true}):reply(404)
  }
  if(mode==='archive-off'){
    const row=await db.prepare('UPDATE family_backups SET archive_id=NULL,archive_revision=-1,archive_stamp=NULL,archive_data=NULL WHERE access_hash=? RETURNING revision AS rev, updated_ms AS stamp').bind(id).first()
    return row?reply(200,row):reply(404)
  }
  if(mode==='archive-on'||mode==='archive-update'||mode==='archive-auto'){
    if(mode==='archive-auto'&&(!managedFamily||managedFamily!==id))return reply(403)
    if(typeof data!=='string'||!/^([a-zA-Z0-9+/]{512})\.[a-zA-Z0-9+/]{16}\.[a-zA-Z0-9+/]{64,}={0,2}$/.test(data))return reply(400)
    const guard=mode==='archive-auto'?' AND (archive_revision IS NULL OR archive_revision>=0)':mode==='archive-update'?' AND archive_id IS NOT NULL':''
    const row=await db.prepare('UPDATE family_backups SET archive_id=COALESCE(archive_id,lower(hex(randomblob(16)))),archive_revision=revision,archive_stamp=updated_ms,archive_data=? WHERE access_hash=? AND revision=?'+guard+' RETURNING revision AS rev,updated_ms AS stamp').bind(data,id,rev).first()
    return row?reply(200,row):reply(409)
  }
  if(mode==='read'){
    const row=await db.prepare('SELECT revision AS rev, updated_ms AS stamp, CASE WHEN revision != ? THEN sealed END AS data FROM family_backups WHERE access_hash=?').bind(rev,id).first()
    return row?reply(200,row):reply(404)
  }
  if(mode==='remove'&&rev>0){
    const result=await db.prepare('DELETE FROM family_backups WHERE access_hash=? AND revision=? RETURNING revision AS rev').bind(id,rev).first()
    return result?reply(200,{removed:true}):reply(409)
  }
  if(mode!=='save'||typeof data!=='string'||data.length<64||data.length%4||!/^[a-zA-Z0-9+/]+={0,2}$/.test(data))return reply(400)
  // Compare and write in one SQL statement, even for the first upload.
  const now=Date.now()
  const row=rev===0?
    await db.prepare('INSERT INTO family_backups (access_hash,revision,sealed,updated_ms) VALUES (?,1,?,?) ON CONFLICT(access_hash) DO NOTHING RETURNING revision AS rev, updated_ms AS stamp').bind(id,data,now).first():
    await db.prepare('UPDATE family_backups SET sealed=?, revision=revision+1, updated_ms=? WHERE access_hash=? AND revision=? RETURNING revision AS rev, updated_ms AS stamp').bind(data,now,id,rev).first()
  return row?reply(200,row):reply(409)
}
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname
    if(path==='/api/progress'){
      try{return await endpoint(request,env.DB,env.FAMILY_ARCHIVE_ID)}catch{return reply(503)}
    }
    if(env.ASSETS)return env.ASSETS.fetch(request)
    return new Response('Not found',{status:404})
  }
}
