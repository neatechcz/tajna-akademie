import {duration, subjects,subject} from './progress.js'
import {lessons} from './content.js'

const check=v=>{if(!v)throw Error('Neplatný soubor zálohy')}
const integer=n=>Number.isSafeInteger(n)&&n>=0
const lesson=n=>integer(n)&&n<lessons.length
function checkSession(c){
  check(lesson(c.lesson)&&integer(c.elapsed)&&c.elapsed<duration&&integer(c.seed))
  check(c.parts.length>=2&&c.parts.at(-1).id==='escape'&&c.parts.at(-1).seconds===180)
  check(c.parts.slice(0,-1).every(p=>subjects.includes(p.id)&&integer(p.seconds)&&p.seconds>0))
  check(c.parts.reduce((n,p)=>n+p.seconds,0)===duration)
  check(subjects.every(s=>integer(c.counts[s]))&&[c.total,c.right,c.fish].every(integer))
  if(c.intro)return
  const s=subject({current:c})
  const m=c.minigame
  if(s==='escape')check(integer(m.player)&&m.player<35&&integer(m.round)&&integer(m.turn))
  else if(m) {
    check(s==='en'&&Array.isArray(m.solved)&&m.order.length===4&&m.words.length===4)
    check(m.order.every(i=>typeof m.words[i].en==='string'&&typeof m.words[i].emoji==='string'))
  }else{
    const {q,ref,tried}=c.task
    check(s===ref.subject&&lesson(ref.lesson)&&Array.isArray(tried)&&integer(q.correct)&&q.correct<q.choices.length)
    check(q.choices.every(v=>typeof v==='string'))
    check([q.prompt,q.explain,q.skill,q.hint].every(v=>typeof v==='string'))
    check(!q.text||typeof q.text==='string')
  }
}
export function parseBackup(text){
  const f=JSON.parse(text)
  check(f?.version===1&&[0,1].includes(f.active)&&typeof f.sound==='boolean'&&Array.isArray(f.decor))
  check(Array.isArray(f.kids)&&f.kids.length===2)
  f.kids.forEach((k,i)=>{
    check(k.grade===(i?3:1)&&typeof k.name==='string'&&k.name.length<=20&&integer(k.xp)&&integer(k.fish))
    check(k.assigned===null||lesson(k.assigned))
    check(subjects.some(s=>k.enabled[s])&&subjects.every(s=>[1,2,3].includes(k.auto[s])&&[0,1,2,3].includes(k.manual[s])&&Number.isInteger(k.runs[s])))
    check(Array.isArray(k.history)&&k.history.every(d=>['day','seconds','total','right','completed','newWords'].every(key=>integer(d[key]))))
    check(Array.isArray(k.pending)&&k.pending.every(p=>subjects.includes(p.subject)&&lesson(p.ref.lesson)&&integer(p.ref.index)&&[1,2,3].includes(p.ref.level)))
    check(Object.values(k.done).every(integer))
    check([k.words,k.skills].every(group=>Object.values(group).every(v=>integer(v.total)&&integer(v.right))))
    if(k.current)checkSession(k.current)
    for(const c of Object.values(k.saved))checkSession(c)
  })
  return f
}
