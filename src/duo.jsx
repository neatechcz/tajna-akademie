import React,{useState} from 'react'
import {ArrowRight,SpeakerHigh,Check} from '@phosphor-icons/react'
import {lessons} from './content'
import {question} from './questions'
import {VisualClue} from './visual-clue'
import {level,recommend} from './progress'
import {Avatar,Fish,Pop} from './ui'
import {chime,silence,speak,speakAssignment} from './sound'

// This optional practice leaves both individual sessions and their mastery records intact.
export function Duo({f,save,close}){
  const [turn,setTurn]=useState(0)
  const [misses,setMisses]=useState([])
  const [solved,setSolved]=useState(false)
  const [tasks]=useState(()=>f.kids.map((k,i)=>{
    const subject=i?'math':'en'
    return question({subject,lesson:recommend(k,lessons.length),grade:k.grade,level:level(k,subject),
      seed:Math.floor(Math.random()*1e8),index:i?0:Math.floor(Math.random()*6)})
  }))
  const q=tasks[turn]
  const leave=()=>{silence();close()}
  function answer(i){
    silence()
    if(f.sound)chime(q.correct===i?'ok':'try')
    if(q.correct===i)setSolved(true)
    else setMisses([...misses,i])
  }
  function advance(){
    silence()
    setMisses([]);setSolved(false);setTurn(turn+1)
    if(turn===1){
      for(const kid of f.kids){
        kid.earned=(kid.earned??kid.fish)+1
        kid.fish++
      }
      save()
      if(f.sound)chime('win')
    }
  }
  return <Pop title={q?'Úkol '+(turn+1)+' ze 2':'Vyrážíme!'} close={leave}>
    {q?<div className="duo">
      <h3><Avatar id={turn}/>{f.kids[turn].name}
        <button className="inlineVoice" aria-label="Přečíst celé zadání" onClick={()=>{f.sound=true;save();speakAssignment(q,turn?'math':'en')}}><SpeakerHigh/></button></h3>
      <p>{turn===0?'Odposlechni hlídku.':'Odemkni sklad.'} {q.prompt}</p>
      {q.audio&&<button className="listen" onClick={()=>{f.sound=true;save();speak(q.audio,'en-US')}}><SpeakerHigh/>Poslechnout</button>}
      {q.text&&<strong>{q.text}</strong>}
      <div className={'answers '+(!turn?'pictures':'')}>
        {q.choices.map((v,i)=><button key={i} className={'choice '+(solved&&i===q.correct?'right':misses.includes(i)?'wrong':'')} disabled={solved||misses.includes(i)} onClick={()=>answer(i)}>{v}</button>)}
      </div>
      {solved?<p>{q.explain}</p>:misses.length>0&&(turn?<p>{q.hint}</p>:
        <VisualClue q={q} settings={{grade:1,level:level(f.kids[0],'en')}} misses={misses.length}/>)}
      {solved&&<button className="primary" onClick={advance}>{turn?'Dokončit přípravu':'Předat vysílačku'}<ArrowRight/></button>}
    </div>:<>
      <h3><Check color="var(--mint)"/> Každý získává jednu sardinku <Fish/></h3>
      <p>Hlídka se otočila. Teď si můžete ve dvou zahrát původní Operaci Sardinka.</p>
      <a className="secondary" target="_blank" rel="noopener" href="./loupez/index.html">Vyrazit do přístavu <ArrowRight/></a>
    </>}
  </Pop>
}
