const root=self.registration.scope
const prefix='blast-arena:'+root+':'
const version=prefix+'4.9-offline-1'
const paths=[
  "./",
  "index.html",
  "arenas.js",
  "audio/blast.wav",
  "audio/cannon.wav",
  "audio/pickup.wav",
  "battle.js",
  "icons/bomb-180.png",
  "icons/bomb-192.png",
  "icons/bomb-512.png",
  "icons/bomb-maskable.png",
  "iphone.css",
  "iphone.js",
  "manifest.webmanifest",
  "match.js",
  "modes.css",
  "modes.js",
  "party.css",
  "party.js",
  "showtime.css",
  "showtime.js"
].map(path=>new URL(path,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(paths.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET')return
  const url=new URL(req.url)
  url.search='';url.hash=''
  if(!paths.includes(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    return await cache.match(url.href)||fetch(req)
  })())
})
