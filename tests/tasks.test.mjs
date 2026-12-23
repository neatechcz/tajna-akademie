import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lessons,clues} from '../src/content.js'
import {question,englishHelp} from '../src/questions.js'
import {family,start,record} from '../src/progress.js'
import {freshTask,roundComplete,pairs} from '../src/tasks.js'
import {parseBackup} from '../src/backup.js'

const cs=JSON.parse(readFileSync('src/voice-cs.json'))
const en=JSON.parse(readFileSync('src/voice.json'))

test('hints correspond to the target, the spoken order and the actual letters in every mission',()=>{
  for(const [lesson,{words}] of lessons.entries())for(const grade of [1,3])for(const level of [1,2,3]){
    for(let index=0;index<96;index++){
      const q=question({grade,level,index,lesson,seed:123,subject:'en'})
      const target=words.find(w=>w.en===q.word)
      assert.ok(en[q.audio] && cs[q.prompt])
      assert.equal(cs[q.hint],undefined)
      assert.equal(q.example,undefined)
      const second=englishHelp(q,{grade,level},2).hint
      assert.notEqual(q.hint,second)
      for(const hint of [q.hint,second]){
        assert.ok(!hint.toLowerCase().split(/[^a-z]+/).includes(q.word),hint)
        assert.ok(!hint.includes('…'))
      }
      const correct=q.choices[q.correct]
      if(q.skill==='Psaná angličtina'){
        assert.equal(correct,target.en)
        assert.ok(q.hint.startsWith(clues[q.word][level]))
      }else if(q.skill==='Doplňování písmen'){
        const [,pos,source]=q.hint.match(/^Find the (\w+) letter in “(\w+)”\.$/)
        assert.equal(source[['first','second','third','fourth'].indexOf(pos)],correct)
        assert.equal(second.match(/“(\w+)”/)[1][0],correct)
        assert.equal(q.text.replace('_',correct),target.emoji+'  '+target.en)
      }else{
        assert.ok(q.hint.includes(clues[target.en][level-1+Number(grade===3)]))
        assert.equal(correct,q.skill==='Význam slovíček'?target.cs:target.emoji)
      }
      if(q.skill==='Pořadí v angličtině'){
        const [,a,b]=q.audio.match(/^First, the (\w+)\. Then, the (\w+)\.$/)
        assert.equal(q.word,q.prompt.includes('první')?a:b)
        for(const word of [a,b])assert.ok(q.choices.includes(words.find(w=>w.en===word).emoji))
      }else assert.ok([q.word,'Where is the '+q.word+'?','Find the '+q.word+'.'].includes(q.audio))
    }
  }
  const legacy={skill:'Pokyny v angličtině',word:'fish',hint:'Find znamená Najdi. Má ploutve a šupiny.'}
  assert.equal(englishHelp(legacy).hint,clues.fish[1])
  const oldGap={skill:'Doplňování písmen',word:'fish',hint:'Porovnej písmena s celým slovem.',example:'fish',choices:['f','g','j'],correct:0}
  assert.deepEqual(englishHelp(oldGap,{grade:3,level:2}),{hint:'Find the first letter in “fan”.'})
})

test('reading and math retain recorded questions but hints are text only',()=>{
  for(const lesson of lessons.keys())for(const grade of [1,3])for(const level of [1,2,3]){
    for(const subject of ['math','read'])for(let index=0;index<180;index++){
      const q=question({grade,level,index,lesson,seed:index*235,subject})
      assert.equal(cs[q.hint],undefined,q.hint)
      assert.ok(cs[q.prompt],q.prompt)
    }
  }
})

test('every opening covers the local deck once despite mistakes, reviews and difficulty changes',()=>{
  for(const [lesson,{words}] of lessons.entries())for(const seed of [0,47,901])for(const k of family().kids){
    const older=(lesson+1)%lessons.length
    const other=lessons[older].words[4].en
    start(k,lesson)
    const c=k.current
    c.seed=seed
    c.intro=false
    k.pending.push({subject:'en',word:other,key:other,due:0,after:0,
      ref:{lesson:older,subject:'en',grade:k.grade,seed:321,level:2,index:23}})
    const seen=[],kinds=[],rounds=[]
    let reviews=0
    for(let n=0;n<40;n++){
      const t=c.task=freshTask(k)
      if(n<8){
        assert.equal(t.repeat,false)
        assert.equal(t.ref.lesson,lesson)
        kinds.push(t.q.skill)
      }
      if(t.repeat){
        assert.equal(t.ref.lesson,older)
        assert.equal(t.q.word,other)
        assert.equal(n%6,0)
        reviews++
      }else{
        assert.ok(!seen.slice(-4).includes(t.q.word))
        seen.push(t.q.word)
        c.fresh??={en:0,math:0,read:0}
        c.fresh.en++
      }
      t.solved=true
      record(k,t.q,n>3,t.ref)
      if(roundComplete(c)){
        assert.equal((n+1)%8,0)
        if(!reviews)assert.deepEqual([...seen.slice(-8)].sort(),words.map(w=>w.en).sort())
        const game=pairs(k)
        assert.equal(new Set(game.words.map(w=>w.en)).size,4)
        assert.ok(game.words.every(w=>!seen.slice(-2).includes(w.en)))
        assert.deepEqual([...game.order].sort(),[0,1,2,3])
        rounds.push(n)
      }
    }
    assert.equal(rounds[0],7)
    assert.ok(rounds.length>=4&&reviews===1)
    assert.equal(kinds[0],k.grade===1?'Poslech slovíček':'Psaná angličtina')
    assert.ok(new Set(kinds).size>=3)
  }
})

test('resume keeps the saved answers and next word in both profiles',()=>{
  const f=family()
  for(const k of f.kids){
    start(k,3)
    const c=k.current
    c.intro=false
    c.fresh={en:5,math:0,read:0}
    c.counts.en=5
    c.task=freshTask(k)
    c.task.assisted=true
    c.task.tried=[(c.task.q.correct+1)%c.task.q.choices.length]
  }
  const restored=parseBackup(JSON.stringify(f))
  assert.deepEqual(restored,f)
  for(const [i,k] of restored.kids.entries())assert.deepEqual(freshTask(k).q,f.kids[i].current.task.q)
})
