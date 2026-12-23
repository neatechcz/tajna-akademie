import React,{useReducer,useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {MapTrifold,House,Notebook,ShieldCheck,CaretDown,CheckCircle,Play,FlagPennant,Gear,IconContext,SpeakerHigh,Compass,ArrowRight} from '@phosphor-icons/react'
import '@fontsource-variable/nunito'
import './style.css'
import {lessons} from './content'
import {recommend,difficulty,level,start,missionSession,segment,names} from './progress'
import {Resources,Sound,Avatar,Landscape,Pop,pad} from './ui'
import {speak,silence,chime,speakAssignment} from './sound'
import {Base,NotebookPage,Settings} from './family'
import {Parents} from './parent-report'
import {Training} from './training'
import {openProgress,storageKey} from './storage'
import {createCloud} from './cloud'
import {CloudNotice} from './cloud-panel'
import {missionOverview} from './mission-overview'
import {MissionTag,MissionRoute,PlanDetails} from './mission-plan'
import {watchUpdates} from './updates'

const build=document.querySelector('meta[name="akademie-build"]')?.content
let store
try {store=window.localStorage} catch { /* browser blocks storage */ }
const progress=openProgress(store,build)
const data=progress.data
// Never send saved games to static mirrors, the extracted ZIP or third-party hosts.
const hosted=['https://tajna-akademie.soukupvaclav.chatgpt.site','http://127.0.0.1:4789'].includes(location.origin)
const cloud=hosted&&store&&globalThis.crypto?.subtle?createCloud(store,progress):null
const tabs=[['Mise',MapTrifold],['Moje iglú',House],['Deník',Notebook]]
const pages=['home','base','notebook','parents']

function Missions({f,k,index,select,play,save}){
  const [info,setInfo]=useState(false)
  const {title,intro}=lessons[index]
  const view=missionOverview(k,index)
  const {session,wins}=view
  const label=session?'Pokračovat':wins?'Hrát znovu':'Spustit misi'
  const levels=(view.replayPlan||view.rows).filter(p=>p.id!=='escape').map(p=>level(k,p.id))
  const diff=levels.every(l=>l===levels[0])?difficulty[levels[0]]:'Podle předmětu'
  const done=lessons.filter((_,i)=>k.done[i]).length
  const alternate=index>0
  const brief=<p>{intro} <button aria-label="Přečíst zadání" className="inlineVoice" onClick={()=>{f.sound=true;save();speak(title+'. '+intro)}}><SpeakerHigh size={20}/></button></p>
  const launch=<button className="primary" onClick={play}><Play weight="fill"/>{label}</button>
  const showStatus=done>0||k.current||Object.keys(k.saved).length>0
  return <>
    <section className={'banner '+(alternate?'other':'')} aria-label="Vybraná mise">
      {alternate?<div className="scenery"><Landscape i={index}/></div>:<div className="coverArt"/>}
      <div className="bannerCopy" key={index}>
        <div className="tag"><FlagPennant weight="fill" size={19}/> Mise {pad(index+1)}<MissionTag view={view}/></div>
        <h1>{title}</h1>
        {!session&&!wins&&brief}
        <MissionRoute view={view} diff={diff}/>
        <div className="actions">{launch}
        <button className="link" onClick={()=>setInfo(true)}>Plán mise <ArrowRight size={18}/></button></div>
      </div>
    </section>
    <section className="map">
      <div className="row"><h2><Compass weight="duotone"/>Mapa misí</h2><div className="progressLabel"><CheckCircle weight="fill" size={20}/>{done} z {lessons.length} splněno</div></div>
      <div className="cards">
        {lessons.map(({title},i)=>{
          const progress=missionSession(k,i)
          return <button key={title} aria-pressed={i===index} className={'missionCard '+(i===index?'selected':'')} onClick={()=>{
            silence();select(i)
            if(innerWidth<740) window.scrollTo({top:0,behavior:'instant'})
          }}>
            <div className="thumb"><Landscape i={i}/><span className="number">{k.done[i]?<CheckCircle weight="fill"/>:pad(i+1)}</span></div>
            <strong>{title}</strong>
            {showStatus&&<small className={'mapStatus '+(progress?'now':k.done[i]?'done':'')}>
              {progress?<><Play size={12} weight="fill"/>{names[segment({current:progress}).id]}</>:k.done[i]?'Splněno':'Nová mise'}
            </small>}
            {progress&&<span className="miniProgress"><i style={{width:100*missionOverview(k,i).fraction+'%'}}/></span>}
          </button>
        })}
      </div>
    </section>
    {info&&<Pop title={'Plán mise · '+title} close={()=>setInfo(false)}>
      <PlanDetails view={view} diff={diff}/>
      {(session||!!wins)&&<div className="planBrief">{brief}</div>}
      {launch}
    </Pop>}
  </>
}

function App(){
  const f=data,k=f.kids[f.active]
  const [,refresh]=useReducer(v=>v+1,0)
  const [page,setPage]=useState('home')
  const [chooser,choose]=useState(false)
  const [ready,setReady]=useState(false)
  useEffect(()=>watchUpdates(build,()=>setReady(true)),[])
  const [stale,conflict]=useState(false)
  useEffect(()=>{
    const onStorage=e=>{
      if((!e.key||e.key===storageKey)&&progress.changed()){
        silence()
        conflict(true)
      }
    }
    window.addEventListener('storage',onStorage)
    return ()=>window.removeEventListener('storage',onStorage)
  },[])
  const [index,select]=useState(()=>recommend(k,lessons.length))
  const safePage=useRef(false)
  safePage.current=(page==='home'||page==='parents')&&!chooser&&!stale
  useEffect(()=>cloud?.watch(()=>safePage.current&&!document.querySelector('dialog[open]'),()=>{
    select(recommend(f.kids[f.active],lessons.length))
    refresh()
  }),[])
  useEffect(()=>{if(page==='home'||page==='parents'||page==='settings')cloud?.schedule(250)},[page])
  const save=(snapshot=f,delay=850)=>{
    const result=progress.save(snapshot)
    if(result==='stale'){silence();conflict(true);return false}
    if(result)cloud?.changed(delay)
    refresh()
    return result
  }
  const go=i=>{
    silence()
    if(page!=='home' && i==='home'){
      select(page==='training'&&k.current?k.current.lesson:recommend(k,lessons.length))
    }
    setPage(i);window.scrollTo(0,0)
  }
  useEffect(()=>{window.scrollTo(0,0)},[page])
  const pickPlayer=i=>{
    silence()
    f.active=i
    choose(false)
    save()
    select(recommend(f.kids[i],lessons.length))
    setPage('home')
  }
  const play=()=>{
    start(k,index)
    save();go('training')
    if(f.sound){
      const {task,intro}=k.current
      if(!intro&&task&&!task.solved&&k.grade===1)speakAssignment(task.q,task.ref.subject)
      else chime()
    }
  }
  if(stale)return <main className="wrap training"><section className="gameBox">
    <h1>Hra pokračuje jinde</h1>
    <p>V jiné záložce se změnil postup. Až tam hru pozastavíš, můžeš pokračovat tady.</p>
    <button className="primary" onClick={()=>location.reload()}>Načíst aktuální postup</button>
  </section></main>
  const props={f,k,save,go,warning:progress.warn}
  return <IconContext.Provider value={{size:23,weight:'bold'}}>
    {cloud&&page==='home'&&<CloudNotice cloud={cloud} show={()=>go('settings')}/>}
    {ready&&page==='home'&&<div className="warning" role="status">Nová verze je připravená. <a style={{color:'inherit',textDecoration:'underline'}} href="./aktualizace.html">Otevřít aktualizaci</a></div>}
    {progress.warn&&<div role="alert" className="warning">{progress.warn}</div>}
    {progress.restored&&page!=='training'&&<div className="warning" role="status">Postup se podařilo obnovit z automatické zálohy.</div>}
    {page==='training'?<Training {...props}/>:<>
    <header>
      <div className="wrap">
        <button className="brand" onClick={()=>go('home')}>
          <img src="./art/ikona-192.png" alt=""/>
          <span>Operace <em>Sardinka</em><small>Tajná akademie</small></span>
        </button>
        <nav>{tabs.map(([label,Icon],i)=><button className="navTab" key={label} aria-current={page===pages[i]?'page':undefined} onClick={()=>go(pages[i])}><Icon weight={page===pages[i]?'fill':'bold'}/>{label}</button>)}</nav>
        <div className="topActions">{page!=='parents'&&<Sound {...props}/>}<button className={'parents '+(page==='parents'?'active':'')} aria-label="Pro rodiče" onClick={()=>go('parents')}><ShieldCheck/><span>Pro rodiče</span></button></div>
      </div>
    </header>
    <main className="wrap">
      {page!=='parents'&&page!=='settings'&&<div className="profileBar row">
        <button className="agent" aria-label="Změnit agenta" onClick={()=>choose(true)}>
          <Avatar id={f.active}/><div><strong>{k.name} <CaretDown size={16}/></strong><small>{k.grade}. třída <b>·</b> Úroveň {1+Math.floor(k.xp/100)}</small></div>
        </button>
        <Resources k={k}/>
      </div>}
      {page==='home'&&<Missions {...props} index={index} select={select} play={play}/>}
      {page==='base'&&<Base {...props}/>}
      {page==='notebook'&&<NotebookPage {...props}/>}
      {page==='parents'&&<Parents kids={f.kids} cloud={cloud}/>}
      {page==='settings'&&<Settings {...props} cloud={cloud} pickPlayer={pickPlayer} before={progress.before} ready={ready}/>}
    </main>
    <footer className="voiceNote">Hlasy v nahrávkách vytvořila umělá inteligence.</footer>
    {chooser&&<Pop title="Kdo dnes hraje?" close={()=>choose(false)}>
      {f.kids.map((kid,i)=><button key={i} className={'chooseAgent '+(i===f.active?'on':'')} onClick={()=>pickPlayer(i)}><Avatar id={i}/><span>{kid.name}<small>{kid.grade}. třída</small></span>{i===f.active&&<CheckCircle weight="fill"/>}</button>)}
      <button className="secondary" onClick={()=>{choose(false);go('settings')}}><Gear/>Nastavení a záloha</button>
    </Pop>}
    </>}
  </IconContext.Provider>
}
createRoot(document.getElementById('root')).render(<App/>)
