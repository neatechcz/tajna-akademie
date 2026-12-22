import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {storageKey} from '../src/storage.js'
import {linkKey} from '../src/cloud.js'
import {family,start} from '../src/progress.js'
import {freshTask} from '../src/tasks.js'
const url=process.env.URL||'http://127.0.0.1:4789/'
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const errors=[]
async function device(){
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:820,height:1180}})
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{
    if(r.url().endsWith('/api/progress')){
      if(r.method()!=='POST'||/Mika|Jirka|kids|Červená/.test(r.postData()))errors.push('plaintext')
    }
  })
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.locator('.agent').waitFor()
  return p
}
const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).first().click()
const read=(p,key=storageKey)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
const saved=(p,rev)=>p.waitForFunction(({key,rev})=>JSON.parse(localStorage.getItem(key))?.rev>=rev,{key:linkKey,rev})
const parents=p=>p.locator('.parents').click()
const change=async(p,text)=>{
  const input=p.getByLabel('Jméno agenta')
  await input.fill(text);await input.blur()
}
const snapshot=family()
start(snapshot.kids[0],0)
const c=snapshot.kids[0].current
c.intro=false;c.task=freshTask(snapshot.kids[0]);c.task.assisted=true
c.elapsed=98;snapshot.kids[1].xp=155;snapshot.kids[0].name='Mika';snapshot.sound=false
try{
  const a=await device()
  await a.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[storageKey,snapshot])
  await a.reload({waitUntil:'domcontentloaded'})
  await saved(a,1)
  await parents(a)
  await a.locator('.cloudPanel').scrollIntoViewIfNeeded()
  await a.locator('.cloudPanel').screenshot({path:'test-results/cloud/panel-'+engine.name()+'.png'})
  await click(a,'Ukázat rodinný kód')
  const code=await a.locator('.familyCode').innerText()
  assert.equal(code.length,39)
  await click(a,'Zavřít')
  const b=await device()
  await parents(b)
  await click(b,'Zadat rodinný kód')
  const field=b.locator('.cloudJoin input')
  await field.fill('0000-0000')
  await click(b,'Najít zálohu')
  await b.getByText(/Kód má 32 znaků/).waitFor()
  await field.fill(code)
  await click(b,'Najít zálohu')
  await b.locator('.savePreview').first().waitFor()
  assert.equal(await read(b),null)
  await click(b,'Připojit a obnovit')
  await b.locator('.agent').waitFor()
  assert.deepEqual(await read(b),snapshot)
  console.log('Original v1 saves preserved, code check, private restore to empty browser, exact mission and profiles OK')
  await a.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000})
  await a.context().setOffline(true)
  await change(a,'Jirka')
  await a.locator('.cloudPanel').getByText(/Po připojení/).waitFor()
  await a.reload({waitUntil:'domcontentloaded'})
  await a.locator('.agent').waitFor()
  assert.equal((await read(a)).kids[0].name,'Jirka')
  await a.context().setOffline(false)
  await saved(a,2)
  await b.reload({waitUntil:'domcontentloaded'})
  await saved(b,2)
  assert.equal((await read(b)).kids[0].name,'Jirka')
  console.log('Offline change, offline restart, upload after reconnect, automatic refresh on second device OK')
  await parents(a);await parents(b)
  await a.context().setOffline(true)
  await change(a,'Mika A')
  await change(b,'Mika B')
  await saved(b,3)
  await a.context().setOffline(false)
  await click(a,'Vybrat postup')
  assert.equal((await read(a)).kids[0].name,'Mika A')
  await click(a,'Použít ze serveru')
  await a.locator('.agent').waitFor()
  assert.equal((await read(a)).kids[0].name,'Mika B')
  assert.equal((await read(a,storageKey+'.before-cloud')).kids[0].name,'Mika A')
  await parents(a)
  await a.setViewportSize({width:360,height:740})
  await a.locator('.cloudPanel summary').click()
  assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click(a,'Smazat serverovou zálohu')
  await click(a,'Potvrdit smazání ze serveru')
  await a.getByText('Zapnout zálohování',{exact:true}).waitFor()
  await click(b,'Zkontrolovat zálohu')
  await b.getByText(/Server tuto zálohu nenašel/).first().waitFor()
  assert.equal((await read(b)).kids[0].name,'Mika B')
  assert.deepEqual(errors,[])
  console.log('Divergent edits held, previous version recoverable, deletion leaves local progress, no page errors')
}finally{await browser.close()}
