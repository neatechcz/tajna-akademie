import test from 'node:test'
import assert from 'node:assert/strict'
import {family,start,record,tick} from '../src/progress.js'
import {parseBackup} from '../src/backup.js'
import {question} from '../src/questions.js'
import {escapeRound} from '../src/escape.js'
import {lessons} from '../src/content.js'

test('both profiles can transfer in-progress tasks, memory, older lessons and escape',()=>{
 const f=family()
 const k=f.kids[0]
 const verify=()=>assert.deepEqual(parseBackup(JSON.stringify(f)),f)
 verify()
 start(k,0)
 const c=k.current
 const ref={index:0,subject:'en',grade:1,seed:1,level:2,lesson:0}
 const q=question(ref)
 c.intro=false
 c.task={ref,q,assisted:true,tried:[(q.correct+1)%q.choices.length]}
 tick(k)
 verify()
 record(k,q,false,ref)
 c.task=null
 c.minigame={order:[1,3,2,0],words:lessons[0].words.slice(0,4),solved:[2],selected:null}
 verify()
 start(k,1)
 const d=k.current
 d.stage=3;d.elapsed=3822
 d.intro=false
 d.minigame=escapeRound()
 verify()
})
test('invalid saved profile or activity is rejected before restoration',()=>{
 for(const bad of [{version:0},{...family(),active:2},family()]){
   if(bad.active===0)bad.kids[0].current={lesson:8}
   assert.throws(()=>parseBackup(JSON.stringify(bad)))
 }
})

test('resuming a timed save keeps earlier sections, open question and previous achievements',()=>{
 const f=family(),k=f.kids[0]
 start(k,4)
 const c=k.current
 delete c.stage
 c.parts=['en','math','read','escape'].map((id,i)=>({id,seconds:[720,480,420,180][i]}))
 c.elapsed=1020;c.total=27;c.counts={en:6,math:21,read:0}
 const ref={index:21,subject:'math',grade:1,seed:1,level:2,lesson:4}
 c.task={ref,q:question(ref),tried:[],assisted:false,solved:false}
 c.intro=false
 k.done[2]=1;k.xp=127
 start(k,1)
 const restored=parseBackup(JSON.stringify(f)),kid=restored.kids[0]
 start(kid,4)
 assert.equal(kid.current.stage,1)
 assert.deepEqual(kid.current.parts.map(p=>p.goal),[6,22,15,3])
 assert.deepEqual(kid.current.task,c.task)
 assert.equal(kid.xp,127)
 assert.equal(kid.done[2],1)
 assert.deepEqual(parseBackup(JSON.stringify(restored)),restored)
})
