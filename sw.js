// Enervi7 SW v1.1
const VERSION='v1.1';
const CACHE_NAME=`enervi7-cache-${VERSION}`;
const CORE=[
  './','./index.html','./style.css','./app.js','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const hit=await cache.match(req);
    if(hit) return hit;
    try{
      const res=await fetch(req);
      if(req.method==='GET' && res.status===200 && (req.url.startsWith(self.location.origin))){
        cache.put(req,res.clone());
      }
      return res;
    }catch(err){
      // offline fallback: return index for navigation requests
      if(req.mode==='navigate'){ return cache.match('./index.html'); }
      throw err;
    }
  })());
});
