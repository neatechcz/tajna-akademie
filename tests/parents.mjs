import {chromium,webkit} from 'playwright'
import {storageKey} from '../src/storage.js'
import {parseBackup} from '../src/backup.js'
import {settings} from './settings.mjs'
import assert from 'node:assert/strict'
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},locale:'cs-CZ'})
const page=await ctx.newPage()
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.setDefaultTimeout(12000)
const tap=name=>page.getByRole('button',{name,exact:true}).tap()
const raw=()=>page.evaluate(k=>localStorage.getItem(k),storageKey)
const read=async()=>parseBackup(await raw())
const task=async()=>{const f=await read();return f.kids[f.active].current.task}
const choice=async bad=>{
  const {q}=await task()
  const i=bad?(q.correct+1)%q.choices.length:q.correct
  await page.locator('.choice').nth(i).tap()
  return q.choices[i]
}
const leave=async()=>{await tap('Pozastavit');await tap('Uložit a odejít')}
const home=()=>page.locator('.navTab').first().tap()
const parent=page.locator('.parentReadout')
const inspect=async()=>{
  const before=await raw()
  await tap('Pro rodiče')
  await parent.waitFor()
  assert.equal(await parent.locator('.kidSummary').count(),2)
  assert.equal(await page.locator('main :is(button,input,select,textarea,details,summary,a,[role=button],[tabindex],[contenteditable])').count(),0)
  assert.equal(await parent.locator('.locationList .reportLocation').count(),12)
  assert.equal(await raw(),before)
}
try{
  await page.goto(process.env.URL||'http://127.0.0.1:4777/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000})
  await ctx.setOffline(true)
  await inspect()
  assert.equal(await raw(),null)
  await home()
  await tap('Vypnout zvuk')
  await tap('Spustit misi')
  await tap('Začít trénink')
  const word=(await task()).q.word
  const miss=await choice(true)
  await leave()
  await inspect()
  assert.match(await parent.locator('.answerEntry').innerText(),/Rozpracováno/)
  assert.equal((await read()).kids[0].answers,undefined)
  await home()
  await tap('Pokračovat')
  const correct=await choice(false)
  await tap('Další')
  await tap('Nápověda')
  await choice(false)
  await tap('Další')
  await choice(false)
  await leave()
  await tap('Změnit agenta')
  await page.locator('.chooseAgent').last().tap()
  await page.locator('.missionCard').nth(3).tap()
  await tap('Spustit misi')
  await tap('Začít trénink')
  await choice(false)
  await leave()
  const before=await raw()
  const [a,b]=parseBackup(before).kids
  assert.deepEqual(a.answers.map(t=>[t.hint,t.wrong.length]),[[false,0],[true,0],[false,1]])
  assert.equal(a.answers[2].answer,correct)
  assert.equal(a.answers[2].wrong[0],miss)
  assert.equal(a.answers[2].word,word)
  assert.equal(b.answers.length,1)
  await page.reload({waitUntil:'domcontentloaded'})
  await inspect()
  const left=parent.locator('.kidSummary').first(),right=parent.locator('.kidSummary').last()
  assert.match(await left.innerText(),/Ledové molo/)
  assert.match(await right.innerText(),/Ztracená loď/)
  assert.match(await left.innerText(),/33 %/)
  assert.match(await right.innerText(),/100 %/)
  assert.ok((await parent.innerText()).includes(word))
  assert.equal(await parent.locator('.answerEntry').count(),4)
  assert.equal(await parent.locator('.wrongAnswers').count(),1)
  for(const width of [320,375,390,741,768,820,912,1024,1280]){
    await page.setViewportSize({width,height:980})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
    const boxes=await parent.locator('.kidSummary').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect()))
    if(width>=741)assert.ok(boxes[0].right<=boxes[1].left&&boxes[0].top===boxes[1].top,'side by side '+width)
    else assert.ok(boxes[0].bottom<=boxes[1].top)
  }
  assert.equal(await raw(),before)
  await home()
  await settings(page)
  assert.equal(await page.getByLabel('Jméno agenta').inputValue(),b.name)
  assert.equal(await raw(),before)
  assert.deepEqual(errors,[])
  console.log(engine.name(),'read-only dashboard, both children, actual misses vs hint vs independent, pending answer, offline reload, responsive sizes and unchanged save OK')
}finally{if(errors.length)console.log(errors);await browser.close()}
