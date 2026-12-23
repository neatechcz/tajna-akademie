import {settings} from './settings.mjs'
import {chromium,webkit} from 'playwright'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {join,extname} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {englishHelp} from '../src/questions.js'
import {storageKey} from '../src/storage.js'

// Serve successive releases at the same origin. OLD_DIST can be an actual pre-worker release.
const dist=process.env.DIST||'dist'
const old=process.env.OLD_DIST||dist
const activeWorker=process.env.ACTIVE_SW==='1'
const build=readFileSync(join(dist,'index.html'),'utf8').match(/akademie-build" content="(.*?)"/)[1]
let release='legacy'
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'}
const server=createServer((req,res)=>{
  const route=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  if(route.endsWith('/index.html'))return res.writeHead(307,{Location:route.slice(0,-10)}).end()
  const path=route.slice(1)+(route.endsWith('/')?'index.html':'')
  if(path.includes('..'))return res.writeHead(400).end()
  try {
    let bytes=readFileSync(join(release==='legacy'?old:dist,path))
    if(path.endsWith('.html')||path==='sw.js'){
      if(release==='legacy') {
        if(!activeWorker)bytes=bytes.toString().replace(/<meta name="akademie-build"[^>]+>/,'')
      }
      else if(release==='broken'&&path==='index.html')return res.writeHead(503).end()
      else bytes=bytes.toString().replaceAll(build,release)
    }
    res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream','cache-control':'no-store'})
    res.end(bytes)
  } catch {res.writeHead(404).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({channel:'chrome'})
const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:820,height:1180}})
ctx.setDefaultTimeout(12000)
let page=await ctx.newPage()
const errors=[]
ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
page.on('pageerror',e=>errors.push(e.message))
const click=name=>page.getByRole('button',{name,exact:true}).first().tap()
const raw=p=>p.evaluate(k=>localStorage.getItem(k),storageKey)
const kid=async()=>JSON.parse(await raw(page)).kids[0]
const update=()=>page.evaluate(async()=>{
  const reg=await navigator.serviceWorker.getRegistration()
  await reg.update()
  const worker=reg.installing||reg.waiting
  if(!worker)return 'redundant'
  return new Promise(resolve=>{
    function check(){if(worker.state!=='installing')resolve(worker.state)}
    worker.addEventListener('statechange',check)
    check()
  })
})
const verifyAudio=async p=>{
  const data=await p.evaluate(async()=>{
    const audio='./sounds/en/fish.mp3'
    const range=await fetch(audio,{headers:{Range:'bytes=0-1'}})
    const full=await (await fetch(audio)).arrayBuffer()
    const hash=await crypto.subtle.digest('SHA-256',full)
    return [range.status,range.headers.get('content-range'),(await range.arrayBuffer()).byteLength,btoa(String.fromCharCode(...new Uint8Array(hash)))]
  })
  const file=readFileSync(join(dist,'sounds/en/fish.mp3'))
  assert.deepEqual(data,[206,'bytes 0-1/'+file.length,2,createHash('sha256').update(file).digest('base64')])
}
try {
  await page.goto(url)
  await page.waitForLoadState("networkidle")
  const previous=await page.locator('meta[name=akademie-build]').count()
    ? await page.locator('meta[name=akademie-build]').getAttribute('content') : null
  if(activeWorker){
    assert.ok(previous&&previous!==build,'ACTIVE_SW=1 requires OLD_DIST with another active build')
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000})
  }
  if(process.env.NINTH){
    const {family,start}=await import('../src/progress.js')
    const {question}=await import('../src/questions.js')
    const f=family(),k=f.kids[0]
    f.sound=false
    start(k,0)
    const c=k.current
    delete c.stage
    c.parts=['en','math','read','escape'].map((id,i)=>({id,seconds:[720,480,420,180][i]}))
    Object.assign(c,{elapsed:558,total:69,right:60,intro:false,counts:{en:69,math:0,read:0}})
    c.fresh={...c.counts}
    const ref={subject:'en',lesson:0,grade:1,index:69,level:2,seed:c.seed}
    c.task={ref,q:question(ref),tried:[],assisted:false,solved:false}
    k.xp=318;k.fish=17
    await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[storageKey,JSON.stringify(f)])
    await page.reload()
    await click('Pokračovat')
    await page.getByText('Kolo 9 · 6 z 8',{exact:true}).waitFor()
    assert.match(await page.locator('.countdown').innerText(),/:/)
    await click('Pozastavit')
    await click('Uložit a odejít')
    const before=await raw(page)
    release=build
    assert.equal(await update(),'installed')
    const stale=page
    page=await ctx.newPage()
    await page.goto(url+'aktualizace.html')
    await page.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration()).waiting)
    assert.equal(await raw(page),before)
    await click('Pokračovat')
    await page.getByText('Kód k trezoru',{exact:true}).waitFor()
    assert.equal(await page.locator('.countdown').innerText(),'0 / 18')
    const current=await kid()
    assert.equal(current.xp,318)
    assert.equal(current.fish,17)
    assert.equal(current.current.counts.en,69)
    assert.equal(current.current.stage,1)
    assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.before-update'),storageKey),before)
    await ctx.setOffline(true)
    await page.goto(url)
    assert.equal(await page.locator('meta[name=akademie-build]').getAttribute('content'),build)
    await click('Pokračovat')
    await click('Začít trénink')
    await page.locator('.choice').first().waitFor()
    assert.equal((await kid()).current.task.ref.subject,'math')
    assert.deepEqual(errors,[])
    console.log('Timed round 9 question 6 reproduced, update with old tab open, math immediately, offline reopen, XP + fish intact')
    await stale.close()
  }else{
  await click('Změnit agenta')
  await page.locator('.chooseAgent').last().tap()
  await click('Spustit misi')
  await click('Začít trénink')
  await click('Pozastavit')
  await click('Uložit a odejít')
  await click('Změnit agenta')
  await page.locator('.chooseAgent').first().tap()
  await click('Spustit misi')
  await click('Začít trénink')
  await page.locator('.choice').nth((await kid()).current.task.q.correct).tap()
  await click('Další')
  await click('Nápověda')
  await click('Pozastavit')
  const original=await raw(page)
  assert.ok((await kid()).xp>0)
  assert.ok(JSON.parse(original).kids[1].current.task)
  release=build
  if(activeWorker){
    assert.equal(await update(),'installed')
    assert.equal(await page.locator('meta[name=akademie-build]').getAttribute('content'),previous)
    assert.equal(await raw(page),original)
    await page.close()
    page=await ctx.newPage()
    await page.goto(url)
    assert.equal(await page.locator('meta[name=akademie-build]').getAttribute('content'),build)
    console.log('Real active release upgraded',previous,'to',build)
  }else await page.reload()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000})
  assert.equal(await raw(page),original)
  assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.before-update'),storageKey),original)
  await verifyAudio(page)
  console.log('Both profiles and exact v1 progress retained, recording matches including byte ranges')
  await click('Pokračovat')
  const task=(await kid()).current.task
  await page.locator('.choice').first().waitFor()
  assert.equal(await page.locator('.feedback p[lang=en]').innerText(),englishHelp(task.q,task.ref).hint)
  assert.equal(await page.locator('.feedback .inlineVoice').count(),0)
  assert.equal(await page.locator('.feedback .clueStage > svg').count(),1)
  await page.evaluate(()=>window.sessionMarker='in progress')
  release='broken'
  assert.equal(await update(),'redundant')
  assert.deepEqual((await kid()).current.task,task)
  await verifyAudio(page)
  console.log('Interrupted download left the active session and cache usable')
  release='next'
  assert.equal(await update(),'installed')
  assert.equal(await page.evaluate(()=>window.sessionMarker),'in progress')
  assert.deepEqual((await kid()).current.task,task)
  await page.locator('.choice').nth(task.q.correct).tap()
  await click('Další')
  await click('Pozastavit')
  await click('Uložit a odejít')
  const final=await raw(page)
  await settings(page)
  await page.getByText(/Aktualizace je stažená/).waitFor()
  const download=page.waitForEvent('download')
  await click('Stáhnout stav před aktualizací')
  assert.deepEqual(JSON.parse(readFileSync(await (await download).path(),'utf8')),JSON.parse(original))
  assert.equal(await raw(page),final)
  const another=await ctx.newPage()
  await another.goto(url)
  assert.equal(await another.locator('meta[name=akademie-build]').getAttribute('content'),build)
  await another.close()
  await page.close()
  console.log('Background update waited for both tabs, answers continued saving')
  await ctx.setOffline(true)
  const next=await ctx.newPage()
  await next.addInitScript(()=>{
    window.played=[]
    window.Audio=class extends window.Audio {
      constructor(src){
        super(src)
        this.addEventListener('playing',()=>window.played.push(new URL(this.src).pathname))
      }
    }
  })
  await next.goto(url)
  await next.getByText('Pokračovat',{exact:true}).waitFor()
  assert.equal(await next.locator('meta[name=akademie-build]').getAttribute('content'),'next')
  assert.equal(await raw(next),final)
  assert.equal(await next.evaluate(k=>localStorage.getItem(k+'.before-update'),storageKey),final)
  await verifyAudio(next)
  const bonus=await ctx.newPage()
  await bonus.setViewportSize({width:1180,height:820})
  await bonus.goto(url+'loupez/index.html')
  await bonus.locator('#start').waitFor()
  await bonus.close()
  await next.evaluate(k=>localStorage.setItem(k,'broken'),storageKey)
  await next.reload()
  await next.getByText(/obnovit z automatické zálohy/).waitFor()
  assert.equal(await raw(next),final)
  await next.getByText('Pokračovat',{exact:true}).tap()
  await next.locator('.choice').first().waitFor()
  assert.deepEqual(JSON.parse(await raw(next)).kids[0].current.task,JSON.parse(final).kids[0].current.task)
  const q=JSON.parse(final).kids[0].current.task.q
  await next.locator('.choice').nth(q.correct).tap()
  // Count only the explanation, excluding the automatic assignment on resume.
  await next.evaluate(()=>window.played=[])
  await next.getByLabel('Přečíst vysvětlení').tap()
  await next.waitForFunction(()=>window.played.length>=2)
  assert.deepEqual(await next.evaluate(()=>window.played.slice(-2).map(p=>p.split('/')[2])),['en','cs'])
  assert.deepEqual(errors,[])
  console.log('New release launched offline, exact task, voices and automatic recovery OK')
  }
} finally {await browser.close();server.close()}
