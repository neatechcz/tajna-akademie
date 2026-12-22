import React,{useEffect} from 'react'
import {CaretLeft,CaretRight,CaretUp,CaretDown,House,SpeakerHigh,Check,Trophy,ArrowRight} from '@phosphor-icons/react'
import {lessons} from './content'
import {escapeRound,step,patrol,walls} from './escape'
import {grant} from './progress'
import {Sprite,Fish} from './ui'
import {chime,speak} from './sound'

export function pairs(k){
  const c=k.current
  const offset=(c.counts.en/8-1)*4
  const available=lessons[c.lesson].words
  const words=[0,1,2,3].map(i=>available[(offset+i)%available.length])
  const order=[0,1,2,3]
  for(let i=3;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  return {words,order,solved:[],selected:null,miss:null}
}
export function Memory({k,f,save,next}){
  const game=k.current.minigame
  const sound=i=>{
    f.sound=true
    game.selected=i
    game.miss=null
    speak(game.words[i].en,'en-US')
    save()
  }
  const pick=i=>{
    if(game.selected===i){
      game.solved.push(i)
      game.miss=null
      game.selected=null
      if(game.solved.length===4)grant(k)
      if(f.sound)chime(game.solved.length===4?'win':'ok')
    }else{
      game.miss=i
      if(f.sound)chime('try')
    }
    save()
  }
  return <section className="gameBox">
    <h1>Zvukové pexeso</h1>
    <p>Poslechni si jednu vysílačku a najdi její obrázek.</p>
    <div className="pairs">
      {game.words.map((word,i)=><button key={word.en} aria-label={'Vysílačka '+(i+1)} disabled={game.solved.includes(i)} aria-pressed={game.selected===i} onClick={()=>sound(i)}>
        {game.solved.includes(i)?<Check/>:<SpeakerHigh weight="fill" size={35}/>}</button>)}
      {game.order.map(i=><button key={i} className={game.miss===i?'miss':''} disabled={game.selected===null||game.solved.includes(i)} onClick={()=>pick(i)}>{game.solved.includes(i)?<Check/>:game.words[i].emoji}</button>)}
    </div>
    {game.solved.length===4?<button className="primary" onClick={next}>Všechny dvojice! +1 <Fish/><ArrowRight/></button>:<p aria-live="polite">{game.miss!==null?'Zkus jiný obrázek.':'Nalezené dvojice • '+game.solved.length+' ze 4'}</p>}
  </section>
}

const moves=[['Nahoru',CaretUp],['Vlevo',CaretLeft],['Dolů',CaretDown],['Vpravo',CaretRight]]
export function Escape({f,k,save,paused}){
  const g=k.current.minigame
  const seal=patrol[g.turn%patrol.length]
  const blocks=walls[g.round%walls.length]
  function move(i){
    if(paused)return
    const next=step(g,i)
    if(next===g)return
    if(next.round>g.round){
      grant(k)
      if(f.sound)chime('win')
    }else if(f.sound&&next.alert)chime('try')
    else if(f.sound&&next.loot&&!g.loot)chime()
    k.current.minigame=next
    save()
  }
  useEffect(()=>{
    const key=e=>{
      const i=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].indexOf(e.key)
      if(i>=0&&!paused){e.preventDefault();move(i)}
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  return <section className="gameBox escape">
    <h1>{g.loot?'Vrať se domů!':'Ulov sardinku!'}</h1>
    <p aria-live="polite">{g.alert?'Tuleň tě zahlédl. Vyraz znovu!':g.loot?'Dones rybku k domečku vlevo dole.':'Dojdi k rybce vpravo nahoře. Pozor na tuleně!'}</p>
    <div className="board">{Array.from({length:35},(_,i)=>
      <span key={i} className={blocks.includes(i)?'crate':i===28?'homeCell':''}>
        {i===g.player?<Sprite id={f.active}/>:i===seal?<Sprite id={2}/>:i===6&&!g.loot?<Fish/>:i===28?<House weight="fill" size={30}/>:null}
      </span>)}</div>
    <div className="controls">{moves.map(([label,Icon],i)=><button key={label} aria-label={label} onClick={()=>move(i)}><Icon size={28}/></button>)}</div>
    <small><Trophy size={18}/> Úspěšné návraty • {g.round}</small>
  </section>
}
