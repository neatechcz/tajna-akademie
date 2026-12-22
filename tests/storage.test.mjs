import test from 'node:test'
import assert from 'node:assert/strict'
import {openProgress,storageKey as key} from '../src/storage.js'
import {family,start} from '../src/progress.js'
function storage() {
  const map=new Map()
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
test('first upgrade checkpoints v1 without touching it and ordinary reloads preserve the checkpoint',()=>{
  const store=storage(), old=family()
  start(old.kids[0],1)
  old.kids[1].xp=155
  store.setItem(key,JSON.stringify(old))
  const p=openProgress(store,'second')
  assert.equal(store.getItem(key),JSON.stringify(old))
  assert.deepEqual(p.data,old)
  p.data.kids[1].xp+=5
  assert.ok(p.save(p.data))
  assert.deepEqual(openProgress(store,'second').before,old)
  assert.deepEqual(openProgress(store,'third').before,p.data)
})
test('broken or missing data are reconstructed from the latest intact copy',()=>{
  const store=storage()
  const p=openProgress(store,'one')
  p.data.kids[0].xp=90
  assert.equal(p.save(p.data),true)
  store.setItem(key,'{"version":')
  const recovered=openProgress(store,'one')
  assert.equal(recovered.restored,true)
  assert.deepEqual(recovered.data,p.data)
  assert.equal(store.getItem(key+'.unreadable'),'{"version":')
  store.removeItem(key)
  assert.deepEqual(openProgress(store,'one').data,p.data)
  openProgress(store,'two')
  store.setItem(key,'{}')
  store.setItem(key+'.copy','bad')
  assert.deepEqual(openProgress(store,'two').data,p.data)
})
test('older app, failed storage and an out-of-date tab cannot overwrite the primary',()=>{
  const store=storage()
  const a=openProgress(store,'v'),b=openProgress(store,'v')
  a.data.kids[0].xp=10
  a.save(a.data)
  assert.equal(b.save(b.data),'stale')
  store.setItem(key,'{"version":2}')
  const old=openProgress(store,'v')
  assert.equal(old.save(old.data),false)
  assert.equal(store.getItem(key),'{"version":2}')
  const blocked=openProgress(undefined,'v')
  assert.equal(blocked.save(blocked.data),false)
  assert.ok(blocked.warn)
})
test('quota failure for secondary copies leaves primary writable, import can repair broken data',()=>{
  const store=storage()
  store.setItem(key,'broken')
  const p=openProgress(store,'x')
  assert.equal(p.save(p.data),false)
  assert.equal(store.getItem(key),'broken')
  assert.equal(p.save(family()),true)
  const set=store.setItem
  store.setItem=(k,v)=>{if(k!==key)throw Error('quota');set(k,v)}
  p.data.kids[0].xp=27
  assert.equal(p.save(p.data),true)
  assert.ok(p.warn)
  assert.equal(JSON.parse(store.getItem(key)).kids[0].xp,27)
})

test('an incompatible new state cannot invalidate both healthy copies',()=>{
  const store=storage()
  const p=openProgress(store,'v')
  p.save(p.data)
  const original=store.getItem(key)
  p.data.kids[0].current={lesson:123}
  assert.equal(p.save(p.data),false)
  assert.equal(store.getItem(key),original)
  assert.equal(store.getItem(key+'.copy'),original)
})
