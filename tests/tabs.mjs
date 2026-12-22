import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const ctx=await browser.newContext()
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const a=await ctx.newPage(),b=await ctx.newPage()
ctx.setDefaultTimeout(3500)
try{
 await a.goto(url)
 await b.goto(url)
 await b.getByText('Spustit misi',{exact:true}).click()
 await a.getByText('Načíst aktuální postup',{exact:true}).click()
 await a.getByText('Pokračovat',{exact:true}).waitFor()
 await a.locator('.navTab').nth(1).click()
 await a.getByText('Pustit hudbu').click()
 await a.getByLabel('Vypnout zvuk').click()
 assert.ok(await a.evaluate(()=>!document.querySelector('audio')||document.querySelector('audio').muted))
 console.log('Concurrent tab does not overwrite the saved lesson and sound control also mutes music')
}finally{await browser.close()}
