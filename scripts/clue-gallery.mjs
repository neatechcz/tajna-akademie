import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {lessons,clues} from '../src/content.js'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
const {scenes,Scenery,frameFor}=await server.ssrLoadModule('/src/clue-art.jsx')
const css=readFileSync('src/visual-clue.css','utf8')
const rows=lessons.map(({title,words},i)=>{
 const cards=words.map(({en})=>{
    const [place,description,draw]=scenes[en]
    const svg=React.createElement('svg',{viewBox:'0 0 160 104',strokeLinecap:'round',strokeLinejoin:'round',role:'img','aria-label':description},
       React.createElement(Scenery,{place,id:'s'+en}),draw('s'+en))
    return '<button data-word="'+en+'" data-zoom="'+frameFor(en,true)+'" lang="en">'+renderToStaticMarkup(svg)+'<b>'+en+'</b><span>'+clues[en][1]+'</span></button>'
  })
  return '<h2><i>0'+(i+1)+'</i> '+title+'</h2><section>'+cards.join('')+'</section>'
})
const path='docs/animovane-napovedy.html'
writeFileSync(path,`<!doctype html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Anglické nápovědy · Tajná akademie</title>
<style>${css}
*{box-sizing:border-box}body{margin:0 auto;padding:30px 20px 72px;background:#0d1832;color:#fff;font:17px/1.35 system-ui,sans-serif;max-width:1070px}
header{color:#68e9d8;font-weight:850}h1{font-size:clamp(28px,5vw,48px);letter-spacing:-.04em;margin:8px 0}
p{margin:0;color:#d4e4ff}nav{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:22px}
select,label{display:flex;gap:9px;align-items:center;background:#192b50;border-radius:12px;border:1px solid #3b5682;color:#fff;font:inherit;padding:10px}
input{accent-color:#68e9d8;width:18px;height:18px}h2{font-size:22px;margin:36px 0 15px}i{color:#ffcf61;font-style:normal;margin-right:8px}
section{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}button{padding:9px 9px 15px;display:flex;flex-direction:column;align-items:flex-start;gap:7px;cursor:pointer;background:#192b50;color:white;text-align:left;border:1px solid #3b5682;border-radius:20px;font:inherit}
button:hover,button:focus-visible{background:#203963;border-color:#68e9d8}svg{display:block;width:100%;border-radius:13px}b,span{margin:0 6px}b{color:#68e9d8;font-size:21px}span{font-size:16px}
button:not(.play) .clueMotion{animation:none}
@media(max-width:750px){section{grid-template-columns:1fr 1fr;gap:9px}body{padding:18px 10px 60px}span{font-size:15px}button{padding:7px 7px 12px}}
</style><header>Tajná akademie</header><h1>Anglické nápovědy</h1><p>Klepni na obrázek a sleduj, co se stane. Tady můžeš vyzkoušet všech 48 slov bez změny výsledků dětí.</p>
<nav><select aria-label="Třída" id="grade"><option value="0">1. třída</option><option value="1">3. třída</option></select>
<select aria-label="Obtížnost" id="level"><option value="0">Lehká</option><option selected value="1">Střední</option><option value="2">Těžká</option></select>
<label><input id="zoom" type="checkbox">Jen detail</label></nav>
${rows.join('')}
<script>
const clues=${JSON.stringify(clues)}
const cards=document.querySelectorAll('button')
function play(btn){btn.classList.remove('play');void btn.offsetWidth;btn.classList.add('play')}
cards.forEach(btn=>btn.addEventListener('click',()=>play(btn)))
document.querySelector('nav').onchange=()=>{
 const index=Number(document.querySelector('#grade').value)+Number(document.querySelector('#level').value)
 cards.forEach(btn=>{
  btn.querySelector('span').textContent=clues[btn.dataset.word][index]
  btn.querySelector('svg').setAttribute('viewBox',document.querySelector('#zoom').checked?btn.dataset.zoom:'0 0 160 104')
 })
}
play(cards[0])
</script></html>`)
await server.close()
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage()
await page.goto(pathToFileURL(resolve(path)).href)
assert.equal(await page.locator('button').count(),48)
await page.locator('#grade').selectOption('1');await page.locator('#level').selectOption('2')
await page.locator('#zoom').check()
await page.locator('button[data-word=key]').click()
assert.equal(await page.locator('button[data-word=key] span').innerText(),clues.key[3])
assert.ok(await page.locator('button[data-word=key]').evaluate(btn=>btn.getAnimations({subtree:true}).length>0))
await page.setViewportSize({width:360,height:720})
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
console.log('Interactive gallery OK')
await browser.close()
