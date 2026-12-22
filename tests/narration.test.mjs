import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {narration} from '../src/narration.js'
import {question} from '../src/questions.js'
import {lessons} from '../src/content.js'
const files={'cs-CZ':JSON.parse(readFileSync('src/voice-cs.json')),'en-US':JSON.parse(readFileSync('src/voice.json'))}
test('both grades have recorded English tasks, hints and bilingual explanations',()=>{
  for (const lesson of lessons.keys()) for(const grade of [1,3]) for(const level of [1,2,3]) for(let index=0;index<90;index++){
    const q=question({lesson,grade,level,index,subject:'en',seed:123})
    for(const queue of [narration(q.prompt,'cs-CZ',q.audio),narration('Zkus to znovu. '+q.hint),narration('Správnou možnost jsem ti označil. '+q.explain)]){
      for(const {text,lang} of queue)assert.ok(files[lang][text],lang+' '+text)
    }
    assert.ok(narration(q.explain).some(p=>p.lang==='en-US'&&p.text===q.word))
  }
})
