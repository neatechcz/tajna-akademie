import React from 'react'
import {ArrowRight,CalendarBlank,CheckCircle,Clock,Lightbulb,Target,Check,ChartBar,BookOpen,FlagPennant} from '@phosphor-icons/react'
import {lessons} from './content'
import {names,week,difficulty,subjects,recommend} from './progress'
import {Avatar,Landscape,steps,clock} from './ui'
import {missionOverview,taskCount,returnCount} from './mission-overview'
import {learningReport,percent,tipFor,independent,sinceDay} from './learning'
import {logLimit} from './answer-log'
import './parent-report.css'

const when=at=>new Date(at).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})
const vocabulary=new Map(lessons.flatMap(l=>l.words.map(w=>[w.en,w.cs])))
const wordLabel=en=>vocabulary.has(en)?en+' ('+vocabulary.get(en)+')':en
const solved=k=>lessons.filter((l,i)=>k.done[i]).length
const fraction=(n,max)=>n+(max===4?' ze ':' z ')+max
const rowScore=r=>r.id==='escape'?returnCount(r.count):taskCount(r.count)

function Location({k,lesson,full=false}){
  const v=missionOverview(k,lesson)
  const {session,wins,rows,position}=v
  const active=session&&rows[position]
  const title=lessons[lesson].title
  const t=!session?.intro&&session?.task
  return <div className={'reportLocation'+(full?' full':'')}>
    <span className="locationArt"><Landscape i={lesson}/></span>
    <div>
      <div className="locationHeading"><b>{title}</b>
        {session?<small><Target size={15}/> {active.count} / {active.goal}</small>:wins?<small>Splněno {wins}×</small>:<small>Nezahájeno</small>}
      </div>
      {session?<><div className="locationTask">{names[active.id]} · {v.resume}</div>
        <div className="locationTrack" aria-label="Postup v jednotlivých částech">{rows.map(r=>
          <span key={r.id} style={{flex:r.goal}} title={names[r.id]+' · '+(r.goal-r.left)+' z '+r.goal}>
            <i style={{width:100*(r.goal-r.left)/r.goal+'%'}}/>
          </span>)}</div>
        <small>Část {fraction(position+1,rows.length)} · {v.total?fraction(session.right,v.total)+' samostatně':'zatím bez úkolů'}</small>
      </>:v.hasResult?<small>Poslední průchod · {taskCount(v.total)}</small>:v.legacy?<small>Bez podrobného záznamu</small>:
        <small>{k.assigned===lesson?'Zadaná mise':full?taskCount(v.planned):'Tady může začít'}</small>}
      {full&&session&&!!wins&&<small>Už splněno {wins}×</small>}
    </div>
    {full&&(session||v.hasResult)&&<div className="locationParts">
      {rows.map(r=><span key={r.id} className={r.state}>
        {r.state==='done'&&<Check size={15}/>}{names[r.id]} · {r.state==='later'?'čeká':rowScore(r)}
      </span>)}
      {t&&!t.solved&&(t.tried.length>0||t.hintUsed)&&<small>Rozpracováno · {t.q.skill} · chybné volby {t.tried.length}{t.hintUsed?' · otevřená nápověda':''}</small>}
    </div>}
  </div>
}

function Evidence({topic:r}){
  const a=r.example
  return <>
    <div className="focusTitle"><b>{r.skill}</b><small>{names[r.subject]}</small></div>
    <p>{fraction(r.right,r.total)} samostatně{r.legacy?' za celou dobu':
      ' · s chybou '+r.errors+' · nápověda '+r.hints}</p>
    {!!r.words.length&&<div className="focusWords">{r.words.slice(0,3).map(wordLabel).join(' · ')}</div>}
    {!!a?.wrong.length&&<div className="missExample">
      <span>{a.options?a.text+' · '+a.options.join(', '):a.subject==='en'?a.skill==='Pořadí v angličtině'?a.prompt+' '+a.audio:a.text||a.audio:a.text&&a.text.length<36?a.text:a.prompt}</span>
      <span><del>{a.wrong[0]}</del><ArrowRight size={15}/><b>{a.answer}</b></span>
    </div>}
    <p className="focusAdvice">{tipFor(r.skill)}</p>
  </>
}

function Summary({k,i,report}){
  const w=week(k)
  const {targets,strength,entries}=report
  const focus=targets[0]
  const lesson=k.current?.lesson??lessons.findIndex((l,j)=>k.saved[j])
  const latest=lessons.map((l,j)=>j).filter(j=>k.done[j]).sort((a,b)=>(k.results?.[b]?.at||0)-(k.results?.[a]?.at||0))[0]
  const last=lesson>=0?lesson:latest??recommend(k,lessons.length)
  const metrics=[['Minuty',Math.floor(w.seconds/60)],['Hotové mise',w.completed],['Nová slova',w.newWords],['Bez pomoci',percent(w.right,w.total)]]
  return <article className="kidSummary panel" data-grade={k.grade} aria-label={k.name}>
    <div className="summaryHead"><Avatar id={i}/><div><h2>{k.name}</h2><small>{k.grade}. třída · {solved(k)} z {lessons.length} misí splněno</small></div>
    </div>
    <div className="weeklyStats">
      <small><CalendarBlank size={16}/> Posledních 7 dní</small>
      <div className="metrics">{metrics.map(([label,value])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
      <div className="weeklyLine"><span><i style={{width:w.total?100*w.right/w.total+'%':0}}/></span>
        {w.total?fraction(w.right,w.total)+' samostatně':'Zatím bez vyřešených úkolů'}</div>
    </div>
    <div className="lastPlace">
      <small>{lesson>=0?'Kde pokračuje':latest!=null?k.results?.[latest]?.at?'Poslední splněná mise':'Splněná mise':'První mise'}</small>
      <Location k={k} lesson={last}/>
    </div>
    <div className="focusBlock">
      <h3><Target size={21}/>{!focus||focus.repeated||focus.legacy?'Co zopakovat nejdřív':'Co ještě ověřit'}</h3>
      {focus?<Evidence topic={focus}/>:<p>{entries.length?'Zatím bez opakovaných potíží. Další mise pomůže ověřit, co se podařilo upevnit.':
        'Po prvních úkolech se tu objeví konkrétní doporučení podle odpovědí.'}</p>}
      {targets.length>1&&<small className="alsoReview">Dále · {targets.slice(1,3).map(t=>t.skill).join(' · ')}</small>}
    </div>
    <div className="strengthLine"><CheckCircle weight="fill" size={20}/><div><b>Co se daří</b>
      <small>{strength?strength.skill+' · '+(strength.streak>=3?'poslední 3 samostatně':fraction(strength.right,strength.total)+' samostatně')+(strength.legacy?' za celou dobu':''):
        w.right?'Tento týden bez pomoci · '+taskCount(w.right):'Na hodnocení zatím chybí výsledky.'}</small></div></div>
  </article>
}

function WeekChart({days,daily,peak}){
  return <>
    <div className="dailyChart">{daily.map((day,i)=>
      <div key={i}>
        <small>{day?.total?day.right+'/'+day.total:'–'}</small>
        <div className={'dayBar'+(day?.total?'':' empty')} style={{height:Math.max(3,68*(day?.total||0)/peak)}}>
          <i style={{height:day?.total?100*day.right/day.total+'%':0}}/>
        </div>
        <small>{new Date(days[i]).toLocaleDateString('cs-CZ',{weekday:'short'})}</small>
      </div>)}</div>
    <div className="chartKey"><span>Bez pomoci</span><span>S pomocí nebo opravou</span></div>
  </>
}

function Subjects({report}){
  const {entries,rows,targets}=report
  return <div className="subjectResults">{subjects.map(s=>{
    const Icon=steps[s]
    const a=entries.filter(row=>row.subject===s)
    const right=a.filter(independent).length
    const corrected=a.filter(r=>r.wrong.length).length
    const hints=a.filter(r=>r.hint).length
    const repeats=a.filter(r=>r.repeat)
    const old=rows.filter(r=>r.legacy&&r.subject===s)
    const oldTotal=old.reduce((n,r)=>n+r.total,0)
    const topic=targets.find(r=>r.subject===s)
    return <div key={s}>
      <div className="answerHead"><b><Icon weight="duotone" size={19}/> {names[s]}</b>
        {!!a.length&&<strong>{percent(right,a.length)}</strong>}</div>
      {a.length?<><small>{fraction(right,a.length)} samostatně · s chybou {corrected} · nápověda {hints}</small>
        {!!repeats.length&&<small>Opakování bez pomoci · {fraction(repeats.filter(independent).length,repeats.length)}</small>}
      </>:oldTotal?<small>Za celou dobu · {fraction(old.reduce((n,r)=>n+r.right,0),oldTotal)} samostatně</small>:<small>Bez záznamů</small>}
      {topic&&<p><b>{topic.repeated||topic.legacy?'Zopakovat':'Ověřit'} · {topic.skill}</b>
        {topic.words.length>0&&<small>{topic.words.slice(0,5).map(wordLabel).join(' · ')}</small>}
        {topic!==targets[0]&&<small>{tipFor(topic.skill)}</small>}</p>}
    </div>
  })}</div>
}

function History({k}){
  const log=k.answers||[]
  const pending=[k.current,...Object.values(k.saved)].filter(c=>!c?.intro&&c?.task&&!c.task.solved&&(c.task.tried.length||c.task.hintUsed))
  return <>
    {pending.map(({lesson,task:t})=><div className="answerEntry" key={lesson}>
      <div className="answerHead"><b>{t.q.skill}</b><small>Rozpracováno</small></div>
      <small>{lessons[lesson].title} · {difficulty[t.ref.level]}</small>
      <p>{t.q.text} {t.q.prompt} {t.q.audio}</p>
      <div className="answerFacts">
        {!!t.tried.length&&<span className="wrongAnswers">Chybně · {t.tried.map(i=>t.q.choices[i]).join(' → ')}</span>}
        {t.hintUsed&&<span><Lightbulb size={15}/> Nápověda</span>}
      </div>
    </div>)}
    {!log.length&&!pending.length&&<p>Podrobný průběh se začne ukládat od dalšího úkolu.</p>}
    {log.slice(0,6).map((a,i)=><div className="answerEntry" key={i}>
      <div className="answerHead"><b>{a.skill}</b><small>{when(a.at)}{a.seconds!=null?' · '+a.seconds+' s':''}</small></div>
      <small>{names[a.subject]} · {difficulty[a.level]} · {lessons[a.lesson].title}
        {a.repeat&&' · Opakování'}{a.from!=null&&' z mise '+lessons[a.from].title}</small>
      <p>{a.text&&<span>{a.text} </span>}{a.prompt}{a.options&&' '+a.options.join(', ')}{a.audio&&<b lang="en"> „{a.audio}“</b>}</p>
      <div className="answerFacts">
        {!!a.wrong.length&&<span className="wrongAnswers">Chybně · {a.wrong.join(' → ')}</span>}
        {a.hint&&<span><Lightbulb size={15}/> Nápověda</span>}
        {a.unfinished?<span>Část skončila před vyřešením</span>:
          <span className="answerRight"><Check size={16}/> {independent(a)?'Bez pomoci':a.wrong.length?'Po opravě':'S pomocí'}</span>}
        <span>Správně · {a.answer}</span>
      </div>
    </div>)}
  </>
}

function Skills({k,report}){
  const all=Object.entries(k.skills).sort(([,a],[,b])=>a.right/a.total-b.right/b.total)
  return <>
    {!all.length&&<p>Čekáme na první vyřešené úkoly.</p>}
    {all.map(([skill,v])=>{
      const r=report.rows.find(t=>t.skill===skill)
      return <div className="skill" key={skill}>
        <span>{skill}{!!r?.trend&&<small>{r.trend>0?'Zlepšení':'Pokles'} · {Math.abs(r.trend)} {Math.abs(r.trend)===1?'úkol':'úkoly'} {r.trend>0?'navíc':'méně'} bez pomoci</small>}</span>
        <span>{fraction(v.right,v.total)}</span>
        <span className="skillBar"><i style={{width:(v.total?100*v.right/v.total:0)+'%'}}/></span>
      </div>
    })}
  </>
}

function Archive({cloud}){
  const s=React.useSyncExternalStore(cloud.subscribe,cloud.snapshot)
  const [busy,lock]=React.useState(false),[error,tell]=React.useState('')
  async function change(){
    lock(true)
    tell('')
    try{await cloud.setArchive(!s.archive)}
    catch{tell('Změnu se nepodařilo potvrdit. Zkontrolujte připojení a zkuste to znovu.')}
    finally{lock(false)}
  }
  const ready=s.status==='saved'&&s.rev
  return <section className="panel detailPanel archivePanel">
    <h2>Rodinný archiv na Macu</h2>
    <p>Jen pro rodinu Václava Soukupa. Po zapnutí bude toto zařízení automaticky sdílet dosavadní i nové výsledky obou hráčů včetně jmen a odpovědí s Václavem Soukupem a jeho asistentem Codex pro rozbor učení.</p>
    <p role="status">{error||(s.archive?
      (s.paused?'Přenos je pozastaven.':s.archiveError?'Přenos se zopakuje při další synchronizaci.':s.copied===s.rev?'Šifrovaná kopie je připravena ke stažení na Mac.':'Čeká se na odeslání nové kopie.'):
      ready?'Sdílení je vypnuté.':'Nejdřív je potřeba dokončit rodinnou zálohu online.')}</p>
    {s.archive&&<p>Vypnutím odstraníte sdílenou kopii ze serveru. Dříve stažené soubory na Macu zůstanou.</p>}
    <button className="secondary" disabled={busy||(!s.archive&&!ready)} onClick={change}>{busy?'Ukládám…':s.archive?'Vypnout sdílení':'Povolit sdílení s Macem'}</button>
  </section>
}

export function Parents({kids,cloud}){
  const days=Array.from({length:7},(_,i)=>sinceDay(7-i))
  const players=kids.map((k,i)=>({k,i,report:learningReport(k),daily:days.map(day=>k.history.find(h=>h.day===day))}))
  const peak=Math.max(1,...players.flatMap(p=>p.daily.map(d=>d?.total||0)))
  const pair=render=><div className="comparison">{players.map(p=>
    <section key={p.i} className="detailPanel panel" aria-label={p.k.name}>
      <h3 className="detailName"><Avatar id={p.i}/>{p.k.name}</h3>
      {render(p)}
    </section>)}</div>
  return <div className="parentReadout">
    <div className="sectionTitle"><h1>Pro rodiče</h1></div>
    {cloud&&<Archive cloud={cloud}/>}
    <div className="comparison">{players.map(p=><Summary key={p.i} {...p}/>)}</div>
    <div className="titleRow"><h2><ChartBar/>Jak probíhal týden</h2><p>Samostatně vyřešené úkoly z celkového počtu v každém dni.</p></div>
    {pair(({daily})=><WeekChart {...{daily,days,peak}}/>)}
    <div className="titleRow"><h2><Target/>Výsledky podle předmětu</h2>
      <p>Z uložených úkolů za posledních 30 dní. Nápověda znamená klepnutí na žárovku. Chybná volba se započítá zvlášť.</p></div>
    {pair(({report})=><Subjects report={report}/>)}
    <p className="reportNote">Doporučení vycházejí až z 12 posledních řešení každé dovednosti za 30 dní. Přednost mají opakované chyby. Po třech samostatných řešeních v řadě doporučení mizí. U starších výsledků jsou dostupné jen celkové počty.</p>
    <div className="titleRow"><h2><FlagPennant/>Průběh misí</h2></div>
    {pair(({k})=><div className="locationList">{lessons.map((l,i)=><Location key={i} k={k} lesson={i} full/>)}</div>)}
    <div className="titleRow"><h2><BookOpen/>Poslední odpovědi</h2>
      <p>Šest posledních úkolů a rozpracované pokusy s chybou nebo nápovědou. Čas udává aktivní sekundy hry. Rodinná záloha uchovává až {logLimit} záznamů pro každé dítě.</p></div>
    {pair(({k})=><History k={k}/>)}
    <div className="titleRow"><h2><CheckCircle/>Dovednosti za celou dobu</h2>
      <p>Počet úkolů bez pomoci z celkového počtu. Změna porovnává poslední tři řešení s předchozími třemi.</p></div>
    {pair(p=><Skills {...p}/>)}
  </div>
}
