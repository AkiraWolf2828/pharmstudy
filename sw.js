const CACHE = 'pharmstudy-offline-v48';
const VISUAL_CACHE = 'pharmstudy-visuals-v1';
const LUNG_CACHE='pharmstudy-lungs-v1';
const CHOL_CACHE='pharmstudy-cholinergic-v1';
const ADR_CACHE='pharmstudy-adrenergic-v1';
const MUSCLE_CACHE='pharmstudy-muscle-v1';
const EYE_CACHE='pharmstudy-eye-v1';
const KIDNEY_CACHE='pharmstudy-kidney-v1';
const LIVER_CACHE='pharmstudy-liver-v1';
const home = new URL('index.html', self.registration.scope).href;
const synapse = new URL('adrenergic-synapse.html', self.registration.scope).href;
const authorLogo = new URL('pharmstudy-author-hq-v1.svg', self.registration.scope).href;
const appIcon = new URL('pharmstudy-icon-v4.svg', self.registration.scope).href;
const manifest = new URL('manifest.webmanifest', self.registration.scope).href;
const heart = new URL('heart-3d-v2.html', self.registration.scope).href;
const oldHeart = new URL('heart-3d-v1.html', self.registration.scope).href;
const lungs=new URL('lungs-3d-v4.html',self.registration.scope).href;
const oldLungs=['lungs-3d-v3.html','lungs-3d-v2.html','lungs-3d-v1.html'].map(file=>new URL(file,self.registration.scope).href);
const chol3D = new URL('cholinergic-3d-v1.html', self.registration.scope).href;
const adr3D = new URL('adrenergic-3d-v1.html', self.registration.scope).href;
const muscle3D = new URL('muscle-3d-v1.html', self.registration.scope).href;
const eye3D = new URL('eye-3d-v1.html', self.registration.scope).href;
const kidney3D = new URL('kidney-3d-v1.html', self.registration.scope).href;
const liver3D = new URL('liver-3d-v1.html', self.registration.scope).href;
const ihdNotes = new URL("fall-ihd-v1.js", self.registration.scope).href;
const arrNotes = new URL("fall-arr-v1.js", self.registration.scope).href;
const bpNotes = new URL("fall-bp-v1.js", self.registration.scope).href;
const giNotes = new URL("fall-gi-v1.js", self.registration.scope).href;
const cardLayout = new URL("fall-card-layout-v10.js", self.registration.scope).href;
const oralChol = new URL("fall-oral-chol-v1.js", self.registration.scope).href;
const oralBlock = new URL("fall-oral-block-v1.js", self.registration.scope).href;
const oralAdr = new URL("fall-oral-adr-v1.js", self.registration.scope).href;
const oralAdrenoblock = new URL("fall-oral-adrenoblock-v1.js", self.registration.scope).href;
const oralAnesthesia = new URL("fall-oral-anesthesia-v1.js", self.registration.scope).href;
const oralAnalgesic = new URL("fall-oral-analgesic-v1.js", self.registration.scope).href;
const oralAntipsychotic = new URL("fall-oral-antipsychotic-v1.js", self.registration.scope).href;
const oralCns = new URL("fall-oral-cns-v1.js", self.registration.scope).href;
const oralCnsActive = new URL("fall-oral-cns-active-v2.js", self.registration.scope).href;
const finalThree = new URL("control-final3-v1.js", self.registration.scope).href;
const assets = [finalThree, home, synapse, authorLogo, appIcon, manifest, ihdNotes, arrNotes, bpNotes, giNotes, cardLayout, oralChol, oralBlock, oralAdr, oralAdrenoblock, oralAnesthesia, oralAnalgesic, oralAntipsychotic, oralCns, oralCnsActive];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    (key.startsWith('pharmstudy-offline-') && key !== CACHE) ||
    (key.startsWith('pharmstudy-visuals-') && key !== VISUAL_CACHE) ||
    (key.startsWith('pharmstudy-lungs-') && key !== LUNG_CACHE)
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

let heartDownload;
function getHeartBundle(){
  if(heartDownload)return heartDownload.then(response=>response.clone());
  heartDownload=(async()=>{
    const cache=await caches.open(VISUAL_CACHE);
    const cached=await cache.match(heart);
    if(cached?.ok)return cached;
    const response=await fetch(heart,{cache:'no-cache',signal:AbortSignal.timeout(28000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    // Cache the single complete, versioned package, including code, geometry and the static fallback.
    try{await cache.put(heart,response.clone());await cache.delete(oldHeart);}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{heartDownload=null;});
  return heartDownload.then(response=>response.clone());
}
let lungsDownload;
function getLungsBundle(){
  if(lungsDownload)return lungsDownload.then(response=>response.clone());
  lungsDownload=(async()=>{
    const cache=await caches.open(LUNG_CACHE);
    const cached=await cache.match(lungs);
    if(cached?.ok)return cached;
    const response=await fetch(lungs,{cache:'no-cache',signal:AbortSignal.timeout(28000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache.put(lungs,response.clone());await Promise.all(oldLungs.map(file=>cache.delete(file)));}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{lungsDownload=null;});
  return lungsDownload.then(response=>response.clone());
}
let cholDownload;
function getChol3DBundle(){
  if(cholDownload)return cholDownload.then(response=>response.clone());
  cholDownload=(async()=>{
    let cache;
    try{cache=await caches.open(CHOL_CACHE);const saved=await cache.match(chol3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(chol3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(chol3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{cholDownload=null;});
  return cholDownload.then(response=>response.clone());
}
let adrDownload;
function getAdr3DBundle(){
  if(adrDownload)return adrDownload.then(response=>response.clone());
  adrDownload=(async()=>{
    let cache;
    try{cache=await caches.open(ADR_CACHE);const saved=await cache.match(adr3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(adr3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(adr3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{adrDownload=null;});
  return adrDownload.then(response=>response.clone());
}
let muscleDownload;
function getMuscle3DBundle(){
  if(muscleDownload)return muscleDownload.then(response=>response.clone());
  muscleDownload=(async()=>{
    let cache;
    try{cache=await caches.open(MUSCLE_CACHE);const saved=await cache.match(muscle3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(muscle3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(muscle3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{muscleDownload=null;});
  return muscleDownload.then(response=>response.clone());
}
let eyeDownload;
function getEye3DBundle(){
  if(eyeDownload)return eyeDownload.then(response=>response.clone());
  eyeDownload=(async()=>{
    let cache;
    try{cache=await caches.open(EYE_CACHE);const saved=await cache.match(eye3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(eye3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(eye3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{eyeDownload=null;});
  return eyeDownload.then(response=>response.clone());
}
let kidneyDownload;
function getKidney3DBundle(){
  if(kidneyDownload)return kidneyDownload.then(response=>response.clone());
  kidneyDownload=(async()=>{
    let cache;
    try{cache=await caches.open(KIDNEY_CACHE);const saved=await cache.match(kidney3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(kidney3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(kidney3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{kidneyDownload=null;});
  return kidneyDownload.then(response=>response.clone());
}
let liverDownload;
function getLiver3DBundle(){
  if(liverDownload)return liverDownload.then(response=>response.clone());
  liverDownload=(async()=>{
    let cache;
    try{cache=await caches.open(LIVER_CACHE);const saved=await cache.match(liver3D);if(saved?.ok)return saved;}catch{}
    const response=await fetch(liver3D,{cache:'no-cache',signal:AbortSignal.timeout(27000)});
    if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return Response.error();
    try{await cache?.put(liver3D,response.clone());}catch{}
    return response;
  })().catch(()=>Response.error()).finally(()=>{liverDownload=null;});
  return liverDownload.then(response=>response.clone());
}
self.addEventListener('message',event=>{
  if(event.data?.type==='pharm-prepare-lungs'&&event.ports?.[0]){
    event.waitUntil(getLungsBundle().then(async()=>{
      const saved=await (await caches.open(LUNG_CACHE)).match(lungs);
      event.ports[0].postMessage({ok:!!saved?.ok});
    }).catch(()=>event.ports[0].postMessage({ok:false})));
    return;
  }
  if(event.data?.type!=='pharm-prepare-heart'||!event.ports?.[0])return;
  event.waitUntil(getHeartBundle().then(async()=>{
    const cache=await caches.open(VISUAL_CACHE);
    const saved=await cache.match(heart);
    event.ports[0].postMessage({ok:!!saved?.ok});
  }).catch(()=>event.ports[0].postMessage({ok:false})));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method !== 'GET') return;
  const shell = url.origin + url.pathname;
  if(shell===heart){event.respondWith(getHeartBundle());return;}
  if(shell===lungs){event.respondWith(getLungsBundle());return;}
  if(shell===chol3D){event.respondWith(getChol3DBundle());return;}
  if(shell===adr3D){event.respondWith(getAdr3DBundle());return;}
  if(shell===muscle3D){event.respondWith(getMuscle3DBundle());return;}
  if(shell===eye3D){event.respondWith(getEye3DBundle());return;}
  if(shell===kidney3D){event.respondWith(getKidney3DBundle());return;}
  if(shell===liver3D){event.respondWith(getLiver3DBundle());return;}
  if(oldLungs.includes(shell)){event.respondWith(caches.open(LUNG_CACHE).then(async cache=>(await cache.match(shell))||fetch(event.request)));return;}
  if(shell===oldHeart){event.respondWith(caches.open(VISUAL_CACHE).then(async cache=>(await cache.match(oldHeart))||fetch(event.request)));return;}
  const asset = shell === self.registration.scope ? home : shell;
  if(!assets.includes(asset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // On a slow mobile connection the body of the main page can need more
      // than 3.5s, even after the server already returned valid headers.
      const timeout=asset===home&&event.request.mode==='navigate'?15000:3500;
      const response = await fetch(event.request, {cache: 'no-cache', signal: AbortSignal.timeout(timeout)});
      if(response.ok){
        await cache.put(asset, response.clone());
        return response;
      }
    } catch {}
    return await cache.match(asset) || Response.error();
  })());
});
