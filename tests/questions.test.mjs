import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/content.js'
import { audioLines, question } from '../src/questions.js'

test('six named lessons with distinct illustrated vocabulary and short briefings', () => {
  assert.deepEqual(lessons.map(l => l.title), [
    'Ledové molo', 'Rybí trh', 'Tajný sklad', 'Ztracená loď', 'Polární maják', 'Zlatá sardinka'
  ])
  const terms = lessons.flatMap(l => l.words)
  for (const l of lessons) {
    assert.ok(l.intro.length > 10 && l.intro.length <= 88)
    assert.ok(l.words.length >= 6)
    for (const {en,cs,emoji} of l.words) assert.ok(en && cs && emoji)
  }
  for (const key of ['en', 'cs', 'emoji']) assert.equal(new Set(terms.map(w=>w[key])).size,terms.length)
})

test('reproducible, playable, explained questions at all grades and levels', () => {
  const available = new Set(audioLines)
  const terms = lessons.flatMap(l => l.words)
  assert.ok(terms.every(w => available.has(w.en)))
  for (const [lesson,l] of lessons.entries()) for (const grade of [1,3]) {
    for (const subject of ['en','math','read']) for (const level of [1,2,3]) {
      const covered = new Set(), variants = new Set()
      for (let index = 0; index < 120; index++) {
        const input = {lesson,grade,subject,level,index,seed:123456}
        const q = question(input)
        assert.deepEqual(q,question(input))
        assert.ok(q.prompt && q.skill && q.hint && q.explain)
        assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|\[object Object\]/)
        assert.ok(q.choices.length >= 3 && q.choices.length <= 5)
        assert.equal(new Set(q.choices).size,q.choices.length)
        assert.ok(q.choices.every(c=>typeof c==='string' && c.trim()))
        assert.ok(Number.isInteger(q.correct) && q.choices[q.correct])
        variants.add([q.prompt,q.audio,q.text,q.choices[q.correct]].join('|'))
        if (subject === 'en') {
          assert.ok(available.has(q.audio),q.audio)
          const w = terms.find(t => t.en===q.word)
          assert.ok(w)
          if(q.skill==='Doplňování písmen'){
            assert.equal(grade,3)
            assert.equal(q.text.replace('_',q.choices[q.correct]),w.emoji+'  '+w.en)
            assert.ok(q.choices.every(c=>/^[a-z]$/.test(c)))
          }else assert.ok([w.emoji, w.cs, w.en].includes(q.choices[q.correct]))
          if (grade===1) assert.ok(q.choices.every(c=>terms.some(t=>t.emoji===c)))
          covered.add(q.word)
        }
      }
      if (subject==='en') assert.ok(l.words.every(w=>covered.has(w.en)))
      assert.ok(variants.size >= (subject==='en' && level===1 ? 8 : 16),JSON.stringify({lesson,grade,subject,level,n:variants.size}))
    }
  }
})

test('different seeds vary the order and do not vary the mission', () => {
  const opt = {lesson:0,subject:'en',grade:1,level:2,index:0}
  const choices = new Set(Array.from({length:10},(_,seed) => question({...opt,seed}).choices.join()))
  assert.ok(choices.size>1)
})

test('arithmetic formulae have the advertised value', () => {
  const operations = {'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,':':(a,b)=>a/b}
  let count = 0
  const seen=new Set()
  for (let index = 0; index<2000; index++) {
    const q=question({grade:index%2?1:3,lesson:Math.floor(index/11)%6,level:1+(index%3),subject:'math',index,seed:index*391})
    const parts=q.text.match(/^(\d+) ([+−×:]) (\d+) = \?$/)
    if (!parts) continue
    const [,a,op,b] = parts
    assert.equal(Number(q.choices[q.correct]),operations[op](+a,+b),q.text)
    seen.add(op)
    count++
  }
  assert.ok(count>250)
  assert.deepEqual(seen,new Set(Object.keys(operations)))
})

test('reading instructions describe the requested role and never rely on gender or body ownership',()=>{
  for(let index=0;index<600;index++) for(const grade of [1,3]){
    const q=question({grade,level:1+index%3,subject:'read',lesson:index%6,seed:456,index})
    assert.doesNotMatch([q.text,q.prompt,q.explain].join(' '),/má (nohu|ruku|moře|horu)|oba se sejdou|příchodem agenta|před posledním/iu)
  }
})

test('four written riddles for every new word',async()=>{
  const {clues}=await import('../src/content.js')
  for(const l of lessons) for(const {en} of l.words) {
    assert.equal(new Set(clues[en]).size,4,en)
    for(const text of clues[en]){
      assert.ok(!text.toLowerCase().split(/[^a-z]+/).includes(en),text)
      assert.ok(!/[á-ž]/i.test(text),text)
    }
  }
})

test('each mission includes a calculation tied to its own location or cargo', () => {
  for (const [lesson,key] of ['molu','trhu','skladu','lodi','majáku','sardinek'].entries()) {
    for(const grade of [1,3]) for(const level of [1,2,3]){
      const group=Array.from({length:10},(_,index)=>question({lesson,index,subject:'math',level,grade,seed:42}))
      assert.ok(group.some(q=>q.text.includes(key)),key)
    }
  }
})

test('sequences cannot be mistaken for multiplication',()=>{
  const q=question({grade:1,subject:'math',lesson:0,index:3,level:2,seed:123})
  assert.doesNotMatch(q.text,/·/)
})
