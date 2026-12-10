// V1.0.2 cache refresh (public version unchanged)
const CACHE='cities-hub-public-v1.0.2-refresh1';
const REV='v=1.0.2-r1';
const FILES=['./','./index.html','./style-v12.css?'+REV,'./app.js?'+REV,'./manifest.webmanifest','./icon.svg','./qr.svg'];
const scopeURL=f=>new URL(f,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(FILES.map(f=>new Request(scopeURL(f),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('cities-hub-public-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  // Published profile JSON remains network-only.
  if(!FILES.some(f=>scopeURL(f)===e.request.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(e.request,{cache:'reload'});
      if(r.ok)await c.put(e.request,r.clone());
      return r;
    }catch(err){
      const saved=await c.match(e.request);
      if(saved)return saved;
      throw err;
    }
  })());
});
