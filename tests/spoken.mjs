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
const second=['Vypočítej kód.','sedm','mínus','dva'].map(t=>cs[t].slice(1))
async function expectAudio(list){
  await p.waitForFunction(n=>window.played.length>=n,list.length)
  assert.deepEqual(await p.evaluate(()=>window.played),list)
}
async function load(index,text){
  const f=family(),k=f.kids[0]
  start(k,0)
  const c=k.current
  c.elapsed=790;c.intro=false;c.fresh={en:8,math:index,read:0}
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
  await p.waitForFunction(()=>window.played.length===6)
  assert.ok((await p.evaluate(()=>window.played.at(-1))).endsWith(cs['Vypočítej kód.'].slice(1)))
  await tap('Pozastavit')
  assert.deepEqual(errors,[])
  console.log(engine.name(),'offline real audio: full story, question, complete replay, silent hint, subtraction, interrupt and next task OK')
}finally{await browser.close()}
