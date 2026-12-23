import {mathRecordings} from '../src/spoken-task.js'
import { audioLines, question, agents } from '../src/questions.js'
import { lessons, beginnerWords, englishIntro, dispatches, followUps, finishPrompt } from '../src/content.js'
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const english = new Set([...audioLines, 'First', 'Then', 'Where is', 'Find'])
const czech = new Set([finishPrompt,...Object.values(englishIntro),...[...dispatches,...followUps].flatMap(d=>d.tasks.map(t=>t[0])), ...lessons.map(l => l.title+'. '+l.intro),
  'Poslechni si slovíčka. Potom podle hlasu vybereš správný obrázek.',
  'Spočítej zásoby a vyřeš číselné zámky. Když se zasekneš, použij žárovku.',
  'Přečti si zprávu a vyber odpověď. S pokyny ti pomůže reproduktor.',
  'Šipkami dojdi pro rybku a vrať se domů. Tuleň se pohybuje nahoru a dolů. Zkus to co nejvíckrát!',
  'Poslechni si jednu vysílačku a najdi její obrázek.',
  'Zkus to znovu.', 'Správnou možnost jsem ti označil.',
  'znamená nejdřív.', 'znamená potom.', 'znamená Kde je.', 'znamená Najdi.'
])
for (const {words} of lessons) {
  for (const [i, w] of words.entries()) {
    czech.add('znamená '+w.cs+'.')
    czech.add('Nejdřív '+w.cs+', potom '+words[(i+1)%words.length].cs+'.')
  }
}
for(const lesson of lessons.keys()) for(const grade of [1,3]) for(const subject of ['en','math','read']) for(const level of [1,2,3]) {
  for(let index=0;index<160;index++) {
    const q=question({subject,level,index,lesson,grade,seed:123})
    if(!/\d/.test(q.prompt)) czech.add(q.prompt)
  }
}
for(const line of mathRecordings())czech.add(line)
for(const name of agents)czech.add(name.toLowerCase())
for(const w of beginnerWords){
  czech.add(w.name.toLowerCase())
  czech.add('maluje '+w.object+'.')
}
for (const [lang, lines, path] of [['en', english, 'src/voice.json'], ['cs', czech, 'src/voice-cs.json']]) {
  const manifest={}
  for (const text of lines) {
    const name=text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
    manifest[text]='./sounds/'+lang+'/'+name+'.mp3'
  }
  if (new Set(Object.values(manifest)).size !== lines.size) throw Error('Kolize názvů nahrávek')
  writeFileSync(path,JSON.stringify(manifest,null,2))
}
if(!process.argv.includes('--manifest-only'))execFileSync(process.env.TTS_PYTHON||'test-results/tts/env/bin/python',
  ['scripts/render-voices.py',...process.argv.slice(2)],{stdio:'inherit'})
