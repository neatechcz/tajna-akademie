import { lessons,clues } from '../src/content.js'
import { question } from '../src/questions.js'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'

const lines=new Set([...Object.values(clues),...lessons.map(l=>l.title+'. '+l.intro),
  'Poslechni si slovíčka. Potom podle hlasu vybereš správný obrázek.',
  'Spočítej zásoby a vyřeš číselné zámky. Když se zasekneš, použij žárovku.',
  'Přečti si zprávu a vyber odpověď. S pokyny ti pomůže reproduktor.',
  'Šipkami dojdi pro rybku a vrať se domů. Tuleň se pohybuje nahoru a dolů. Zkus to co nejvíckrát!',
  'Poslechni si jednu vysílačku a najdi její obrázek.'
])
for(const subject of ['en','math','read'])for(const level of [1,2,3])for(let index=0;index<160;index++)
 lines.add(question({subject,level,index,lesson:0,grade:1,seed:123}).prompt)
const manifest={}
mkdirSync('public/sounds/cs',{recursive:true})
for (const text of lines) {
  const name = text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
  const base='public/sounds/cs/'+name
  manifest[text] = './sounds/cs/'+name+'.mp3'
  if (existsSync(base+'.mp3')) continue
  try {
    execFileSync('say',['-v','Zuzana','-r','158','-o',base+'.aiff',text])
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',base+'.aiff','-af','adelay=70:all=1,apad=pad_dur=0.1','-b:a','64k',base+'.mp3'])
  } finally { rmSync(base+'.aiff',{force:true}) }
}
writeFileSync('src/voice-cs.json',JSON.stringify(manifest,null,2))
console.log('Audio files:',Object.keys(manifest).length)
