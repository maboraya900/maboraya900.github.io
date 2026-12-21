/* sw.js — الخدمة القديمة بتقفل نفسها.
   كانت بتخزّن ملفات الصوت بس، ومحدش بيسجّلها دلوقتي.
   أي جهاز لسه عنده نسخة قديمة هياخد الملف ده، ويمسح الكاش كله ويفكّ التسجيل
   ويعيد تحميل الصفحة، فالجذر بيرجع يفتح بليه على طول. */
var C = 'bayti-audio-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    try {
      var cs = await self.clients.matchAll({ type: 'window' });
      for (var i = 0; i < cs.length; i++) { try { cs[i].navigate(cs[i].url); } catch (err) {} }
    } catch (err) {}
    try { await self.registration.unregister(); } catch (err) {}
  })());
});
self.addEventListener('fetch', function (e) { return; });
