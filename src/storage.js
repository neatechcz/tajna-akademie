import {family} from './progress.js'
import {parseBackup} from './backup.js'

// The original key is shared with the first published version. Never clear it on upgrade.
export const storageKey='sardinka.akademie.v1'
export const linkKey=storageKey+'.cloud-v1'
const mirror=storageKey+'.copy'
const checkpoint=storageKey+'.before-update'
const release=storageKey+'.release'
const damaged=storageKey+'.unreadable'

function valid(value) {
  try {return parseBackup(value)} catch {return null}
}

export function openProgress(store,build) {
  let lastSaved=null, locked=false
  const state={data:family(),warn:'',restored:false,before:null,save,
    changed:()=>store.getItem(storageKey)!==lastSaved}
  const failed='Postup se nedaří uložit. Před zavřením hry si v nabídce hráče v části Nastavení a záloha ulož zálohu do souboru.'
  const partial='Postup je uložený, ale pro další kopii není místo. V nabídce hráče v části Nastavení a záloha si stáhni zálohu.'
  try {
    lastSaved=store.getItem(storageKey)
    let current=valid(lastSaved)
    const previous=valid(store.getItem(checkpoint))
    state.before=previous
    if(!current) {
      // An older tab must never downgrade data produced by a future schema.
      let version
      try {version=JSON.parse(lastSaved)?.version} catch { /* truncated JSON */ }
      // Prefer the last confirmed sync over a potentially much older build checkpoint.
      let synced
      try{synced=valid(JSON.stringify(JSON.parse(store.getItem(linkKey))?.base))}catch{ /* damaged metadata */ }
      const fallback=valid(store.getItem(mirror))||synced||previous
      if(version!=null && version!==1) {
        locked=true
        state.warn='Tento postup patří jiné verzi hry. Zavři všechny karty Akademie a otevři ji znovu. Původní data jsou chráněná.'
        return state
      }
      if(lastSaved!==null && !fallback) {
        locked=true
        state.warn='Uložený postup nelze přečíst. Původní data zůstala zachována. V nabídce hráče v části Nastavení a záloha načti vlastní zálohu.'
        return state
      }
      if(fallback) {
        current=fallback
        state.data=current
        if(state.changed())throw Error('Storage changed')
        if(lastSaved!==null)store.setItem(damaged,lastSaved)
        const raw=JSON.stringify(current)
        store.setItem(storageKey,raw)
        lastSaved=raw
        state.restored=true
      }
    }
    if(current)state.data=current
    try {
      if(build && store.getItem(release)!==build && !state.changed()) {
        if(current) {
          store.setItem(checkpoint,lastSaved)
          state.before=JSON.parse(lastSaved)
        }
        store.setItem(release,build)
      }
      if(current && !state.changed() && store.getItem(mirror)!==lastSaved)store.setItem(mirror,lastSaved)
    } catch {state.warn=partial}
  } catch {
    locked=true
    state.warn=failed
  }
  return state

  function save(snapshot) {
    const importing=snapshot!==state.data
    if(locked && !importing)return false
    try {
      if(state.changed())return 'stale'
      const raw=JSON.stringify(snapshot)
      // A bad state from a changed lesson must not replace both healthy copies.
      parseBackup(raw)
      if(importing && locked && lastSaved!==null)store.setItem(damaged,lastSaved)
      store.setItem(storageKey,raw)
      lastSaved=raw
      locked=false
      state.warn=''
      try {store.setItem(mirror,raw)} catch {state.warn=partial}
      return true
    } catch {
      state.warn=failed
      return false
    }
  }
}
