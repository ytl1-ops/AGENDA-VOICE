/* Consigne : met l'application en cache pour l'ouvrir même sans réseau. Les données Google ne sont jamais mises en cache. */
const C="consigne-v73",POL="consigne-polices";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","config.json"];
/* utile sans réseau mais pas indispensable à l'ouverture : lecture des PDF */
const PLUS=["vendor/pdfjs/pdf.min.mjs","vendor/pdfjs/pdf.worker.min.mjs"];
const ATTENTE=4000;
const neuf=u=>new Request(u,{cache:"reload"});
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(neuf)).then(()=>c.addAll(PLUS.map(neuf)).catch(()=>{}))));self.skipWaiting()});
/* les polices restent d'une version à l'autre */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==POL).map(x=>caches.delete(x)))));self.clients.claim()});
const enCache=async r=>await caches.match(r,{ignoreSearch:r.mode==="navigate"})||(r.mode==="navigate"?caches.match("index.html"):undefined);
/* réseau d'abord ; s'il échoue, ou traîne plus de 4 secondes, la copie du téléphone */
async function servir(e){
  const net=fetch(e.request).then(r=>{if(r.ok&&r.status===200){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{}))}return r});
  net.catch(()=>{});
  const vite=await Promise.race([net.catch(()=>null),new Promise(r=>setTimeout(r,ATTENTE,null))]);
  if(vite&&vite.status<500)return vite;
  return await enCache(e.request)||net}
async function polices(e){const m=await caches.match(e.request);if(m)return m;const r=await fetch(e.request);if((r.ok||r.type==="opaque")){const cp=r.clone();e.waitUntil(caches.open(POL).then(c=>c.put(e.request,cp)).catch(()=>{}))}return r}
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(polices(e));return}
  if(u.origin!==location.origin)return;
  e.respondWith(servir(e))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():self.clients.openWindow("./")))});
