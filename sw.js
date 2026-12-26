// Offline: de app zelf. Kaartdelen staan in kaart-geo-1 en worden door de pagina beheerd.
const APP='kaart-app-2',KEEP=[APP,'kaart-geo-1'];
const F='https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@800&display=swap';
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(async c=>{await c.addAll(['./','manifest.json','icon-192.png','icon-180.png','lib/maplibre-gl.js','lib/maplibre-gl.css']);await c.add(F).catch(()=>{})}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kaart-')&&!KEEP.includes(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const net=(req,ms)=>new Promise((ok,no)=>{const t=setTimeout(no,ms);fetch(req).then(r=>{clearTimeout(t);ok(r)},no)});
const page=async(req,ev,u)=>{const c=await caches.open(APP),k=u.origin+u.pathname;try{const r=await net(req,4000);if(r.ok)ev.waitUntil(c.put(k,r.clone()));return r}catch{return await c.match(k)||await c.match('./')||fetch(req)}};
const stored=async(req,ev)=>{const c=await caches.open(APP),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)ev.waitUntil(c.put(req,r.clone()));return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
if(q.mode==='navigate'&&u.origin===location.origin)return e.respondWith(page(q,e,u));
if(u.origin===location.origin||/^(fonts\.googleapis|fonts\.gstatic)\.com$/.test(u.hostname))e.respondWith(stored(q,e))});
