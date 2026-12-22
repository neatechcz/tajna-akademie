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
 d.elapsed=1722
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
