// Service worker activation is left to the browser. Never reload someone's mission.
export function watchUpdates(build,ready) {
  if(!build || location.protocol==='file:' || !('serviceWorker' in navigator))return
  let registration,disposed=false,lastCheck=0
  const direct=/^\/aktualizace(?:\.html)?$/.test(location.pathname)
  function notify(){
    if(disposed||!registration?.waiting||!registration.active)return
    if(direct)registration.waiting.postMessage({activateBuild:build})
    else ready()
  }
  function installing(){
    const worker=registration.installing
    worker?.addEventListener('statechange',()=>{
      if(direct&&worker.state==='installed')worker.postMessage({activateBuild:build})
      else notify()
    })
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
