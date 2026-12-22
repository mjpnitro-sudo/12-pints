// Newest version first, saved copy when there's no signal. Scores never go through here.
const C="12pints-v11",F=["./","index.html","app.js","dares.js","maplibre-gl.js","maplibre-gl.css","icon-180.png","icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=="map1").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.origin===location.origin)e.respondWith(fetch(e.request.mode==="navigate"?e.request.url:e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request.mode==="navigate"?"./":e.request,k))}return r}).catch(()=>caches.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})));
  else if(u.host==="tiles.openfreemap.org")e.respondWith(caches.open("map1").then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r})))});
