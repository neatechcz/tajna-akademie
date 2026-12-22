import test from 'node:test'
import assert from 'node:assert/strict'
import {escapeRound,step,patrol,walls} from '../src/escape.js'

for(const round of [0,1,2])test('board '+round+' has a return route without collisions',()=>{
 const queue=[[escapeRound(round),'']]
 const seen=new Set()
 let path=null
 while(queue.length && !path){
   const [state,moves]=queue.shift()
   const key=[state.player,state.turn%patrol.length,state.loot].join()
   if(seen.has(key))continue
   seen.add(key)
   for(let dir=0;dir<4;dir++){
     const next=step(state,dir)
     if(next.alert)continue
     if(next.round>round){path=moves+dir;break}
     queue.push([next,moves+dir])
   }
 }
 assert.ok(path,'No path through '+walls[round])
 assert.ok(path.length<=38,path)
 console.log('Round',round,'solution',path)
})
