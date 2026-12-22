import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'

const digest=data=>createHash('sha256').update(data).digest('base64')
const revision=data=>createHash('sha256').update(data).digest('hex').slice(0,20)

export function createWorker(dir) {
  const template=readFileSync(new URL('./service-worker.js',import.meta.url),'utf8')
  const assets=[], tracks={}
  const files=readdirSync(dir,{recursive:true,withFileTypes:true})
    .filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name).slice(dir.length+1)).sort()
  for (const name of files){
    if(name.startsWith('licenses/') || name==='sw.js' || name.endsWith('.pack'))continue
    const bytes=readFileSync(join(dir,name))
    if(/^sounds\/(cs|en)\/.+\.mp3$/.test(name)){
      const lang=name.split('/')[1]
      ;(tracks[lang]??=[]).push([name,bytes])
    } else assets.push({name,hash:digest(bytes)})
  }
  // Two background requests instead of hundreds. Individual files also work immediately
  // on the first visit, in a browser without a worker, and from an extracted ZIP.
  for(const [lang,entries] of Object.entries(tracks)){
    const name='sounds/'+lang+'.pack'
    const bytes=Buffer.concat(entries.map(([,data])=>data))
    writeFileSync(join(dir,name),bytes)
    assets.push({name,hash:digest(bytes),tracks:entries.map(([path,data])=>[path,data.length])})
  }
  const build=revision(template+JSON.stringify(assets))
  for(const {name} of assets.filter(item=>item.name.endsWith('.html'))){
    const path=join(dir,name)
    const html=readFileSync(path,'utf8').replace('</head>','<meta name="akademie-build" content="'+build+'">\n</head>')
    writeFileSync(path,html)
  }
  writeFileSync(join(dir,'sw.js'),'const build='+JSON.stringify(build)+', assets='+JSON.stringify(assets)+'\n'+template)
  console.log('Akademie',build,'•',assets.length,'background downloads')
}
