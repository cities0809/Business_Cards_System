// Public version V1.0.4; internal cache refresh only.
const CACHE='cities-hub-public-v1.0.4-refresh2';
const REV='v=1.0.4-r2';
const FILES=['./','./index.html','./style-v12.css?'+REV,'./app.js?'+REV,'./manifest.webmanifest','./icon.svg','./qr.svg','./admin-entry.js?'+REV];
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
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  // JSON data always goes to network (HTTP revalidation); never stored by this worker.
  if(!FILES.some(f=>scopeURL(f)===req.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const navigation=req.mode==='navigate'||req.url===scopeURL('./')||req.url===scopeURL('./index.html');
    if(!navigation){const hit=await c.match(req);if(hit)return hit;}
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4500);
    try{
      const r=await fetch(req,{cache:navigation?'no-cache':'default',signal:ctl.signal});
      if(!r.ok){const hit=await c.match(req);if(hit)return hit;return r;}
      await c.put(req,r.clone());return r;
    }catch(err){const hit=await c.match(req);if(hit)return hit;throw err;}finally{clearTimeout(timer);}
  })());
});
