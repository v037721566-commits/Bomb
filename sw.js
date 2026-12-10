const CACHE='slant-v10';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(
    FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>c.put(f,r)))
  )));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
// 有網路時優先抓最新版（3 秒內），離線或太慢就用快取
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await Promise.race([fetch(e.request),new Promise((_,j)=>setTimeout(j,3000))]);
      if(r&&r.ok&&new URL(e.request.url).origin===location.origin)c.put(e.request,r.clone());
      return r;
    }catch(_){
      const m=await c.match(e.request,{ignoreSearch:true});
      return m||c.match('./index.html');
    }
  })());
});
