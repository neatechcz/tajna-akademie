import React,{useState} from 'react'
import {BookOpen,Check,SpeakerHigh,Medal,Trophy,GameController,Star,Clock,Headphones,FlagPennant,Fish as FishIcon,CheckCircle,ArrowRight,House,ShieldCheck} from '@phosphor-icons/react'
import {lessons} from './content'
import {names,subjects,week,difficulty,level,adjust,buy} from './progress'
import {Fish,Pop,steps} from './ui'
import {speak,chime} from './sound'
import {Duo} from './duo'
import {Transfer} from './transfer'
import './family.css'

const items=[
 ['lights','Lucerna',0,3,20,20],
 ['plant','Květina',1,5,9,72],
 ['toy','Plyšový méďa',2,8,26,81],
 ['ball','Míč',3,9,35,87],
 ['cat','Kočičí parťák',4,12,93,82],
 ['rocket','Model rakety',5,15,38,46],
 ['award','Zlatý pohár',6,18,12,44],
 ['globe','Glóbus',7,21,31,43],
]
function Decor({id}){
  return <i className="decor" style={{backgroundPosition:(id%4*100/3)+'% '+Math.floor(id/4)*100+'%'}}/>
}
export function Base({f,k,save}){
  const [chosen,setChosen]=useState(null)
  const [music,setMusic]=useState(false)
  const [duo,setDuo]=useState(false)
  return <>
    <div className="row sectionTitle"><h1>Naše iglú</h1><button className="secondary" onClick={()=>{if(!music){f.sound=true;save()}setMusic(!music)}}><Headphones/>{music?'Vypnout hudbu':'Pustit hudbu'}</button></div>
    {music&&<audio muted={!f.sound} loop autoPlay src="./sounds/operace-sardinka.mp3" ref={el=>{if(el)el.volume=.35}}/>}
    <div className="room" aria-label="Společná základna">
      {items.filter(([id])=>f.decor.includes(id)).map(([id,label,icon,,x,y])=><span key={id} role="img" aria-label={label} style={{left:x+'%',top:y+'%'}}><Decor id={icon}/></span>)}
    </div>
    <div className="titleRow"><h2><House weight="duotone"/>Vybavení iglú</h2><p>Za sardinky můžeš vybavit společný domov obou tučňáků.</p></div>
    <div className="shop">{items.map(item=>{
      const [id,label,icon,cost]=item,owned=f.decor.includes(id)
      return <button key={id} disabled={owned} className={'panel '+(owned?'owned':'')} onClick={()=>setChosen(item)}>
        <span className="object"><Decor id={icon}/></span><b>{label}</b>
        <span className="price">{owned?<><Check size={17}/> V iglú</>:<><Fish/>{cost}</>}</span></button>
    })}</div>
    <div className="panel coop"><h2><GameController/>Loupež pro dva</h2><p>Jeden z vás odposlechne vysílačku a druhý spočítá kód. Každý získá sardinku. Pak můžete vyrazit na loupež!</p>
      <button className="secondary" onClick={()=>{setMusic(false);setDuo(true)}}>Společná příprava</button>
      <a className="secondary" href="./loupez/index.html" rel="noopener" target="_blank">Hrát Operaci Sardinka <ArrowRight/></a></div>
    {duo&&<Duo f={f} save={save} close={()=>setDuo(false)}/>}
    {chosen&&<Pop title={chosen[1]} close={()=>setChosen(null)}><div className="previewIcon"><Decor id={chosen[2]}/></div>
      <p>{k.fish>=chosen[3]?'Vybavení uvidíte v iglú oba.':'Ještě potřebuješ další sardinky. Jednu získáš za každých pět vyřešených úkolů.'}</p>
      <button className="primary" disabled={k.fish<chosen[3]} onClick={()=>{
        if(buy(f,f.active,chosen[0],chosen[3])&&f.sound)chime('win')
        save();setChosen(null)
      }}>Pořídit za {chosen[3]} <Fish/></button>
    </Pop>}
  </>
}

export function WordList({words,k,f,save}){
  return <div className="wordGrid">{words.map(({en,cs,emoji})=>
    <button className="word" key={en} onClick={()=>{f.sound=true;save();speak(en,'en-US')}}>
      <span className="object">{emoji}</span><span>{en}<small>{cs}</small></span>
      {k.words[en]?.streak>=3?<CheckCircle weight="fill" color="var(--mint)"/>:<SpeakerHigh size={19}/>}
    </button>)}</div>
}
export function NotebookPage({k,f,save}){
  const medals=[
    [Star,'První stopa',k.xp>0,'Vyřeš první úkol'],
    [Headphones,'Na příjmu',Object.values(k.words).filter(w=>w.mastered).length>=8,'Poznej 8 slov třikrát za sebou'],
    [FishIcon,'Sběratel',k.earned>=10,'Nasbírej 10 sardinek'],
    [FlagPennant,'Tajný agent',Object.keys(k.done).length>0,'Dokonči jednu misi'],
    [Trophy,'Polární legenda',lessons.every((_,i)=>k.done[i]),'Dokonči všech šest misí']
  ]
  const [index,select]=useState(k.current?.lesson??0)
  return <>
    <div className="sectionTitle"><h1>Deník agenta</h1></div>
    <div className="titleRow"><h2><Medal weight="duotone"/>Moje odznaky</h2><p>Do další úrovně zbývá {100-k.xp%100} XP.</p></div>
    <div className="badges">{medals.map(([Icon,label,done,rule])=>
      <div key={label} className={'panel '+(done?'earned':'')}><Icon size={44} weight="duotone"/><b>{label}</b><small>{done?'Získáno':rule}</small></div>)}</div>
    <div className="titleRow"><h2><BookOpen weight="duotone"/>Slovníček</h2><p>Klepni na slovíčko a poslechni si ho.</p></div>
    <div className="filters">{lessons.map(({title},i)=><button key={title} aria-pressed={i===index} className="secondary" onClick={()=>select(i)}>{title}</button>)}</div>
    <WordList words={lessons[index].words} {...{k,f,save}}/>
  </>
}

export function Parents({k,f,save,before,ready,pickPlayer,cloud}){
  const [which,setWhich]=useState(f.active)
  const kid=f.kids[which]
  const weekly=week(kid)
  const all=Object.entries(kid.skills)
  const challenging=Object.entries(kid.words).filter(([,w])=>w.streak<2).map(([en])=>en)
  const difficultyAreas=all.filter(([,v])=>v.total>=3&&v.right/v.total<.7).map(([s])=>s)
  const metrics=[
    ['Minuty učení',Math.floor(weekly.seconds/60)],['Hotové mise',weekly.completed],['Nová slovíčka',weekly.newWords],
    ['Bez pomoci',weekly.total?Math.round(100*weekly.right/weekly.total)+' %':'–']
  ]
  return <>
    <div className="sectionTitle"><h1>Pro rodiče</h1></div>
    <div className="filters">{f.kids.map((child,i)=>
      <button key={i} className="secondary" aria-pressed={which===i} onClick={()=>setWhich(i)}>{child.name} · {child.grade}. třída</button>)}
      <button className="secondary playProfile" onClick={()=>pickPlayer(which)}><GameController/>Hrát jako {kid.name}</button>
    </div>
    <div className="titleRow"><h2><Clock/>Posledních 7 dní</h2></div>
    <div className="metrics">{metrics.map(([label,value])=><div className="panel" key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
    <div className="report panel">
      <h3>{weekly.total?'Jak se daří':all.length?'Poslední týden bez úkolů':'Čekáme na první úkoly'}</h3>
      <p>{weekly.total?'Samostatně vyřešeno '+weekly.right+' z '+weekly.total+' úkolů za poslední týden.':all.length?'K rozehraným misím se dá kdykoliv vrátit.':'Až dítě začne hrát, uvidíš tu přehled odpovědí a doporučení pro další trénink.'}</p>
      {all.length>0&&<h3 style={{marginTop:20}}>Celkový přehled</h3>}
      {difficultyAreas.length>0&&<p>Příště se zaměřte na {difficultyAreas.join(', ').toLocaleLowerCase('cs')}.</p>}
      {challenging.length>0&&<p>K zopakování se hodí {challenging.slice(0,8).join(', ')}.</p>}
      {all.length>0&&<details><summary>Dovednosti a úspěšnost bez pomoci</summary>
        {all.map(([skill,v])=><div className="skill" key={skill}><span>{skill}</span><span>{v.right} z {v.total}</span><progress max={v.total} value={v.right}/></div>)}</details>}
    </div>
    <div className="titleRow"><h2><ShieldCheck/>Nastavení pro {kid.grade}. třídu</h2><p>Změny se ukládají hned. Obtížnost platí od dalšího nového úkolu, skladba od nové mise.</p></div>
    <div className="panel settings">
      <div className="formRow">
        <label>Jméno agenta<input key={which} maxLength={20} defaultValue={kid.name} onBlur={e=>{kid.name=e.target.value.trim()||kid.name;e.target.value=kid.name;save()}}/></label>
        <label>Zadat další misi<select value={kid.assigned??''} onChange={e=>{kid.assigned=e.target.value===''?null:Number(e.target.value);save()}}>
          <option value="">Automaticky</option>{lessons.map(({title},i)=><option key={title} value={i}>{title}</option>)}</select></label>
        <label>Více času na<select value={kid.priority??''} onChange={e=>{kid.priority=e.target.value||null;save()}}>
          <option value="">Běžný plán</option>{subjects.filter(s=>kid.enabled[s]).map(s=><option key={s} value={s}>{names[s]}</option>)}</select></label>
      </div>
      {subjects.map(s=>{
        const Icon=steps[s]
        return <div className="subjectSetting" key={s}>
          <label><input type="checkbox" checked={kid.enabled[s]} disabled={kid.enabled[s]&&subjects.filter(t=>kid.enabled[t]).length===1} onChange={e=>{
            kid.enabled[s]=e.target.checked;if(kid.priority===s&&!kid.enabled[s])kid.priority=null;save()
          }}/><Icon/>{names[s]}</label>
          <small>{kid.enabled[s]?'Nyní • '+difficulty[level(kid,s)]:'Vypnuto pro nové mise'}</small>
          <select aria-label={'Obtížnost • '+names[s]} value={kid.manual[s]} onChange={e=>{adjust(kid,s,Number(e.target.value));save()}}>
            {difficulty.map((v,i)=><option key={v} value={i}>{v}</option>)}
          </select>
        </div>
      })}
      <p>Automatický režim začíná na střední. Po pěti samostatně vyřešených úkolech v řadě úroveň zvýší. Po dvou s pomocí v řadě ji sníží. Nahrávku lze přehrávat bez omezení.</p>
    </div>
    <Transfer cloud={cloud} f={f} save={save} before={before} ready={ready}/>
  </>
}
