// Keeps a copy of Knock on the phone, so it also opens without internet. The newest version always wins when online.
const CACHE='knock-2', FILES=['./','index.html','knock.css','content.js','knock.js','gabarito.woff2','icon-180.png','icon.png','manifest.webmanifest'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('knock-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const live=fetch(e.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(e.request,r.clone())}return r});
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  e.waitUntil(live.catch(()=>{}));
  e.respondWith(Promise.race([live,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>(await saved())||live));
});
