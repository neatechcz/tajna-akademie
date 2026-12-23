import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,family,start,record,tick,finish,recommend} from '../src/progress.js'
import {missionOverview} from '../src/mission-overview.js'
import {freshTask,pairs} from '../src/tasks.js'
import {parseBackup} from '../src/backup.js'
import {escapeRound} from '../src/escape.js'

const states=view=>view.rows.map(p=>p.state)
const restore=f=>parseBackup(JSON.stringify(f))

test('the overview never starts a mission, modifies a save or counts an unanswered block as done',()=>{
  const f=family(),[k]=f.kids
  const view=lesson=>missionOverview(k,lesson)
  assert.deepEqual(states(view(0)),Array(4).fill('later'))
  assert.deepEqual(f,family())
  start(k,0)
  assert.equal(view(0).resume,'Čeká tě úvod')
  const c=k.current
  c.intro=false
  c.task=freshTask(k)
  assert.equal(view(0).resume,'Kolo 1 · 1 z 8')
  c.elapsed=719
  tick(k)
  assert.equal(view(0).resume,'Kolo 1 · 1 z 8')
  assert.deepEqual(states(view(0)),['now','later','later','later'])
  record(k,c.task.q,false,c.task.ref)
  c.task.solved=true
  assert.match(view(0).resume,/Další/)
  assert.equal(view(0).rows[0].count,1)
  assert.equal(advance(k),false)
  c.counts.en=24;c.total=24
  assert.equal(advance(k),true)
  assert.deepEqual(states(view(0)),['done','now','later','later'])
  assert.deepEqual(view(0).rows.map(r=>r.left),[0,18,15,3])
  assert.equal(view(0).resume,'Čeká tě úvod')
  const before=restore(f)
  assert.equal(view(0).remaining,36)
  assert.deepEqual(f,before)
})

test('the cursor follows the saved lesson, including games, answers and edited future plans',()=>{
  const f=family(),[k,b]=f.kids
  start(k,2)
  const c=k.current
  c.stage=1;c.elapsed=831;c.counts.en=8;c.counts.math=2;c.total=10
  c.intro=false;c.task=freshTask(k)
  k.enabled.math=false
  start(k,4)
  k.current.elapsed=313;k.current.intro=false
  k.current.minigame=pairs(k)
  k.current.minigame.solved=[0,3]
  const [a]=restore(f).kids
  assert.equal(recommend(a,6),4)
  const v=missionOverview(a,2)
  assert.equal(v.rows[1].id,'math')
  assert.equal(v.rows[1].left,16)
  assert.equal(v.resume,'Úkol 3 · '+c.task.q.skill)
  assert.deepEqual(missionOverview(a,4).rows.map(r=>r.id),['en','read','escape'])
  assert.equal(missionOverview(a,4).resume,'Pexeso · 2 ze 4 dvojic')
  assert.equal(missionOverview(b,4).session,undefined)
  a.current.minigame.solved=[0,3,1,2]
  assert.equal(missionOverview(a,4).resume,'Pexeso hotové')
  start(a,2)
  assert.deepEqual(a.current,c)
  a.current.task.repeat=true
  assert.match(missionOverview(a,2).resume,/Opakování/)
})

test('results survive backup, use the actual last run, and never leak into a replay',()=>{
  const f=family(),[k]=f.kids
  start(k,3)
  start(k,1)
  const c=k.current
  c.stage=3;c.elapsed=1799;c.counts={en:7,math:4,read:3};c.total=14
  c.intro=false;c.minigame=escapeRound(3)
  const v=()=>missionOverview(k,1)
  assert.equal(v().resume,'Ulov sardinku')
  c.minigame.loot=true
  assert.equal(v().resume,'Dones rybku do iglú')
  tick(k)
  assert.equal(finish(k),true)
  assert.equal(recommend(k,6),3)
  k.assigned=0
  assert.equal(recommend(k,6),0)
  k.enabled.read=false
  assert.deepEqual(states(v()),Array(4).fill('done'))
  assert.deepEqual(v().rows.map(r=>r.count),[7,4,3,3])
  assert.equal(v().total,14)
  assert.deepEqual(v().replayPlan.map(p=>p.id),['en','math','escape'])
  assert.deepEqual(missionOverview(restore(f).kids[0],1),v())
  const bad=restore(f)
  bad.kids[0].results[1].counts.en=-1
  assert.throws(()=>restore(bad))
  start(k,1)
  assert.equal(v().wins,1)
  assert.deepEqual(states(v()),['now','later','later'])
  assert.equal(v().total,0)
  assert.deepEqual(v().rows.map(r=>r.count),[0,0,0])
})

test('an old completed mission has no guessed results',()=>{
  const f=family()
  f.kids[1].done[4]=2
  const v=missionOverview(restore(f).kids[1],4)
  assert.equal(v.wins,2)
  assert.equal(v.hasResult,false)
  assert.ok(v.rows.every(row=>row.state==='later'))
})
