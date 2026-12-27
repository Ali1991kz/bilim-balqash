// Static files only. No auth, reports or database requests enter this cache.
const prefix = 'bb4:' + self.registration.scope + ':';
const cacheName = prefix + 'v7.3';
const files = ['./','./?v=20261227b','index.html','update.css','growth.js','reports.js','access.js','style.css','app.js','schools.js','trips.js','expedition.js','staff.js','accounts.js','sheets.js','questions.js','config.js',...['0.webp','1.webp','2.webp','lake.webp','bot.webp','logo.svg','icons.js','xlsx.js','supabase.js','cyrillic.woff2','cyrillic-ext.woff2','latin.woff2'].map(s=>'assets/'+s)].map(f=>/^[a-z]+\.(js|css)$/.test(f)?f+'?v=20261227b':f);
const urls = new Set(files.map(s=>new URL(s,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:"reload"}))).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!urls.has(e.request.url.split('#')[0]))return;
 e.respondWith((async()=>{let cache=await caches.open(cacheName);let file=e.request.url.split('#')[0];
 try{let r=await fetch(e.request,{cache:'no-cache'});if(r.ok)await cache.put(file,r.clone());return r}
 catch{return (await cache.match(file))||Response.error()}
 })())
});
