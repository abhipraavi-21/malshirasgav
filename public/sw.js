const cacheName='malshiras-public-v1'
const shell=['/','/icon.svg','/photos/temple-small.webp','/photos/temple.webp']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 const home=await fetch('/')
 const html=await home.text()
 const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match=>match[1])
 await cache.addAll([...shell,...assets])
})()))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('malshiras-public-')&&key!==cacheName).map(key=>caches.delete(key))))))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(url.origin!==self.location.origin||event.request.method!=='GET'||/^\/(?:en\/)?admin(?:\/|$)|^\/(api|media)\//.test(url.pathname))return
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).catch(()=>caches.match('/')))
  return
 }
 if(!/^\/(assets|photos)\//.test(url.pathname))return
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(cacheName).then(cache=>cache.put(event.request,copy)))}
  return response
 })))
})
