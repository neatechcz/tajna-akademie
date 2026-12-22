import {family,start,record,buy} from '../src/progress.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('medals remain earned after a mistake and collecting belongs to the individual agent',()=>{
 const f=family(), [a,b]=f.kids
 start(a,0)
 for(let i=0;i<50;i++) record(a,{skill:'Pokyny',word:'fish'},true)
 record(a,{skill:'Pokyny',word:'fish'},false)
 assert.equal(a.words.fish.mastered,true)
 assert.equal(a.earned,10)
 assert.equal(b.earned,0)
 assert.ok(buy(f,0,'toy',8))
 assert.equal(a.earned,10)
})
