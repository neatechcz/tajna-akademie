import test from 'node:test'
import assert from 'node:assert/strict'
import {family,start,record,tick,subject,level,finish} from '../src/progress.js'
import {question} from '../src/questions.js'
import {freshTask,pairs} from '../src/tasks.js'
import {parseBackup} from '../src/backup.js'
import {lessons,dispatches,followUps} from '../src/content.js'

function active(grade=1,s='en',lesson=0,seed=123){
  const f=family(),k=f.kids[grade===1?0:1]
  for(const name in k.enabled)k.enabled[name]=name===s
  start(k,lesson)
  const c=k.current
  c.intro=false;c.seed=seed;c.fresh={en:0,math:0,read:0}
  c.task=freshTask(k)
  return {f,k,c}
}
test('an empty subject cannot time out, a single assisted answer releases the clock',()=>{
  for(const s of ['en','math','read']){
    const {c,k,f}=active(1,s)
    for(let i=0;i<1800;i++)tick(k)
    assert.equal(subject(k),s)
    assert.equal(c.elapsed,1619)
    assert.equal(k.history[0].seconds,1619)
    assert.equal(finish(k),false)
    assert.equal(k.xp+k.fish,0)
    assert.deepEqual(parseBackup(JSON.stringify(f)),f)
    record(k,c.task.q,false,c.task.ref)
    tick(k)
    assert.equal(subject(k),'escape')
    for(let i=0;i<180;i++)tick(k)
    assert.equal(finish(k),true)
    assert.equal(k.xp,52)
  }
})
test('legacy empty run cannot grant points or a completed mission',()=>{
  const {c,k}=active()
  c.elapsed=1800
  assert.equal(finish(k),false)
  assert.deepEqual(k.done,{})
  assert.equal(k.xp+k.fish,0)
})
test('reviews never exceed the current automatic level and resume once appropriate',()=>{
  for(const s of ['math','read'])for(const grade of [1,3])for(const lesson of lessons.keys()){
    const {c,k}=active(grade,s,lesson)
    for(let n=0;n<10;n++){
      const t=c.task=freshTask(k)
      if(n===9)assert.equal(level(k,s),1)
      assert.equal(t.ref.level,level(k,s))
      if(!t.repeat)c.fresh[s]++
      record(k,t.q,n<5,t.ref)
    }
    assert.ok(k.pending.some(p=>p.ref.level===3))
    c.counts[s]=12
    k.auto[s]=3
    assert.equal(freshTask(k).repeat,true)
  }
})
test('unplayable imports are rejected before restoration',()=>{
  const {f}=active()
  const check=fn=>{
    const data=structuredClone(f)
    const k=data.kids[0]
    fn(k.current,k)
    assert.throws(()=>parseBackup(JSON.stringify(data)))
  }
  check(c=>c.task.tried=[c.task.q.correct])
  check(c=>c.task.tried=[-1])
  check(c=>c.task.q.prompt='')
  check(c=>delete c.task.q.word)
  check(c=>c.fresh={math:0,read:0})
  check((c,k)=>k.pending=[{subject:'en',word:'fish',after:0,due:0,ref:{index:0,level:2,lesson:1}}])
  check((c,k)=>{c.minigame=pairs(k);c.minigame.order=[0,0,0,0];c.task=null})
  check((c,k)=>{c.minigame=pairs(k);c.minigame.solved=[0,0];c.task=null})
})
test('different English targets never play the same consecutive phrase',()=>{
  for(const grade of [1,3])for(const lesson of lessons.keys())for(let seed=0;seed<25;seed++){
    let last
    for(let index=0;index<96;index++){
      const q=question({grade,lesson,seed,index,level:3,subject:'en'})
      assert.notEqual(q.audio,last)
      last=q.audio
    }
  }
})
test('reading avoids an immediate repeat across decks',()=>{
  for(const lesson of lessons.keys())for(let seed=0;seed<30;seed++){
    let last
    for(let index=0;index<80;index++){
      const q=question({grade:1,lesson,seed,index,level:1,subject:'read'})
      const label=[q.prompt,q.text,q.choices[q.correct]].join()
      assert.notEqual(label,last)
      last=label
    }
  }
})
test('continued reading uses a second dispatch about the same mission',()=>{
  for(const lesson of lessons.keys())for(let index=0;index<90;index+=6){
    const q=question({grade:3,lesson,index,level:2,subject:'read'})
    assert.equal(q.text,(index%36<18?dispatches:followUps)[lesson].text)
  }
})
