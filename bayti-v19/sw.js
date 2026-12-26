/* sw.js — تشغيل «بليّة: بيتي» من غير نت بعد أول زيارة.
   الشبكة الأول للملفات اللي بتتحدث (الصفحة واللعبة ورقم النسخة)
   عشان التحديث التلقائي يفضل شغال، والكاش بديل لو مفيش نت.
   الموديلات والأصوات والصور: كاش الأول، وتتخزن أول ما تتزار. */
const CACHE = 'bayti-20261226a';
const SHELL = [
  './house3d.html', './house3d.js', './progress.js', './build.txt', './whatsnew.json',
  './storiesData.js', './factsData.js', './actsData.js', './kitchenData.js',
  './readingData.js', './sitsData.js', './tasteData.js', './valuesData.js',
  './envData.js', './consData.js', './drawData.js', './quranData.js',
  './arkanData.js', './sadaqahData.js', './bayti-icons.js', './bayti-icons-extra.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
const isShell = (url) =>
  /\/(house3d\.html|house3d\.js|build\.txt|whatsnew\.json)$/.test(url.pathname);
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (isShell(url)) {
    /* شبكة الأول: التحديث يوصل، ولو مفيش نت الكاش يفتح اللعبة */
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return r;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: false }).then((hit) => {
      const net = fetch(e.request)
        .then((r) => {
          if (r && r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
