import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {clues} from '../src/content.js'
import {storageKey} from '../src/storage.js'
const files=JSON.parse(readFileSync('src/voice-cs.json'))
const en=JSON.parse(readFileSync('src/voice.json'))
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:820,height:1180},locale:'cs-CZ'})
const page=await context.newPage()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.setDefaultTimeout(12000)
const tap=name=>page.getByRole('button',{name,exact:true}).first().tap()
const active=()=>page.evaluate(k=>{const f=JSON.parse(localStorage.getItem(k));return f.kids[f.active]},storageKey)
const checkAudio=async file=>{
  await page.waitForFunction(path=>window.played.at(-1)?.endsWith(path),file.slice(1))
  assert.ok(await page.evaluate(()=>window.tracks.filter(t=>!t.paused&&!t.ended).length<=1))
}
try{
  await page.addInitScript(()=>{
    window.played=[]
    window.tracks=[]
    window.Audio=class extends window.Audio{
      constructor(src){
        super(src)
        window.tracks.push(this)
        this.addEventListener('playing',()=>window.played.push(new URL(this.src).pathname))
      }
    }
  })
  await page.goto(process.env.URL||pathToFileURL(resolve('dist/index.html')).href,{waitUntil:'domcontentloaded'})
  await page.locator('.agent').waitFor()
  if(process.env.URL?.startsWith('http')){
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000})
    await context.setOffline(true)
    const paths=[...Object.values(clues).map(s=>files[s]),...Object.keys(clues).map(s=>en[s])]
    const expected=paths.map(p=>createHash('sha256').update(readFileSync('public/'+p)).digest('base64'))
    const actual=await page.evaluate(async list=>{
      const result=[]
      for(const path of list){
        const res=await fetch(path)
        const sum=await crypto.subtle.digest('SHA-256',await res.arrayBuffer())
        result.push(btoa(String.fromCharCode(...new Uint8Array(sum))))
      }
      return result
    },paths)
    assert.deepEqual(actual,expected)
    console.log('Offline cache served all 48 exact word/hint pairs')
  }
  for(const grade of [1,3]){
    if(grade===3){
      await tap('Pro rodiče')
      await tap('Tyrkysová šála · 3. třída')
      await page.getByLabel('Obtížnost • Angličtina').selectOption('2')
      await tap('Hrát jako Tyrkysová šála')
    }
    await tap('Spustit misi')
    assert.match(await page.locator('.gameHeader').innerText(),new RegExp(grade+'\\. třída'))
    await tap('Začít trénink')
    const seen=new Set()
    for(let i=0;i<8;i++){
      const {q,repeat}=(await active()).current.task
      assert.equal(repeat,false)
      assert.ok(!seen.has(q.word))
      seen.add(q.word)
      if(!i)await checkAudio(en[q.audio])
      await tap('Nápověda')
      await checkAudio(files[q.hint])
      const feedback=await page.locator('.feedback p').innerText()
      assert.ok(feedback.includes(q.hint),feedback)
      if(q.example)assert.equal(await page.locator('.hintExample').innerText(),q.example)
      if(!i || q.skill==='Doplňování písmen'&&i===3){
        await page.screenshot({path:'test-results/hint-'+engine.name()+'-'+grade+'-'+i+'.png',fullPage:true})
        await tap('Přehrát znovu')
        await checkAudio(en[q.audio])
        await tap('Přečíst nápovědu')
        await checkAudio(files[q.hint])
      }
      if(i===2){
        await page.locator('.choice').nth((q.correct+1)%q.choices.length).tap()
        await checkAudio(files['Zkus to znovu.'])
        await checkAudio(files[q.hint])
        await page.locator('.choice').nth((q.correct+2)%q.choices.length).tap()
        assert.equal(await page.locator('.feedback strong').innerText(),'Řešení')
        assert.equal(await page.locator('.choice.right').innerText(),q.choices[q.correct])
      }
      await page.locator('.choice').nth(q.correct).tap()
      await tap('Další')
    }
    await page.getByText('Zvukové pexeso',{exact:true}).waitFor()
    assert.equal((await active()).xp,16)
    await tap('Pozastavit')
    await tap('Uložit a odejít')
    console.log('Grade',grade,'eight distinct tasks, spoken hints, replay, corrections, memory and points OK')
  }
  assert.deepEqual(errors,[])
} finally{await browser.close()}
