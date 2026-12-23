import test from 'node:test'
import assert from 'node:assert/strict'
import {family,start,record,tick,week} from '../src/progress.js'
import {question} from '../src/questions.js'
import {learningReport,independent} from '../src/learning.js'
import {parseBackup} from '../src/backup.js'
import {logLimit} from '../src/answer-log.js'

function active(){
  const f=family(),k=f.kids[0]
  start(k,0)
  k.current.intro=false
  return {f,k,c:k.current}
}
const restore=f=>parseBackup(JSON.stringify(f))
function answer(k,subject,index,{hint=false,miss=0,repeat=false,now=Date.now(),lesson=0}={}){
  const c=k.current
  c.stage=c.parts.findIndex(p=>p.id===subject)
  c.elapsed={en:49,math:780,read:1260}[subject]
  const ref={subject,index,grade:k.grade,seed:8593,level:2,lesson}
  const q=question(ref)
  const tried=q.choices.map((v,i)=>i).filter(i=>i!==q.correct).slice(0,miss)
  c.task={ref,q,started:c.elapsed-8,tried,hintUsed:hint,assisted:hint||!!miss,solved:true,repeat}
  record(k,q,!c.task.assisted,ref,now)
  return c.task
}
test('records retry order, manual help and time once per question, preserving the original weekly score',()=>{
  const {f,k}=active()
  answer(k,'math',0)
  answer(k,'math',1,{hint:true})
  const t=answer(k,'math',1,{miss:2})
  const [wrong,hint,clean]=restore(f).kids[0].answers
  assert.deepEqual(wrong.wrong,t.tried.map(i=>t.q.choices[i]))
  assert.equal(wrong.answer,t.q.choices[t.q.correct])
  assert.equal(wrong.seconds,8)
  assert.equal(wrong.hint,false)
  assert.equal(hint.hint,true)
  assert.deepEqual(hint.wrong,[])
  assert.equal(independent(clean),true)
  assert.equal(week(k).total,3)
  assert.equal(week(k).right,1)
  assert.equal(f.kids[1].answers,undefined)
  const r=learningReport(k).targets[0]
  assert.deepEqual([r.skill,r.total,r.errors,r.hints,r.repeated],['Odčítání',2,1,1,true])
})
test('repeated difficulties outrank a single hesitation and clear after three independent answers',()=>{
  const {f,k}=active()
  answer(k,'math',1,{miss:1})
  answer(k,'math',1,{miss:1})
  answer(k,'math',1,{hint:true})
  answer(k,'read',1,{miss:1})
  const report=()=>learningReport(k)
  assert.equal(report().targets[0].skill,'Odčítání')
  for(let n=0;n<3;n++)answer(k,'math',1,{repeat:n===0})
  assert.equal(report().targets.length,1)
  assert.equal(report().targets[0].repeated,false)
  assert.equal(report().strength.skill,'Odčítání')
  assert.equal(report().strength.trend,3)
  const before=restore(f)
  report()
  assert.deepEqual(restore(f),before)
})
test('an unfinished interaction after the former deadline is separate from completed and scored work',()=>{
  const {k,c,f}=active()
  answer(k,'math',0)
  c.elapsed=1199
  c.task={...c.task,tried:[],assisted:true,solved:false,hintUsed:true}
  tick(k)
  assert.equal(c.total,1)
  assert.equal(restore(f).kids[0].current.task.solved,false)
  assert.equal(learningReport(k).entries.length,1)
  assert.equal(learningReport(k).targets.length,0)
  tick(k)
  assert.equal(k.answers.length,1)
})
test('English review preserves source and actual word, and assistance is separate from a miss',()=>{
  const {f,k}=active()
  const t=answer(k,'en',1,{lesson:3,repeat:true,miss:1,hint:true})
  const [a]=restore(f).kids[0].answers
  assert.deepEqual([a.from,a.lesson,a.word,a.repeat,a.hint,a.wrong.length],[3,0,t.q.word,true,true,1])
  assert.deepEqual(learningReport(k).targets[0].words,[t.q.word])
})
test('backups without a log stay legacy, new logs are bounded and checked before import',()=>{
  const {k,f}=active()
  k.skills.Sčítání={subject:'math',total:6,right:1}
  k.current.intro=true
  const old=learningReport(restore(f).kids[0]).targets[0]
  assert.ok(old.legacy)
  assert.equal(old.errors,undefined)
  k.current.intro=false
  for(let i=0;i<logLimit+10;i++)answer(k,'math',i)
  const copy=restore(f)
  assert.equal(copy.kids[0].answers.length,logLimit)
  assert.ok(learningReport(k).rows.every(r=>r.total<=12))
  copy.kids[0].answers[0].wrong=[copy.kids[0].answers[0].answer]
  assert.throws(()=>restore(copy))
  const projected=Buffer.byteLength(JSON.stringify(f.kids[0]))*2
  assert.ok(projected<600000)
})
