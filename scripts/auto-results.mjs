import {mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {collect} from './reader.mjs'
import {keychain,download,archive} from './results.mjs'

const home=homedir()
const base=join(home,'Library','Application Support','Tajna-akademie')
const privateDir={recursive:true,mode:0o700}
export async function sync(dir=base,keys=keychain('rodina'),load=download){
  await mkdir(join(dir,'Zalohy','rodina'),privateDir)
  const status=join(dir,'stav.json')
  let previous={}
  try{previous=JSON.parse(await readFile(status,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
  const state={checked:new Date().toISOString(),last:previous.last??null}
  let phase='keychain'
  try{
    const reader=await readFile(join(dir,'reader.json'),'utf8').catch(e=>{if(e.code!=='ENOENT')throw e})
    if(reader){
      phase='server'
      const {sources,errors}=await collect(dir,JSON.parse(reader))
      state.sources=sources
      state.errors=errors
      state.status=errors?'partial':sources.length?'ok':'waiting'
      if(sources.length===1)state.last=sources[0]
      if(sources.length>1)state.last=null
    }else{
      const code=keys.read()
      phase='server'
      const row=await load(code)
      phase='disk'
      const file=await archive(row,'rodina',join(dir,'Zalohy'))
      state.last={rev:row.rev,stamp:row.stamp,file}
      state.status='ok'
    }
  }catch{state.status=phase}
  const temp=status+'.'+process.pid+'.tmp'
  await writeFile(temp,JSON.stringify(state,null,2)+'\n',{mode:0o600})
  await rename(temp,status)
  return state
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='sync'){
    const state=await sync()
    if(!['ok','waiting'].includes(state.status))process.exitCode=state.status==='keychain'?2:1
  }else console.log(await readFile(join(base,'stav.json'),'utf8'))
}
