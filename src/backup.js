import {duration,subjects,storedStage} from './progress.js'
import {logLimit} from './answer-log.js'
import {lessons} from './content.js'

const check=v=>{if(!v)throw Error('Neplatný soubor zálohy')}
const integer=n=>Number.isSafeInteger(n)&&n>=0
const lesson=n=>integer(n)&&n<lessons.length
const word=(l,en)=>lessons[l].words.some(w=>w.en===en)
const text=s=>typeof s==='string'&&s.trim().length>0
const position=(i,n)=>integer(i)&&i<n
const unique=arr=>Array.isArray(arr)&&new Set(arr).size===arr.length

function checkRef(ref,s,grade){
  check(subjects.includes(s)&&ref.subject===s&&ref.grade===grade)
  check(lesson(ref.lesson)&&integer(ref.index)&&integer(ref.seed)&&[1,2,3].includes(ref.level))
  if(ref.reviewWord!=null)check(s==='en'&&word(ref.lesson,ref.reviewWord))
}

function checkMemory(m){
  check(Array.isArray(m.words)&&m.words.length===4)
  check(m.words.every(w=>text(w.en)&&text(w.emoji)))
  check(unique(m.words.map(w=>w.en))&&unique(m.words.map(w=>w.emoji)))
  check(unique(m.order)&&m.order.length===4&&m.order.every(i=>position(i,4)))
  check(unique(m.solved)&&m.solved.every(i=>position(i,4)))
  for(const i of [m.selected,m.miss])if(i!=null)check(position(i,4)&&!m.solved.includes(i))
}

function checkParts(c){
  check(Array.isArray(c.parts)&&c.parts.length>=2)
  check(c.parts.at(-1).id==='escape')
  check(unique(c.parts.map(p=>p.id)))
  check(c.parts.slice(0,-1).every(p=>subjects.includes(p.id)))
  if(c.parts[0].goal!=null){
    check(c.parts.every(p=>integer(p.goal)&&p.goal>0))
    if(c.lesson!=null)check(position(c.stage,c.parts.length))
  }else{
    check(c.stage==null&&c.parts.at(-1).seconds===180)
    check(c.parts.every(p=>integer(p.seconds)&&p.seconds>0)&&c.parts.reduce((n,p)=>n+p.seconds,0)===duration)
    if(c.lesson!=null)check(c.elapsed<duration)
  }
  check(subjects.every(s=>integer(c.counts[s])))
}

function checkSession(c,grade){
  check(lesson(c.lesson)&&integer(c.elapsed)&&integer(c.seed))
  check(typeof c.intro==='boolean'&&[c.total,c.right,c.fish].every(integer))
  checkParts(c)
  if(c.fresh!=null)check(subjects.every(s=>integer(c.fresh[s])&&c.fresh[s]<=c.counts[s]))
  if(c.intro)return
  const s=c.parts[storedStage(c)].id
  const m=c.minigame
  if(s==='escape')check(position(m.player,35)&&integer(m.round)&&integer(m.turn))
  else if(m) {
    check(s==='en')
    checkMemory(m)
  }else checkTask(c.task,s,grade)
}

function checkTask(task,s,grade){
  const {q,ref,tried,solved}=task
  checkRef(ref,s,grade)
  check(unique(q.choices)&&q.choices.length>=3&&q.choices.every(text)&&position(q.correct,q.choices.length))
  // An incorrect attempt disables a button. It must never disable the right one.
  check(unique(tried)&&tried.every(i=>position(i,q.choices.length)&&i!==q.correct))
  check(solved==null||typeof solved==='boolean')
  check([q.prompt,q.explain,q.skill,q.hint].every(text))
  check(q.text==null||text(q.text))
  check(q.example==null||text(q.example))
  if(s==='en')check(text(q.audio)&&word(ref.lesson,q.word))
  if(task.started!=null)check(integer(task.started))
  if(task.hintUsed!=null)check(typeof task.hintUsed==='boolean')
}

function checkLearning(k){
  if(k.answers!=null){
    check(Array.isArray(k.answers)&&k.answers.length<=logLimit)
    for(const a of k.answers){
      check(integer(a.at)&&a.at<=8640000000000000&&lesson(a.lesson)&&subjects.includes(a.subject))
      check([1,2,3].includes(a.level)&&[a.skill,a.prompt,a.answer].every(text))
      check(unique(a.wrong)&&a.wrong.every(text)&&!a.wrong.includes(a.answer))
      if(a.options!=null)check(unique(a.options)&&a.options.every(text)&&a.options.includes(a.answer))
      check([a.hint,a.repeat].every(v=>typeof v==='boolean'))
      check(a.unfinished==null||typeof a.unfinished==='boolean')
      check([a.text,a.audio,a.word].every(v=>v==null||text(v)))
      check(a.from==null||lesson(a.from))
      if(a.subject==='en')check(word(a.from??a.lesson,a.word))
      if(a.seconds!=null)check(integer(a.seconds))
    }
  }
}

export function parseBackup(raw){
  const f=JSON.parse(raw)
  check(f?.version===1&&[0,1].includes(f.active)&&typeof f.sound==='boolean'&&Array.isArray(f.decor))
  check(Array.isArray(f.kids)&&f.kids.length===2)
  f.kids.forEach((k,i)=>{
    check(k.grade===(i?3:1)&&text(k.name)&&k.name.length<=20&&integer(k.xp)&&integer(k.fish))
    check(k.assigned===null||lesson(k.assigned))
    check(subjects.some(s=>k.enabled[s])&&subjects.every(s=>typeof k.enabled[s]==='boolean'&&[1,2,3].includes(k.auto[s])&&[0,1,2,3].includes(k.manual[s])&&Number.isInteger(k.runs[s])))
    check(Array.isArray(k.history)&&k.history.every(d=>['day','seconds','total','right','completed','newWords'].every(key=>integer(d[key]))))
    check(Array.isArray(k.pending))
    for(const p of k.pending){
      checkRef(p.ref,p.subject,k.grade)
      check(integer(p.due)&&integer(p.after)&&text(p.key))
      if(p.subject==='en')check(word(p.ref.lesson,p.word)&&p.key===p.word)
    }
    check(Object.values(k.done).every(integer))
    if(k.results!=null){
      check(typeof k.results==='object'&&!Array.isArray(k.results))
      for(const [key,result] of Object.entries(k.results)){
        check(lesson(Number(key))&&String(Number(key))===key&&k.done[key]>0&&integer(result.returns))
        if(result.at!=null)check(integer(result.at))
        checkParts(result)
      }
    }
    check([k.words,k.skills].every(group=>Object.values(group).every(v=>integer(v.total)&&integer(v.right))))
    checkLearning(k)
    if(k.current)checkSession(k.current,k.grade)
    for(const [key,c] of Object.entries(k.saved)){
      check(c.lesson.toString()===key)
      checkSession(c,k.grade)
    }
  })
  return f
}
