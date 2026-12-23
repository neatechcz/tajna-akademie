import React,{useState,useEffect,useRef} from 'react'
import {Pause,Play,ArrowRight,SpeakerHigh,Lightbulb,Check,House,Star,FloppyDisk} from '@phosphor-icons/react'
import {lessons,englishIntro,finishPrompt} from './content'
import {VisualClue} from './visual-clue'
import {freshTask,roundComplete,roundLabel,pairs} from './tasks'
import {duration,tick,needsAnswer,subject,segment,difficulty,names,record,finish} from './progress'
import {clock,Sound,Pop,Sprite,Fish,steps} from './ui'
import {WordList} from './family'
import {escapeRound} from './escape'
import {Memory,Escape} from './games'
import {chime,silence,speak,speakAssignment} from './sound'
import './training.css'

const welcome={
 en:['Zpráva z vysílačky'],
 math:['Kód k trezoru','Spočítej zásoby a vyřeš číselné zámky. Když se zasekneš, použij žárovku.'],
 read:['Tajná zpráva','Přečti si zprávu a vyber odpověď. S pokyny ti pomůže reproduktor.'],
 escape:['Útěk do iglú','Šipkami dojdi pro rybku a vrať se domů. Tuleň se pohybuje nahoru a dolů. Zkus to co nejvíckrát!']
}
function Intro({k,f,save,begin}){
  const s=subject(k)
  const [title,instructions]=welcome[s]
  const independent=s==='read'&&k.grade!==1
  const description=independent?'Přečti si zprávu a vyber odpověď.':s==='en'?englishIntro[k.grade]:instructions
  return <section className="gameBox intro">
    <div className="introTop">
      <div className="buddy"><Sprite id={s==='escape'?5:f.active}/></div>
      <div><h1>{title}</h1>
        <p>{description} {!independent&&<button className="inlineVoice" aria-label="Přečíst pokyny" onClick={()=>{f.sound=true;save();speak(description)}}><SpeakerHigh/></button>}</p></div>
    </div>
    {s==='en'&&<WordList words={lessons[k.current.lesson].words} {...{k,f,save}}/>}
    <button className="primary" onClick={begin}><Play weight="fill"/>{s==='escape'?'Vyrazit':'Začít trénink'}</button>
  </section>
}
function Task({f,k,save,next}){
  const c=k.current,task=c.task
  const {q,ref,solved,tried,assisted}=task
  const read=(text,lang)=>{f.sound=true;save();speak(text,lang)}
  const reading=ref.subject==='read'
  const readAll=()=>{f.sound=true;save();speakAssignment(q,ref.subject)}
  const lang=ref.subject==='en'
  const {hint,example}=q
  const more=k.grade===1&&!lang&&tried.length>=2
  const feedback=solved?q.explain:more?'Správnou možnost jsem ti označil. '+q.explain:hint
  const reveal=()=>{
    silence()
    task.assisted=true
    task.hintUsed=true
    save()
  }
  function answer(i){
    if(task.solved||tried.includes(i))return
    silence()
    if(i===q.correct){
      task.solved=true
      if(!task.repeat){
        c.fresh??={en:0,math:0,read:0}
        c.fresh[ref.subject]++
      }
      record(k,q,!task.assisted,ref)
      if(f.sound)chime()
    }else{
      task.assisted=true
      task.tried.push(i)
    }
    save()
  }
  const short=q.text&&q.text.length<16
  const pictures=q.choices.every(v=>/\p{Extended_Pictographic}/u.test(v))
  return <section className="gameBox task">
    <div className="taskTitle">
      <span className="taskAgent"><span className="miniBuddy"><Sprite id={solved?f.active+3:f.active}/></span><span className="activityName">{q.skill}
        {task.repeat?<small>Opakování · {lessons[ref.lesson].title}</small>:lang&&<small>{roundLabel(c)}</small>}
      </span></span>
      <span>{difficulty[ref.level]}</span>
    </div>
    <h1>{q.prompt} {(!reading||k.grade===1)&&<button className="inlineVoice" aria-label={reading?'Přečíst pokyn':'Přečíst celé zadání'} onClick={readAll}><SpeakerHigh/></button>}</h1>
    {q.text&&<div className={'questionText '+(short?'short':'')}>{q.skill==='Doplňování písmen'&&(solved||more)?q.text.replace('_',q.choices[q.correct]):q.text}
      {ref.subject==='math'&&!short&&<button className="inlineVoice" aria-label="Přečíst příklad" onClick={readAll}><SpeakerHigh/></button>}
    </div>}
    {lang&&<button className="listen" onClick={()=>read(q.audio,'en-US')}>
      <SpeakerHigh size={30} weight="fill"/>{f.sound?'Přehrát znovu':'Přehrát anglicky'}
    </button>}
    <div className={'answers '+(pictures?'pictures':'')} style={{'--n':q.choices.length}}>{q.choices.map((choice,i)=>{
      const right=i===q.correct&&(solved||more),miss=tried.includes(i)
      return <button key={i} disabled={solved||miss} className={'choice '+(right?'right':miss?'wrong':'')} onClick={()=>answer(i)}>
        {choice}{right&&<Check size={23}/>}
      </button>
    })}</div>
    <div className={'feedback '+(solved?'success':'')} aria-live="polite">
        {lang&&assisted&&!solved?<VisualClue q={q} settings={{...ref,grade:k.grade}} misses={tried.length}/>:
        solved||assisted?<div><strong>{solved?(assisted?'A je to! +2 XP':'Správně! +5 XP')+(c.total%5===0?' a 1 sardinka':''):more?'Řešení':'Nápověda'}</strong>
        <p>{feedback} {!solved&&!more&&example&&<b className="hintExample">{example}</b>}
          {solved&&!reading&&<button className="inlineVoice" aria-label="Přečíst vysvětlení" onClick={()=>read(q.explain)}><SpeakerHigh size={19}/></button>}
        </p>
      </div>:<button className="secondary" onClick={reveal}><Lightbulb/>Nápověda</button>}
      {solved&&<button className="primary" onClick={next}>Další <ArrowRight/></button>}
      {!solved&&!assisted&&<div className="fishTrail" title="Sardinka za každých pět úkolů">
        {Array.from({length:5},(_,i)=><i key={i} className={i<c.total%5?'full':''}/>)}<Fish/>
      </div>}
    </div>
  </section>
}
function beginStep(k,f){
  const c=k.current
  c.intro=false
  silence()
  if(subject(k)==='escape'){c.minigame=escapeRound();return}
  c.task=freshTask(k)
  c.task.started=c.elapsed
  if(!f.sound)return
  if(k.grade===1)speakAssignment(c.task.q,subject(k))
  else if(subject(k)==='en'&&c.task.q.audio)speak(c.task.q.audio,'en-US')
}
function nextTask(k,f){
  silence()
  const c=k.current
  if(segment(k).left===1&&c.task?.solved){
    tick(k)
    window.scrollTo(0,0)
  }else if(subject(k)==='en'&&!c.minigame&&roundComplete(c)){
    c.task=null
    c.minigame=pairs(k)
    if(f.sound&&k.grade===1)speak('Poslechni si jednu vysílačku a najdi její obrázek.')
  }else{
    c.minigame=null
    beginStep(k,f)
  }
}
export function Training({f,k,save,go,warning}){
  const [paused,pause]=useState(false)
  const [summary,setSummary]=useState(null)
  const c=k.current
  const id=c?subject(k):'done'
  const waiting=needsAnswer(k)
  const active=useRef(Date.now())
  const stop=()=>{silence();pause(true)}
  useEffect(()=>{
    const mark=()=>{active.current=Date.now()}
    const visibility=()=>{if(document.hidden)stop()}
    const key=e=>{mark();if(e.key==='Escape'&&!document.querySelector('dialog[open]'))stop()}
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('keydown',key)
    window.addEventListener('pointerdown',mark)
    return ()=>{
      silence()
      document.removeEventListener('visibilitychange',visibility)
      window.removeEventListener('keydown',key)
      window.removeEventListener('pointerdown',mark)
    }
  },[])
  useEffect(()=>{
    if(!c||paused||c.intro||waiting)return
    active.current=Date.now()
    const timer=setInterval(()=>{
      if(document.hidden||Date.now()-active.current>75000){stop();return}
      tick(k)
      if(c.elapsed===duration){
        silence()
        const completed=finish(k)
        // Old releases could already have advanced an empty session into escape.
        if(!completed)k.current=null
        setSummary(c)
        if(completed&&f.sound)chime('win')
      }else if(needsAnswer(k)){
        if(f.sound)speak(finishPrompt)
      }else if(c.intro){
        silence()
        if(f.sound)chime('win')
        window.scrollTo(0,0)
      }
      save(f,c.intro||c.elapsed===duration?0:15000)
    },1000)
    return ()=>clearInterval(timer)
  },[paused,!!c?.intro,id,waiting])
  if(summary)return <main className="wrap training">
    <div className="gameBox victory">
      <h1>{summary.total?'Mise splněna!':'Čas vypršel'}</h1>
      <h2>{lessons[summary.lesson].title}</h2>
      <p>Za 30 minut máš za sebou {summary.total} úkolů, z toho {summary.right} bez pomoci.</p>
      {summary.total?<h2><Star weight="fill"/> +50 XP za misi <Fish/> {summary.fish} celkem</h2>:
        <p>Bez vyřešeného úkolu se mise nepočítá. Na mapě ji můžeš zkusit znovu.</p>}
      <div className="actions"><button className="primary" onClick={()=>go('base')}><House/>Do iglú</button>
        <button className="secondary" onClick={()=>go('home')}>Mapa misí</button></div>
    </div>
  </main>
  const part=segment(k)
  return <main className="wrap training">
    <div className="row gameHeader">
      <div><small>{lessons[c.lesson].title} · {k.grade}. třída</small><h2>{names[id]}</h2></div>
      <div className="topActions"><span className="countdown">{clock(duration-c.elapsed)}</span>
        <Sound {...{f,save}}/><button className="circle" aria-label="Pozastavit" onClick={stop}><Pause weight="fill"/></button></div>
    </div>
    <div className="timeline">
      {c.parts.map(({id:s,seconds},i)=>{
        const Icon=steps[s],done=i<c.parts.findIndex(p=>p.id===id)
        return <div key={s} className={s===id?'now':done?'past':''}>
          {done?<Check size={19}/>:<Icon size={19}/>}<span>{names[s]}</span>{s===id?clock(part.left):seconds/60+' min'}
          <i style={{width:(done?100:s===id?100-part.left*100/seconds:0)+'%'}}/>
        </div>
      })}
    </div>
    {waiting&&!c.intro&&<div className="lastTask" role="status">{finishPrompt}
      <button className="inlineVoice" aria-label="Přečíst upozornění" onClick={()=>{f.sound=true;save();speak(finishPrompt)}}><SpeakerHigh/></button>
    </div>}
    {c.intro?<Intro {...{k,f,save}} begin={()=>{beginStep(k,f);save()}}/>:
      id==='escape'?<Escape {...{k,f,save,paused}}/>:
      c.minigame?<Memory {...{k,f,save}} next={()=>{nextTask(k,f);save()}}/>:
      <Task key={id+c.total+String(c.task.solved)} {...{k,f,save}} next={()=>{nextTask(k,f);save()}}/>}
    <div className="gameFooter"><span><Star weight="fill"/> {k.xp} XP</span><span><Fish/> {k.fish}</span></div>
    {paused&&<Pop title="Pauza" close={()=>pause(false)}>
      <p>{warning||'Čas stojí. Tvoje místo v misi je uložené.'}</p>
      <button className="primary" onClick={()=>pause(false)}><Play weight="fill"/>Pokračovat</button>
      <button className="secondary" onClick={()=>go('home')}><FloppyDisk/>Uložit a odejít</button>
    </Pop>}
  </main>
}
