import {settings} from './settings.mjs'
import {chromium,webkit} from 'playwright'
import {storageKey} from '../src/storage.js'
import {family,start} from '../src/progress.js'
import {freshTask} from '../src/tasks.js'
import assert from 'node:assert/strict'
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},locale:'cs-CZ'})
const page=await ctx.newPage()
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.setDefaultTimeout(7500)
const tap=name=>page.getByRole('button',{name,exact:true}).first().tap()
const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey)
const k=async()=>(await read()).kids[0]
const c=async()=>(await k()).current
await page.addInitScript(()=>{
  const real=window.setInterval.bind(window),clear=window.clearInterval.bind(window)
  const time=Date.now.bind(Date)
  window.elapsed=0
  Date.now=()=>time()+window.elapsed
  window.setInterval=(callback,ms,...a)=>{
    if(ms!==1000)return real(callback,ms,...a)
    window.tick=callback
    return -8900
  }
  window.clearInterval=id=>id===-8900?window.tick=null:clear(id)
})
async function jump(n){await page.waitForFunction(()=>!!window.tick);await page.evaluate(n=>{for(let i=0;i<n;i++){window.elapsed+=1000;window.tick?.()}},n)}
async function load(f){
  await page.evaluate(({key,json})=>localStorage.setItem(key,json),{key:storageKey,json:JSON.stringify(f)})
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('.agent').waitFor()
}
try{
 await page.goto(process.env.URL||'http://127.0.0.1:4777/',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:50000})
 await ctx.setOffline(true)
 await tap('Vypnout zvuk')
 await tap('Spustit misi')
 await tap('Začít trénink')
 await jump(80)
 await page.locator('dialog').waitFor()
 console.log('Auto pause after', (await c()).elapsed,'s')
 assert.ok((await c()).elapsed<=75)
 await tap('Uložit a odejít')
 const first=await c()
 await page.locator('.missionCard').nth(3).tap()
 await tap('Spustit misi')
 await tap('Začít trénink')
 await tap('Nápověda')
 await jump(5)
 await tap('Pozastavit')
 await tap('Uložit a odejít')
 const second=await c()
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('.missionCard').first().tap()
 await tap('Pokračovat')
 await page.locator('.choice').first().waitFor()
 assert.deepEqual(await c(),first)
 assert.deepEqual((await k()).saved[3],second)
 console.log('Restored both unfinished lessons, including hint and timer')
 await tap('Pozastavit')
 await tap('Uložit a odejít')
 await settings(page)
 await page.getByLabel('Jméno agenta').fill('NejlepšíTučňákNaSvět')
 await page.getByLabel('Jméno agenta').blur()
 await page.locator('.navTab').first().tap()
 for(const width of [320,375,430,768,1024]){
  await page.setViewportSize({width,height:820})
  console.log('Name layout',width,await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-window.innerWidth,resources:Math.round(document.querySelector('.resources').getBoundingClientRect().right)})))
 }
 await page.setViewportSize({width:1024,height:768})
 await page.locator('.navTab').nth(1).tap()
 const popup=page.waitForEvent('popup')
 await page.getByText('Hrát Operaci Sardinka',{exact:true}).tap()
 const game=await popup
 game.setDefaultTimeout(6000)
 await game.setViewportSize({width:1180,height:820})
 await game.locator('#start').tap()
 await game.locator('#board').waitFor()
 await game.locator('#pause').tap()
 await game.locator('#resume').tap()
 await game.locator('#pause').tap()
 await game.locator('#restart').tap()
 console.log('Bonus offline started, paused, resumed, restarted')
 await game.close()
 await page.bringToFront()
 const ghost=family()
 ghost.sound=false
 await load(ghost)
 await tap('Spustit misi')
 await tap('Začít trénink')
 const original=(await c()).task
 for(let m=0;m<31;m++){
   await page.locator('.gameHeader h2').tap()
   await jump(60)
 }
 assert.equal((await c()).elapsed,1860)
 assert.deepEqual((await c()).task,original)
 await page.reload({waitUntil:'domcontentloaded'})
 await tap('Pokračovat')
 await page.locator('.choice').first().waitFor()
 assert.deepEqual((await c()).task,original)
 await tap('Nápověda')
 await page.locator('.choice').nth(original.q.correct).tap()
 await tap('Další')
 assert.equal((await c()).counts.en,1)
 await tap('Pozastavit')
 await tap('Uložit a odejít')
 const gk=await k()
 assert.deepEqual([gk.xp,gk.fish,gk.done[0],gk.history[0].seconds,gk.history[0].total],[2,0,undefined,1860,1])
 console.log('No advancement after 31 minutes, exact restore and assisted credit')
 await settings(page)
 const f=family(),kid=f.kids[0]
 start(kid,0)
 kid.current.intro=false
 const t=kid.current.task=freshTask(kid)
 t.tried=[t.q.correct]
 t.assisted=true
 await page.locator('input[type=file]').setInputFiles({name:'unreadable-progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(f))})
 await page.getByRole('alert').waitFor()
 assert.equal(await page.locator('dialog[open]').count(),0)
 assert.deepEqual(await k(),gk)
 console.log('Unsolvable imported question rejected without overwriting progress')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
