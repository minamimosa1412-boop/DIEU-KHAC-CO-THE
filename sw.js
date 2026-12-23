const C="dieukhac-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method!=="GET"||!(u.origin===location.origin||/gstatic|googleapis\.com$|cdnjs|jsdelivr/.test(u.hostname))||u.hostname==="firestore.googleapis.com")return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
