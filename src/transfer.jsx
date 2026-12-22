import React,{useState,useRef} from 'react'
import {DownloadSimple,UploadSimple} from '@phosphor-icons/react'
import {parseBackup} from './backup'
import {Pop} from './ui'

export function Transfer({f,save}){
  const [backup,setBackup]=useState(null)
  const [error,setError]=useState('')
  const input=useRef(null)
  function download(){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(f)],{type:'application/json'}))
    a.download='sardinka-'+new Date().toISOString().slice(0,10)+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  async function load(e){
    const file=e.target.files[0]
    if(!file)return
    e.target.value=''
    setError('')
    try{
      if(file.size>2e6)throw Error()
      setBackup(parseBackup(await file.text()))
    }catch{setError('Tento soubor není platná záloha Akademie. Uložený postup se nezměnil.')}
  }
  return <section className="panel report">
    <h3>Záloha a přenos</h3>
    <p>Oba profily a iglú jsou uložené v tomto prohlížeči. Pro přenos na jiné zařízení ulož zálohu a tam ji načti.</p>
    <div className="actions" style={{marginTop:16,flexWrap:'wrap',gap:12}}>
      <button className="secondary" onClick={download}><DownloadSimple/>Uložit zálohu</button>
      <button className="secondary" onClick={()=>input.current.click()}><UploadSimple/>Načíst zálohu</button>
      <input hidden ref={input} type="file" accept=".json,application/json" onChange={load}/>
    </div>
    {error&&<p role="alert">{error}</p>}
    {backup&&<Pop title="Obnovit ze zálohy?" close={()=>setBackup(null)}>
      <p>Záloha pro profily {backup.kids[0].name} a {backup.kids[1].name} nahradí místní výsledky, nastavení i iglú. Postupy se nesloučí.</p>
      <button className="primary" onClick={()=>{
        if(save(backup))location.reload()
        else{setBackup(null);setError('Zálohu se nepodařilo uložit.')}
      }}>Obnovit obě děti</button>
      <button className="secondary" onClick={()=>setBackup(null)}>Zrušit</button>
    </Pop>}
  </section>
}
