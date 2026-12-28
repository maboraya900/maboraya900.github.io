/* =====================================================================
   sw.js — اللعبة تفتح من غير نت بعد أول زيارة، والتحديث يوصل بسرعة
   ---------------------------------------------------------------------
   كاشين منفصلين:
   • bayti-shell: الكود والبيانات. اسمه ثابت وبيتحدّث في مكانه، وكل ملف
     ليه مفتاح واحد (من غير ?v=) — فالنسخة الجديدة بتكتب فوق القديمة
     ومفيش نسخ ميتة بتتراكم مع كل نشر.
   • bayti-assets-<أصول>: الموديلات والصوت والصور. الرقم من assets.txt،
     وassets.txt بيتغيّر بس لما أصل من الأصول يتغيّر — مش مع كل نشر.
     عشان كده النشرة اللي من غير أصول ما بتنزّلش الأصول تاني.
   الكود والبيانات: شبكة الأول (التحديث يوصل على طول، ولو مفيش نت
   الكاش يفتح). الموديلات والصوت والصور: كاش الأول وتحديث في الخلفية.
   ما بنخزّنش غير ردود سليمة 200، وطلبات الـrange ما بتتخزّنش.
   ===================================================================== */
/* ⚠️ كاش الأصول لازم رقمه يتغيّر لما أى ملف صوت/موديل/صورة يتغيّر —
   لأن الأصول بترجع من الكاش على طول، فمن غير تغيير الرقم الملف القديم
   بيفضل للأبد. الرقم مكتوب في assets.txt والناشر بيحدّثه من
   publish_assets.py (بيحسبه من الملفات نفسها، مش من الذاكرة).
   كاش الكود ما بقاش بيتغيّر مع كل نشر: الكود شبكة-الأول، وأي ملف
   بيتكتب فوق نفسه بنفس المفتاح — فتغيير الاسم مع كل نشر كان بس
   بيسيب كاشات قديمة ورا. */
const SHELL_CACHE = 'bayti-shell-v2';
const ASSET_FALLBACK = 'noversion';

/* بنقرا رقم نسخة الأصول من ملف صغير. أي حاجة مش شكل رقم بنعتبرها غلط
   ونرجع لاسم احتياطي جديد (مش رقم قديم) — عشان ما نخدمش أصول قديمة
   من كاش قديم بالغلط. */
async function readVersion(file, fallback) {
  try {
    const r = await fetch(file, { cache: 'no-store' });
    if (r && r.ok) {
      const v = String(await r.text()).trim();
      if (/^[A-Za-z0-9._-]{1,48}$/.test(v)) return v;
    }
  } catch (e) { /* مفيش نت أو الملف مش موجود */ }
  return fallback;
}

/* اسم كاش الأصول بيتحل مرة واحدة كل ما الـservice worker يشتغل. */
const ASSET_CACHE_READY = (async () => 'bayti-assets-' + await readVersion('./assets.txt', ASSET_FALLBACK))();

/* مفتاح واحد لكل ملف في كاش الكود: نفس المسار من غير ?v=، عشان
   house3d.js?v=20261228a و?v=20261229a ما يبقوش نسختين مخزّنتين. */
const shellKey = (u) => {
  const x = new URL(u, self.location.href);
  x.search = '';
  return x.href;
};

/* كل شجرة الموديولات والبيانات — عشان أول فتح أوفلاين ما يقفش على
   شاشة البداية مستني ملف ما اتخزّنش. assets.txt كمان، لأن house3d.html
   بيقراه قبل ما يحمّل house3d.js. */
const SHELL = [
  './house3d.html', './house3d.js', './progress.js', './build.txt', './assets.txt', './whatsnew.json',
  './manifest.webmanifest', './push.js',
  './3d/three.module.min.js', './3d/GLTFLoader.js', './meshopt_decoder.module.js',
  './prayerRoom.js', './storiesRoom.js', './factsRoom.js', './lianRoom.js',
  './anasRoom.js', './gardenRoom.js', './prayerRoomData.js', './voice.js', './familyData.js',
  './fam-skel.js', './fam-rig.js', './mathGame.js', './games.js', './prayerTimes.js',
  './storiesData.js', './factsData.js', './actsData.js', './kitchenData.js',
  './readingData.js', './sitsData.js', './tasteData.js', './valuesData.js',
  './envData.js', './consData.js', './drawData.js', './quranData.js',
  './arkanData.js', './sadaqahData.js', './bayti-icons.js', './bayti-icons-extra.js',
  './icons/splash-960.jpg', './icons/favicon.ico', './icons/icon-512.png',
];
const isAudioPack = (url) =>
  /\/audio\//.test(url.pathname) || /\/ui3d_[^/]*\.json$/.test(url.pathname);
const isCode = (url) =>
  !isAudioPack(url) &&
  (/\.(html|js|json|txt|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/'));
const cacheable = (req, r) =>
  req.method === 'GET' && r && r.ok && r.status === 200 && !req.headers.get('range');

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL_CACHE);
    await Promise.allSettled(SHELL.map((u) =>
      fetch(u, { cache: 'reload' }).then((r) => {
        if (r && r.ok && r.status === 200) return c.put(shellKey(u), r);
        return undefined; /* ملف ناقص ما يبوّظش التثبيت كله */
      })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ASSET_CACHE = await ASSET_CACHE_READY;
    /* أي كاش تاني بيتمسح: كاش كود من نسخة قديمة، وكاش أصول من رقم قديم.
       مفيش ترحيل أصول من كاش قديم — الترحيل كان بيرجّع نفس الملفات
       القديمة اللي بنحاول نستبدلها. */
    try {
      for (const k of await caches.keys()) {
        if (k === SHELL_CACHE || k === ASSET_CACHE) continue;
        try { await caches.delete(k); } catch (err) {}
      }
    } catch (err) { /* مشكلة فى المسح ما توقفش التفعيل */ }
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
      const key = shellKey(e.request.url);
      try {
        const r = await fetch(e.request);
        if (cacheable(e.request, r)) {
          const copy = r.clone();
          e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.put(key, copy)).catch(() => {}));
        }
        return r;
      } catch (err) {
        const c = await caches.open(SHELL_CACHE);
        const hit = await c.match(key);
        if (hit) return hit;
        if (e.request.mode === 'navigate') {
          const home = await c.match(shellKey('./house3d.html'));
          if (home) return home;
        }
        throw err;
      }
    })());
    return;
  }

  /* موديلات/صوت/صور/خطوط: كاش الأول، وتحديث هادي في الخلفية */
  e.respondWith((async () => {
    const ASSET_CACHE = await ASSET_CACHE_READY;
    const cache = await caches.open(ASSET_CACHE);
    /* من غير ignoreSearch: الرقم اللي في الرابط هو اللي بيفرّق النسخ.
       لو تجاهلناه، طلب ?v=جديد هيلاقي الملف القديم المخزّن بـ?v=قديم
       ويرجّعه — وده بالظبط الباج اللي بنصلحه هنا. */
    const hit = await cache.match(e.request);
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
