import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {question} from '../src/questions.js'
import {assignment} from '../src/spoken-task.js'

const cs=JSON.parse(readFileSync('src/voice-cs.json'))
const math=(text,prompt='Vypočítej kód.')=>assignment({text,prompt},'math')
test('word problems read every sentence before the question, without hints or solutions',()=>{
  assert.deepEqual(math('Na molu máš 5 mincí. Za mapu zaplatíš 2 mince.','Kolik mincí ti zbude?'),
    ['Na molu máš pět mincí.','Za mapu zaplatíš dvě mince.','Kolik mincí ti zbude?'])
  assert.deepEqual(math('Máš 1 minci. Najdeš 4 mince.','Kolik mincí máš celkem?'),
    ['Máš jednu minci.','Najdeš čtyři mince.','Kolik mincí máš celkem?'])
  assert.deepEqual(math('Na trhu máš 327 mincí. Za jablko zaplatíš 104 mincí. Pak najdeš 21 mincí.','Kolik mincí ti zbude?'),
    ['Na trhu máš','tři sta dvacet sedm','mincí.','Za jablko zaplatíš','sto čtyři','mincí.','Pak najdeš','dvacet jeden','mincí.','Kolik mincí ti zbude?'])
})
test('spoken operations, missing numbers, sequences and comparison choices',()=>{
  assert.deepEqual(math('7 − 2 = ?'),['Vypočítej kód.','sedm mínus dva'])
  assert.deepEqual(math('5 + ? = 11','Které číslo chybí?'),['Které číslo chybí?','pět plus neznámé číslo se rovná jedenáct'])
  assert.deepEqual(math('5,  ?,  3,  2').slice(1),['pět','neznámé číslo','tři','dva'])
  assert.deepEqual(math('42 : 7 = ?').slice(1),['čtyřicet dva děleno sedm'])
  assert.deepEqual(math('8 × 10 = ?').slice(1),['osm krát deset'])
  assert.deepEqual(math('327 − 104 = ?').slice(1),['tři sta dvacet sedm','mínus','sto čtyři'])
  assert.deepEqual(assignment({skill:'Porovnávání čísel',prompt:'Které číslo je největší?',choices:['5','8','3']},'math'),
    ['Které číslo je největší?','pět','osm','tři'])
})
test('all generated math and first grade reading prompts have recorded parts across every lesson and level',()=>{
  for(const [grade,subject] of [[1,'math'],[3,'math'],[1,'read']])for(let lesson=0;lesson<6;lesson++)
    for(let level=1;level<=3;level++)for(let index=0;index<400;index++){
      const q=question({grade,subject,lesson,level,index,seed:index*333})
      const lines=assignment(q,subject)
      assert.ok(lines.includes(q.prompt))
      assert.ok(!lines.includes(q.hint))
      if(subject==='math')assert.ok(lines.length>=2)
      for(const line of lines)assert.ok(cs[line],JSON.stringify({line,q}))
    }
})

test('reading never narrates the word, passage or solution',()=>{
  for(const grade of [1,3])for(let lesson=0;lesson<6;lesson++)
    for(let level=1;level<=3;level++)for(let index=0;index<36;index++){
      const q=question({grade,subject:'read',lesson,level,index,seed:index*333})
      assert.deepEqual(assignment(q,'read'),[q.prompt])
    }
})
