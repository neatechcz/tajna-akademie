import { audioLines } from '../src/questions.js'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'

mkdirSync('public/sounds/en',{recursive:true})
const manifest={}
for (const text of new Set(audioLines)) {
  const name = text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
  const base='public/sounds/en/'+name
  manifest[text] = './sounds/en/'+name+'.mp3'
  if (existsSync(base+'.mp3')) continue
  try {
    execFileSync('say',['-v','Daniel','-r','143','-o',base+'.aiff',text])
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',base+'.aiff','-af','adelay=100:all=1,apad=pad_dur=0.15','-b:a','64k',base+'.mp3'])
  } finally { rmSync(base+'.aiff',{force:true}) }
}
writeFileSync('src/voice.json',JSON.stringify(manifest,null,2))
console.log('Audio files:',Object.keys(manifest).length)
