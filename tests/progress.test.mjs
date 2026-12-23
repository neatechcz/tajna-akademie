import test from 'node:test'
import assert from 'node:assert/strict'
import {advance, family, start, tick, subject, level, record, finish, review, buy, week, plan, recommend, adjust} from '../src/progress.js'
const init = () => { const f=family();start(f.kids[0],0);return f }
const q={skill:'Poslech', word:'fish',correct:0,choices:['🐟','🐦','🦀']}
test('profiles keep separate saved positions, start at medium and adapt only with evidence',()=>{
 const f=init(),[a,b]=f.kids
 assert.equal(level(a,'en'),2)
 for(let i=0;i<5;i++) record(a,q,true)
 assert.equal(level(a,'en'),3)
 assert.equal(level(b,'en'),2)
 assert.equal(level(a,'read'),2)
 assert.equal(b.current,null)
 record(a,q,false);record(a,q,false)
 assert.equal(level(a,'en'),2)
 assert.equal(a.history[0].right,5)
 assert.equal(a.history[0].total,7)
 assert.equal(a.words.fish.streak,0)
 assert.equal(week(a).total,7)
 assert.equal(a.skills['Poslech'].right,5)
 assert.equal(a.skills['Poslech'].total,7)
})
test('goals govern each part and no waiting or double reward is possible',()=>{
 const [a]=init().kids
 assert.deepEqual(plan(a).map(p=>p.goal),[24,18,15,3])
 for(const [id,n] of [['en',24],['math',18],['read',15]]){
   assert.equal(subject(a),id)
   for(let i=0;i<n;i++){
     assert.equal(advance(a),false)
     record(a,q,true)
   }
   assert.equal(advance(a),true)
 }
 const saved=JSON.parse(JSON.stringify(a))
 assert.equal(week(saved).seconds,0)
 saved.current.minigame={round:2}
 assert.equal(finish(saved),false)
 saved.current.minigame.round++
 assert.equal(finish(saved),true)
 assert.equal(saved.current,null)
 assert.equal(saved.done[0],1)
 assert.equal(recommend(saved,6),1)
 const balance=saved.fish
 assert.ok(balance>0);assert.equal(finish(saved),false);assert.equal(saved.fish,balance)
})
test('settings apply to future runs, override level immediately and save concurrent missions',()=>{
 const [a]=init().kids
 tick(a);a.enabled.math=false;a.manual.en=3
 assert.equal(level(a,'en'),3)
 assert.equal(plan(a).length,4)
 start(a,1); assert.equal(plan(a).length,3)
 assert.deepEqual(plan(a).map(p=>p.goal),[24,15,3])
 start(a,0);assert.equal(a.current.elapsed,1)
 assert.equal(plan(a).length,4)
 assert.equal(adjust(a,'en',1),true)
 assert.equal(adjust(a,'math',0),true)
 assert.equal(adjust(a,'en',-3),false)
})
test('missed items recur after intervening tasks and correct items return in later days',()=>{
 const [a]=init().kids
 const id={lesson:0,index:0,seed:123,level:2}
 record(a,q,false,id)
 assert.equal(review(a),null)
 for(let i=0;i<3;i++) record(a,{skill:'Barvy'},true)
 assert.deepEqual(review(a).word,'fish')
 record(a,q,true,id)
 assert.equal(review(a),null)
 for(let i=0;i<4;i++)record(a,{skill:'Barvy'},true)
 assert.ok(review(a,Date.now()+86400001))
})
test('shared purchases cost once and require funds',()=>{
 const f=init(),[a,b]=f.kids
 assert.equal(buy(f,0,'lamp',100),false)
 a.fish=12
 assert.equal(buy(f,0,'lamp',8),true)
 assert.equal(a.fish,4)
 b.fish=12
 assert.equal(buy(f,1,'lamp',8),false)
 assert.equal(b.fish,12)
})
test('a manual setting leaves incompatible revisions for later and finds eligible ones',()=>{
 const [k]=init().kids
 k.current.stage=1
 k.pending=[1,3].map(level=>({ref:{level},subject:'math',due:0,after:0}))
 adjust(k,'math',3)
 assert.equal(review(k).ref.level,3)
 adjust(k,'math',0)
 assert.equal(review(k).ref.level,1)
})
