import {settings} from './settings.mjs'
import {chromium,webkit} from 'playwright'
import {storageKey,linkKey} from '../src/storage.js'
import {vault} from '../src/vault.js'
import assert from 'node:assert/strict'
const url=process.env.URL||'http://127.0.0.1:4789/'
const chrome=await chromium.launch({channel:'chrome'})
const safari=await webkit.launch()
const ctx={isMobile:true,hasTouch:true,viewport:{width:1024,height:768}}
const a=await chrome.newPage(ctx)
const b=await safari.newPage(ctx)
const tap=(p,t)=>p.getByRole('button',{name:t,exact:true}).first().tap()
const read=(p,key=storageKey)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
let code
try{
  await a.goto(url,{waitUntil:'domcontentloaded'})
  assert.equal(await read(a,linkKey),null)
  await tap(a,'Spustit misi')
  await tap(a,'Začít trénink')
  await a.locator('.choice').first().waitFor()
  await a.locator('.choice').nth((await read(a)).kids[0].current.task.q.correct).tap()
  await tap(a,'Další')
  await tap(a,'Nápověda')
  await tap(a,'Pozastavit')
  await tap(a,'Uložit a odejít')
  await tap(a,'Změnit agenta')
  await a.locator('.chooseAgent').last().tap()
  await tap(a,'Spustit misi')
  await tap(a,'Začít trénink')
  await a.locator('.choice').first().waitFor()
  await a.locator('.choice').nth((await read(a)).kids[1].current.task.q.correct).tap()
  await tap(a,'Další')
  await tap(a,'Pozastavit')
  await tap(a,'Uložit a odejít')
  await settings(a)
  await a.waitForFunction(([saved,linked])=>{
    const f=JSON.parse(localStorage.getItem(saved)),l=JSON.parse(localStorage.getItem(linked))
    return l?.rev&&JSON.stringify(f.kids)===JSON.stringify(l.base.kids)
  },[storageKey,linkKey])
  const original=await read(a)
  assert.deepEqual(original.kids.map(k=>k.xp),[5,5])
  assert.ok(original.kids[0].current.task.assisted)
  assert.deepEqual(original.kids.map(k=>k.answers.length),[1,1])
  assert.ok(original.kids[0].current.task.hintUsed)
  code=(await read(a,linkKey)).code
  await b.goto(url,{waitUntil:'domcontentloaded'})
  await settings(b)
  await tap(b,'Zadat rodinný kód')
  await b.locator('.cloudJoin input').fill(code)
  await tap(b,'Najít zálohu')
  await tap(b,'Připojit a obnovit')
  await b.locator('.agent').waitFor()
  assert.deepEqual(await read(b),original)
  await tap(b,'Pokračovat')
  await b.locator('.choice').first().waitFor()
  assert.deepEqual((await read(b)).kids[1].current.task,original.kids[1].current.task)
  await tap(b,'Pozastavit')
  await tap(b,'Uložit a odejít')
  console.log('Chrome to WebKit: both children earned points, exact tasks, hint, active profile, XP and timers restored. Resumed in mission.')
}finally{
  code??=(await read(a,linkKey))?.code
  await Promise.all([chrome.close(),safari.close()])
  if(code){
    const api=await vault(code,(path,init)=>fetch(new URL(path,url),init))
    const row=await api.read()
    await api.remove(row.rev)
    await assert.rejects(api.read(),/missing/)
    console.log('Only test backup removed')
  }
}
