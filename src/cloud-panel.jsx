import React,{useState,useSyncExternalStore} from 'react'
import {CloudCheck,CloudArrowUp,Copy,Devices,Key,DownloadSimple} from '@phosphor-icons/react'
import {Pop} from './ui'
import {formatCode} from './vault'

const messages={
  empty:'Zálohování se spustí při prvním uložení hry.',
  pending:'Čeká se na uložení změn.',
  saved:'Postup je zálohovaný na serveru.',
  storage:'Zkontroluj místní úložiště. Stáhni si zálohu do souboru.',
  waiting:'Změny jsou v prohlížeči. Po připojení je zkusíme uložit znovu.',
  off:'Postup se teď ukládá jen v tomto prohlížeči.',
  invalid:'Zálohu se nepodařilo ověřit. Místní postup zůstal zachovaný.',
  missing:'Server tuto zálohu nenašel. Místní postup zůstal zachovaný.',
  size:'Záloha je příliš velká. Ulož ji do souboru.',
  conflict:'Stejný profil se změnil na dvou zařízeních. Vyber, který postup zachovat.',
  newer:'Na jiném zařízení je další postup. Po návratu na mapu zkontrolujeme změny.'
}
const when=stamp=>new Date(stamp).toLocaleString('cs-CZ',{day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})
function Summary({data,label}){
  return <div className="savePreview"><strong>{label}</strong>
    {data.kids.map(k=><div key={k.grade}>{k.name} · {k.xp} XP · {k.fish} 🐟
      {k.current&&<small> · {Math.floor(k.current.elapsed/60)} min v misi</small>}</div>)}
  </div>
}
export function CloudNotice({cloud,show}){
  const {status}=useSyncExternalStore(cloud.subscribe,cloud.snapshot)
  if(!['conflict','missing','invalid','size'].includes(status))return null
  return <div className="warning" role="status">{messages[status]} <button onClick={show}>Nastavení a záloha</button></div>
}

export function CloudPanel({cloud,f,download}){
  const s=useSyncExternalStore(cloud.subscribe,cloud.snapshot)
  const [dialog,open]=useState(''),[input,setInput]=useState(''),[row,setRow]=useState(null)
  const [message,tell]=useState(''),[busy,lock]=useState(false)
  const close=()=>{if(!busy){open('');tell('');setRow(null);setInput('')}}
  const error={
    code:'Kód má 32 znaků. Zkontroluj všech osm skupin.',
    missing:'Pro tento kód není uložená záloha. Ověř ho na původním zařízení.',
    invalid:'Zálohu se nepodařilo ověřit. Místní výsledky zůstávají.',
    changed:'Záloha se mezitím změnila. Načti ji znovu.',
    stale:'Změny v jiné kartě. Otevři hru znovu.',
    storage:'Prohlížeč nemohl uložit změnu.',
  }
  async function run(action){
    if(busy)return
    lock(true);tell('')
    try{await action()}catch(e){tell(error[e.message]||'Akce se nezdařila. Zkontroluj připojení a zkus to znovu.')}
    finally{lock(false)}
  }
  const done=()=>{open('');setInput('');setRow(null);tell('')}
  const previous=cloud.previous()
  return <section className="report panel cloudPanel" aria-label="Rodinná záloha">
    <h3>{s.status==='saved'?<CloudCheck/>:<CloudArrowUp/>}Rodinná záloha</h3>
    <p role="status" className={s.status==='saved'?'cloudOk':''}>{messages[s.status]} {s.stamp&&<span>Poslední záloha {when(s.stamp)}.</span>}</p>
    <p>Oba profily, rozdělané mise i iglú se před odesláním zašifrují. Pro obnovu po smazání dat nebo na jiném zařízení si uschovej rodinný kód mimo tento prohlížeč.</p>
    <div className="cloudActions">
      {s.status==='conflict'&&<button className="primary" onClick={()=>open('resolve')}>Vybrat postup</button>}
      {!!s.rev&&<button className="secondary" onClick={()=>open('code')}><Key/>Ukázat rodinný kód</button>}
      <button className="secondary" onClick={()=>open('join')}><Devices/>Zadat rodinný kód</button>
      {s.status==='off'?<button className="secondary" disabled={busy} onClick={()=>run(()=>cloud.pause(false))}>Zapnout zálohování</button>:
        s.status==='missing'?<button className="secondary" disabled={busy} onClick={()=>run(async()=>{await cloud.remove();await cloud.pause(false)})}>Založit novou zálohu</button>:
        <button className="secondary" disabled={busy} onClick={()=>run(()=>cloud.sync())}>{busy?'Kontroluji…':'Zkontrolovat zálohu'}</button>}
    </div>
    <details>
      <summary>Správa zálohování</summary>
      <div className="cloudActions">
        {s.status!=='off'&&<button className="secondary" disabled={busy} onClick={()=>run(()=>cloud.pause(true))}>Pozastavit zálohování</button>}
        {!!s.rev&&s.status!=='missing'&&<button className="secondary" onClick={()=>open('remove')}>Smazat serverovou zálohu</button>}
        {previous&&<button className="secondary" onClick={()=>download(previous,'pred-prenosem-')}><DownloadSimple/>Stáhnout stav před přenosem</button>}
      </div>
    </details>
    {message&&!dialog&&<p role="alert">{message}</p>}
    {dialog&&<Pop title={({code:'Rodinný kód',join:'Připojit zařízení',resolve:'Vybrat postup',remove:'Smazat zálohu?'})[dialog]} close={close}>
      {dialog==='code'&&<>
        <p>Na dalším zařízení otevři Akademii a v nabídce hráče v části Nastavení a záloha vyber <b>Zadat rodinný kód</b>.</p>
        <output className="familyCode">{formatCode(cloud.code())}</output>
        <p>Kdo má kód, může číst i měnit výsledky obou dětí. Ulož ho třeba do správce hesel. Bez kódu ani původního prohlížeče zálohu neobnovíš.</p>
        <button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(formatCode(cloud.code()));tell('Kód je zkopírovaný.')}catch{tell('Kód označ a zkopíruj ručně.')}}}><Copy/>Kopírovat kód</button>
      </>}
      {dialog==='join'&&(!row?<form className="cloudJoin" onSubmit={e=>{e.preventDefault();run(async()=>setRow(await cloud.preview(input)))}}>
        <label>Rodinný kód z původního zařízení
          <input required autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} value={input} maxLength={70} onChange={e=>setInput(e.target.value)} placeholder="Vlož kód nebo ho opiš"/>
        </label>
        <button className="primary" disabled={busy}>{busy?'Hledám…':'Najít zálohu'}</button>
      </form>:<>
        <Summary label={'Na serveru · '+when(row.stamp)} data={row.snapshot}/>
        <Summary label="V tomto prohlížeči" data={f}/>
        <p>Připojením nahradíš oba místní profily a iglú. Předchozí stav zůstane ke stažení ve správě zálohování. Pokud tady už máte jiný rodinný kód, nejdřív si ho uschovej.</p>
        <button className="primary" disabled={busy} onClick={()=>run(async()=>{await cloud.connect(row);done();location.reload()})}>Připojit a obnovit</button>
      </>)}
      {dialog==='resolve'&&s.remote&&<>
        <Summary label="V tomto prohlížeči" data={f}/>
        <Summary label={'Na serveru · '+when(s.remoteTime)} data={s.remote}/>
        <p>Vybraná verze obou profilů i iglú se použije na propojených zařízeních. Druhou lze stáhnout ve správě zálohování.</p>
        {[true,false].map(server=><button key={String(server)} className="secondary" disabled={busy} onClick={()=>run(async()=>{await cloud.choose(server);done();location.reload()})}>{server?'Použít ze serveru':'Ponechat místní postup'}</button>)}
      </>}
      {dialog==='remove'&&<>
        <p>Odstraníš zálohu obou dětí ze serveru. Tento rodinný kód přestane fungovat. Postup v jednotlivých prohlížečích zůstane.</p>
        <button className="secondary" disabled={busy} onClick={()=>run(async()=>{await cloud.remove();done()})}>Potvrdit smazání ze serveru</button>
      </>}
      {message&&<p role="status">{message}</p>}
      {dialog!=='code'&&<button disabled={busy} className="secondary" onClick={close}>Zrušit</button>}
    </Pop>}
  </section>
}
