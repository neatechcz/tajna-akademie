import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'
import {readFileSync,mkdirSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
import {lessons} from '../src/content.js'
import {question} from '../src/questions.js'
import assert from 'node:assert/strict'
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
const page=await browser.newPage({viewport:{width:1376,height:1040}})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
const words=lessons.flatMap(l=>l.words.map(w=>w.en))
mkdirSync('test-results/scenes',{recursive:true})
try{
  const {scenes,Scenery,frameFor}=await server.ssrLoadModule('/src/clue-art.jsx')
  assert.deepEqual(Object.keys(scenes).sort(),[...words].sort())
  const rows=words.map((word,i)=>{
    const [place,description,draw]=scenes[word]
    const svg=React.createElement('svg',{viewBox:'0 0 160 104',strokeLinecap:'round',strokeLinejoin:'round',role:'img','aria-label':description},
       React.createElement(Scenery,{place,id:'s'+i}),draw('s'+i))
    return '<div>'+renderToStaticMarkup(svg)+'<b>'+word+'</b></div>'
  })
  const css=readFileSync('src/visual-clue.css','utf8')
  await page.setContent('<style>'+css+'body{display:grid;grid-template-columns:repeat(8,160px);gap:10px;background:#102141;color:white;text-align:center;font:16px sans-serif}svg{display:block;width:160px;border-radius:12px}b{display:block;padding:4px}</style>'+rows.join(''))
  assert.deepEqual(errors,[])
  const check=await page.evaluate(()=>{
    const all=[...document.querySelectorAll('svg')]
    return all.map(svg=>svg.getAnimations({subtree:true}).length)
  })
  assert.ok(check.length===48&&check.every(n=>n>0))
  const frame=async t=>page.evaluate(t=>{
    for(const a of document.getAnimations()){a.pause();a.currentTime=t}
    return [...document.querySelectorAll('svg')].map(svg=>[...svg.querySelectorAll('.clueMotion')].map(g=>getComputedStyle(g).transform).join(','))
  },t)
  const before=await frame(0)
  const during=await frame(740)
  assert.deepEqual(words.filter((_,i)=>before[i]===during[i]),[])
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
  await page.screenshot({path:'test-results/scenes/all-'+engine.name()+'.png',fullPage:true})
  const details=words.map(w=>frameFor(w,true))
  await page.evaluate(boxes=>document.querySelectorAll('svg').forEach((el,i)=>el.setAttribute('viewBox',boxes[i])),details)
  await page.screenshot({path:'test-results/scenes/details-'+engine.name()+'.png',fullPage:true})
  const {VisualClue}=await server.ssrLoadModule('/src/visual-clue.jsx')
  for(const grade of [1,3])for(const lesson of lessons.keys())for(const level of [1,2,3])for(let index=0;index<16;index++){
    const settings={grade,level,lesson,index,subject:'en',seed:2026}
    const q=question(settings)
    const html=renderToStaticMarkup(React.createElement(VisualClue,{q,settings,misses:index%3}))
    assert.ok(html.includes('aria-label="'+scenes[q.word][1]+'"'))
    assert.ok(html.includes(q.hint)||index%3===2)
  }
  console.log(engine.name(),'48/48 distinct drawings, 48/48 animated, reduced motion static, 576 visual clues matched their target')
}finally{await browser.close();await server.close()}
