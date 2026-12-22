import {createWorker} from './worker.mjs'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {audioLines} from '../src/questions.js'
const lines=JSON.parse(readFileSync('src/voice.json','utf8'))
for(const text of audioLines) {
  if(!lines[text]||!existsSync('dist/'+lines[text]))throw Error('Missing recording: '+text)
}
// Classic defer works with file:// too. Load the app manifest only on web servers.
const path='dist/index.html'
const html=readFileSync(path,'utf8').replace('type="module"','defer').replaceAll(' crossorigin','')
  .replace(/<link rel="manifest"[^>]+>/,'<script>if(location.protocol!=="file:"){const m=document.createElement("link");m.rel="manifest";m.href="./manifest.webmanifest";document.head.append(m)}</script>')
writeFileSync(path,html)
const czech=JSON.parse(readFileSync('src/voice-cs.json','utf8'))
for(const path of [...Object.values(czech),...Object.values(lines)])if(!existsSync('dist/'+path))throw Error('Missing recording: '+path)
createWorker('dist')
