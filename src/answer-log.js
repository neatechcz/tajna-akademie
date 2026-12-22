// Keep the actual prompt and selections even when a later release changes a generator.
// Only the last few hundred entries travel with the family save.
export const logLimit=240
export function logAnswer(k,task,{unfinished=false,now=Date.now()}={}){
  const {q,ref,tried}=task
  const c=k.current
  const entry={
    at:now,subject:ref.subject,skill:q.skill,level:ref.level,
    lesson:c.lesson,
    prompt:q.prompt, text:q.text, audio:q.audio, word:q.word,
    answer:q.choices[q.correct],wrong:tried.map(i=>q.choices[i]),
    hint:!!task.hintUsed||(!tried.length&&!!task.assisted),repeat:!!task.repeat
  }
  if(q.skill==='Porovnávání čísel')entry.options=q.choices.slice()
  if(c.lesson!==ref.lesson)entry.from=ref.lesson
  if(task.started!=null)entry.seconds=Math.max(0,c.elapsed-task.started)
  if(unfinished)entry.unfinished=true
  const log=k.answers??=[]
  log.unshift(entry)
  if(log.length>logLimit)log.length=logLimit
}
