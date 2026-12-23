import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,stat,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {family} from '../src/progress.js'
import {newCode,vault} from '../src/vault.js'
import {download,pairing,summary,archive} from '../scripts/results.mjs'

test('results read and archive an authenticated snapshot without credentials',async t=>{
  const code=newCode(),snapshot=family()
  snapshot.kids[0].skills.test={subject:'math',right:7,total:9}
  let row
  const writer=await vault(code,async(_,init)=>{
    row={rev:1,stamp:Date.now(),data:JSON.parse(init.body).data}
    return Response.json(row)
  })
  await writer.save(0,snapshot,newCode())
  const transport=async(url,init)=>{
    assert.equal(url,'https://tajna-akademie.soukupvaclav.chatgpt.site/api/progress')
    assert.equal(JSON.parse(init.body).mode,'read')
    assert.ok(!init.body.includes(code))
    return Response.json(row)
  }
  await assert.rejects(download(newCode(),transport),/invalid/)
  const result=await download(code,transport)
  assert.deepEqual(result,{snapshot,rev:1,stamp:row.stamp})
  assert.match(summary(result),/9 úloh, z toho 7 samostatně/)
  const root=await mkdtemp(join(tmpdir(),'results-'))
  t.after(()=>rm(root,{recursive:true}))
  const file=await archive(result,'rodina',root)
  assert.equal(await archive(result,'rodina',root),file)
  assert.deepEqual(JSON.parse(await readFile(file)),snapshot)
  assert.equal((await stat(file)).mode&0o777,0o600)
})
test('pairing requires local origin, valid code and explicit confirmation',async t=>{
  let stored
  const code=newCode()
  const s=pairing({save:value=>{stored=value}},async value=>{
    if(value!==code)throw Error('missing')
    return {snapshot:family(),rev:2,stamp:Date.now()}
  })
  await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
  t.after(()=>s.close())
  const url='http://127.0.0.1:'+s.address().port
  const html=await (await fetch(url)).text()
  const nonce=html.match(/name="nonce" value="([^"]+)"/)[1]
  const post=(params,origin=url)=>fetch(url,{method:'POST',headers:{origin,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({nonce,...params})})
  assert.equal((await post({code},'https://example.org')).status,403)
  assert.equal((await post({nonce:'wrong',code})).status,403)
  assert.match(await (await post({code:newCode()})).text(),/nepodařilo/)
  const preview=await (await post({code})).text()
  assert.ok(!preview.includes(code))
  assert.equal(stored,undefined)
  const confirm=preview.match(/name="confirm" value="([^"]+)"/)[1]
  assert.match(await (await post({confirm})).text(),/Propojeno/)
  assert.equal(stored,code)
})

import {sync} from '../scripts/auto-results.mjs'
test('automatic archive skips duplicate versions and preserves the last good copy on failure',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'auto-results-'))
  t.after(()=>rm(dir,{recursive:true}))
  const code=newCode()
  const keys={read:()=>code}
  const load=async()=>({stamp:100,rev:4,snapshot:family()})
  const initial=await sync(dir,{read(){throw Error()}},load)
  assert.equal(initial.status,'keychain')
  assert.equal(initial.last,null)
  const first=await sync(dir,keys,load)
  assert.equal(first.status,'ok')
  assert.deepEqual((await sync(dir,keys,load)).last,first.last)
  const second=await sync(dir,keys,async()=>({stamp:200,rev:5,snapshot:family()}))
  assert.notEqual(first.last.file,second.last.file)
  assert.deepEqual(JSON.parse(await readFile(first.last.file)),family())
  const failed=await sync(dir,keys,async()=>{throw Error(code)})
  assert.equal(failed.status,'server')
  assert.deepEqual(failed.last,second.last)
  assert.ok(!(await readFile(join(dir,'stav.json'),'utf8')).includes(code))
})
