import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash,generateKeyPairSync} from 'node:crypto'
import {createCloud} from '../src/cloud.js'
import {openProgress} from '../src/storage.js'
import {vault,newCode} from '../src/vault.js'
import {seal} from '../src/parent-archive.js'
import {collect} from '../scripts/reader.mjs'

test('opt-in, automatic copy, recipient-only download and revocation preserve family data',async t=>{
  const root=mkdtempSync(join(tmpdir(),'mirror-'))
  const db=new DatabaseSync(':memory:')
  t.after(()=>{db.close();rmSync(root,{recursive:true})})
  for(const name of ['0000_family_backups','0001_parent_archive'])db.exec(readFileSync('drizzle/'+name+'.sql','utf8'))
  const DB={prepare:sql=>({all:()=>({results:db.prepare(sql).all()}),bind:(...args)=>({first:()=>db.prepare(sql).get(...args)})})}
  const token=newCode()+newCode()
  const hash=createHash('sha256').update('archive:'+token).digest('hex')
  const src=readFileSync('server/index.js','utf8').replace(/const readerHash='.*'/,"const readerHash='"+hash+"'")
  const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default
  const send=(path,init)=>worker.fetch(new Request(new URL(path,'https://example.test'),init),{DB})
  const mem=new Map()
  const store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
  const p=openProgress(store,'test')
  const cloud=createCloud(store,p,code=>vault(code,send))
  p.data.kids[0].xp=100
  p.save(p.data)
  await cloud.sync()
  const list=()=>collect(root,{token},send)
  assert.deepEqual((await list()).sources,[])
  await assert.rejects(collect(root,{token:newCode()+newCode()},send))
  await cloud.setArchive(true)
  assert.equal(cloud.snapshot().copied,1)
  assert.equal((await list()).errors,1)
  p.data.kids[0].xp=500
  p.save(p.data)
  await cloud.sync()
  for(let n=0;n<100&&cloud.snapshot().copied!==2;n++)await new Promise(r=>setTimeout(r,10))
  assert.equal(cloud.snapshot().copied,2)
  const api=await vault(cloud.code(),send)
  const row=await api.read()
  const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072})
  const data=await seal(row.snapshot,row.rev,row.stamp,publicKey.export({format:'der',type:'spki'}).toString('base64'))
  await api.archive('update',2,data)
  const result=await collect(root,{token,privateKey},send)
  assert.equal(result.errors,0)
  assert.equal(result.sources.length,1)
  assert.deepEqual(JSON.parse(readFileSync(result.sources[0].file)),p.data)
  await cloud.setArchive(false)
  await assert.rejects(api.archive('update',2,data),/changed/)
  assert.deepEqual((await list()).sources,[])
  assert.deepEqual(await api.read(),row)
})

test('only the configured family shares on ordinary launch and an opt-out stays off',async t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  for(const name of ['0000_family_backups','0001_parent_archive'])db.exec(readFileSync('drizzle/'+name+'.sql','utf8'))
  const env={DB:{prepare:sql=>({bind:(...args)=>({first:()=>db.prepare(sql).get(...args)})})}}
  const worker=(await import('../server/index.js')).default
  const send=(path,init)=>worker.fetch(new Request(new URL(path,'https://example.test'),init),env)
  const open=code=>vault(code,send)
  async function device(){
    const mem=new Map()
    const store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
    const p=openProgress(store,'test')
    const launch=()=>createCloud(store,p,open)
    p.data.kids[0].xp=100
    p.save(p.data)
    await launch().sync()
    return launch
  }
  const home=await device()
  env.FAMILY_ARCHIVE_ID=db.prepare('SELECT access_hash FROM family_backups').get().access_hash
  const other=await device()
  const a=home(),b=other()
  await a.sync()
  await b.sync()
  for(let n=0;n<100&&!a.snapshot().copied;n++)await new Promise(r=>setTimeout(r,10))
  assert.equal(a.snapshot().copied,1)
  assert.equal(b.snapshot().archive,false)
  const data=db.prepare('SELECT archive_data FROM family_backups WHERE access_hash=?').get(env.FAMILY_ARCHIVE_ID).archive_data
  assert.ok(data)
  await assert.rejects((await open(b.code())).archive('auto',1,data))
  await a.setArchive(false)
  const restart=home()
  await restart.sync()
  assert.equal(restart.snapshot().archive,false)
  await assert.rejects((await open(a.code())).archive('auto',1,data))
  assert.equal(db.prepare('SELECT count(*) n FROM family_backups WHERE archive_data IS NOT NULL').get().n,0)
})
