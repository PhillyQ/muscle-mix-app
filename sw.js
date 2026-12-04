/* Muscle Mix offline helper. Keeps a saved copy of the app so it opens with no connection.
   The page itself always comes from the network first, so updates still arrive right away. */
var CACHE = "mm-offline-v1";
var FILES = ["./", "manifest.webmanifest", "muscle-mix-icon-180.png", "muscle-mix-icon-192.png", "muscle-mix-icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request, url = new URL(req.url);
  if(req.method !== "GET" || url.origin !== self.location.origin) return;       /* videos, counter, forms: untouched */
  if(url.search.indexOf("mmcheck=") !== -1) return;                              /* the update check must reach the server */
  var isPage = req.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname);
  if(isPage){
    e.respondWith(fetch(req).then(function(r){
      if(r && r.ok){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put("./", copy); }); }
      return r;
    }).catch(function(){ return caches.match("./"); }));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(function(hit){
    return hit || fetch(req).then(function(r){
      if(r && r.ok){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      return r;
    });
  }));
});
