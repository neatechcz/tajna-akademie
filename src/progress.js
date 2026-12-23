import {logAnswer} from './answer-log.js'
export const subjects = ['en','math','read']
export const names = {en:'Angličtina', math:'Matematika', read:'Čtení', escape:'Útěk do iglú'}
export const difficulty = ['Automaticky','Lehká','Střední','Těžká']
export const duration = 1800

function profile(name, grade) {
  return {
    name, grade, current:null, saved:{}, done:{}, history:[], skills:{}, words:{},
    xp:0, fish:0, earned:0, enabled:{en:true,math:true,read:true}, priority:null,
    manual:{en:0,math:0,read:0}, auto:{en:2,math:2,read:2},
    runs:{en:0,math:0,read:0}, pending:[], assigned:null
  }
}
export function family(){
  return {version:1, active:0, sound:true, decor:[], kids:[profile('Červená čepice',1),profile('Tyrkysová šála',3)]}
}
const goals={en:24,math:18,read:15,escape:3}
export function plan(kid){
  if(kid.current)return itinerary(kid.current).parts
  return [...subjects.filter(id=>kid.enabled[id]),'escape'].map(id=>({
    id,goal:goals[id]+(kid.priority===id?Math.ceil(goals[id]/3):0)
  }))
}
// Validate the original subject before considering whether it is already complete.
export function storedStage(c){
  if(c.stage!=null)return c.stage
  let time=c.elapsed,stage=0
  while(stage<c.parts.length-1&&time>=c.parts[stage].seconds)time-=c.parts[stage++].seconds
  return stage
}
// Read old timed saves without changing them until the player resumes.
export function itinerary(c){
  const stage=storedStage(c)
  let parts=c.parts
  if(c.stage==null){
    parts=parts.map(({id},i)=>{
      const count=id==='escape'?c.minigame?.round??0:c.counts[id]
      const goal=id==='escape'?Math.max(goals.escape,count+1):goals[id]
      return {id,goal:i<stage?Math.max(1,count):goal}
    })
  }
  const {id,goal}=parts[stage]
  // The first untimed release expanded a legacy quota to count + 1.
  // Never move a regular final answer past its feedback screen or skip a priority block.
  const excess=goal>goals[id]&&goal!==goals[id]+Math.ceil(goals[id]/3)
  const orphan=goal===c.counts[id]&&!c.task?.solved&&!c.intro
  if(id!=='escape'&&c.counts[id]>=goals[id]&&(c.stage==null||excess||orphan)){
    return {stage:stage+1,parts:parts.map((p,i)=>i===stage?{id,goal:c.counts[id]}:p),
      task:null,minigame:null,intro:true}
  }
  return {stage,parts}
}
function resume(kid){
  const c=kid.current,next=itinerary(c)
  if(next.task===null&&c.task&&!c.task.solved&&(c.task.tried.length||c.task.hintUsed)){
    logAnswer(kid,c.task,{unfinished:true})
  }
  Object.assign(c,next)
}
export function recommend(kid,count){
  const ids=Array.from({length:count},(_,i)=>i)
  return kid.assigned ?? kid.current?.lesson ?? ids.find(i=>kid.saved[i]) ?? ids.find(i=>!kid.done[i]) ?? 0
}
export function missionSession(kid,lesson){
  return kid.current?.lesson===lesson?kid.current:kid.saved[lesson]
}
export function start(kid,lesson){
  if(kid.current?.lesson===lesson){resume(kid);return}
  if(kid.current) kid.saved[kid.current.lesson]=kid.current
  kid.current=null
  kid.current=kid.saved[lesson] || {
    lesson,stage:0,parts:plan(kid),elapsed:0,seed:Math.floor(Math.random()*1e8),
    task:null,counts:{en:0,math:0,read:0}, total:0,right:0,fish:0,
    intro:true, minigame:null
  }
  resume(kid)
  delete kid.saved[lesson]
}
export function segment(kid) {
  const c=kid.current,{stage,parts}=itinerary(c)
  const p=parts[stage]
  const count=p.id==='escape'?c.minigame?.round??0:c.counts[p.id]
  return {...p,count,left:Math.max(0,p.goal-count)}
}
export function advance(k){
  const c=k.current
  const part=segment(k)
  if(part.left||part.id==='escape'||c.task&&!c.task.solved||c.minigame&&c.minigame.solved.length<4)return false
  c.stage++
  c.intro=true
  c.task=c.minigame=null
  return true
}
export const subject=k=>segment(k).id
export const level=(k,s)=>k.manual[s]||k.auto[s]
export function adjust(k,s,n){
  if(!subjects.includes(s)|| ![0,1,2,3].includes(n)) return false
  k.manual[s]=n
  k.runs[s]=0
  return true
}
function daily(k,now=Date.now()){
  const day=new Date(now).setHours(0,0,0,0)
  if(k.history[0]?.day!==day) {
    k.history.unshift({day,total:0,right:0,seconds:0,completed:0,newWords:0})
    k.history.length=Math.min(60,k.history.length)
  }
  return k.history[0]
}
export function week(k,now=Date.now()){
  const first=new Date(now)
  first.setDate(first.getDate()-6)
  const cutoff=first.setHours(0,0,0,0)
  const sum={total:0,right:0,seconds:0,completed:0,newWords:0}
  for(const d of k.history) if(d.day>=cutoff) for(const key in sum) sum[key]+=d[key]
  return sum
}
// Active time is only a statistic, never a condition for advancement.
export function tick(k){
  if(!k.current)return
  k.current.elapsed++
  daily(k).seconds++
}
export function grant(k,amount=1){
  k.earned=(k.earned??k.fish)+amount
  k.fish+=amount
  k.current.fish+=amount
}
// A retry is recorded once as assisted. Audio playback alone never counts as a hint.
export function record(k,q,independent,ref=null,now=Date.now()){
  const session=k.current, s=subject(k)
  if(session.task?.q===q&&session.task.solved)logAnswer(k,session.task,{now})
  const day=daily(k,now)
  const skill=k.skills[q.skill]??={subject:s,right:0,total:0}
  for(const row of [day,session,skill]){
    row.total++
    if(independent) row.right++
  }
  session.counts[s]++
  k.xp+=independent?5:2
  if(session.total%5===0)grant(k)
  const step=independent?1:-1
  const run=k.runs[s]=Math.sign(k.runs[s])===step?k.runs[s]+step:step
  if(!k.manual[s] && (run>=5||run<=-2)){
    k.auto[s]=Math.min(3,Math.max(1,k.auto[s]+step))
    k.runs[s]=0
  }
  if(q.word){
    if(!k.words[q.word])day.newWords++
    const word=k.words[q.word]??={streak:0,total:0,right:0}
    word.total++
    word.right+=Number(independent)
    word.streak=independent?word.streak+1:0
    if(word.streak>=3)word.mastered=true
  }
  if(!ref)return
  const key=q.word||[s,ref.seed,ref.index,ref.lesson].join('_')
  k.pending=k.pending.filter(item=>item.key!==key)
  if(!independent || q.word) {
    const interval=independent?[1,3,7,14][Math.min(3,k.words[q.word].streak-1)]:0
    k.pending.push({key,ref,word:q.word,subject:s,due:now+interval*86400000,after:skillCount(k,s)+3})
    if(k.pending.length>180)k.pending.shift()
  }
}
function skillCount(k,s){
  return Object.values(k.skills).filter(v=>v.subject===s).reduce((a,b)=>a+b.total,0)
}
export function review(k,now=Date.now(),eligible=()=>true){
  const s=subject(k), n=skillCount(k,s)
  return k.pending.find(r=>r.subject===s && eligible(r) && r.due<=now && r.after<=n
    && (s==='en'||!k.manual[s]||k.manual[s]===r.ref.level))??null
}
export function finish(k){
  const c=k.current
  if(!c||!c.total||subject(k)!=='escape'||segment(k).left)return false
  k.done[c.lesson]=(k.done[c.lesson]||0)+1
  k.results??={}
  k.results[c.lesson]={at:Date.now(),parts:c.parts,counts:c.counts,returns:c.minigame?.round??0}
  if(k.assigned===c.lesson) k.assigned=null
  daily(k).completed++
  grant(k,10)
  k.xp+=50
  k.current=null
  return true
}
export function buy(f,index,id,price){
  const k=f.kids[index]
  if(k.fish<price||f.decor.includes(id))return false
  k.fish-=price
  f.decor.push(id)
  return true
}
