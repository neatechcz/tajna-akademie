import React from 'react'
import {Check,Play,Clock,ChartBar,CheckCircle} from '@phosphor-icons/react'
import {names} from './progress'
import {clock,steps} from './ui'
import {taskCount,returnCount} from './mission-overview'
import './mission-plan.css'

const score=row=>row.id==='escape'?returnCount(row.count):taskCount(row.count)
const length=row=>row.seconds%60?clock(row.seconds):row.seconds/60+' min'
const partNumber=v=>'Část '+(v.position+1)+(v.rows.length===4?' ze ':' z ')+v.rows.length

export function MissionTag({view:v}){
  if(v.session)return <span>{v.wins?'Znovu · ':''}{partNumber(v)}</span>
  return v.wins?<span>Splněno {v.wins}×</span>:null
}

function Marker({row}){
  const Icon=row.state==='done'?Check:steps[row.id]
  return <span aria-hidden="true" className="routeMark"><Icon size={21} weight={row.state==='done'?'bold':'duotone'}/></span>
}

export function MissionRoute({view:v,diff}){
  return <>
    {!v.legacy&&<ol className="missionRoute" aria-label="Průběh mise">
      {v.rows.map(row=><li key={row.id} className={row.state} aria-label={row.state==='done'?names[row.id]+', hotovo, '+score(row):undefined} aria-current={row.state==='now'?'step':undefined}>
        <Marker row={row}/>
        <b>{row.id==='escape'?'Útěk':names[row.id]}</b>
        <small>{row.state==='done'?score(row):row.state==='now'?'Tady jsi':length(row)}</small>
      </li>)}
    </ol>}
    {v.session&&<div className="resumePoint"><Play size={16} weight="fill"/>{v.resume}</div>}
    <div className="meta">
      {v.session||!v.wins?<span><Clock/>{v.session?'Zbývá '+clock(v.remaining):'30 min'}</span>:
        <span><CheckCircle weight="fill"/>Mise splněna</span>}
      <b>·</b>
      {v.session||v.hasResult?<span><CheckCircle/>Vyřešeno {taskCount(v.total)}</span>:
        <span><ChartBar weight="fill"/>{diff}</span>}
    </div>
  </>
}

export function PlanDetails({view:v,diff}){
  return <>
    <div className="planHeader">
      <b>{v.session?partNumber(v):v.wins?'Splněno '+v.wins+'×':'Celá mise'}</b>
      <span>{v.session?'Zbývá '+clock(v.remaining):v.hasResult?'Poslední hra':'30 min'}</span>
    </div>
    {v.legacy&&<p>Podrobný výsledek starší hry se neukládal. Při další hře tě čeká tento plán.</p>}
    <ol className="planList" aria-label={v.hasResult?'Výsledek poslední hry':'Části mise'}>
      {v.rows.map(row=>{
        const {id,state,seconds,left}=row
        return <li key={id} className={state} aria-current={state==='now'?'step':undefined}>
          <Marker row={row}/>
          <div className="planDetail">
            <div className="planSubject"><b>{names[id]}</b><span>{state==='now'?'Zbývá '+clock(left):length(row)}</span></div>
            {state==='done'&&<small>Hotovo · {score(row)}</small>}
            {state==='now'&&<>
              <small><Play weight="fill" size={13}/> Tady pokračuješ</small>
              <strong>{v.resume}</strong>
              <span className="planTrack"><i style={{width:100*(seconds-left)/seconds+'%'}}/></span>
              <small>{score(row)} · {clock(seconds-left)} z {clock(seconds)}</small>
            </>}
            {state==='later'&&v.session&&<small>Čeká tě</small>}
          </div>
        </li>
      })}
    </ol>
    {v.replayPlan&&<div className="nextPlan"><b>Při další hře</b>
      <small>{v.replayPlan.map(p=>names[p.id]+' '+length(p)).join(' · ')}</small>
    </div>}
    <p className="planNote">{v.session||v.hasResult?<><ChartBar size={16}/> {diff==='Podle předmětu'?'Obtížnost podle předmětu':diff+' obtížnost'} · </>:null}Čas běží jen při hraní. Za dokončení získáš 10 sardinek navíc.</p>
  </>
}
