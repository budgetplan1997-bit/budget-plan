// CV & PDF Tools — lets the tool open with no internet after the first visit.
// It only answers requests for its own files, so it does not touch the other apps on the site.
const CACHE = "cv-tools-v1";
const FILES = ["cv-tools.html", "cvt-pdf-lib.min.js", "cvt-pdf.min.mjs", "cvt-pdf.worker.min.mjs"];
self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("cv-tools-") && k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", e=>{
  if(e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const name = u.pathname.split("/").pop();
  if(u.origin !== location.origin || FILES.indexOf(name) < 0) return;
  e.respondWith(fetch(e.request).then(r=>{ if(r && r.ok){ const cp = r.clone(); caches.open(CACHE).then(c=>c.put(e.request, cp)); } return r; }).catch(()=>caches.match(e.request, { ignoreSearch:true })));
});
