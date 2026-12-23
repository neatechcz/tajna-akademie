// The build adds the version and the manifest. Each installation owns a separate cache.
const scope=self.registration.scope
const prefix='tajna-akademie:'+scope+':'
const cacheName=prefix+build
const url=name=>new URL(name,scope).href
const key=asset=>url(asset.name)+'?revision='+encodeURIComponent(asset.hash)
const paths=new Map()
for(const asset of assets){
  if(asset.tracks){
    let start=0
    for(const [name,size] of asset.tracks){
      paths.set(url(name),{asset,start,size})
      start+=size
    }
  }else{
    paths.set(url(asset.name),{asset})
    if(asset.name.endsWith('index.html'))paths.set(url(asset.name.slice(0,-10)),{asset})
  }
}

async function prepare(cache,asset,previous) {
  const html=asset.name.endsWith('.html')
  const request=key(asset)
  // Reuse only verified unchanged files from the active release, including large audio packs.
  if(!html && previous){
    const old=await previous.match(request)
    if(old)return cache.put(request,old)
  }
  for(let attempt=0;attempt<3;attempt++){
    try {
      const response=await fetch(url(asset.name),{cache:'no-store',
        integrity:html?'':'sha256-'+asset.hash})
      if(response.status!==200)throw Error('Missing '+asset.name)
      if (html) {
        // Sites redirects index.html to the directory URL and can append platform
        // scripts. Navigation rejects a cached response carrying redirect history.
        const body=await response.text()
        if(!body.includes('name="akademie-build" content="'+build+'"'))
          throw Error('Mismatched HTML '+asset.name)
        const headers=new Headers(response.headers)
        headers.delete('content-encoding')
        headers.delete('content-length')
        await cache.put(request,new Response(body,{headers}))
      } else {
        await cache.put(request,response)
      }
      return
    }catch(error){
      if(attempt===2)throw error
      await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)))
    }
  }
}

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const keys=await caches.keys()
  const prior=keys.find(k=>k.startsWith(prefix)&&k!==cacheName)
  const previous=prior?await caches.open(prior):null
  const cache=await caches.open(cacheName)
  try {
    const queue=assets.slice()
    const worker=async()=>{while(queue.length)await prepare(cache,queue.shift(),previous)}
    await Promise.all([worker(),worker(),worker(),worker()])
  } catch(error) {
    await caches.delete(cacheName)
    throw error
  }
  // Ordinary background updates wait for all tabs to close.
})()))

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))
  await self.clients.claim()
})()))

// Safari probes media with Range: bytes=0-1 before requesting the full MP3.
function music(blob,range){
  const headers={'Accept-Ranges':'bytes','Content-Type':'audio/mpeg'}
  const match=range?.match(/^bytes=(\d*)-(\d*)$/i)
  if(match && (match[1]||match[2])){
    const start=match[1]?Number(match[1]):Math.max(0,blob.size-Number(match[2]))
    const end=match[1]&&match[2]?Math.min(blob.size-1,Number(match[2])):blob.size-1
    if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
    headers['Content-Range']='bytes '+start+'-'+end+'/'+blob.size
    headers['Content-Length']=String(end-start+1)
    return new Response(blob.slice(start,end+1),{status:206,headers})
  }
  headers['Content-Length']=String(blob.size)
  return new Response(blob,{headers})
}

async function respond(request,{asset,start,size}){
  const cached=await caches.match(key(asset),{cacheName})
  if(!cached)return fetch(request)
  if(asset.tracks || asset.name.endsWith('.mp3')){
    const pack=await cached.blob()
    return music(asset.tracks?pack.slice(start,start+size):pack,request.headers.get('range'))
  }
  return cached
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const entry=paths.get(event.request.url.split('?')[0])
  if(entry)event.respondWith(respond(event.request,entry))
})

// Only the explicit update entry can activate its own fully installed build.
// No navigation or reload is forced on a running game.
self.addEventListener('message',event=>{
  if(event.data?.activateBuild!==build||!event.source?.url)return
  const from=new URL(event.source.url)
  if(from.origin===self.location.origin&&/^\/aktualizace(?:\.html)?$/.test(from.pathname))
    event.waitUntil(self.skipWaiting())
})
