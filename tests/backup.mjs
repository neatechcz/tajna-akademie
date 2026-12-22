import {settings} from './settings.mjs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const url=process.env.URL||pathToFileURL(resolve('dist/index.html')).href
const a=await browser.newPage(),b=await browser.newPage()
for(const p of [a,b])p.setDefaultTimeout(4000)
try{
 await a.goto(url)
 await settings(a)
 const name=a.getByLabel('Jméno agenta')
 await name.fill('Mika')
 await name.blur()
 const download=a.waitForEvent('download')
 await a.getByText('Uložit zálohu',{exact:true}).click()
 const data=await download
 const file=await data.path()
 const snapshot=JSON.parse(readFileSync(file,'utf8'))
 assert.equal(snapshot.kids[0].name,'Mika')
 await b.goto(url)
 await settings(b)
 const input=b.locator('input[type=file]')
 await input.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await b.getByRole('alert').waitFor()
 await input.setInputFiles({name:'academie.json',mimeType:'application/json',buffer:readFileSync(file)})
 await b.getByText('Obnovit obě děti',{exact:true}).click()
 await b.locator('.agent').waitFor()
 assert.match(await b.locator('.agent').innerText(),/Mika/)
 console.log('Backup, invalid file handling, confirmed import across independent browser profiles OK')
}finally{await browser.close()}
