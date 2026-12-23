import {seal} from './parent-archive.js'
import {storageKey,linkKey} from './storage.js'
import {parseBackup} from './backup.js'
import {newCode,cleanCode,vault} from './vault.js'

export {linkKey}
const previousKey=storageKey+'.before-cloud'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const equalGame=(a,b)=>!!a&&!!b&&same(a.kids,b.kids)&&same(a.decor,b.decor)

// Only combine independent edits. Never guess which of two missions is newer.
// A shared purchase belongs with the balance of the child who paid for it.
export function combine(base,local,remote){
  if(equalGame(local,remote))return local
  if(!base)return null
  if(equalGame(base,local))return {...remote,sound:local.sound,active:local.active}
  if(equalGame(base,remote))return local
  if(!same(local.decor,base.decor)&&!same(remote.decor,base.decor))return null
  const merged={...local,kids:[],decor:same(local.decor,base.decor)?remote.decor:local.decor}
  for(const [i,k] of base.kids.entries()){
    const a=local.kids[i],b=remote.kids[i]
    if(!same(k,a)&&!same(k,b)&&!same(a,b))return null
    merged.kids.push(same(k,a)?b:a)
  }
  return merged
}

export function createCloud(store,progress,open=vault){
  let state={status:'empty'},record,link,remote,inFlight,timer,due=Infinity,again=false
  const listeners=new Set()
  let onApply=()=>{},canApply=()=>true
  let copying=false,archiveError=false,checkedFamily
  async function archivePolicy(api){
    if(!link.rev||checkedFamily===link.code||!api.archive)return
    const saved=link
    let policy
    try{policy=await api.archive('policy',link.rev)}catch{return}
    check()
    if(saved!==link)return
    if(policy.managed){
      const enabled=policy.copied!==-1
      if(link.archive!==enabled||link.managed!==enabled||link.copied!==policy.copied)
        setLink({...link,archive:enabled,managed:enabled,copied:policy.copied})
    }else if(link.managed)setLink({...link,archive:false,managed:false,copied:undefined})
    checkedFamily=link.code
  }
  async function copyArchive(){
    if(copying||!link?.archive||link.copied===link.rev||link.paused||!link.base)return
    copying=true
    const saved=link
    try{
      const data=await seal(saved.base,saved.rev,saved.stamp)
      check()
      if(link!==saved)return
      await (await open(saved.code)).archive(saved.managed?'auto':'update',saved.rev,data)
      if(link===saved)setLink({...saved,copied:saved.rev})
      archiveError=false
    }catch{archiveError=true;checkedFamily=undefined}
    finally{
      copying=false
      if(link===saved||link?.copied===saved.rev)notify(state.status,false)
      else if(state.status==='saved')void copyArchive()
    }
  }
  function notify(status,copy=true){
    state={status,archive:!!link?.archive,copied:link?.copied,archiveError,stamp:link?.stamp,rev:link?.rev,remote:remote?.snapshot,
      remoteTime:remote?.stamp,paused:!!link?.paused}
    for(const fn of listeners)fn()
    if(copy&&status==='saved')void copyArchive()
  }
  function check(){
    if(progress.changed()||record!==store.getItem(linkKey))throw Error('stale')
  }
  function setLink(value){
    check()
    const text=JSON.stringify(value)
    store.setItem(linkKey,text)
    record=text
    // The game mutates its live profile in place. Never let those edits change
    // the comparison copy from the last successful sync.
    link=JSON.parse(text)
  }
  function loadLink(){
    const text=store.getItem(linkKey)
    if(record===text)return
    const saved=JSON.parse(text)
    if(saved&&!saved.disabled){
      cleanCode(saved.code)
      if(!Number.isSafeInteger(saved.rev)||saved.rev<0||!saved.writer)throw Error('invalid')
      if(saved.rev)parseBackup(JSON.stringify(saved.base))
    }
    record=text
    link=saved
    remote=null
  }
  function local(){
    check()
    const text=store.getItem(storageKey)
    return text?parseBackup(text):null
  }
  const fresh=code=>({code,writer:newCode(),rev:0})
  const confirmed=(meta,row,base)=>({...meta,rev:row.rev,stamp:row.stamp,base})
  function apply(snapshot,meta,explicit=false){
    check()
    const old=store.getItem(storageKey)
    if(explicit&&old)store.setItem(previousKey,old)
    if(progress.save(snapshot)!==true)throw Error('storage')
    try{setLink(meta)}catch(error){
      if(old)progress.save(parseBackup(old))
      throw error
    }
    Object.assign(progress.data,snapshot)
    remote=null
    onApply()
  }
  async function reconcile(row){
    const game=local()
    if(row.rev<link.rev)throw Error('invalid')
    // A previous request may have committed just as this tab closed.
    const own=row.writer===link.writer&&row.rev===link.rev+1
    const merged=!game?row.snapshot:own?game:combine(link.base,game,row.snapshot)
    if(!merged||(!equalGame(game,merged)&&!canApply())){
      remote=row
      notify(merged?'newer':'conflict')
      return
    }
    const meta=confirmed(link,row,row.snapshot)
    if(!equalGame(game,merged))apply(merged,meta)
    else setLink(meta)
    remote=null
    if(!equalGame(merged,row.snapshot)){again=true;notify('pending')}
    else notify('saved')
  }
  async function transfer(){
    loadLink()
    if(link?.disabled||link?.paused)return notify('off')
    if(progress.warn)return notify('storage')
    const game=local()
    if(!game&&!link?.rev)return notify('empty')
    if(!link)setLink(fresh(newCode()))
    if(remote){
      const held=remote
      const current=await (await open(link.code)).read(held.rev)
      check()
      return reconcile(current||held)
    }
    const api=await open(link.code)
    check()
    await archivePolicy(api)
    check()
    if(!game||equalGame(game,link.base)){
      const row=await api.read(game?link.rev:0)
      check()
      if(row)return reconcile(row)
      return notify('saved')
    }
    const uploading=link
    try{
      const row=await api.save(uploading.rev,game,uploading.writer)
      check()
      setLink(confirmed(uploading,row,game))
      if(!equalGame(game,local())){again=true;notify('pending')}
      else notify('saved')
    }catch(error){
      if(error.message!=='changed')throw error
      check()
      return reconcile(await api.read())
    }
  }
  function sync(){
    clearTimeout(timer);due=Infinity
    if(inFlight){again=true;return inFlight}
    inFlight=transfer().catch(err=>{
      if(err.message==='stale')return
      notify(['size','invalid','missing','storage'].includes(err.message)?err.message:'waiting')
    }).finally(()=>{
      inFlight=null
      if(again){again=false;schedule(700)}
    })
    return inFlight
  }
  function schedule(delay=1000){
    if(due<=Date.now()+delay)return
    due=Date.now()+delay
    clearTimeout(timer)
    timer=setTimeout(sync,delay)
  }
  async function idle(){
    if(inFlight)await inFlight
    loadLink()
    check()
  }
  return {
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    snapshot:()=>state,
    code:()=>link?.code,
    previous:()=>{try{return parseBackup(store.getItem(previousKey))}catch{return null}},
    sync,schedule,
    changed(delay){
      if(state.status==='saved'||state.status==='empty')notify('pending')
      schedule(delay)
    },
    async setArchive(enabled){
      await idle()
      const saved=link
      if(!saved?.rev||enabled&&(saved.paused||!saved.base||state.status!=='saved'))throw Error('waiting')
      const api=await open(saved.code)
      const data=enabled?await seal(saved.base,saved.rev,saved.stamp):undefined
      check()
      if(link!==saved)throw Error('stale')
      await api.archive(enabled?'on':'off',saved.rev,data)
      if(link?.code!==saved.code)throw Error('stale')
      setLink({...link,archive:enabled,managed:false,copied:enabled?saved.rev:undefined})
      archiveError=false
      notify(state.status)
    },
    async preview(input){
      const code=cleanCode(input)
      const row=await (await open(code)).read()
      return {...row,code}
    },
    async connect(row){
      await idle()
      const current=await (await open(row.code)).read()
      check()
      if(current.rev!==row.rev||!same(current.snapshot,row.snapshot))throw Error('changed')
      apply(current.snapshot,confirmed(fresh(row.code),current,current.snapshot),true)
      notify('saved')
    },
    async choose(useServer){
      await idle()
      if(!remote)throw Error('changed')
      const row=remote
      const api=await open(link.code)
      if(useServer){
        if(await api.read(row.rev))throw Error('changed')
        apply(row.snapshot,confirmed(link,row,row.snapshot),true)
      }else{
        const game=local()
        store.setItem(previousKey,JSON.stringify(row.snapshot))
        const result=await api.save(row.rev,game,link.writer)
        setLink(confirmed(link,result,game))
      }
      remote=null
      notify('saved')
    },
    async pause(paused){
      await idle()
      if(paused)setLink(link?.code?{...link,paused:true}:{disabled:true})
      else setLink(link?.code?{...link,paused:false}:fresh(newCode()))
      remote=null
      notify(paused?'off':'pending')
      if(!paused)await sync()
    },
    async remove(){
      await idle()
      if(link?.rev&&state.status!=='missing')await (await open(link.code)).remove(link.rev)
      setLink({disabled:true})
      remote=null
      notify('off')
    },
    watch(allow,updated){
      canApply=allow;onApply=updated
      const wake=()=>sync()
      const changed=e=>{if(e.key===linkKey)schedule(400)}
      const poll=setInterval(()=>{if(!document.hidden&&link?.rev)sync()},45000)
      window.addEventListener('online',wake)
      window.addEventListener('pagehide',wake)
      document.addEventListener('visibilitychange',wake)
      window.addEventListener('storage',changed)
      sync()
      return ()=>{
        clearInterval(poll);clearTimeout(timer)
        window.removeEventListener('online',wake)
        window.removeEventListener('pagehide',wake)
        document.removeEventListener('visibilitychange',wake)
        window.removeEventListener('storage',changed)
      }
    }
  }
}
