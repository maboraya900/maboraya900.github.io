/* =====================================================================
   sw.js — اللعبة تفتح من غير نت بعد أول زيارة، والتحديث يوصل بسرعة
   ---------------------------------------------------------------------
   كاشين منفصلين:
   • bayti-shell-<build>: ملفات الكود والبيانات بتاعة النسخة دي بس.
     بيتمسح ويتبدل مع كل تحديث.
   • bayti-assets-v1: الموديلات والصوت والصور — ثابت عبر التحديثات،
     فالتحديث ما يمسحش اللي الطفل نزّله قبل كده.
   الكود والبيانات: شبكة الأول (التحديث يوصل على طول، ولو مفيش نت
   الكاش يفتح). الموديلات والصوت والصور: كاش الأول وتحديث في الخلفية.
   ما بنخزّنش غير ردود سليمة 200، وطلبات الـrange ما بتتخزّنش.
   ===================================================================== */
const SHELL_CACHE = 'bayti-shell-20261226z15'; /* رقم البناء: يتغيّر مع كل نشر — بيمسح الكاش القديم */
const ASSET_CACHE = 'bayti-assets-v1';
/* كل شجرة الموديولات والبيانات — عشان أول فتح أوفلاين ما يقفش على
   شاشة البداية مستني ملف ما اتخزّنش */
const SHELL = [
  './house3d.html', './house3d.js', './progress.js', './build.txt', './whatsnew.json',
  './manifest.webmanifest', './push.js',
  './3d/three.module.min.js', './3d/GLTFLoader.js', './meshopt_decoder.module.js',
  './prayerRoom.js', './storiesRoom.js', './factsRoom.js', './lianRoom.js',
  './anasRoom.js', './gardenRoom.js', './voice.js', './familyData.js',
  './fam-skel.js', './fam-rig.js', './mathGame.js', './games.js', './prayerTimes.js',
  './storiesData.js', './factsData.js', './actsData.js', './kitchenData.js',
  './readingData.js', './sitsData.js', './tasteData.js', './valuesData.js',
  './envData.js', './consData.js', './drawData.js', './quranData.js',
  './arkanData.js', './sadaqahData.js', './bayti-icons.js', './bayti-icons-extra.js',
  './icons/favicon.ico',
  /* splash-960 و icon-512 مش هنا: بيتخزّنوا أول ما الصفحة تطلبهم (كاش الأصل)،
     وبكده أول فتحة ما بتنزّلهمش مرتين (190KB + 100KB) */
];
const isAudioPack = (url) =>
  /\/audio\//.test(url.pathname) || /\/ui3d_[^/]*\.json$/.test(url.pathname);
const isCode = (url) =>
  !isAudioPack(url) &&
  (/\.(html|js|json|txt|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/'));
const cacheable = (req, r) =>
  req.method === 'GET' && r && r.ok && r.status === 200 && !req.headers.get('range');

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then((c) => Promise.allSettled(SHELL.map((u) =>
        fetch(u).then((r) => {
          if (r && r.ok && r.status === 200) return c.put(u, r);
          return undefined; /* ملف ناقص ما يبوّظش التثبيت كله */
        }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    /* ترحيل الموديلات والصوت والصور من كاشات النسخ القديمة للكاش
       الثابت قبل مسحها — التحديث ما يضيّعش اللي اتنزّل */
    try {
      const assets = await caches.open(ASSET_CACHE);
      const keys = await caches.keys();
      for (const k of keys) {
        if (k === SHELL_CACHE || k === ASSET_CACHE) continue;
        try {
          const old = await caches.open(k);
          for (const req of await old.keys()) {
            const url = new URL(req.url);
            if (isCode(url)) continue; /* كود قديم ما يترحّلش */
            if (await assets.match(req, { ignoreSearch: true })) continue;
            const r = await old.match(req);
            if (r && r.ok) await assets.put(req, r);
          }
        } catch (err) { /* كاش واحد بايظ ما يوقفش الباقي */ }
        await caches.delete(k);
      }
    } catch (err) { /* من غير ترحيل اللعبة تكمل عادي */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (isCode(url)) {
    /* شبكة الأول: التحديث يوصل، ولو مفيش نت الكاش يفتح اللعبة.
       progress.js والموديولات والبيانات زي house3d بالظبط — مفيش
       نسخة قديمة من ملف مع نسخة جديدة من التاني. */
    e.respondWith((async () => {
      try {
        /* no-store مقصود: من غيرها fetch بيمشي على كاش HTTP بتاع المتصفح
           (max-age=600 عند GitHub Pages) فبيرجّع ملف عمره ١٠ دقايق بدل
           الشبكة — وده اللي كان بيخلّي التحديث ما يوصلش. الـcatch تحت
           زي ما هو: لو النت قطع، الكاش بيفتح اللعبة أوفلاين. */
        const r = await fetch(e.request, { cache: 'no-cache' });
        if (cacheable(e.request, r)) {
          const copy = r.clone();
          e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.put(e.request, copy)).catch(() => {}));
        }
        return r;
      } catch (err) {
        const hit = await caches.match(e.request, { ignoreSearch: true });
        if (hit) return hit;
        if (e.request.mode === 'navigate') {
          const home = await caches.match('./house3d.html', { ignoreSearch: true });
          if (home) return home;
        }
        throw err;
      }
    })());
    return;
  }

  /* موديلات/صوت/صور/خطوط: كاش الأول، وتحديث هادي في الخلفية */
  e.respondWith((async () => {
    const cache = await caches.open(ASSET_CACHE);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => {
      if (cacheable(e.request, r)) {
        const copy = r.clone();
        e.waitUntil(cache.put(e.request, copy).catch(() => {}));
      }
      return r;
    });
    if (hit) {
      e.waitUntil(net.catch(() => {}));
      return hit;
    }
    return net;
  })());
});

/* =====================================================================
   الإشعارات: السيرفر بيبعت push والـservice worker بيعرضه.
   من غير الجزء ده كروم بيعرض إشعار عام من غير عنوان ولا نص اللعبة.
   ===================================================================== */
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {
    try { data = { body: e.data.text() }; } catch (e2) { data = {}; }
  }
  const title = (data && data.title) || 'بليّة';
  const body = (data && data.body) || 'فيه جديد فى اللعبة';
  const url = (data && data.url) || './';
  e.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: (data && data.icon) || './icons/icon-192.png',
      badge: (data && data.badge) || './icons/icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      data: { url: url },
    }).catch(() => {})
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification && e.notification.data && e.notification.data.url) || './';
  e.waitUntil((async () => {
    try {
      const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of all) {
        if ('focus' in c) { try { await c.focus(); return; } catch (err) {} }
      }
      if (clients.openWindow) await clients.openWindow(url);
    } catch (err) {}
  })());
});
