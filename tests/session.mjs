import {settings} from './settings.mjs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results',{recursive:true})
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const browser=await chromium.launch({channel:process.env.CHROME||'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1180,height:840}})
page.setDefaultTimeout(4500)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
const snap=name=>page.screenshot({path:'test-results/'+name+'.png',fullPage:true,animations:'disabled'})
const button=name=>page.getByRole('button',{name,exact:true}).first()
const click=name=>button(name).click()
const family=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sardinka.akademie.v1')))
const kid=async()=>(await family()).kids[0]
const c=async()=>(await kid()).current
const answer=async()=>page.locator('.choice').nth((await c()).task.q.correct).click()
await page.addInitScript(()=>{
  window.voiceAttempts=[]
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(...args){window.voiceAttempts.push(this.src);return play.apply(this,args)}
  if(window.speechSynthesis)window.speechSynthesis.speak=u=>window.voiceAttempts.push(u.text)
  window.voicePlayed=[]
  const AudioSource=window.Audio
  window.Audio=class extends AudioSource{
    constructor(src){super(src);this.addEventListener('playing',()=>window.voicePlayed.push(this.src))}
  }
  const set=window.setInterval, clear=window.clearInterval
  window.setInterval=(cb,ms,...a)=>{
    if(ms!==1000)return set(cb,ms,...a)
    window.tick=cb
    return -8900
  }
  window.clearInterval=id=>id===-8900?window.tick=null:clear(id)
})
const silentHint=async()=>{
  const before=await page.evaluate(()=>window.voiceAttempts)
  await click('Nápověda')
  const q=(await c()).task.q
  for(const offset of [1,2])await page.locator('.choice').nth((q.correct+offset)%q.choices.length).click()
  assert.equal(await page.locator('.feedback .inlineVoice,.clueStage').count(),0)
  assert.deepEqual(await page.evaluate(()=>window.voiceAttempts),before)
}
const advance=async n=>{
  await page.waitForFunction(()=>!!window.tick)
  await page.evaluate(n=>{for(let i=0;i<n;i++)window.tick()},n)
}
try{
 await page.goto(url)
 await click('Spustit misi')
 await snap('intro')
 await click('Začít trénink')
 await advance(5)
 assert.equal((await c()).elapsed,5)
 assert.equal((await c()).task.ref.level,2)
 await page.waitForFunction(()=>window.voicePlayed.some(path=>path.includes('sounds/en/')))
 await click('Pozastavit')
 await page.waitForFunction(()=>!window.tick)
 await click('Pokračovat')
 await click('Nápověda')
 await answer()
 await click('Další')
 assert.equal((await kid()).xp,2)
 for(let i=0;i<7;i++){
   await answer()
   if(!i)await snap('odpoved')
   await click('Další')
 }
 assert.equal((await kid()).auto.en,3)
 assert.ok((await c()).minigame)
 await snap('pexeso')
 for(let i=0;i<4;i++){
   await click('Vysílačka '+(i+1))
   await page.locator('.pairs button').nth(4+(await c()).minigame.order.indexOf(i)).click()
 }
 await page.locator('.gameBox .primary').click()
 await advance(1810)
 assert.equal((await c()).task.ref.subject,'en')
 const solve=async n=>{
   for(let i=0;i<n;i++){await answer();await click('Další')}
 }
 await solve(8)
 for(let i=0;i<4;i++){
   await click('Vysílačka '+(i+1))
   await page.locator('.pairs button').nth(4+(await c()).minigame.order.indexOf(i)).click()
 }
 await page.locator('.gameBox .primary').click()
 await solve(8)
 await click('Začít trénink')
 assert.equal((await c()).task.ref.subject,'math')
 await silentHint()
 await answer()
 await click('Další')
 await solve(17)
 await click('Začít trénink')
 assert.equal((await c()).task.ref.subject,'read')
 await snap('cteni')
 await silentHint()
 await answer()
 await click('Další')
 await solve(14)
 await click('Vyrazit')
 await snap('unik')
 for(const dir of '33333300002222111111002233000303331112122211000033332330211011112222'){
   await page.locator('.controls button').nth(Number(dir)).click()
 }
 await page.getByText('Mise splněna!').waitFor()
 await snap('odmena')
 assert.equal((await kid()).history[0].seconds,1815)
 assert.equal((await kid()).done[0],1)
 assert.equal((await kid()).current,null)
 await click('Do iglú')
 await page.locator('.shop button').first().click()
 await page.locator('dialog .primary').click()
 assert.deepEqual((await family()).decor,['lights'])
 await page.locator('.navTab').first().click()
 assert.equal(await page.locator('h1').innerText(),'Rybí trh')
 await settings(page)
 await page.getByLabel('Zadat další misi').selectOption('4')
 await page.getByLabel('Obtížnost • Angličtina').selectOption('3')
 await page.locator('.navTab').first().click()
 assert.equal(await page.locator('h1').innerText(),'Polární maják')
 await snap('majak')
 await click('Spustit misi')
 await click('Začít trénink')
 assert.equal((await c()).task.ref.level,3)
 assert.deepEqual(errors,[])
 console.log('no deadline after 1815 simulated seconds, 3 subjects, English audio, help, memory, adaptive progression, escape, summary, reward, upgrades, parent assignment OK')
}finally{console.log(errors);await browser.close()}
