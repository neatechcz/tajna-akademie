// Run from the game checkout after building. The Sites repo holds the publishable
// Worker, migration history and static assets only. Preserve old hashed bundles.
import {readFileSync,writeFileSync,mkdirSync,cpSync,renameSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const root='.sites/tajna-akademie'
const manifest=join(root,'.openai/hosting.json')
const config=JSON.parse(readFileSync(manifest,'utf8'))
assert.equal(config.project_id,'appgprj_6b2a4ae754408191b7aa4fa0b4d1d1f8')
assert.ok(!config.d1||config.d1==='DB')
const dist=join(root,'dist'),client=join(dist,'client')
const html=readFileSync('dist/index.html','utf8')
assert.ok(html.includes('akademie-build'))
const game=readFileSync('dist/loupez/index.html','utf8')
if(config.static){
  assert.equal(config.static.directory,'dist')
  assert.ok(!existsSync(client))
  const old=join(root,'static-before-worker')
  renameSync(dist,old)
  mkdirSync(dist)
  renameSync(old,client)
  delete config.static
}
config.d1='DB'
writeFileSync(manifest,JSON.stringify(config,null,2)+'\n')
cpSync('dist',client,{recursive:true})
mkdirSync(join(dist,'server'),{recursive:true})
// Keep directory navigations usable when a platform forwards them to the
// Worker instead of resolving the static index automatically.
const worker=readFileSync('server/index.js','utf8')
const fallback=[
  '    const pages='+JSON.stringify({'/':html,'/index.html':html,'/aktualizace':html,'/aktualizace.html':html,'/loupez/':game,'/loupez/index.html':game}),
  "    if(Object.hasOwn(pages,path))return new Response(pages[path],{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}})",
].join('\n')
const out=worker.replace("    return new Response('Not found'",m=>fallback+'\n'+m)
assert.notEqual(out,worker)
writeFileSync(join(dist,'server/index.js'),out)
cpSync('drizzle',join(root,'drizzle'),{recursive:true})
