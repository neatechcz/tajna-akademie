import {family,level,record,start,plan,subjects} from '../src/progress.js'
import {lessons,clues,beginnerWords} from '../src/content.js'
import {question} from '../src/questions.js'
import {freshTask} from '../src/tasks.js'
import {parseBackup} from '../src/backup.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const cs=JSON.parse(readFileSync('src/voice-cs.json')),en=JSON.parse(readFileSync('src/voice.json'))
const stats={n:0,perSubject:{en:0,math:0,read:0},math:0,plans:0,wrong:0,missing:0,badPair:0,duplicate:0,repeatAudio:0}
const illustrated=new Map(beginnerWords.map(v=>[v.emoji,v]))
const issues=[]
function add(issue,q){stats[issue]++;if(issues.length<5)issues.push([issue,q])}
for(let mask=1;mask<8;mask++)for(const p of [null,...subjects])for(const k of family().kids){
  k.enabled=Object.fromEntries(subjects.map((s,i)=>[s,!!(mask&(1<<i))]))
  if(p&&!k.enabled[p])continue
  k.priority=p
  const parts=plan(k)
  assert.equal(parts.at(-1).goal,3)
  for(const row of parts.slice(0,-1)){
    const base={en:24,math:18,read:15}[row.id]
    assert.equal(row.goal,base+(p===row.id?Math.ceil(base/3):0))
  }
  assert.deepEqual(parts.slice(0,-1).map(v=>v.id),subjects.filter(s=>k.enabled[s]))
  stats.plans++
}
for(const grade of [1,3])for(const lesson of lessons.keys())for(let difficulty=1;difficulty<=3;difficulty++)for(const subject of subjects){
 let last=''
 for(let index=0;index<2000;index++){
  const seed=Math.floor(index/100)*15073+277
  const q=question({grade,level:difficulty,lesson,subject,index,seed})
  stats.n++;stats.perSubject[subject]++
  const a=q.choices[q.correct]
  if(!a || new Set(q.choices).size!==q.choices.length || q.choices.length<3 || !q.hint || !q.explain || !q.prompt)add('wrong',q)
  if(!cs[q.prompt]||q.audio&&!en[q.audio])add('missing',q)
  if(subject==='en'){
   const t=lessons[lesson].words.find(w=>w.en===q.word)
   const seq=q.audio.match(/^First, the (\w+)\. Then, the (\w+)\.$/)
   const heard=seq?(q.prompt.includes('první')?seq[1]:seq[2]):q.audio.replace(/^(Find the |Where is the )|[?.]$/g,'')
   if (heard!==q.word || (q.skill==='Doplňování písmen'?q.text.split('  ')[1].replace('_',a)!==t.en:![t.cs,t.en,t.emoji].includes(a)))add('badPair',q)
   if(q.example||q.hint.includes('…')||cs[q.hint])add('wrong',q)
   if(q.skill!=='Doplňování písmen'&&!q.hint.includes(clues[q.word][difficulty-1+Number(grade===3)]))add('wrong',q)
   if(index%100&&last===q.audio)stats.repeatAudio++
   last=q.audio
  }
  if(subject==='math'){
   const n=Number(a)
   const expr=q.text.match(/^(\d+) ([+−×:]) (\d+|\?) = (\d+|\?)$/)
   let correct
   if(expr){
    const [,x,op,y,z]=expr
    const arg=y==='?'?n:+y
    correct=({'+':+x+arg,'−':+x-arg,'×':+x*arg,':':+x/arg})[op]===(z==='?'?n:+z)
   }else if(q.skill==='Číselné řady'){
    const arr=q.text.replace('?',a).split(',').map(Number)
    correct=arr.slice(1).every((v,i)=>v-arr[i]===arr[1]-arr[0])
   }else if(q.skill==='Porovnávání čísel'){
    correct=(q.prompt.includes('nejmenší')?Math.min:Math.max)(...q.choices.map(Number))===n
   }else{
    const [x,y,z=0]=q.text.match(/\d+/g).map(Number)
    const result=q.text.includes('Počet beden')?(q.text.includes('Rozděl')?y/x:x*y):q.text.includes('zaplatíš')?x-y+z:x+y
    correct=n===result
   }
   if(!correct)add('wrong',q)
   stats.math++
  }
  if(subject==='read'&&grade===1){
    if(q.skill==='Čtení slov'){
      const w=illustrated.get(q.text)||illustrated.get(a)
      if(!w||![q.text,a].includes(w.name))add('wrong',q)
    }else if(q.skill==='Krátké věty'){
      const obj=q.prompt.split(' ').at(-1).slice(0,-1)
      if(!q.text.includes((a+' maluje '+obj+'.').toUpperCase()))add('wrong',q)
    }else{
      const [icon,word]=q.text.split('  ')
      if(word.replace(/[..._…]/,a)!==illustrated.get(icon)?.name)add('wrong',q)
    }
  }
  if(subject==='read'&&grade===3&&!q.text.toLowerCase().includes(a.toLowerCase())&&['Sledování děje','Hledání údajů','Časová posloupnost','Význam slov ve větě'].includes(q.skill))add('wrong',q)
  const id=q.prompt+'-'+q.text
  if(subject!=='en'){if(index%100&&last===id)stats.duplicate++;last=id}
 }
}
console.log('Systematic checks',stats,issues)
for(const check of ['wrong','missing','badPair','duplicate','repeatAudio'])assert.equal(stats[check],0,check)
for(const s of subjects){
 const outcomes={runs:0,total:0,reviews:0,higher:0,lower:0,failurePattern:0}
 for(const lesson of lessons.keys())for(const who of [0,1])for(let i=0;i<20;i++){
  const k=family().kids[who]
  for(const name of subjects)k.enabled[name]=name===s
  start(k,lesson)
  const c=k.current
  c.seed=i*314+777;c.intro=false;c.fresh={en:0,math:0,read:0}
  const targets=[]
  outcomes.runs++
  for(let n=0;n<80;n++){
   const t=c.task=freshTask(k),cur=level(k,s)
   if(n===9&&t.ref.level>cur)outcomes.failurePattern++
   if(t.repeat)outcomes.reviews++
   if(t.ref.level>cur)outcomes.higher++
   if(t.ref.level<cur)outcomes.lower++
   if(!t.repeat)c.fresh[s]++
   if(s==='en'){
     assert.ok(!targets.slice(-4).includes(t.q.word))
     targets.push(t.q.word)
     if((n+1)%8===0)assert.equal(new Set(targets.slice(-8)).size,8)
   }
   record(k,t.q,n<5||n>=10&&(n+i)%11<6,t.ref)
   outcomes.total++
  }
 }
 console.log('Controlled adaptive simulation:',s,outcomes)
 assert.equal(outcomes.higher+outcomes.lower,0,s)
}

const f=family(),k=f.kids[0]
start(k,0)
const c=k.current
c.intro=false;c.task=freshTask(k)
const issuesImport={
  valid:()=>{},
  emptyVocabulary:()=>{c.task.q.choices=[]},
  partialActivity:()=>{c.fresh={math:0,read:0}},
  invalidAssignment:()=>{k.assigned=6},
  unusableMemory:()=>{c.minigame={words:lessons[0].words.slice(0,4),order:[0,0,0,0],solved:[],selected:null,miss:null}},
  invalidReview:()=>{k.pending=[{subject:'en',word:'fish',after:0,due:0,ref:{index:0,level:2,lesson:1}}]},
  invalidStage:()=>{c.stage=c.parts.length},
  emptyPrompt:()=>{c.task.q.prompt='';c.task.q.hint=''},
  missingRightIndex:()=>{c.task.q.correct=10},
  brokenRightAnswer:()=>{c.task.tried=[c.task.q.correct]},
  unknownActivity:()=>{c.parts[0].id='other'},
  missingWord:()=>{delete c.task.q.word}
}
const original=JSON.stringify(f)
for (const [label,damage] of Object.entries(issuesImport)){
 Object.assign(c,JSON.parse(original).kids[0].current);delete c.fresh;k.pending=[];k.assigned=null
 damage()
 const restore=()=>parseBackup(JSON.stringify(f))
 if(label==='valid')assert.doesNotThrow(restore)
 else assert.throws(restore,undefined,label)
}
console.log('Valid snapshot accepted, malformed snapshots rejected')
