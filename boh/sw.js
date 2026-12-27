// Lets Boh open without internet. Online, visitors always get the files as they are on the website now;
// the copy kept here is only used when the website can't be reached. Nothing to change after an update.
const NAME='boh:'+self.registration.scope;
const FILES=['./','style.css','words-en.js','words-it.js','art.js','films.js','game.js','web.js','app.webmanifest','icon-180.png','icon-192.png','icon-512.png','pixelify-latin.woff2','pixelify-latin-ext.woff2','five.woff2'];
const HOME=new URL('./',self.location).href;
const keyOf=url=>{const u=new URL(url);u.search='';u.hash='';return u.href===HOME+'index.html'?HOME:u.href};
// Some hosts redirect; a redirected answer can't be used to open a page, so keep a plain copy
const keep=async(key,r)=>(await caches.open(NAME)).put(key,new Response(await r.blob(),{headers:{'content-type':r.headers.get('content-type')||''}}));
const fresh=async key=>{const r=await fetch(key,{cache:'no-cache'});if(!r.ok)throw Error(key+' '+r.status);return r};
self.addEventListener('install',e=>e.waitUntil(Promise.all(FILES.map(async f=>{const key=keyOf(new URL(f,self.location));await keep(key,await fresh(key))})).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const OURS=new Set(FILES.map(f=>keyOf(new URL(f,self.location))));
self.addEventListener('fetch',e=>{
  const key=keyOf(e.request.url);if(e.request.method!=='GET'||!OURS.has(key))return;
  const saved=()=>caches.open(NAME).then(c=>c.match(key));
  const online=fresh(key).then(async r=>{const copy=r.clone();e.waitUntil(keep(key,copy));return e.request.mode==='navigate'&&r.redirected?new Response(await r.blob(),{headers:r.headers}):r});
  // A very slow connection counts as no connection
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(saved);
  e.respondWith(Promise.race([online,slow.then(r=>r||online)]).catch(async()=>await saved()||Response.error()));
});
