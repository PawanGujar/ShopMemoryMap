const CACHE_NAME = "shopmap-cache-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://cdnjs.cloudflare.com/ajax/libs/localforage/1.10.0/localforage.min.js"
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(clients.claim());
});
self.addEventListener('fetch', event=>{
  const url = event.request.url;
  // special: cache map tiles (tile.openstreetmap.org & basemaps.cartocdn.com)
  if(url.includes('tile.openstreetmap.org') || url.includes('basemaps.cartocdn.com')){
    event.respondWith(
      caches.match(event.request).then(resp=>{
        if(resp) return resp;
        return fetch(event.request).then(fetchResp=>{
          return caches.open(CACHE_NAME).then(cache=>{
            cache.put(event.request, fetchResp.clone());
            return fetchResp;
          });
        }).catch(()=>resp);
      })
    );
    return;
  }
  // default: cache-first for app shell
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});
