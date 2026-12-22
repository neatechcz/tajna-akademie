// Service worker activation is left to the browser. Never reload someone's mission.
export function watchUpdates(build,ready) {
  if(!build || location.protocol==='file:' || !('serviceWorker' in navigator))return
  let registration,disposed=false,lastCheck=0
  function notify(){
    if(!disposed && registration?.waiting && registration.active)ready()
  }
  function installing(){
    registration.installing?.addEventListener('statechange',notify)
  }
  function check(){
    if(!registration || document.hidden || Date.now()-lastCheck<60000)return
    lastCheck=Date.now()
    registration.update().catch(()=>{})
  }
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    if(disposed)return
    registration=reg
    notify()
    installing()
    reg.addEventListener('updatefound',installing)
    // register already checks for a newer script at launch.
    lastCheck=Date.now()
  }).catch(()=>{}) // A restricted browser can still play online and use local saves.
  const interval=setInterval(check,15*60*1000)
  document.addEventListener('visibilitychange',check)
  window.addEventListener('online',check)
  return ()=>{
    disposed=true
    clearInterval(interval)
    registration?.removeEventListener('updatefound',installing)
    document.removeEventListener('visibilitychange',check)
    window.removeEventListener('online',check)
  }
}
