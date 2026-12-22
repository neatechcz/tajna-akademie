import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../server/index.js'
import {createCloud,combine,linkKey} from '../src/cloud.js'
import {newCode,vault,formatCode} from '../src/vault.js'
import {family} from '../src/progress.js'
import {openProgress,storageKey} from '../src/storage.js'

function service(){
  const sql=new DatabaseSync(':memory:')
  sql.exec(readFileSync('drizzle/0000_family_backups.sql','utf8'))
  const DB={prepare:query=>({bind:(...args)=>({first:()=>sql.prepare(query).get(...args)})})}
  const send=(path,init)=>worker.fetch(new Request('https://example.test'+path,init),{DB})
  const open=code=>vault(code,send)
  return {sql,send,open}
}
function device(open,existing){
  const mem=new Map()
  const store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
  if(existing)store.setItem(storageKey,JSON.stringify(existing))
  const p=openProgress(store,'cloud')
  const cloud=createCloud(store,p,open)
  return {store,p,cloud,edit:(i,xp)=>{p.data.kids[i].xp=xp;assert.equal(p.save(p.data),true)}}
}

test('encrypted backups use separate capabilities, conditional revisions and authenticated data',async()=>{
  const {sql,send,open}=service(),f=family(),code=newCode(),api=await open(formatCode(code))
  f.kids[0].name='Mika'
  const first=await api.save(0,f,newCode())
  assert.equal(first.rev,1)
  const {sealed,access_hash}=sql.prepare('SELECT * FROM family_backups').get()
  assert.ok(!sealed.includes('Mika')&&!sealed.includes(code)&&!access_hash.includes(code))
  assert.equal(await api.read(1),null)
  assert.deepEqual((await api.read()).snapshot,f)
  const other=await open(newCode())
  await assert.rejects(other.read(),/missing/)
  await assert.rejects(other.save(1,f,newCode()),/changed/)
  await assert.rejects(api.save(0,f,newCode()),/changed/)
  const results=await Promise.allSettled([api.save(1,f,'a'),api.save(1,f,'b')])
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
  await assert.rejects(api.remove(1),/changed/)
  sql.prepare('UPDATE family_backups SET sealed=?').run(sealed)
  await assert.rejects(api.read(),/invalid/)
  assert.equal((await send('/api/progress',{})).status,405)
  assert.equal((await send('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403)
  await api.remove(2)
  await assert.rejects(api.read(),/missing/)
  sql.close()
})

test('old local progress uploads, two devices can edit different kids, same child needs a decision',async()=>{
  const {open}=service()
  const a=device(open,family()),b=device(open)
  await a.cloud.sync();await b.cloud.sync()
  assert.equal(b.cloud.snapshot().status,'empty')
  await b.cloud.connect(await b.cloud.preview(a.cloud.code()))
  a.edit(0,30);b.edit(1,40)
  await a.cloud.sync();await b.cloud.sync();await b.cloud.sync()
  await a.cloud.sync()
  for(const d of [a,b])assert.deepEqual(d.p.data.kids.map(k=>k.xp),[30,40])
  b.edit(1,55);a.edit(1,60)
  await a.cloud.sync();await b.cloud.sync()
  assert.equal(b.cloud.snapshot().status,'conflict')
  assert.equal(b.p.data.kids[1].xp,55)
  await b.cloud.choose(false)
  assert.equal(b.cloud.previous().kids[1].xp,60)
  await a.cloud.sync()
  assert.equal(a.p.data.kids[1].xp,55)
  await a.cloud.remove()
  await b.cloud.sync()
  assert.equal(b.cloud.snapshot().status,'missing')
  assert.equal(b.p.data.kids[1].xp,55)
})

test('no double spend when both children buy shared decorations on separate devices',()=>{
  const base=family(),a=family(),b=family()
  a.decor.push(2);b.decor.push(2)
  a.kids[0].xp=100;b.kids[1].xp=100
  assert.equal(combine(base,a,b),null)
})

test('network loss after server commit, next launch and paused backup keep unsent changes',async()=>{
  const {open,send}=service()
  const fail=code=>vault(code,async(...args)=>{await send(...args);throw Error('offline')})
  const d=device(fail,family())
  d.edit(0,87);await d.cloud.sync()
  assert.equal(d.cloud.snapshot().status,'waiting')
  d.edit(0,96)
  const p=openProgress(d.store,'other')
  const cloud=createCloud(d.store,p,open)
  await cloud.sync();await cloud.sync()
  const api=await open(cloud.code())
  assert.equal((await api.read()).snapshot.kids[0].xp,96)
  await cloud.pause(true)
  p.data.kids[0].xp=120;p.save(p.data)
  await cloud.sync()
  assert.equal((await api.read()).snapshot.kids[0].xp,96)
  await cloud.pause(false)
  assert.equal((await api.read()).snapshot.kids[0].xp,120)
  assert.ok(d.store.getItem(linkKey))
})

test('loss of primary and mirror recovers the last confirmed game before an older checkpoint',async()=>{
  const {open}=service(),d=device(open,family())
  d.edit(0,340)
  await d.cloud.sync()
  d.store.removeItem(storageKey)
  d.store.removeItem(storageKey+'.copy')
  const recovered=openProgress(d.store,'other')
  assert.equal(recovered.data.kids[0].xp,340)
  assert.equal(recovered.restored,true)
})
