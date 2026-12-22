import React,{useEffect,useRef} from 'react'
import {X,SpeakerHigh,SpeakerSlash,Headphones,Calculator,BookOpen,Footprints,Star} from '@phosphor-icons/react'
import {silence,chime} from './sound'
export const steps={en:Headphones,math:Calculator,read:BookOpen,escape:Footprints}
export const pad=n=>String(n).padStart(2,'0')
export const clock=n=>Math.floor(n/60)+':'+pad(n%60)
export function Fish(){return <img className="fish" alt="sardinek" src="./art/ikona-192.png"/>}
export function Resources({k}){
  return <div className="resources">
    <span title="Zkušenosti"><Star weight="fill" size={22}/> {k.xp} XP</span>
    <span title="Zlaté sardinky"><Fish/> {k.fish}</span>
  </div>
}
export function Sound({f,save}){
  return <button className="circle" aria-label={f.sound?'Vypnout zvuk':'Zapnout zvuk'} onClick={()=>{
    f.sound=!f.sound;silence();if(f.sound)chime();save()
  }}>{f.sound?<SpeakerHigh/>:<SpeakerSlash/>}</button>
}
export function Pop({title,close,children}){
  const ref=useRef(null)
  useEffect(()=>{
    const d=ref.current
    d.showModal()
    return ()=>d.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="pop">
      <div className="row"><h2>{title}</h2><button aria-label="Zavřít" className="circle" onClick={close}><X/></button></div>
      {children}
    </div>
  </dialog>
}
// Coordinates in the original transparent character atlas.
const frames=[[125,49,303,438],[530,99,381,387],[981,76,512,409],[51,630,447,332],[546,635,391,326],[981,561,519,418]]
export function Sprite({id=0}){
  const [x,y,w,h]=frames[id]
  return <span aria-hidden="true" className="sprite" style={{aspectRatio:w+'/'+h,backgroundSize:(153600/w)+'% '+(102400/h)+'%',backgroundPosition:(100*x/(1536-w))+'% '+(100*y/(1024-h))+'%'}}/>
}
export function Avatar({id}){
  return <span className={'avatar a'+id}><Sprite id={id}/></span>
}
export function Landscape({i}){
  return <span className="landscape" aria-hidden="true" style={{backgroundPosition:(i%2*100)+'% '+Math.floor(i/2)*50+'%'}}/>
}
