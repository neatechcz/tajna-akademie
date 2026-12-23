import React,{memo,useEffect,useId,useRef,useState} from 'react'
import {ArrowClockwise,Lightbulb} from '@phosphor-icons/react'
import {englishHelp} from './questions'
import {Scenery,scenes,frameFor} from './clue-art'
import './visual-clue.css'

// Replay only the SVG. Keep timing, progress and the original audio independent.
const Picture=memo(function Picture({word,detail}){
  const [replay,setReplay]=useState(0)
  const id='sky'+useId().replace(/[^a-z0-9]/gi,'')
  const [place,description,draw]=scenes[word]
  return <div className="clueStage">
    <svg key={replay} viewBox={frameFor(word,detail)} role="img" aria-label={description} lang="en" strokeLinecap="round" strokeLinejoin="round">
      <Scenery place={place} id={id}/>
      {draw(id)}
    </svg>
    <button className="againArt" aria-label="Přehrát animaci znovu" onClick={()=>setReplay(n=>n+1)}>
      <span><ArrowClockwise weight="bold" size={18}/></span>
    </button>
  </div>
})

export function VisualClue({q,settings,misses}){
  const ref=useRef(null)
  const {hint}=englishHelp(q,settings,misses)
  const extra=misses>=2
  const detail=!extra&&q.choices.every(v=>/\p{Extended_Pictographic}/u.test(v))
  useEffect(()=>{
    // Keep the choices and hint together when the taller panel opens on a phone.
    const element=ref.current
    if(!element.closest('dialog')&&element.getBoundingClientRect().bottom>window.innerHeight){
      element.scrollIntoView({block:'nearest'})
    }
  },[extra])
  if(settings.grade===3)return <div ref={ref}>
    <strong>{extra?'Další nápověda':'Nápověda'}</strong>
    <p lang="en">{hint}</p>
  </div>
  return <div className="visualClue" ref={ref}>
    <Picture key={q.word+extra} word={q.word} detail={detail}/>
    <div className="clueCopy">
      <strong><Lightbulb weight="fill" size={19}/>{extra?'Další nápověda':'Nápověda'}</strong>
      <p lang="en">{hint}</p>
    </div>
  </div>
}
