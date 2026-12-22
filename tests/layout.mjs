import {webkit,chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results',{recursive:true})
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const engine=process.env.WEBKIT?webkit:chromium
const browser=await engine.launch({...(engine===chromium?{channel:'chrome'}:{executablePath:process.env.WEBKIT_PATH}),headless:true})
const page=await browser.newPage({viewport:{width:768,height:1024},hasTouch:true})
page.setDefaultTimeout(4500)
page.on('pageerror',err=>console.error(err.message))
try{
 await page.goto(url)
 await page.locator('h1').waitFor()
 const widths=[320,375,430,741,768,820,912,1024,1280,1440]
 async function check(name){
   for(const width of widths){
     await page.setViewportSize({width,height:920})
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
     assert.equal(overflow,0,'overflow '+width+' '+name)
     if([320,768,912].includes(width))await page.screenshot({path:'test-results/'+name+width+'.png',fullPage:true})
   }
 }
 await check('mapa')
 await page.locator('.navTab').nth(1).click()
 await check('obchod')
 await page.locator('.parents').click()
 await check('rodice')
 await page.locator('.navTab').first().click()
 await page.getByText('Spustit misi',{exact:true}).click()
 await check('intro')
 await page.getByText('Začít trénink',{exact:true}).click()
 await check('otazka')
 console.log(engine.name(),'layout OK at',widths)
}finally{await browser.close()}
