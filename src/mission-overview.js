import {duration,missionSession,needsAnswer,plan,segment} from './progress.js'
import {roundLabel} from './tasks.js'

function amount(n,one,few,many){
  return n+' '+(n===1?one:n>=2&&n<=4?few:many)
}
export const taskCount=n=>amount(n,'úkol','úkoly','úkolů')
export const returnCount=n=>amount(n,'návrat','návraty','návratů')

function resumePoint(current,id){
  const {minigame,task,counts,intro}=current
  if(intro)return 'Čeká tě úvod'
  if(id==='escape')return minigame.loot?'Dones rybku do iglú':'Ulov sardinku'
  if(minigame)return minigame.solved.length===4?'Pexeso hotové':'Pexeso · '+minigame.solved.length+' ze 4 dvojic'
  if(needsAnswer({current}))return 'Dokonči poslední úkol'
  if(task.solved)return 'Hotovo · Klepni na „Další“'
  if(task.repeat)return 'Opakování · '+task.q.skill
  if(id==='en')return roundLabel(current)
  return 'Úkol '+(counts[id]+1)+' · '+task.q.skill
}

// The home screen and dialog must follow the same frozen timetable as Training.
// A replay has its own cursor, independent of the last completed run.
export function missionOverview(k,lesson){
  const current=missionSession(k,lesson)
  const wins=k.done[lesson]||0
  const result=!current&&wins?k.results?.[lesson]:null
  const next=plan({...k,current:null})
  const parts=current?.parts??result?.parts??next
  const active=current&&segment({current})
  const position=active?parts.findIndex(p=>p.id===active.id):result?parts.length:0
  const rows=parts.map(({id,seconds},i)=>{
    const state=i<position?'done':active&&i===position?'now':'later'
    const count=id==='escape'?result?.returns??current?.minigame?.round??0:(current??result)?.counts[id]??0
    return {id,seconds,state,count,left:state==='done'?0:state==='now'?active.left:seconds}
  })
  return {
    rows,wins,position,session:current,hasResult:!!result,legacy:wins>0&&!current&&!result,
    remaining:current?duration-current.elapsed:wins?0:duration,
    total:current?.total??rows.reduce((n,r)=>n+(r.id==='escape'?0:r.count),0),
    resume:active?resumePoint(current,active.id):'',
    replayPlan:result&&parts.some((p,i)=>p.id!==next[i]?.id||p.seconds!==next[i]?.seconds)?next:null
  }
}
