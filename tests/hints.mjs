import {settings} from './settings.mjs'
import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {englishHelp} from '../src/questions.js'
import {clues} from '../src/content.js'
import {family,start} from '../src/progress.js'
import {freshTask} from '../src/tasks.js'
import {storageKey} from '../src/storage.js'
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
const voiceCalls=()=>page.evaluate(()=>window.voiceCalls)
const quiet=async action=>{
  const before=await voiceCalls()
  await action()
  await page.waitForTimeout(100)
  assert.deepEqual(await voiceCalls(),before,'hint started a voice')
  assert.equal(await page.locator('.feedback button.inlineVoice').count(),0)
  assert.equal(await page.locator('.feedback p[lang=en]').count(),1)
  if((await active()).grade===3){
    assert.equal(await page.locator('.feedback :is(button,svg,img,video,audio,canvas,.clueStage)').count(),0)
    assert.equal(await page.locator('.feedback').evaluate(el=>el.getAnimations({subtree:true}).length),0)
  }
}
const checkAudio=async file=>{
  await page.waitForFunction(path=>window.played.at(-1)?.endsWith(path),file.slice(1))
  assert.ok(await page.evaluate(()=>window.tracks.filter(t=>!t.paused&&!t.ended).length<=1))
}
try{
  await page.addInitScript(()=>{
    window.voiceCalls=[]
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(...args){
      window.voiceCalls.push(this.src)
      return play.apply(this,args)
    }
    if(window.speechSynthesis)window.speechSynthesis.speak=u=>window.voiceCalls.push(u.text)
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
    const paths=Object.keys(clues).map(s=>en[s])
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
    console.log('All 48 original word recordings work offline')
  }
  for(const grade of [1,3]){
    if(grade===3){
      await settings(page)
      await tap('Tyrkysová šála · 3. třída')
      await page.getByLabel('Obtížnost • Angličtina').selectOption('2')
      await tap('Hrát jako Tyrkysová šála')
    }
    await tap('Spustit misi')
    assert.match(await page.locator('.gameHeader').innerText(),new RegExp(grade+'\\. třída'))
    await tap('Začít trénink')
    const seen=new Set()
    for(let i=0;i<8;i++){
      const {q,repeat,ref}=(await active()).current.task
      assert.equal(repeat,false)
      assert.ok(!seen.has(q.word))
      seen.add(q.word)
      if(!i)await checkAudio(en[q.audio])
      assert.equal(await page.locator('.clueStage').count(),0)
      await quiet(()=>tap('Nápověda'))
      const art=page.locator('.clueStage > svg')
      assert.equal(await art.count(),grade===1?1:0)
      if(grade===1)assert.equal((await art.getAttribute('viewBox'))!=='0 0 160 104',q.choices.every(v=>/\p{Extended_Pictographic}/u.test(v)))
      if(!i&&grade===1){
        const earlier=await active()
        const previous=await art.elementHandle()
        await quiet(()=>tap('Přehrát animaci znovu'))
        assert.ok(!await previous.evaluate(el=>el.isConnected))
        assert.ok(await art.evaluate(svg=>svg.getAnimations({subtree:true}).length>0))
        const later=await active()
        assert.deepEqual(later.current.task,earlier.current.task)
        assert.deepEqual([later.xp,later.fish],[earlier.xp,earlier.fish])
      }
      if(!i){
        for(const [width,height] of [[320,640],[390,844],[1024,768],[1180,820],[820,1180]]){
          await page.setViewportSize({width,height})
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
          if(width===390||width===1024)await page.screenshot({path:'test-results/scenes/game-'+engine.name()+'-'+grade+'-'+width+'.png',fullPage:true})
        }
      }
      const feedback=await page.locator('.feedback p').innerText()
      assert.ok(feedback.includes(q.hint),feedback)
      assert.equal(await page.locator('.hintExample').count(),0)
      if(!i || q.skill==='Doplňování písmen'&&i===3){
        await page.screenshot({path:'test-results/hint-'+engine.name()+'-'+grade+'-'+i+'.png',fullPage:true})
        await tap('Přehrát znovu')
        await checkAudio(en[q.audio])
        assert.equal(await page.getByLabel('Přečíst nápovědu').count(),0)
      }
      if(i===2){
        for(const offset of [1,2])await quiet(()=>page.locator('.choice').nth((q.correct+offset)%q.choices.length).tap())
        assert.equal(await page.locator('.feedback strong').innerText(),'Další nápověda')
        assert.equal(await page.locator('.feedback p').innerText(),englishHelp(q,ref,2).hint)
        assert.equal(await page.locator('.choice.right').count(),0)
        if(grade===1)assert.equal(await art.getAttribute('viewBox'),'0 0 160 104')
      }
      await page.locator('.choice').nth(q.correct).tap()
      assert.equal(await page.locator('.clueStage').count(),0)
      assert.equal(await page.getByLabel('Přečíst vysvětlení').count(),1)
      assert.equal(await page.locator('.choice.right').innerText(),q.choices[q.correct])
      await tap('Další')
    }
    await page.getByText('Zvukové pexeso',{exact:true}).waitFor()
    assert.equal((await active()).xp,16)
    await tap('Pozastavit')
    await tap('Uložit a odejít')
    console.log('Grade',grade,grade===1?'animated hints':'text-only hints','eight tasks, replay, mobile and tablet layouts, corrections, memory and points OK')
  }
  for(const [subject,elapsed] of [['math',864],['read',1244]]){
    const f=family(),kid=f.kids[1]
    f.active=1
    start(kid,0)
    const c=kid.current
    Object.assign(c,{stage:subject==='math'?1:2,elapsed,seed:911,total:12,counts:{en:8,math:4,read:0},intro:false})
    c.task=freshTask(kid)
    assert.equal(c.task.ref.subject,subject)
    const {q}=c.task
    await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[storageKey,JSON.stringify(f)])
    await page.reload({waitUntil:'domcontentloaded'})
    await tap('Pokračovat')
    await page.locator('.choice').first().waitFor()
    const before=await voiceCalls()
    await tap('Nápověda')
    for(const offset of [1,2]){
      await page.locator('.choice').nth((q.correct+offset)%q.choices.length).tap()
      assert.equal(await page.locator('.feedback p').innerText(),q.hint)
      assert.equal(await page.locator('.feedback :is(button,img,svg),.choice.right').count(),0)
    }
    assert.deepEqual(await voiceCalls(),before)
    await tap('Pozastavit')
    console.log('Grade 3',subject,'text only after two errors OK')
  }
  assert.deepEqual(errors,[])
} finally{await browser.close()}
