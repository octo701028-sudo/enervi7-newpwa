
const CACHE = 'enervi7-v1';
const ASSETS = [
  './',
  './index.html','./style.css','./app.js',
  './manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png',
  'https://cdn.jsdelivr.net/npm/chart.js'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE&&caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e=>{
  e.respondWith(
    caches.match(e.request).then(r=> r || fetch(e.request).then(resp=>{
      const copy = resp.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy));
      return resp;
    }).catch(()=>caches.match('./index.html')))
  );
});
