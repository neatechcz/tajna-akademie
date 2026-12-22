import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('test-results',{recursive:true})
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const browser=await chromium.launch({channel:process.env.CHROME||'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1366,height:840}})
page.setDefaultTimeout(4000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
const snap=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'test-results/'+name+'.png',fullPage:true,animations:'disabled'})}
const btn=name=>page.getByRole('button',{name,exact:true}).first()
const click=async name=>btn(name).click()
try{
 await page.goto(url)
 await page.locator('h1').waitFor()
 await snap('mise')
 assert.equal(await page.locator('.missionCard').count(),6)
 for(let i=5;i>=0;i--){
  await page.locator('.missionCard').nth(i).click()
  assert.match(await page.locator('h1').innerText(),/^[A-ZČŘŠŽĚ]/)
 }
 await click('Změnit agenta');await page.locator('.chooseAgent').last().click()
 assert.match(await page.locator('.agent').innerText(),/3\. třída/)
 await click('Pro rodiče');await snap('rodice')
 await page.locator('.navTab').first().click()
 await click('Spustit misi')
 await click('Začít trénink')
 await page.locator('.choice').first().waitFor()
 await snap('ukol')
 await click('Nápověda')
 await page.locator('.choice').first().click()
 await click('Pozastavit')
 await click('Uložit a odejít')
 await page.reload()
 await click('Pokračovat')
 await page.locator('.choice').first().waitFor()
 await click('Pozastavit')
 await click('Uložit a odejít')
 await page.locator('.navTab').nth(1).click()
 await snap('iglu')
 await page.locator('.navTab').nth(2).click()
 await snap('denik')
 await page.locator('.navTab').first().click()
 await page.setViewportSize({width:390,height:844})
 await snap('mobil')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await click('Pokračovat')
 await snap('mobil-ukol')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('Six cards, profile, parent, lesson, pause, persistence, base, notebook, mobile OK')
}finally{console.log(errors);await browser.close()}
