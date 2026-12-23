import {chromium,webkit} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {storageKey} from '../src/storage.js'
import {family,start} from '../src/progress.js'
import {freshTask} from '../src/tasks.js'
const cs=JSON.parse(readFileSync('src/voice-cs.json'))
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:820,height:1180}})
const p=await ctx.newPage()
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
p.setDefaultTimeout(18000)
const tap=name=>p.getByRole('button',{name,exact:true}).tap()
const first=['Na molu máš pět mincí.','Za mapu zaplatíš dvě mince.','Kolik mincí ti zbude?'].map(t=>cs[t].slice(1))
const second=['Vypočítej kód.','sedm mínus dva'].map(t=>cs[t].slice(1))
async function expectAudio(list){
  await p.waitForFunction(n=>window.played.length>=n,list.length)
  assert.deepEqual(await p.evaluate(()=>window.played),list)
}
async function reading(active,index){
  const f=family(),k=f.kids[active]
  f.active=active
  start(k,0)
  const c=k.current
  c.stage=2;c.elapsed=1244;c.intro=false;c.fresh={en:8,math:7,read:index}
  c.counts={...c.fresh};c.total=15+index
  c.task=freshTask(k)
  assert.equal(c.task.ref.subject,'read')
  const q=c.task.q
  await p.evaluate(([key,raw])=>localStorage.setItem(key,raw),[storageKey,JSON.stringify(f)])
  await p.reload({waitUntil:'domcontentloaded'})
  await tap('Pokračovat')
  await p.locator('.choice').first().waitFor()
  assert.equal((await p.locator('.questionText').innerText()).trim(),q.text)
  const spoken=active?[]:[cs[q.prompt].slice(1)]
  if(!active){
    await expectAudio(spoken)
    await tap('Přečíst pokyn')
    spoken.push(spoken[0])
    await expectAudio(spoken)
  }else assert.equal(await p.locator('h1 .inlineVoice').count(),0)
  await p.waitForTimeout(2600)
  await expectAudio(spoken)
  await p.locator('.choice').nth(q.correct).tap()
  await p.getByRole('button',{name:'Další'}).waitFor()
  assert.equal(await p.getByLabel('Přečíst vysvětlení').count(),0)
  await tap('Další')
  if(!active){
    const prompt=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).kids[0].current.task.q.prompt,storageKey)
    spoken.push(cs[prompt].slice(1))
  }
  await p.waitForTimeout(1000)
  await expectAudio(spoken)
  await tap('Pozastavit')
}
async function load(index,text){
  const f=family(),k=f.kids[0]
  start(k,0)
  const c=k.current
  c.stage=1;c.elapsed=790;c.intro=false;c.fresh={en:8,math:index,read:0}
  c.counts={...c.fresh};c.total=8+index
  for(c.seed=0;c.seed<200000;c.seed++){
    c.task=freshTask(k)
    if(c.task.q.text===text)break
  }
  assert.equal(c.task.q.text,text)
  await p.evaluate(([key,raw])=>localStorage.setItem(key,raw),[storageKey,JSON.stringify(f)])
  await p.reload({waitUntil:'domcontentloaded'})
  await tap('Pokračovat')
  return c.task.q.correct
}
try{
  await p.addInitScript(()=>{
    window.played=[]
    window.Audio=class extends window.Audio{
      constructor(src){
        super(src)
        this.addEventListener('playing',()=>window.played.push(new URL(this.src).pathname))
      }
    }
    if(window.speechSynthesis)window.speechSynthesis.speak=u=>window.played.push(u.text)
  })
  await p.goto(process.env.URL||'http://127.0.0.1:4777/',{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:65000})
  await ctx.setOffline(true)
  await reading(0,0)
  await reading(0,3)
  await reading(1,0)
  console.log(engine.name(),'reading word, sentence, story: grade 1 prompt only, grade 3 silent, resume, replay and next OK')
  await load(8,'Na molu máš 5 mincí. Za mapu zaplatíš 2 mince.')
  await expectAudio(first)
  await tap('Přečíst celé zadání')
  await expectAudio([...first,...first])
  await tap('Nápověda')
  await p.waitForTimeout(300)
  await expectAudio([...first,...first])
  const correct=await load(1,'7 − 2 = ?')
  await expectAudio(second)
  await tap('Přečíst celé zadání')
  await expectAudio([...second,second[0]])
  await p.locator('.choice').nth(correct).tap()
  await p.waitForTimeout(2100)
  await expectAudio([...second,second[0]])
  await tap('Další')
  await p.waitForFunction(n=>window.played.length===n,second.length+2)
  assert.ok((await p.evaluate(()=>window.played.at(-1))).endsWith(cs['Vypočítej kód.'].slice(1)))
  await tap('Pozastavit')
  assert.deepEqual(errors,[])
  console.log(engine.name(),'offline real audio: full story, question, complete replay, silent hint, subtraction, interrupt and next task OK')
}finally{await browser.close()}
