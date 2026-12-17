var C = 'bayti-audio-v1';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if (u.pathname.indexOf('/audio/') < 0) return;
  e.respondWith(caches.open(C).then(function(c){
    return c.match(e.request).then(function(r){
      if (r) return r;
      return fetch(e.request).then(function(res){
        if (res && res.ok) c.put(e.request, res.clone());
        return res;
      });
    });
  }));
});
