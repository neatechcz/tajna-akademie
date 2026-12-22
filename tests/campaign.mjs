import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {lessons} from '../src/content.js'
import {parseBackup} from '../src/backup.js'
import {storageKey} from '../src/storage.js'
const e=process.env.WEBKIT?webkit:chromium
const browser=await e.launch(e===chromium?{channel:'chrome'}:{})
const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},locale:'cs-CZ'})
const page=await ctx.newPage()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.setDefaultTimeout(16000)
await page.addInitScript(()=>{
  const real=window.setInterval.bind(window),clear=window.clearInterval.bind(window)
  window.setInterval=(callback,ms,...a)=>{
    if(ms!==1000)return real(callback,ms,...a)
    window.tick=callback
    return -8900
  }
  window.clearInterval=id=>id===-8900?window.tick=null:clear(id)
})
const saved=()=>page.evaluate(k=>localStorage.getItem(k),storageKey).then(parseBackup)
const tap=label=>page.getByRole('button',{name:label,exact:true}).first().tap()
const passTime=async seconds=>{
  await page.waitForFunction(()=>!!window.tick)
  await page.evaluate(n=>{for(let i=0;i<n;i++)window.tick()},seconds)
}
const route=['33333300002222111111','002233000303331112122211','000033332330211011112222']
const withUI=async (action,n=1)=>page.evaluate(async({action,n,key,route})=>{
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
  const kid=()=>{const f=JSON.parse(localStorage.getItem(key));return f.kids[f.active]}
  async function press(b){
    if(!b||b.disabled)throw Error('Missing button '+action)
    b.click()
    await tick()
  }
  if(action==='answer'){
    const result=[]
    for(let i=0;i<n;i++){
      const {q,ref}=kid().current.task
      const choice=document.querySelectorAll('.choice')[q.correct]
      if(choice.innerText.trim()!==q.choices[q.correct])throw Error('Bad choice '+choice.innerText)
      result.push([q.word,q.skill,ref.level])
      await press(choice)
      await press(document.querySelector('.feedback .primary'))
    }
    return result
  }
  if(action==='memory'){
    for(let i=0;i<4;i++){
      const group=document.querySelectorAll('.pairs button')
      await press(group[i])
      await press(group[4+kid().current.minigame.order.indexOf(i)])
    }
    await press(document.querySelector('.gameBox .primary'))
  }
  if(action==='escape'){
    for(const dir of route.slice(0,n).join(''))await press(document.querySelectorAll('.controls button')[Number(dir)])
  }
},{action,n,key:storageKey,route})
try{
  await page.goto(process.env.URL || 'http://127.0.0.1:4777/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>!!navigator.serviceWorker?.controller,null,{timeout:60000})
  await ctx.setOffline(true)
  await tap('Vypnout zvuk')
  for(const idx of [0,1]){
    if(idx===1){
      await tap('Změnit agenta')
      await page.locator('.chooseAgent').last().tap()
    }
    const kid=async()=>(await saved()).kids[idx]
    for(const [lesson,l] of lessons.entries()){
      const other=(await saved()).kids[1-idx]
      const before=await kid()
      assert.equal(await page.locator('h1').innerText(),l.title)
      await tap('Spustit misi')
      await tap('Začít trénink')
      await page.locator('.choice').first().waitFor()
      const qs=await withUI('answer',8)
      assert.deepEqual(qs.map(([w])=>w).sort(),l.words.map(w=>w.en).sort())
      await page.locator('.pairs').waitFor()
      await withUI('memory')
      await passTime(720)
      await tap('Začít trénink')
      await withUI('answer',4)
      await passTime(480)
      await tap('Začít trénink')
      await withUI('answer',3)
      await passTime(420)
      await tap('Vyrazit')
      const rounds=lesson===0?3:1
      await withUI('escape',rounds)
      assert.equal((await kid()).current.minigame.round,rounds)
      await passTime(180)
      await page.locator('.victory').waitFor()
      const k=await kid()
      assert.equal(k.current,null)
      assert.equal(k.done[lesson],1)
      assert.deepEqual(k.results[lesson].counts,{en:8,math:4,read:3})
      assert.equal(k.results[lesson].returns,rounds)
      assert.equal(k.xp,before.xp+125)
      assert.equal(k.fish,before.fish+3+1+rounds+10)
      assert.equal(k.history[0].seconds,(lesson+1)*1800)
      assert.equal(k.history[0].total,(lesson+1)*15)
      assert.equal(k.history[0].newWords,(lesson+1)*8)
      assert.equal(k.history[0].completed,lesson+1)
      assert.deepEqual((await saved()).kids[1-idx],other)
      await tap('Mapa misí')
      await page.reload({waitUntil:'domcontentloaded'})
      await page.locator('.agent').waitFor()
      assert.deepEqual(await kid(),k)
      console.log(e.name(),k.grade,l.title,k.xp,k.fish,k.history[0].seconds,'OK')
    }
    await tap('Pro rodiče')
    const report=page.locator('.kidSummary').nth(idx)
    await report.locator('.metrics').waitFor()
    assert.equal(await page.locator('.kidSummary').count(),2)
    console.log('Report',await report.locator('.metrics strong').allTextContents())
    assert.deepEqual(await report.locator('.metrics strong').allTextContents(),['180','6','48','100 %'])
    await page.locator('.navTab').first().tap()
  }
  assert.deepEqual(errors,[])
  console.log('ALL PASSED',e.name())
}finally{if(errors.length)console.log(errors.slice(0,5));await browser.close()}
