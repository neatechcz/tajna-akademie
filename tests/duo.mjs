import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results',{recursive:true})
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const browser=await chromium.launch({channel:process.env.CHROME||'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1024,height:810}})
page.setDefaultTimeout(3800)
await page.context().addInitScript(()=>{
 if(!location.pathname.includes('/loupez/'))return
 Object.defineProperty(globalThis,'Sardinka',{
   configurable:true,
   set(rules){
     const tick=rules.tick
     rules.tick=(state,dt,controls)=>{
       tick(state,dt,controls)
       globalThis.testPlayers=state.players.map(({x,y})=>({x,y}))
       globalThis.testControls=controls
     }
     Object.defineProperty(globalThis,'Sardinka',{value:rules})
   }
 })
})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
try{
 await page.goto(url)
 await page.locator('.navTab').nth(1).click()
 await page.getByText('Společná příprava',{exact:true}).click()
 for(let n=0;n<2;n++){
   const choices=page.locator('dialog .choice')
   await choices.first().waitFor()
   if(!n)await page.screenshot({path:'test-results/dvojice.png'})
   for(let i=0;i<await choices.count();i++){
     await choices.nth(i).click()
     if(await page.locator('dialog .right').count())break
     assert.equal(await page.locator('dialog .clueStage').count(),n===0?1:0)
   }
   await page.locator('dialog .primary').click()
 }
 const coop=page.waitForEvent('popup')
 await page.locator('dialog a').click()
 const child=await coop
 child.on('pageerror',e=>errors.push(e.message))
 await child.locator('#start').click()
 await child.locator('#board').waitFor()
 await child.waitForFunction(()=>window.testPlayers)
 const start=await child.evaluate(()=>window.testPlayers[0].x)
 await child.keyboard.down('d')
 await child.keyboard.down('ArrowDown')
 await child.waitForFunction(x=>window.testPlayers[0].x>x+5&&window.testControls[1][1]===1,start)
 await child.keyboard.up('d')
 await child.keyboard.up('ArrowDown')
 await child.waitForFunction(()=>window.testControls.every(control=>control.every(value=>value===0)))
 const beforeLogicalKey=await child.evaluate(()=>window.testPlayers[0].x)
 await child.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'d',code:'Unidentified'})))
 await child.waitForFunction(x=>window.testPlayers[0].x>x+5,beforeLogicalKey,{timeout:1500})
 await child.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keyup',{key:'d',code:'Unidentified'})))
 await child.waitForFunction(()=>window.testControls[0][0]===0)
 await child.keyboard.down('f')
 await child.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 assert.equal(await child.evaluate(()=>window.testControls[0][0]),0)
 await child.keyboard.up('f')
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('sardinka.akademie.v1')))
 assert.deepEqual(data.kids.map(k=>[k.current,k.earned]),[[null,1],[null,1]])
 assert.deepEqual(errors,[])
 console.log('Both roles earn exactly one sardine, can start the original game and use D to move right')
}finally{await browser.close()}
