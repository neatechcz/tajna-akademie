import {spawnSync} from 'node:child_process'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {cleanCode,vault} from '../src/vault.js'

const origin='https://tajna-akademie.soukupvaclav.chatgpt.site'
const service='Tajna-akademie-Codex'
function security(args,input){
  const r=spawnSync('/usr/bin/security',args,{input,encoding:'utf8',timeout:30000})
  if(r.status!==0)throw Error('keychain')
  return r.stdout.trim()
}
export function keychain(label){
  if(!/^[a-z0-9][a-z0-9-]{0,31}$/.test(label))throw Error('label')
  const args=['-s',service,'-a',label]
  const read=()=>cleanCode(security(['find-generic-password',...args,'-w']))
  return {read,forget:()=>security(['delete-generic-password',...args]),save(code){
    // Interactive stdin keeps the secret out of process arguments.
    security(['-i'],'add-generic-password '+args.join(' ')+' -w '+cleanCode(code)+'\n')
    if(read()!==code)throw Error('keychain')
  }}
}
export async function download(code,transport=fetch){
  const api=await vault(code,(path,init)=>{
    if(path!=='/api/progress'||JSON.parse(init.body).mode!=='read')throw Error('mode')
    return transport(origin+path,init)
  })
  const {rev,stamp,snapshot}=await api.read()
  return {rev,stamp,snapshot}
}
export function summary({rev,stamp,snapshot}){
  const kids=snapshot.kids.map(k=>{
    const skills=Object.values(k.skills)
    const sum=key=>skills.reduce((n,s)=>n+s[key],0)
    return k.grade+'. třída • '+sum('total')+' úloh, z toho '+sum('right')+' samostatně, hotových misí '+Object.values(k.done).filter(Boolean).length
  })
  return ['Verze '+rev+' • '+new Date(stamp).toLocaleString('cs-CZ',{timeZone:'Europe/Prague'}),...kids].join('\n')
}
export async function archive(row,label,root=join(homedir(),'Library','Application Support','Tajna-akademie','Zalohy')){
  const dir=join(root,label)
  await mkdir(dir,{recursive:true,mode:0o700})
  const file=join(dir,'sardinka-'+row.stamp+'-v'+row.rev+'.json')
  const data=JSON.stringify(row.snapshot,null,2)
  try{await writeFile(file,data,{flag:'wx',mode:0o600})}
  catch(e){
    if(e.code!=='EEXIST')throw e
    const {readFile}=await import('node:fs/promises')
    if(await readFile(file,'utf8')!==data)throw e
  }
  return file
}

export function pairing(keys,load=download){
  const nonce=randomUUID()
  let pending,busy=false
  const server=createServer(async(req,res)=>{
    const base='http://127.0.0.1:'+server.address().port
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
    const page=body=>res.end(`<!doctype html><html lang="cs"><meta charset="utf-8"><title>Tajná akademie</title>
      <style>body{max-width:540px;margin:9vh auto;padding:24px;color:#15304a;background:#f3f8fa;font:18px/1.5 system-ui}input,button{box-sizing:border-box;width:100%;padding:14px;border:1px solid #7996ac;border-radius:10px;font:inherit;margin:8px 0}button{background:#07595a;color:white;cursor:pointer}pre{white-space:pre-wrap;font:inherit;font-weight:bold}</style>
      <b>TAJNÁ AKADEMIE</b><h1>Propojení s Codexem</h1>${body}</html>`)
    const form=(body,button)=>`<form method="post" autocomplete="off"><input type="hidden" name="nonce" value="${nonce}">${body}<button>${button}</button></form>`
    const start=msg=>page(msg+'<p>Na zařízení dětí otevři Nastavení a záloha → Rodinná záloha → Ukázat rodinný kód.</p>'+
      form('<label>Rodinný kód<input type="password" name="code" maxlength="70" required autocomplete="off"></label>','Ověřit výsledky')+
      '<p>Kód zůstane na Macu. Po kontrole výsledků ho můžeš uložit do Klíčenky pro další stažení. Kód umožňuje i změny zálohy, tento nástroj pouze čte. Žádné herní profily se nepřepíšou.</p>')
    const deny=()=>{res.writeHead(403);res.end()}
    if(req.headers.host!==base.slice(7)||req.url!=='/')return deny()
    if(req.method==='GET')return start('')
    if(req.method!=='POST'||req.headers.origin!==base||req.headers['content-type']!=='application/x-www-form-urlencoded'||!(Number(req.headers['content-length'])<=512))return deny()
    let raw=''
    for await(const part of req)raw+=part
    const params=new URLSearchParams(raw)
    if(params.get('nonce')!==nonce||busy)return deny()
    busy=true
    try{
      if(pending&&params.get('confirm')===pending.ticket){
        keys.save(pending.code)
        pending=null
        page('<h2>Propojeno</h2><p>Codex může stahovat výsledky. Okno můžeš zavřít.</p>')
        server.close()
        return
      }
      pending=null
      const code=cleanCode(params.get('code')||'')
      const row=await load(code)
      pending={code,ticket:randomUUID()}
      page('<h2>Je to správná záloha?</h2><pre>'+summary(row)+'</pre>'+
        form('<input type="hidden" name="confirm" value="'+pending.ticket+'">','Uložit do Klíčenky a propojit')+'<a href="/">Zadat jiný kód</a>')
    }catch(e){
      start(e.message==='keychain'?'Uložení selhalo. Zkontroluj Klíčenku nebo použij jiný název rodiny.':'Zálohu se nepodařilo ověřit. Zkontroluj rodinný kód a připojení.')
    }finally{busy=false}
  })
  return server
}

async function main(){
  const [action='show',label='rodina']=process.argv.slice(2)
  const keys=keychain(label)
  if(action==='pair'){
    const server=pairing(keys)
    server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
    setTimeout(()=>server.close(),1800000).unref()
    return
  }
  if(action==='forget'){keys.forget();return}
  if(!['show','export','json'].includes(action))throw Error('action')
  const row=await download(keys.read())
  if(action==='json')return console.log(JSON.stringify(row))
  console.log(summary(row))
  if(action==='export')console.log(await archive(row,label))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{
  console.error(({keychain:'Klíčenka není dostupná nebo chybí propojení. Spusť npm run vysledky -- pair.',missing:'Na serveru chybí záloha.',invalid:'Zálohu nelze ověřit.',label:'Použij krátký název bez diakritiky, malými písmeny.',action:'Použij show, export, json, pair nebo forget.'})[e.message]||'Stažení nebo zápis se nezdařil.')
  process.exitCode=1
})
