// Offline: de app zelf, plus kaartbeelden die al eens bekeken zijn.
const APP='kaart-app-1',TILES='kaart-tegels-1',MAX=800;
const L='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.';
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','manifest.json','icon-192.png','icon-180.png',L+'js',L+'css'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kaart-')&&n!==APP&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const net=(req,ms)=>new Promise((ok,no)=>{const t=setTimeout(no,ms);fetch(req).then(r=>{clearTimeout(t);ok(r)},no)});
const page=async(req,ev)=>{const c=await caches.open(APP);try{const r=await net(req,4000);if(r.ok)ev.waitUntil(c.put('./',r.clone()));return r}catch{return await c.match('./')||fetch(req)}};
const stored=async(req,ev,name)=>{const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)ev.waitUntil(c.put(req,r.clone()).then(async()=>{if(name!==TILES)return;const k=await c.keys();for(const o of k.slice(0,Math.max(0,k.length-MAX)))await c.delete(o)}));return r};
const tile=async(req,ev)=>{const c=await caches.open(TILES),hit=await c.match(req);if(hit&&Date.now()-new Date(hit.headers.get('date')||Date.now())<6048e5)return hit;try{return await (hit?(async()=>{const r=await fetch(req);if(r.ok)ev.waitUntil(c.put(req,r.clone()));return r})():stored(req,ev,TILES))}catch(x){if(hit)return hit;throw x}};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
if(q.mode==='navigate'&&u.origin===location.origin)return e.respondWith(page(q,e));
if(u.hostname==='tile.openstreetmap.org')return e.respondWith(tile(q,e));
if(u.origin===location.origin||/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname))e.respondWith(stored(q,e,APP))});
