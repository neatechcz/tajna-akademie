import {englishDeck,question} from './questions.js'
import {lessons} from './content.js'
import {level,review,subject} from './progress.js'

// A new mission always starts in its own vocabulary. The current deck already
// revisits each target, so only interleave overdue words from other missions.
export function freshTask(k){
  const c=k.current, s=subject(k), count=c.counts[s]
  const index=c.fresh?.[s]??0
  const canReview=s==='en'
    ? index>=lessons[c.lesson].words.length && count%6===0
    : count>=3 && count%3===0
  // Keep the exact calculation/story for later instead of silently changing its
  // numbers or reading level when a child is currently practising an easier skill.
  const old=canReview?review(k,Date.now(),item=>s==='en'
    ? item.ref.lesson!==c.lesson
    : item.ref.level===level(k,s)):null
  const ref=old ? {...old.ref} : {grade:k.grade,seed:c.seed,lesson:c.lesson,subject:s,level:level(k,s),index}
  if(old&&s==='en'){
    ref.level=level(k,s)
    ref.reviewWord=old.word
    ref.grade=k.grade
  }
  return {ref,q:question(ref),repeat:!!old,tried:[],assisted:false,solved:false}
}

export function roundComplete(c){
  const n=c.counts.en
  return !!n&&n%lessons[c.lesson].words.length===0
}

export function roundLabel(c){
  const index=Math.max(0,c.counts.en-Number(!!c.task.solved))
  const n=lessons[c.lesson].words.length
  return 'Kolo '+(1+Math.floor(index/n))+' · '+(1+index%n)+' z '+n
}

export function pairs(k){
  const c=k.current
  const n=lessons[c.lesson].words.length
  // Reviews use a slot without consuming a word from the lesson deck.
  const cursor=c.fresh?.en??c.counts.en
  const nearby=new Set()
  for(let i=Math.max(0,cursor-2);i<=cursor;i++){
    nearby.add(englishDeck(c.lesson,c.seed,Math.floor(i/n))[i%n].en)
  }
  const pool=lessons[c.lesson].words.filter(w=>!nearby.has(w.en))
  const shuffle=items=>{
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[items[i],items[j]]=[items[j],items[i]]
    }
    return items
  }
  const words=shuffle(pool).slice(0,4)
  const order=shuffle([0,1,2,3])
  if(order.every((val,i)=>val===i))order.push(order.shift())
  return {words,order,solved:[],selected:null,miss:null}
}
