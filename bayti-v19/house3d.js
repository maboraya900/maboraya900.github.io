/* =====================================================================
   بيت «بيتي» ثلاثي الأبعاد — قصر فخم مرسوم بالكود بالكامل
   ---------------------------------------------------------------------
   الجولة 13 — أداء سريع على الموبايل + عين طفل مظبوطة + تظبيط أماكن:
   خامات Lambert خفيفة بدل PBR، إخفاء صارم لما برّه الأوضة، سقف 60fps،
   جولة 14: فتحة بئر سلّم وإضاءته، عين طفل ناعمة على الدرجات، دقة 1.15 متوازنة،
   دقة 1.0 على الموبايل وجودة تكيفية سريعة، وكاميرات أوض أوسع.
   الجولة 12 — إصلاح جذري بأسلوب فني واحد متسق:
   - الأثاث من أصول Kenney الرسمية المجانية برخصة CC0 (Furniture Kit +
     Nature Kit) في مجلد models3d — المصدر والترخيص في models3d/SOURCES.md.
   - البيت والجنينة وحمام السباحة والخامات (حجر، خشب، رخام، قرميد، عشب،
     سجاد) بتتبني وتترسم بالكود على Canvas وقت التشغيل.
   - لو موديل فشل تحميله، القطعة الإجرائية المرسومة بالكود بتظهر بداله.

   إزاي تعدّل بسرعة؟
   - الألوان كلها في قسم «الإعدادات والألوان» تحت على طول.
   - أماكن الكاميرا لكل أوضة في قسم «أماكن الكاميرا».
   - كل أوضة ليها دالة لوحدها: buildLiving / buildKitchen / ... إلخ.
   ===================================================================== */
import { getLearn, getSave, DOMAINS, DOMAIN_AR, levelOf, badgesOf, onChange as progressOnChange, addXP, addCoins, coins, totalXP, saveMath, STICKERS, stickerList, addSticker, getMission, saveMission, putSave, CHILDREN, activeChild, setActiveChild, childChosen, SAVE_KEY, LEARN_KEY, consumeTamperNotice, lastCoinCap } from './progress.js';
/* ===== التحديث: أيقونة صغيرة + لوحة «فيه تحديث جديد» =====
   الرقم اللي تحت بيتغيّر مع كل نشر. أول ما اللعبة تفتح بنجيب build.txt من غير
   كاش ونقارنه بالرقم ده. لو مختلف: أيقونة صغيرة (🔄) فى الركن — مفيش بانر
   ولا ريفريش لوحده. الدوسة على الأيقونة بتفتح لوحة فيها «فيه تحديث جديد»
   وقايمة الجديد من whatsnew.json وزرارين: «حدّث دلوقتى» و«بعدين».
   بعد التحديث تظهر رسالة مرة واحدة «✅ اتحدثت — الجديد: …» وتختفي لوحدها.
   لو مفيش نت أو الملفات مش موجودة: مفيش أي حاجة تظهر واللعبة تكمل عادى. */
/* الرقم ده هو النسخة اللي شغالة فعلًا، وبييجى من build.txt نفسه:
   house3d.html بيقرا build.txt وبيحطّه في window.__BAYTI_BUILD_TXT (وكمان
   في ?v= بتاع الموديول) قبل ما يحمّل الملف. مفيش رقم مكتوب بالحرف هنا،
   عشان الرقم القديم المتجمّد كان بيخلّى شارة «فيه تحديث» تفضل ظاهرة على
   طول. لو الرقم مش موجود خالص بيفضل فاضي: أي build.txt يبقى أحدث منه،
   وده أحسن من رقم قديم بيدّعي إنه النسخة الشغالة. */
const BAYTI_BUILD_ID = (() => {
  try {
    const g = String((typeof window !== 'undefined' && window.__BAYTI_BUILD_TXT) || '').trim();
    if (g) return g;
  } catch (e) {}
  try {
    const v = new URL(import.meta.url).searchParams.get('v');
    if (v) return String(v).trim();
  } catch (e) {}
  return '';
})();
const cmpBuild = (a, b) => { /* مقارنة طبيعية: z3p < z6 < z9test < z10 */
  const pa = String(a || '').match(/\d+|\D+/g) || [], pb = String(b || '').match(/\d+|\D+/g) || [];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if (pa[i] === undefined) return -1;
    if (pb[i] === undefined) return 1;
    const na = /^\d+$/.test(pa[i]), nb = /^\d+$/.test(pb[i]);
    if (na && nb) { const d = (+pa[i]) - (+pb[i]); if (d) return d; }
    else if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return 0;
};
const arBuild = (v) => String(v || '').replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]); /* رقم النسخة اللي شغالة فعلًا — ثابت، ما بيتبدلش برقم السيرفر */
/* النسخة اللى اتطبّقت فعليًا على الجهاز (localStorage) — عشان رسالة «فيه تحديث
   جديد» ماتلفّش لو الماركر الثابت اتأخر عن build.txt */
const APPLIED_KEY = 'bayti.appliedBuild';
function appliedBuild() { try { const v = localStorage.getItem(APPLIED_KEY); return (v && String(v).trim()) || BAYTI_BUILD_ID; } catch (e) { return BAYTI_BUILD_ID; } }
function markApplied(build) { try { if (build) localStorage.setItem(APPLIED_KEY, String(build).trim()); } catch (e) {} }
(function baytiUpdateUI() {
  const FONT = 'var(--bayti-ar, system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif)';
  const NEWS_URL = './whatsnew.json';
  const GENERIC = ['تحسينات وإصلاحات'];
  const DONE_KEY = 'bayti.updatedTo';
  const PICKED_KEY = 'bayti.updateLater';
  let iconEl = null;
  let overlayEl = null;
  let newsCache;
  let currentBuild = '';

  const fetchJSON = (url, ms) => new Promise((resolve) => {
    try {
      const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const t = setTimeout(() => { try { if (ctl) ctl.abort(); } catch (e) {} resolve(null); }, ms || 2500);
      fetch(url, ctl ? { cache: 'no-store', signal: ctl.signal } : { cache: 'no-store' })
        .then((r) => (r && r.ok ? r.json() : null))
        .then((j) => { clearTimeout(t); resolve(j || null); })
        .catch(() => { clearTimeout(t); resolve(null); });
    } catch (e) { resolve(null); }
  });

  async function changelog(build) {
    if (newsCache === undefined) newsCache = await fetchJSON(NEWS_URL + '?ts=' + Date.now(), 2500);
    const list = newsCache && Array.isArray(newsCache[build]) ? newsCache[build] : null;
    return (list && list.length) ? list.slice() : GENERIC.slice(); /* كل الجديد، مش أول ٨ بس */
  }

  function makeIcon() {
    if (iconEl || !document.body) return iconEl;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'bayti-update-icon';
    b.setAttribute('data-role', 'update-icon');
    b.setAttribute('aria-label', 'فيه تحديث جديد للعبة');
    b.title = 'فيه تحديث جديد';
    b.innerHTML = '<span style="font-size:21px;line-height:1">🔄</span>' +
      '<span data-role="update-dot" style="display:none;position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;' +
      'background:#e2574c;border:2px solid #fff"></span>';
    b.style.cssText = 'position:fixed;bottom:18px;right:14px;z-index:99997;width:46px;height:46px;' +
      'border-radius:50%;border:1px solid rgba(255,255,255,.55);background:#2e6f5e;color:#fff;' +
      'display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.35);font-family:' + FONT + ';' +
      '-webkit-tap-highlight-color:transparent';
    b.addEventListener('click', (ev) => { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {} openPanel(currentBuild); });
    document.body.appendChild(b);
    iconEl = b;
    return b;
  }

  let topBtnEl = null;
  function paintBadge(el, on) {
    try {
      if (!el) return;
      let d = el.querySelector('[data-role="update-dot"]');
      if (on && !d) {
        d = document.createElement('span');
        d.setAttribute('data-role', 'update-dot');
        d.style.cssText = 'position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;' +
          'background:#e2574c;border:2px solid #fff;pointer-events:none';
        el.appendChild(d);
      }
      if (d) d.style.display = on ? 'block' : 'none';
    } catch (e) {}
  }
  function setBadge(on) {
    try {
      paintBadge(topBtnEl, on);
      paintBadge(iconEl, on);
      const el = topBtnEl || iconEl;
      if (el) {
        el.title = on ? 'فيه تحديث جديد — دوس هنا' : 'تحديثات اللعبة';
        el.setAttribute('aria-label', on ? 'فيه تحديث جديد للعبة' : 'تحديثات اللعبة');
      }
    } catch (e) {}
  }
  function attachTop() {
    try {
      if (document.getElementById('bayti-update-topbtn')) return true;
      const row = document.querySelector('.h3d-top .h3d-row') || document.querySelector('.h3d-row');
      if (!row) return false;
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'bayti-update-topbtn';
      b.setAttribute('data-act', 'update');
      b.setAttribute('aria-label', 'تحديثات اللعبة');
      b.innerHTML = '<span class="e">🔄</span><span class="t">تحديث</span>';
      b.onclick = (ev) => {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        try { if (typeof playVoice === 'function') playVoice('ui3d_update'); } catch (e) {}
        try { openPanel(currentBuild || ''); } catch (e) {}
      };
      row.appendChild(b);
      setTopButton(b);
      return true;
    } catch (e) { return false; }
  }
  function setTopButton(el) {
    try {
      topBtnEl = el || null;
      if (topBtnEl) { topBtnEl.style.position = 'relative'; hideIcon(); }
      setBadge(!!(currentBuild && currentBuild !== BAYTI_BUILD_ID));
    } catch (e) {}
  }


  function hideIcon() { try { if (iconEl) iconEl.remove(); } catch (e) {} iconEl = null; }

  function applyUpdate(build) {
    try {
      sessionStorage.setItem(DONE_KEY, build || currentBuild || '');
      markApplied(build || currentBuild || '');
      sessionStorage.removeItem(PICKED_KEY);
    } catch (e) {}
    try {
      const u = new URL(location.href);
      u.searchParams.set('v', build || currentBuild || String(Date.now()));
      u.searchParams.set('upd', String(Date.now()));
      location.replace(u.toString());
    } catch (e) { try { location.reload(); } catch (e2) {} }
  }

  async function openPanel(build) {
    try {
      if (overlayEl) return;
      const upToDate = !build || cmpBuild(build, BAYTI_BUILD_ID) <= 0;
      const items = await changelog(upToDate ? BAYTI_BUILD_ID : build);
      const wrap = document.createElement('div');
      wrap.setAttribute('data-role', 'update-panel');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(8,16,28,.55);' +
        'display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:' + FONT;

      const card = document.createElement('div');
      card.style.cssText = 'background:#fffdf7;color:#22303f;border-radius:20px;max-width:min(92vw,520px);width:100%;' +
        'max-height:86vh;overflow-y:auto;box-sizing:border-box;position:relative;' +
        'padding:18px 18px 14px;box-shadow:0 20px 50px rgba(0,0,0,.45);border:1px solid #e6dcc8';
      const xBtn = document.createElement('button');
      xBtn.type = 'button'; xBtn.textContent = '✕'; xBtn.setAttribute('aria-label', 'اقفل');
      xBtn.style.cssText = 'position:absolute;top:8px;left:8px;width:44px;height:44px;border:0;border-radius:50%;' +
        'background:#eef2f7;color:#2e3a59;font:800 16px ' + FONT + ';cursor:pointer';
      xBtn.addEventListener('click', () => closePanel());
      card.appendChild(xBtn);

      const title = document.createElement('div');
      title.textContent = upToDate ? '🔄 التحديثات' : '✨ فيه تحديث جديد';
      title.style.cssText = 'font-weight:800;font-size:18px;margin-bottom:4px';

      const sub = document.createElement('div');
      sub.textContent = upToDate ? ('إنت على أحدث نسخة — ' + arBuild(BAYTI_BUILD_ID)) : (build ? ('الجديد فى النسخة ' + arBuild(build)) : 'الجديد فى النسخة الجديدة');
      sub.style.cssText = 'font-size:12px;color:#6b7a8a;margin-bottom:10px;direction:ltr;text-align:right';

      const ul = document.createElement('ul');
      ul.style.cssText = 'margin:0 0 14px;padding:0 0 0 0;list-style:none';
      items.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = '• ' + line;
        li.style.cssText = 'font-size:14.5px;line-height:1.65;padding:2px 0;color:#2c3a48';
        ul.appendChild(li);
      });

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px';

      const go = document.createElement('button');
      go.type = 'button';
      go.textContent = 'حدّث دلوقتى';
      go.style.cssText = 'flex:1;border:0;border-radius:14px;padding:13px 10px;background:#2e6f5e;color:#fff;' +
        'font:800 15px ' + FONT + ';cursor:pointer';
      go.addEventListener('click', () => applyUpdate(build));

      const later = document.createElement('button');
      later.type = 'button';
      later.textContent = 'بعدين';
      later.style.cssText = 'flex:0 0 auto;border:1px solid #d9cfba;border-radius:14px;padding:13px 16px;' +
        'background:#f4eee0;color:#3d4b58;font:700 15px ' + FONT + ';cursor:pointer';
      later.addEventListener('click', () => { try { sessionStorage.setItem(PICKED_KEY, build || '1'); } catch (e) {} closePanel(); });

      if (upToDate) { go.style.display = 'none'; later.textContent = 'تمام'; } else { row.appendChild(go); }
      row.appendChild(later);
      card.appendChild(title);
      card.appendChild(sub);
      card.appendChild(ul);
      card.appendChild(row);
      wrap.appendChild(card);
      wrap.addEventListener('click', (ev) => { if (ev.target === wrap) { try { sessionStorage.setItem(PICKED_KEY, build || '1'); } catch (e) {} closePanel(); } });
      document.body.appendChild(wrap);
      overlayEl = wrap;
    } catch (e) {}
  }

  function closePanel() { try { if (overlayEl) overlayEl.remove(); } catch (e) {} overlayEl = null; }

  function toast(text, ms) {
    try {
      if (!document.body) return;
      const t = document.createElement('div');
      t.setAttribute('data-role', 'update-toast');
      t.textContent = text;
      t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:99999;' +
        'background:#2e6f5e;color:#fff;font:700 14.5px/1.6 ' + FONT + ';border-radius:16px;' +
        'padding:11px 16px;max-width:88vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.4);' +
        'direction:rtl;pointer-events:none';
      document.body.appendChild(t);
      setTimeout(() => { try { t.remove(); } catch (e) {} }, ms || 7000);
    } catch (e) {}
  }

  /* تظهر الأيقونة (بدون ما تزعج اللعب) لو فيه نسخة أحدث فعلاً */
  function show(build) {
    try {
      const b = String(build || '').trim();
      if (!b || cmpBuild(b, BAYTI_BUILD_ID) <= 0) return; /* نسخة أقدم/نفسها: مش تحديث */
      currentBuild = b;
      if (!topBtnEl) makeIcon();
      setBadge(true);
    } catch (e) {}
  }

  (function waitForRow() {
    let n = 0;
    const t = setInterval(() => {
      n++;
      if (attachTop() || n > 240) { try { clearInterval(t); } catch (e) {} }
    }, 400);
    try { document.addEventListener('DOMContentLoaded', attachTop); } catch (e) {}
  })();

  window.__baytiUpdate = { attachTop: attachTop, show: show, open: openPanel, apply: applyUpdate, icon: () => (topBtnEl || iconEl),
    setTopButton: setTopButton, syncBadge: () => setBadge(!!(currentBuild && cmpBuild(currentBuild, BAYTI_BUILD_ID) > 0)),
    buildId: () => BAYTI_BUILD_ID };

  /* (١) رجعنا من تحديث: رسالة مرة واحدة بالقايمة، وبعدها مفيش أي حاجة */
  (async function afterUpdateToast() {
    let done = '';
    try { done = sessionStorage.getItem(DONE_KEY) || ''; } catch (e) {}
    if (!done) return;
    try { sessionStorage.removeItem(DONE_KEY); } catch (e) {}
    if (done !== BAYTI_BUILD_ID) return; /* الرسالة بس لو النسخة الجديدة وصلت فعلًا */
    try {
      const items = await changelog(done);
      toast('✅ اتحدثت — الجديد: ' + items.join(' · '));
    } catch (e) {}
  })();

  (function readBuildTxt() {
    try {
      if (typeof sessionStorage === 'undefined' || !window.fetch) return;
      let done = '';
      try { done = sessionStorage.getItem(DONE_KEY) || ''; } catch (e) {}
      const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const timer = setTimeout(() => { try { if (ctl) ctl.abort(); } catch (e) {} }, 2500);
      fetch('./build.txt?ts=' + Date.now(), ctl ? { cache: 'no-store', signal: ctl.signal } : { cache: 'no-store' })
        .then((r) => (r && r.ok ? r.text() : ''))
        .then((txt) => {
          clearTimeout(timer);
          const v = String(txt || '').trim();
          if (!v) return;
          /* رقم السيرفر بيتقارن برقم النسخة الشغالة — عمره ما بيكتب فوقه */
          if (v === BAYTI_BUILD_ID) { markApplied(v); return; }
          /* لو المستخدم داس «بعدين» على نفس النسخة قبل كده، نسيبه فى حاله */
          try { if (sessionStorage.getItem(PICKED_KEY) === v) return; } catch (e) {}
          show(v);
        })
        .catch(() => { clearTimeout(timer); });
    } catch (e) {}
  })();

  /* (٢) وكل ١٠ دقايق كمان، لو الصفحة مفتوحة */
  setTimeout(() => {
    try {
      const check = () => {
        if (document.hidden) return;
        fetch('./build.txt?ts=' + Date.now(), { cache: 'no-store' })
          .then((r) => (r && r.ok ? r.text() : ''))
          .then((txt) => { const v = String(txt || '').trim(); if (v && v !== BAYTI_BUILD_ID) show(v); })
          .catch(() => {});
      };
      setInterval(check, 10 * 60 * 1000);
      window.__baytiUpdateCheck = check;
    } catch (e) {}
  }, 4000);
})();
import * as THREE from './3d/three.module.min.js';
import { GLTFLoader } from './3d/GLTFLoader.js';
import { createPrayerRoomUI } from './prayerRoom.js?v=20261228c';
import { createStoriesRoomUI } from './storiesRoom.js?v=20261228c';
import { createFactsRoomUI } from './factsRoom.js?v=20261228c';
import { createLianRoomUI } from './lianRoom.js?v=20261228c';
import { createAnasRoomUI } from './anasRoom.js?v=20261228c';
import { createGardenRoomUI } from './gardenRoom.js?v=20261228c';
import { playVoice, voiceIndex, voiceButton, attachVoices, hasVoice, stopVoice, warmPack, currentKey, onChange } from './voice.js?v=20261228c';
import { FAMILY_ALL } from './familyData.js?v=20261228c';
import { clone as skelClone } from './fam-skel.js?v=20261228c';
import { loadRigData, attachRig, tickRigs, play as rigPlay } from './fam-rig.js?v=20261228c';
import { MeshoptDecoder } from './meshopt_decoder.module.js';
import { mathState, pickOp, makeQuestion, questionVoice, arN } from './mathGame.js?v=20261228c';
import { GAME_CATALOG, ENGINES as GAME_ENGINES, arNum as gmAr } from './games.js?v=20261228c';
import { CITIES as PRAYER_CITIES, PRAYERS as PRAYER_LIST, timesFor, nextPrayer, formatTime as ptFormat, untilText } from './prayerTimes.js?v=20261228c';

/* ===== رقم نسخة الأصول (assets.txt) =====
   house3d.html بيقرا assets.txt (نفس الملف اللي sw.js بيفتح بيه كاش الأصول)
   وبيبعتّه هنا مع الموديول: house3d.js?v=<build>&av=<أصول>.
   الرقم بيتغيّر بس لما ملف تحت fam/ أو models/ أو models3d/ أو icons/ أو
   audio/ يتغيّر — مش مع كل نشر. كل روابط الموديلات والصور بتاخده، وsw.js
   بيفتح كاش جديد بنفس الرقم، فالتعديل الجديد بيوصل فعلًا، والنشرة اللي من
   غير أصول ما بتنزّلش الأصول تاني.
   لو الرقم مش موجود (صفحة قديمة/موديول اتفتح لوحده) بنسيب الروابط من غير
   رقم — كاش الأصول في sw.js لسه هو اللي بيحكم، فمفيش أصل قديم بيفضل معلّق.
   ملاحظة: الروابط دي للأصول بس. استيراد ملفات الكود (?v= في الـimports تحت)
   مش بيتغيّر هنا، عشان ما نعملش نسختين مختلفتين من نفس الموديول في الذاكرة. */
const ASSET_V = (() => {
  try {
    const q = new URL(import.meta.url).searchParams.get('av') || '';
    return /^[A-Za-z0-9._-]{1,48}$/.test(q) ? q : '';
  } catch (e) { return ''; }
})();
const V = ASSET_V ? '?v=' + ASSET_V : '';

/* ===== إصلاحان لشاشة البداية (السبلاش) — من غير لمس house3d.html =====
   ١) الصورة كانت مقصوصة طوليًا (object-fit:cover) فاسم «بليّة» كان بيتقطع من الجناب.
      بنغيّرها لـcontain عشان الصورة تبان كاملة.
   ٢) الدوس قبل ما البيت يبقى جاهز كان بيخفي السبلاش ويسيب شاشة فاضية.
      بنمسك اللمسة قبل ما توصل لمعالج السبلاش وبنقول «لسه بنجهّز» لحد ما __house3dReady. */
try {
  const st = document.createElement('style');
  st.id = 'bayti-splash-fix';
  st.textContent = '#splash img{object-fit:contain !important;object-position:center center !important;' +
    'width:100% !important;height:auto !important;max-height:88vh !important}' +
    '@media (orientation:portrait){#splash img{height:auto !important;max-height:88vh !important}}';
  (document.head || document.documentElement).appendChild(st);
  const splashGuard = (e) => {
    if (window.__house3dReady) return;
    const sp = document.getElementById('splash');
    if (!sp || !e.target || (e.target !== sp && !sp.contains(e.target))) return;
    try { e.stopPropagation(); e.stopImmediatePropagation(); } catch (err) {}
    try { if (e.cancelable) e.preventDefault(); } catch (err) {}
    const ld = document.getElementById('splash-load');
    if (ld) ld.textContent = 'لسه بنجهّز البيت… استنى ثانية';
  };
  document.addEventListener('touchstart', splashGuard, true);
  document.addEventListener('pointerdown', splashGuard, true);
  document.addEventListener('click', splashGuard, true);
  document.addEventListener('keydown', splashGuard, true);
  /* ٣) اختيار الطفل بيعمل location.reload، فكانت السبلاش بتظهر تانى من أول وجديد.
     لو الصفحة دى جاية من شاشة اختيار الطفل، بنشيل السبلاش أول ما البيت يبقى جاهز
     (مش قبل كده — عشان ما تبقاش شاشة فاضية). */
  if (sessionStorage.getItem('bayti.skipSplash') === '1') {
    sessionStorage.removeItem('bayti.skipSplash');
    const killSplash = () => {
      const sp = document.getElementById('splash');
      if (!sp) return true;
      window.__splashGoneAt = Date.now();
      sp.classList.add('gone');
      setTimeout(() => { try { if (sp.parentNode) sp.parentNode.removeChild(sp); } catch (e) {} }, 600);
      return true;
    };
    if (window.__house3dReady) killSplash();
    else {
      const iv = setInterval(() => { if (window.__house3dReady) { clearInterval(iv); killSplash(); } }, 250);
      setTimeout(() => clearInterval(iv), 90000);
    }
  }
} catch (e) {}

export const BAYTI_BUILD = 'نسخة ' + BAYTI_BUILD_ID.replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]);
try { window.__baytiBuild = BAYTI_BUILD; } catch (e) {}

/* ================= تحديث تلقائي جوّه اللعبة =================
   كل ١٠ دقايق (وأول ما تفتح) بنسأل السيرفر: ملف اللعبة اتغيّر؟
   بنقارن بصمة الملف (ETag) باللي محفوظة عندنا. لو اتغيّرت يطلع
   بانر «في تحديث جديد» والدوسة عليه بتنزّل الجديد فورًا.
   أول مرة بنحفظ البصمة بس من غير بانر، ولو مفيش نت بنسكت خالص. */
(function baytiAutoUpdate() {
  try {
    if (typeof window === 'undefined' || !window.fetch) return;
    const KEY = 'bayti.house3d.etag.v1';
    const fileUrl = new URL('./house3d.js', import.meta.url);
    const loadedVer = new URL(import.meta.url).searchParams.get('v') || '';
    fileUrl.search = '';
    const readStored = () => {
      try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; }
      catch (e) { return null; }
    };
    const store = (etag) => {
      try { localStorage.setItem(KEY, JSON.stringify({ etag, ver: loadedVer })); } catch (e) {}
    };
    const showBanner = (etag) => {
      /* أيقونة صغيرة بدل البانر — وبتحترم زرار «بعدين» لنفس النسخة */
      try {
        if (sessionStorage.getItem('bayti.updateLater') === etag) return;
        if (window.__baytiUpdate) window.__baytiUpdate.show(etag);
      } catch (e) {}
    };
    const check = async () => {
      try {
        if (document.hidden) return;
        /* بنقارن ملف صغير build.txt بينزل مع كل نشر. الـETag وLast-Modified
           عند GitHub Pages بيتغيّروا مع أى نشر فى الريبو (مش مع الملف نفسه)،
           فمينفعش يتعتمدوا. build.txt بيتغيّر بس لما اللعبة نفسها تتحدّث. */
        const r = await fetch(new URL('./build.txt', import.meta.url), { cache: 'no-store' });
        if (!r.ok) return;
        const build = (await r.text()).trim();
        if (!build) return;
        const stored = readStored();
        if (!stored || !stored.etag) { store(build); return; }
        if (stored.etag === build) return;
        /* لو رقم النسخة اللي اتحمّلت بيه الصفحة اتغيّر عن اللي حفظنا
           عنده البصمة (ساعة جديدة أو دوسة البانر) يبقى الملف اللي شغال
           دلوقتي هو الجديد أصلًا — نحفظ البصمة من غير ما نزعج الطفل. */
        if (stored.ver !== loadedVer) { store(build); return; }
        showBanner(build);
      } catch (e) { /* مفيش نت: اللعبة تكمل عادي */ }
    };
    setTimeout(check, 4000);
    setInterval(check, 10 * 60 * 1000);
    window.__baytiUpdateCheck = check; // للاختبار
  } catch (e) {}
})();

/* ============================ 1) الإعدادات والألوان ============================ */
// غيّر أي لون من هنا وهيتطبق على البيت كله.
export const CONFIG = {
  stone:      0xd9c6a5,  // حجر الواجهة البيج الفخم
  stoneDark:  0xb49b72,  // حجر أغمق للزوايا والقاعدة
  plaster:    0xf3ead9,  // حيطة داخلية دافية
  plaster2:   0xe7dbc4,  // حيطة داخلية أغمق شوية
  roof:       0x8a4a38,  // قرميد السقف
  wood:       0x8a5a34,  // خشب متوسط
  woodDark:   0x5d3b22,  // خشب غامق (كمرات وأبواب)
  woodLight:  0xc79a67,  // خشب فاتح (أرضيات)
  marble:     0xf5f1e8,  // رخام أبيض
  gold:       0xc9a24b,  // دهبي للنجف والإكسسوارات
  brass:      0xa87f3d,
  sofa:       0xead9bd,  // قماش الكنب الكريمي
  sofaAccent: 0x7d9b76,  // وسائد خضرا هادية
  curtain:    0xf0e2c8,
  glass:      0xbfe3f2,
  poolWater:  0x1fb6d9,
  grass:      0x4e8f42,
  leaf:       0x356b34,
  leafLight:  0x558f47,
  skyDay:     0xbfe0f0,
  skyNight:   0x0d1b33,
  sunDay:     0xffd08a,
  lampWarm:   0xffc978,
};

/* ============================ 2) الخامات المرسومة بالكود ============================ */
// كل خامة بتترسم على Canvas صغير وبتتكرر (Repeat) على الأسطح.
function canvasTex(size, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; // أنيسوتروبي قليل = أخف على الموبايل
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _matCache = new Map();
/* خامة خفيفة للموبايل: Lambert بدل Standard/Physical (PBR غالي جدًا على
   معالج رسوميات الموبايل وبيسبب تهنيج). الشكل الكرتوني ما بيحتاجش PBR.
   بنشيل خصائص PBR اللي Lambert ما يعرفهاش عشان ما يطلعش تحذيرات. */
function cheapMat(o = {}) {
  const { roughness, metalness, clearcoat, clearcoatRoughness, ...rest } = o;
  return new THREE.MeshLambertMaterial(rest);
}
function colorMat(color, roughness = .85) {
  const key = color + '|' + roughness;
  if (!_matCache.has(key))
    _matCache.set(key, cheapMat({ color }));
  return _matCache.get(key);
}
const _texCache = new Map();
function cachedTex(key, make) {
  if (!_texCache.has(key)) _texCache.set(key, make());
  return _texCache.get(key);
}

function stoneTexture() {
  return canvasTex(256, (g, s) => {
    g.fillStyle = '#d9c6a5'; g.fillRect(0, 0, s, s);
    const rows = 9, rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 64;
      for (let x = -1; x < 5; x++) {
        const bx = x * 128 + off, by = r * rh;
        const tone = rnd(-14, 14);
        g.fillStyle = `rgb(${217 + tone},${198 + tone},${165 + tone})`;
        g.fillRect(bx + 3, by + 3, 122, rh - 6);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx + 3, by + 3, 122, 5);
        g.fillStyle = 'rgba(90,70,40,.25)'; g.fillRect(bx + 3, by + rh - 8, 122, 5);
        for (let i = 0; i < 260; i++) {
          g.fillStyle = `rgba(${Math.random() > .5 ? '255,250,235' : '120,95,60'},${rnd(.04, .14)})`;
          g.fillRect(bx + rnd(4, 120), by + rnd(4, rh - 6), 2, 2);
        }
      }
    }
    g.strokeStyle = 'rgba(120,98,66,.28)'; g.lineWidth = 2;
    for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(s, r * rh); g.stroke(); }
  }, 2, 1);
}
function woodTexture(base = '#9a683c', dark = '#6e4725', planks = 6) {
  return canvasTex(256, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    const ph = s / planks;
    for (let p = 0; p < planks; p++) {
      g.fillStyle = `rgba(0,0,0,${rnd(0, .12)})`; g.fillRect(0, p * ph, s, ph);
      for (let i = 0; i < 46; i++) { // عروق الخشب
        g.strokeStyle = `rgba(60,35,15,${rnd(.08, .3)})`; g.lineWidth = rnd(1, 2.4);
        g.beginPath(); const y = p * ph + rnd(3, ph - 3);
        g.moveTo(0, y);
        g.bezierCurveTo(s * .3, y + rnd(-5, 5), s * .7, y + rnd(-5, 5), s, y + rnd(-4, 4));
        g.stroke();
      }
      g.fillStyle = dark; g.fillRect(0, p * ph, s, 3);
      g.fillRect(rnd(0, s), p * ph, 3, ph);
    }
  }, 2, 2);
}
function marbleTexture() {
  return canvasTex(256, (g, s) => {
    g.fillStyle = '#f5f1e8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 26; i++) { // عروق الرخام
      g.strokeStyle = `rgba(150,145,135,${rnd(.15, .45)})`; g.lineWidth = rnd(.6, 2.6);
      g.beginPath(); let x = rnd(0, s), y = 0; g.moveTo(x, y);
      while (y < s) { x += rnd(-36, 36); y += rnd(24, 70); g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(180,170,150,.35)'; g.lineWidth = 2;
    g.strokeRect(0, 0, s, s); g.beginPath(); g.moveTo(s / 2, 0); g.lineTo(s / 2, s);
    g.moveTo(0, s / 2); g.lineTo(s, s / 2); g.stroke();
  }, 2, 2);
}
function roofTexture() {
  return canvasTex(256, (g, s) => {
    g.fillStyle = '#7c4030'; g.fillRect(0, 0, s, s);
    const rows = 8, rh = s / rows, tw = 64;
    for (let r = 0; r < rows; r++) for (let x = 0; x < s / tw; x++) {
      const tone = rnd(-16, 20);
      g.fillStyle = `rgb(${150 + tone},${78 + tone * .6},${58 + tone * .5})`;
      g.beginPath();
      g.arc(x * tw + tw / 2, r * rh + rh, tw / 2 - 2, Math.PI, 0);
      g.lineTo(x * tw + tw - 2, r * rh + rh); g.lineTo(x * tw + 2, r * rh + rh);
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,220,190,.20)';
      g.fillRect(x * tw + tw / 2 - 3, r * rh + 4, 6, rh - 6);
    }
  }, 6, 3);
}
function grassTexture() {
  return canvasTex(256, (g, s) => {
    g.fillStyle = '#4e8f42'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      g.strokeStyle = `rgba(${40 + rnd(0, 60)},${120 + rnd(0, 70)},${40 + rnd(0, 40)},.8)`;
      const x = rnd(0, s), y = rnd(0, s);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(4, 10)); g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(255,255,220,.5)';
      g.beginPath(); g.arc(rnd(0, s), rnd(0, s), rnd(1.5, 3), 0, 7); g.fill();
    }
  }, 24, 24);
}
function rugTexture(c1 = '#8c3b34', c2 = '#d9b878', c3 = '#33526b', simple = false) {
  return cachedTex('rug' + c1 + c2 + c3 + (simple ? 's' : ''), () => canvasTex(256, (g, s) => {
    g.fillStyle = c1; g.fillRect(0, 0, s, s);
    g.strokeStyle = c2; g.lineWidth = 7; g.strokeRect(24, 24, s - 48, s - 48);
    g.strokeStyle = c3; g.lineWidth = 6; g.strokeRect(58, 58, s - 116, s - 116);
    if (simple) {
      // نقش هادى: حدود + نقط صغيرة، من غير المربعات المايلة اللى كانت بتتقرى بلاط
      g.strokeStyle = c3; g.lineWidth = 3; g.strokeRect(92, 92, s - 184, s - 184);
      g.strokeStyle = c2; g.lineWidth = 1.5; g.globalAlpha = .8;
      g.strokeRect(108, 108, s - 216, s - 216); g.globalAlpha = 1;
    } else {
      g.save(); g.translate(s / 2, s / 2);
      for (let k = 0; k < 3; k++) {
        g.rotate(Math.PI / 4); g.strokeStyle = k % 2 ? c2 : c3; g.lineWidth = 4; g.globalAlpha = .75;
        const r = 128 - k * 36; g.strokeRect(-r / 1.4, -r / 1.4, r * 1.42, r * 1.42);
      }
      g.restore();
    }
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(0,0,0,${rnd(0, .12)})`; g.fillRect(rnd(0, s), rnd(0, s), 2, 2);
    }
  }));
}
function tileTexture(base, grout, n = 4) {
  return canvasTex(256, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    const t = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const tone = rnd(-6, 6);
      g.fillStyle = `rgba(${255 + tone > 255 ? 255 : 255},${255},${255},${rnd(.02, .09)})`;
      g.fillRect(i * t + 2, j * t + 2, t - 4, t - 4);
    }
    g.strokeStyle = grout; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, s); g.stroke();
      g.beginPath(); g.moveTo(0, i * t); g.lineTo(s, i * t); g.stroke();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .04)})`; g.fillRect(rnd(0, s), rnd(0, s), 2, 2); }
  }, 4, 10);
}
function fabricTexture(color) {
  return cachedTex('fab' + color, () => canvasTex(256, (g, s) => {
    g.fillStyle = color; g.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 3) {
      g.fillStyle = `rgba(0,0,0,${i % 6 ? .05 : .1})`; g.fillRect(0, i, s, 1); g.fillRect(i, 0, 1, s);
    }
  }, 3, 3));
}
function waterTexture() {
  // كوستكس ناعمة صغيرة على قاعدة فيروزية موحّدة — من غير مربعات بلاط باينة
  return canvasTex(256, (g, s) => {
    g.fillStyle = '#17a8c8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) { // بقع عمق ناعمة
      const x = rnd(0, s), y = rnd(0, s), r = rnd(24, 90);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = i % 2 ? 'rgba(10,110,160,' : 'rgba(90,220,235,';
      gr.addColorStop(0, c + rnd(.05, .16) + ')'); gr.addColorStop(1, c + '0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    for (let i = 0; i < 900; i++) { // لمعات كوستكس رفيعة
      g.strokeStyle = `rgba(255,255,255,${rnd(.08, .4)})`; g.lineWidth = rnd(.6, 1.8);
      g.beginPath();
      const x = rnd(0, s), y = rnd(0, s), r = rnd(4, 20);
      g.arc(x, y, r, rnd(0, 3), rnd(3.4, 6)); g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd(.1, .45)})`;
      g.fillRect(rnd(0, s), rnd(0, s), rnd(1, 3), 1);
    }
  }, 2, 2);
}
function paintingTexture(hue) {
  return cachedTex('paint' + hue, () => canvasTex(256, (g, s) => {
    const grad = g.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, `hsl(${hue},55%,72%)`); grad.addColorStop(1, `hsl(${hue + 40},45%,42%)`);
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(255,244,200,.95)';
    g.beginPath(); g.arc(s * .72, s * .26, 26, 0, 7); g.fill();
    g.fillStyle = `hsla(${hue + 90},32%,38%,.75)`;
    g.beginPath(); g.moveTo(0, s); g.lineTo(s * .38, s * .45); g.lineTo(s * .66, s); g.closePath(); g.fill();
    g.fillStyle = `hsla(${hue + 120},34%,30%,.8)`;
    g.beginPath(); g.moveTo(s * .3, s); g.lineTo(s * .68, s * .52); g.lineTo(s, s); g.closePath(); g.fill();
  }));
}

/* ============================ 3) أدوات بناء سريعة ============================ */
let M = null; // الخامات الجاهزة (Materials) — بتتبني مرة واحدة
function makeMaterials() {
  const std = (o) => cheapMat(o); // خامات خفيفة (أداء موبايل)
  M = {
    stone:     std({ map: stoneTexture(), roughness: .92 }),
    stoneDark: std({ color: CONFIG.stoneDark, roughness: .95 }),
    plaster:   std({ color: CONFIG.plaster, emissive: 0x241c12, emissiveIntensity: .55, roughness: .96 }),
    plaster2:  std({ color: CONFIG.plaster2, roughness: .96 }),
    ceiling:   std({ color: 0xfaf2e0, emissive: 0x9a8663, emissiveIntensity: .62 }), // سقف فاتح دافي من تحت (جولة 14)
    roof:      std({ map: roofTexture(), roughness: .9 }),
    wood:      std({ map: woodTexture(), roughness: .72 }),
    woodDark:  std({ map: woodTexture('#6b4426', '#4a2c15', 4), roughness: .7 }),
    floorWood: std({ map: woodTexture('#b98a5a', '#8a6238', 8), roughness: .55 }),
    marble:    std({ map: marbleTexture(), roughness: .22, metalness: .05 }),
    gold:      std({ color: CONFIG.gold, roughness: .28, metalness: .9 }),
    brass:     std({ color: CONFIG.brass, roughness: .35, metalness: .85 }),
    chrome:    std({ color: 0xdfe6ea, roughness: .15, metalness: .95 }),
    white:     std({ color: 0xffffff, roughness: .5 }),
    cream:     std({ map: fabricTexture('#f2e4c9'), roughness: .95 }),
    greenFab:  std({ map: fabricTexture('#7d9b76'), roughness: .95 }),
    blueFab:   std({ map: fabricTexture('#5b7fa6'), roughness: .95 }),
    curtain:   std({ map: fabricTexture('#f0e2c8'), roughness: .95, side: THREE.DoubleSide }),
    glass:     cheapMat({ color: CONFIG.glass, roughness: .06, metalness: 0,
                 transparent: true, opacity: .2, emissive: 0x8a6a3a, emissiveIntensity: .05, side: THREE.DoubleSide }),
    mirror:    std({ color: 0xdceef6, roughness: .08, metalness: .6, emissive: 0x5a7688, emissiveIntensity: .35 }),
    grass:     std({ map: grassTexture(), roughness: 1 }),
    leaf:      std({ color: CONFIG.leaf, roughness: 1, flatShading: true }),
    leafLight: std({ color: CONFIG.leafLight, roughness: 1, flatShading: true }),
    trunk:     std({ map: woodTexture('#6e4a2c', '#4a2f18', 3), roughness: 1 }),
    water:     cheapMat({ map: waterTexture(), color: 0xbfeaf6,
                 roughness: .08, metalness: 0, transparent: true, opacity: .92,
                 clearcoat: 1, clearcoatRoughness: .12,
                 emissive: 0x0a4a68, emissiveIntensity: .16 }),
    poolWater: cheapMat({ map: waterTexture(), color: 0x9fe2f2,
                 roughness: .04, metalness: 0, transparent: true, opacity: .88,
                 clearcoat: 1, clearcoatRoughness: .06,
                 emissive: 0x0a5a7c, emissiveIntensity: .2, side: THREE.DoubleSide }),
    lampGlow:  std({ color: 0xffe2b0, emissive: CONFIG.lampWarm, emissiveIntensity: .55, roughness: .4 }),
    fire:      std({ color: 0xff8c3a, emissive: 0xff6a1a, emissiveIntensity: 2.2, roughness: 1 }),
    black:     std({ color: 0x22242a, roughness: .45, metalness: .3 }),
    tvScreen:  std({ color: 0x10151f, emissive: 0x2a4a7a, emissiveIntensity: .7, roughness: .2 }),
  };
  return M;
}
// صندوق (أكتر شكل مستخدم) — w العرض، h الارتفاع، d العمق، والمكان x,y,z
function B(parent, mat, w, h, d, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  m.castShadow = o.cast !== false && Math.max(w, h, d) > .34; m.receiveShadow = o.recv !== false;
  parent.add(m); return m;
}
function CYL(parent, mat, r1, r2, h, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, o.seg || 11), mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  m.castShadow = o.cast !== false && Math.max(r1, r2) * 2 > .3 && h > .3; m.receiveShadow = true;
  parent.add(m); return m;
}
function SPH(parent, mat, r, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 11, o.seg || 8), mat);
  m.position.set(x, y, z);
  if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
  m.castShadow = o.cast !== false && r > .22; m.receiveShadow = true;
  parent.add(m); return m;
}
function CONE(parent, mat, r, h, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 12), mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz;
  m.castShadow = true; parent.add(m); return m;
}
const G = (parent, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  parent.add(g); return g;
};

/* ============================ موديلات Kenney CC0 ============================
   أثاث احترافي بأسلوب واحد متسق بدل مكعبات إجرائية فوضوية.
   الموديلات في models3d/ (أو مضمّنة base64 في النسخة المستقلة)،
   ولو أي موديل فشل تحميله بنرجع للقطعة الإجرائية تلقائيًا. */
const MODEL_NAMES = ['loungeSofa','loungeDesignSofa','loungeChair','chair','chairDesk',
  'tableCoffee','table','desk','bookcaseOpen','bookcaseOpenLow','bedSingle','bedDouble',
  'kitchenFridgeLarge','kitchenStove','kitchenSink','kitchenCabinet','kitchenCabinetUpper',
  'hoodModern','bathtub','toilet','bathroomSinkSquare','shower','washer','dryer',
  'lampRoundFloor','lampRoundTable','rugRectangle','rugRound','pottedPlant',
  'televisionModern','sideTableDrawers','cabinetTelevision','stoolBar','computerScreen',
  'books','tree_oak','tree_palm','plant_bush'];
const loadedModels = new Map();
let CUR_ANIM = null; // أنيميشن/تفاعلات المشهد الحالي (بيتظبط قبل البناء)
/* ---- جولة الأداء: الموديلات بقت برّه المسار الحرج ----
   البيت بيتبني أول ما الصفحة تفتح بالبدائل الإجرائية (كل قطعة ليها بديل
   موجود أصلًا في الكود)، والموديلات بتوصل بعده وبتتبدّل مكان البديل.
   لو موديل مجاش خالص، البديل الإجرائي بيفضل زي ما هو. */
const PENDING = [];            // { name, group, rebuild, opts, done }
const modelLoads = new Map();  // name -> Promise
function notePending(name, group, rebuild, opts) {
  const rec = { name, group, rebuild, opts: opts || {}, done: false };
  PENDING.push(rec);
  if (CUR_ANIM) (CUR_ANIM.pendingFurniture = CUR_ANIM.pendingFurniture || []).push(group);
  return rec;
}
function convertModelMats(gltf) {
  // تحويل خامات الموديلات لـ Lambert الخفيفة (نفس الألوان والخرائط)
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const conv = (m) => {
      if (!m || m.isMeshLambertMaterial) return m;
      const made = cheapMat({ color: m.color ? m.color.clone() : 0xffffff,
        map: m.map || null, emissive: m.emissive ? m.emissive.clone() : 0x000000,
        emissiveMap: m.emissiveMap || null, emissiveIntensity: m.emissiveIntensity ?? 1,
        transparent: !!m.transparent, opacity: m.opacity ?? 1,
        side: m.side, alphaTest: m.alphaTest || 0, vertexColors: !!m.vertexColors });
      // اسم الخامة الأصلى بيفضل معانا عشان نصبغ القماش بس ونسيب الخشب
      made.userData = Object.assign({}, made.userData, { srcMat: m.name || '' });
      return made;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
}
function loadModel(name) {
  if (loadedModels.has(name)) return Promise.resolve(loadedModels.get(name));
  if (modelLoads.has(name)) return modelLoads.get(name);
  const loader = new GLTFLoader();
  const url = (window.__modelData && window.__modelData[name]) ||
    new URL('./models3d/' + name + '.glb' + V, import.meta.url).href;
  const pr = loader.loadAsync(url).then(gltf => {
    convertModelMats(gltf);
    loadedModels.set(name, gltf.scene);
    return gltf.scene;
  }).catch(e => {
    (window.__baytiDebug ? console.warn : function(){})('[bayty] فشل تحميل موديل 3D: ' + name + ' — هيظهر بديل مرسوم بالكود', e);
    return null;
  });
  modelLoads.set(name, pr);
  return pr;
}
/* تبديل قطعة واحدة: بنشيل البديل الإجرائي وبنحط الموديل في نفس المجموعة
   (نفس المكان والدوران والتفاعل)، فاللي بيتداس بيفضل بيتداس. */
function swapPending(rec) {
  if (!rec || rec.done) return;
  if (!loadedModels.has(rec.name)) return;
  rec.done = true;
  try {
    const g = rec.group;
    if (!g) { rec.rebuild(); return; }
    const n = rec.rebuild();
    if (n && n !== g) {
      const list = (CUR_ANIM && CUR_ANIM.interactives) || [];
      const fresh = list.find(x => x.group === n);   // تفاعل الموديل الجديد
      for (const c of [...g.children]) if (!c.userData.__deco) {
        c.traverse((x) => { if (x.isMesh && x.geometry) x.geometry.dispose(); }); // تحرير البديل الإجرائي من ذاكرة الرسم
        g.remove(c);
      }
      for (const c of [...n.children]) { n.remove(c); g.add(c); }
      if (n.userData.modelSize) g.userData.modelSize = n.userData.modelSize;
      applyTint(g);
      if (fresh && CUR_ANIM) {
        // التفاعل القديم (البديل) بيتشال، والجديد بيمسك نفس المجموعة
        fresh.group = g;
        { const kept = list.filter(x => x === fresh || x.group !== g); CUR_ANIM.interactives.length = 0; CUR_ANIM.interactives.push(...kept); }
        for (const key of ['tvScreens', 'showerRain']) {
          const arr = CUR_ANIM[key];
          if (arr) for (let i = 0; i < arr.length; i++) if (arr[i] && arr[i].group === g && arr[i] !== fresh) arr[i] = fresh;
        }
      } else if (CUR_ANIM && CUR_ANIM.interactives) {
        { const kept = CUR_ANIM.interactives.filter(it => it.group !== n); CUR_ANIM.interactives.length = 0; CUR_ANIM.interactives.push(...kept); }
      }
      const it = (CUR_ANIM.interactives || []).find(x => x.group === g);
      if (it && it.screen) it.screen.position.set(0, (g.userData.modelSize ? g.userData.modelSize.y : 1) * .56,
        (g.userData.modelSize ? g.userData.modelSize.z : 1) / 2 + .03);
    }
  } catch (e) { (window.__baytiDebug ? console.warn : function(){})('[bayty] تعذّر تبديل الموديل: ' + rec.name, e); }
}
function swapAllPending() { for (const rec of PENDING) swapPending(rec); }
async function preloadModels() {
  for (let i = 0; i < MODEL_NAMES.length; i += 6) { // دفعات صغيرة: النت والمعالج ما يتخنقوش
    await Promise.all(MODEL_NAMES.slice(i, i + 6).map(name => loadModel(name)));
    await new Promise(r => setTimeout(r, 60));
  }
}
// حط موديل مركّز على x,z وقاعدته على y بالظبط، بمقياس موحّد
function model(parent, name, x, y, z, ry = 0, scale = 2.55, opts = {}) {
  const src = loadedModels.get(name);
  if (!src) {
    notePending(name, null, () => model(parent, name, x, y, z, ry, scale, opts), opts);
    return null;
  }
  const g = G(parent, x, y, z, ry);
  const o = src.clone(true);
  const box = new THREE.Box3().setFromObject(o);
  const c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  o.position.set(-c.x, -box.min.y, -c.z);
  const wrap = new THREE.Group(); wrap.add(o); wrap.scale.setScalar(scale * .88); // براح حوالين كل قطعة
  g.add(wrap);
  g.userData.furniture = true;   // علامة إن دي قطعة عفش (لتسوية القطع على الأرض)
  o.traverse(m => { if (m.isMesh) { m.castShadow = opts.cast !== false; m.receiveShadow = true; } });
  g.userData.modelSize = size.multiplyScalar(scale * .88);
  if (opts.act) registerInteractive(g, opts);
  return g;
}
/* صبغة قماش لقطعة واحدة: القماش بس بياخد اللون، خشب الموديل بيفضل زى ما هو.
   اللون محفوظ على المجموعة (userData.tint) فلو الموديل وصل بعدين بيرجع يتصبغ. */
function applyTint(g) {
  const hex = g && g.userData && g.userData.tint;
  const wood = g && g.userData && g.userData.tintWood;
  if (!hex) return;
  g.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const one = (m) => {
      if (!m || !m.color) return m;
      const nm = m.clone();
      const src = (m.userData && m.userData.srcMat) || '';
      if (/wood|leg|metal/i.test(src)) {
        // الخشب جوه الموديل كان بيبان من خرم صغير فى القماش لما القماش بقى كحلى
        if (wood) nm.color.setHex(wood);
        return nm;
      }
      nm.color.setHex(hex);
      return nm;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
}
function tintFurn(g, hex, woodHex) {
  if (!g) return g;
  g.userData.tint = hex;
  if (woodHex) g.userData.tintWood = woodHex;
  applyTint(g);
  return g;
}
// موديل لو اتحمّل، وإلا القطعة الإجرائية الاحتياطية
function furn(parent, name, x, y, z, ry, scale, fallback, opts = {}) {
  if (loadedModels.has(name)) return model(parent, name, x, y, z, ry, scale, opts);
  const before = parent.children.length;
  let g = fallback ? fallback() : null;
  if (!g) {
    // البديل بيرمي قطعه جوه الأب على إحداثيات البيت، فبنلمّها في مجموعة
    // بنفس مكان ودوران الموديل، والقطع بتتحوّل لمساحة المجموعة دي.
    g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = ry || 0;
    parent.add(g);
    const inv = new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z).invert();
    for (const c of parent.children.slice(before).filter(c => c !== g)) {
      parent.remove(c); c.applyMatrix4(inv); g.add(c);
    }
  }
  if (g && opts.act) registerInteractive(g, opts);
  if (g) notePending(name, g, () => model(parent, name, x, y, z, ry, scale, opts), opts);
  return g;
}
/* تفاعلات صغيرة مبهجة بالدوس (درس المنافسين: كل عنصر يعمل حاجة) */
function registerInteractive(g, opts) {
  if (!CUR_ANIM) return;
  CUR_ANIM.interactives = CUR_ANIM.interactives || [];
  const item = { group: g, act: opts.act, label: opts.label || '', on: false, obj: opts.obj || '' };
  const size = g.userData.modelSize || new THREE.Vector3(1, 1, 1);
  if (opts.act === 'fridge') {
    item.doors = [];
    g.traverse(o => { if (/door(Left|Right)/.test(o.name)) item.doors.push({ o, base: o.rotation.y, dir: o.name.includes('Left') ? -1 : 1 }); });
  } else if (opts.act === 'tv') {
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(size.x * .84, size.y * .74),
      cheapMat({ color: 0x223a66, emissive: 0x3a7bd5, emissiveIntensity: 1.4, roughness: .3 }));
    scr.position.set(0, size.y * .56, size.z / 2 + .03); scr.visible = false;
    g.add(scr); item.screen = scr;
    (CUR_ANIM.tvScreens = CUR_ANIM.tvScreens || []).push(item);
  } else if (opts.act === 'stove') {
    item.glows = [];
    for (const [dx, dz] of [[-.26, -.2], [.26, .2]]) {
      const disc = CYL(g, cheapMat({ color: 0xff6a1a, emissive: 0xff5a00, emissiveIntensity: 2.4, roughness: .6 }),
        .17, .17, .03, dx, size.y + .02, dz, { seg: 16, cast: false });
      disc.visible = false; item.glows.push(disc);
    }
  } else if (opts.act === 'lamp') {
    item.mats = [];
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); item.mats.push(o.material); } });
    const glow = SPH(g, M.lampGlow, .3, 0, size.y * .92, 0, { cast: false, seg: 12 });
    glow.material = M.lampGlow; glow.visible = false; item.glow = glow;
  } else if (opts.act === 'shower') {
    const N = 140, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set([rnd(-.4, .4), rnd(0, size.y * .82), rnd(-.4, .4)], i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xbfefff, size: .07, transparent: true, opacity: .85 }));
    pts.position.y = .15; pts.visible = false; g.add(pts); item.rain = pts;
    (CUR_ANIM.showerRain = CUR_ANIM.showerRain || []).push(item);
  } else if (opts.act === 'toilet') {
    const disc = CYL(g, M.water, .26, .26, .03, 0, size.y * .52, size.z * .18, { seg: 18, cast: false });
    disc.visible = false; item.swirl = disc;
  } else if (opts.act === 'washer') {
    item.baseX = g.position.x;
  }
  CUR_ANIM.interactives.push(item);
  return item;
}
function tween(anim, dur, fn, done) {
  (anim.tweens = anim.tweens || []).push({ t: 0, dur, fn, done });
}

/* ============================ 4) الأثاث (قطع جاهزة للتركيب) ============================ */
function procSofa(parent, x, y, z, ry, w = 3.4, mat = M.cream) {
  const g = G(parent, x, y, z, ry);
  B(g, mat, w, .55, 1.15, 0, .48, 0);                       // القاعدة
  B(g, mat, w, .95, .3, 0, .95, -.46);                     // الضهر
  B(g, mat, .34, .42, 1.15, -w / 2 + .17, .92, 0);         // مسند شمال
  B(g, mat, .34, .42, 1.15, w / 2 - .17, .92, 0);          // مسند يمين
  const n = Math.max(2, Math.round(w / 1.1));
  for (let i = 0; i < n; i++) {
    const cx = -w / 2 + (i + .5) * (w / n);
    B(g, mat, w / n - .12, .24, .92, cx, .82, .06);        // شلتة قعدة
    B(g, mat, w / n - .14, .62, .2, cx, 1.12, -.3, { rx: -.16 }); // شلتة ضهر
  }
  // وسائد ملونة
  const cols = [M.greenFab, M.blueFab, colorMat(0xc98a4b, .95)];
  for (let i = 0; i < Math.min(4, n + 1); i++)
    B(g, cols[i % 3], .46, .46, .16, -w / 2 + .55 + i * (w - 1.1) / Math.max(1, Math.min(3, n)),
      1.02, -.14, { rx: -.2, rz: rnd(-.14, .14) });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
    CYL(g, M.woodDark, .045, .035, .24, a * (w / 2 - .22), .12, b * .44));
  return g;
}
function procArmchair(parent, x, y, z, ry, mat = M.greenFab) { return procSofa(parent, x, y, z, ry, 1.25, mat); }
/* وسائد الكنبة: البديل الإجرائى كان فيه ٣ وسائد ملونة، وموديل Kenney ملهوش وسائد
   فبقت الكنبة لوح سلمونى فاضى. */
function sofaPillows(parent, x, y, z, ry, w) {
  const cols = [M.greenFab, M.blueFab, colorMat(0xc98a4b, .95)];
  const g = G(parent, x, y, z, ry);
  // الوسادة اللى على الطرف كانت بتعدّى من المسند (عرضها .٦٨ والمسند على ١.٢) — قرّبناها لجوه
  [-w * .235, 0, w * .235].forEach((px, i) => {
    const p = B(g, cols[i % 3], .58, .58, .18, px, .7, -.34, { rx: -.34, ry: rnd(-.1, .1), rz: rnd(-.08, .08) });
    p.userData.__deco = true;
  });
  return g;
}
/* كتابين على الترابيزة: موديل tableCoffee خشب فاضى تماماً */
function tableBooks(g) {
  if (!g) return;
  // سطح موديل tableCoffee بمقياس ٢.٤ = ٠.٥٦ فوق أرضية المجموعة (مقيس بالراى كاست)
  const top = .56;
  const a = B(g, colorMat(0x7a3b34, .85), .42, .07, .3, -.18, top + .04, .06, { ry: .22 });
  const b = B(g, colorMat(0x33526b, .85), .38, .06, .26, -.16, top + .1, .05, { ry: -.14 });
  a.userData.__deco = true; b.userData.__deco = true;   // تفضل مكانها لما الموديل يبدّل البديل
}
function procCoffeeTable(parent, x, y, z, ry = 0) {
  const g = G(parent, x, y, z, ry);
  B(g, M.marble, 1.9, .09, 1.0, 0, .46, 0);
  B(g, M.woodDark, 1.7, .07, .84, 0, .16, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
    B(g, M.brass, .07, .46, .07, a * .84, .23, b * .4));
  // كتب وفازة على الترابيزة
  B(g, colorMat(0x7a3b34, .8), .5, .07, .36, -.45, .55, .1, { ry: .2 });
  B(g, colorMat(0x33526b, .8), .44, .06, .32, -.43, .61, .1, { ry: -.1 });
  CYL(g, M.brass, .09, .13, .3, .5, .66, -.12);
  SPH(g, M.leafLight, .17, .5, .92, -.12, { sy: .85 });
  return g;
}
function procDiningSet(parent, x, y, z, ry = 0) {
  const g = G(parent, x, y, z, ry);
  B(g, M.woodDark, 3.1, .12, 1.5, 0, .78, 0);
  B(g, M.wood, 2.9, .06, 1.3, 0, .7, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
    B(g, M.woodDark, .14, .74, .14, a * 1.4, .37, b * .6));
  for (let i = -1; i <= 1; i++) { chair(g, i * 1.05, 0, 1.12, Math.PI); chair(g, i * 1.05, 0, -1.12, 0); }
  chair(g, -1.95, 0, 0, Math.PI / 2); chair(g, 1.95, 0, 0, -Math.PI / 2);
  // أطباق وشمعدان وورد
  for (let i = -1; i <= 1; i++) for (const zz of [-.42, .42]) {
    CYL(g, M.white, .19, .15, .035, i * 1.05, .86, zz);
    CYL(g, M.gold, .05, .05, .12, i * 1.05 + .28, .9, zz);
  }
  CYL(g, M.glass, .16, .2, .42, 0, 1.05, 0);
  for (let i = 0; i < 7; i++)
    SPH(g, colorMat([0xe26a8a, 0xf2c14e, 0xe4572e][i % 3], .8),
      .09, rnd(-.16, .16), 1.34 + rnd(0, .14), rnd(-.16, .16));
  SPH(g, M.leafLight, .2, 0, 1.26, 0, { sy: .7 });
  return g;
}
function procChair(parent, x, y, z, ry, mat = M.cream) {
  const g = G(parent, x, y, z, ry);
  B(g, mat, .56, .1, .54, 0, .5, 0);
  B(g, M.woodDark, .56, .62, .09, 0, .84, -.26);
  B(g, mat, .46, .46, .06, 0, .84, -.2);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
    CYL(g, M.woodDark, .035, .028, .5, a * .23, .25, b * .22));
  return g;
}
function procBed(parent, x, y, z, ry, blanketColor = 0x5b7fa6, w = 1.9) {
  const g = G(parent, x, y, z, ry);
  B(g, M.woodDark, w, .34, 2.7, 0, .3, 0);
  B(g, M.woodDark, w + .16, 1.5, .16, 0, .95, -1.42);      // ضهر السرير
  B(g, M.wood, w - .3, 1.05, .08, 0, .95, -1.32);
  B(g, M.white, w - .14, .3, 2.56, 0, .6, .02);            // مرتبة
  const bl = cachedTex('blanket' + blanketColor, () => cheapMat({ map: fabricTexture('#' + blanketColor.toString(16).padStart(6, '0')), roughness: .95 }));
  B(g, bl, w - .06, .18, 1.85, 0, .72, .42);               // بطانية
  B(g, M.white, w - .06, .1, .5, 0, .78, -.42);            // ملاية مطوية
  B(g, M.white, .68, .2, .46, -w / 4 - .06, .82, -1.02, { rx: -.18 });
  B(g, M.white, .68, .2, .46, w / 4 + .06, .82, -1.02, { rx: -.18 });
  B(g, colorMat(0xf2c14e, .9), .5, .16, .34, 0, .86, -.62, { ry: .15 });
  return g;
}
function procNightstand(parent, x, y, z, ry = 0) {
  const g = G(parent, x, y, z, ry);
  B(g, M.wood, .62, .62, .5, 0, .36, 0);
  B(g, M.woodDark, .5, .2, .04, 0, .48, .26);
  SPH(g, M.gold, .04, 0, .48, .3);
  tableLamp(g, 0, .67, 0);
  return g;
}
function procTableLamp(parent, x, y, z, shade = 0xf6e3c0) {
  const g = G(parent, x, y, z);
  CYL(g, M.brass, .13, .16, .05, 0, .03, 0);
  CYL(g, M.brass, .025, .025, .42, 0, .26, 0);
  const sh = CYL(g, cachedTex('shade' + shade, () => cheapMat({ color: shade, emissive: CONFIG.lampWarm,
    emissiveIntensity: .35, roughness: .9, side: THREE.DoubleSide })), .17, .23, .3, 0, .56, 0);
  sh.castShadow = false;
  SPH(g, M.lampGlow, .07, 0, .5, 0, { cast: false });
  return g;
}
function procFloorLamp(parent, x, y, z) {
  const g = G(parent, x, y, z);
  CYL(g, M.brass, .2, .24, .06, 0, .03, 0);
  CYL(g, M.brass, .03, .03, 1.55, 0, .82, 0);
  CYL(g, cachedTex('shadefloor', () => cheapMat({ color: 0xf6e3c0, emissive: CONFIG.lampWarm,
    emissiveIntensity: .4, roughness: .9, side: THREE.DoubleSide })), .19, .25, .32, 0, 1.7, 0);
  SPH(g, M.lampGlow, .1, 0, 1.7, 0, { cast: false });
  return g;
}
function chandelier(parent, x, y, z, scale = 1) {
  const g = G(parent, x, y, z); g.scale.setScalar(scale);
  CYL(g, M.gold, .03, .03, .8, 0, .4, 0);
  SPH(g, M.gold, .14, 0, 0, 0);
  for (const [r, yy, n] of [[.62, -.12, 6], [.42, .22, 5]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .035, 8, 22), M.gold);
    ring.rotation.x = Math.PI / 2; ring.position.y = yy; ring.castShadow = true; g.add(ring);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, cx = Math.cos(a) * r, cz = Math.sin(a) * r;
      CYL(g, M.white, .028, .028, .2, cx, yy + .12, cz);
      SPH(g, M.lampGlow, .05, cx, yy + .28, cz, { cast: false, sy: 1.5 });
      SPH(g, M.glass, .035, cx, yy - .14, cz, { cast: false, sy: 1.6 }); // كريستال صغير
    }
  }
  SPH(g, M.glass, .07, 0, -.34, 0, { cast: false, sy: 1.7 });
  return g;
}
function procBookshelf(parent, x, y, z, ry, w = 2.6, h = 3.1) {
  const g = G(parent, x, y, z, ry);
  B(g, M.woodDark, w, h, .14, 0, h / 2, -.2);
  B(g, M.woodDark, .12, h, .48, -w / 2 + .06, h / 2, 0);
  B(g, M.woodDark, .12, h, .48, w / 2 - .06, h / 2, 0);
  B(g, M.woodDark, w, .14, .52, 0, h - .07, 0);
  B(g, M.woodDark, w, .3, .52, 0, .15, 0);
  const rows = Math.floor((h - .5) / .62);
  for (let r = 0; r < rows; r++) {
    const sy = .34 + r * .62;
    B(g, M.wood, w - .2, .07, .44, 0, sy, 0);
    // صف كتب كامل مرسوم كخامة واحدة (أسرع بكتير على الموبايل من صندوق لكل كتاب)
    const bookTex = cachedTex('books', () => canvasTex(256, (gg, ss) => {
      gg.fillStyle = '#3a2a1c'; gg.fillRect(0, 0, ss, ss);
      const cols = ['#7a3b34','#33526b','#4e7a4a','#c98a4b','#6b4a7a','#a85751','#2e6f73','#d9b878','#8c3b34'];
      let bx = 6;
      while (bx < ss - 14) {
        if (Math.random() < .08) { bx += 26; continue; }
        const bw = rnd(13, 30), bh = ss * rnd(.68, .94);
        gg.fillStyle = cols[(Math.random() * cols.length) | 0];
        gg.fillRect(bx, ss - bh, bw, bh);
        gg.fillStyle = 'rgba(255,225,160,.75)';
        gg.fillRect(bx + 2, ss - bh + 12, bw - 4, 4);
        gg.fillRect(bx + 2, ss - 26, bw - 4, 4);
        gg.fillStyle = 'rgba(0,0,0,.25)'; gg.fillRect(bx + bw - 3, ss - bh, 3, bh);
        bx += bw + 2;
      }
    }));
    const rowMesh = new THREE.Mesh(new THREE.BoxGeometry(w - .34, .52, .3),
      cachedTex('bookmat', () => cheapMat({ map: bookTex, roughness: .85 })));
    rowMesh.position.set(0, sy + .3, .02); rowMesh.castShadow = false; rowMesh.receiveShadow = true;
    g.add(rowMesh);
  }
  return g;
}
function procPlant(parent, x, y, z, s = 1, potColor = 0xb4663f) {
  const g = G(parent, x, y, z); g.scale.setScalar(s);
  CYL(g, colorMat(potColor, .9), .3, .22, .5, 0, .25, 0);
  CYL(g, M.trunk, .03, .045, .5, 0, .7, 0);
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * Math.PI * 2;
    SPH(g, i % 2 ? M.leaf : M.leafLight, rnd(.17, .28),
      Math.cos(a) * rnd(.1, .36), 1.05 + rnd(-.1, .34), Math.sin(a) * rnd(.1, .38), { sy: .82, seg: 10 });
  }
  SPH(g, M.leafLight, .28, 0, 1.36, 0, { sy: .85, seg: 10 });
  return g;
}
function procTree(parent, x, z, s = 1, pine = false) {
  const g = G(parent, x, 0, z); g.scale.setScalar(s);
  CYL(g, M.trunk, .22, .34, 2.6, 0, 1.3, 0);
  if (pine) {
    for (let i = 0; i < 4; i++)
      CONE(g, i % 2 ? M.leaf : M.leafLight, 1.7 - i * .34, 2.1, 0, 3 + i * 1.15, 0, { seg: 14 });
  } else {
    CYL(g, M.trunk, .1, .16, 1.6, .55, 3.1, 0, { rz: -.6 });
    CYL(g, M.trunk, .09, .14, 1.4, -.5, 3.2, .2, { rz: .65 });
    const blobs = [[0, 4.7, 0, 1.35], [1.05, 4.05, .35, .95], [-1.05, 4.2, -.3, 1.0],
                   [.45, 5.45, -.45, .9], [-.55, 5.35, .55, .85], [0, 4.1, 1.0, .85],
                   [1.25, 4.8, -.55, .8], [-1.3, 4.9, .5, .78], [.2, 5.9, .1, .75], [-.2, 3.8, -.95, .8]];
    blobs.forEach(([bx, by, bz, r], i) =>
      SPH(g, i % 2 ? M.leafLight : M.leaf, r, bx, by, bz, { sy: .88, seg: 14 }));
  }
  return g;
}
function painting(parent, x, y, z, ry, w = 1.5, h = 1.1, hue = 200) {
  const g = G(parent, x, y, z, ry);
  B(g, M.gold, w + .14, h + .14, .07, 0, 0, 0);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    cachedTex('paintmat' + hue, () => cheapMat({ map: paintingTexture(hue), roughness: .85 })));
  p.position.z = .045; g.add(p);
  return g;
}
function rug(parent, x, y, z, w, d, c1, c2, c3, ry = 0, simple = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, .035, d),
    cachedTex('rugmat' + c1 + c2 + c3 + (simple ? 's' : ''), () => cheapMat({ map: rugTexture(c1, c2, c3, simple), roughness: 1 })));
  m.position.set(x, y + .02, z); m.rotation.y = ry; m.receiveShadow = true;
  parent.add(m); return m;
}
function railing(parent, x1, z1, x2, z2, y, mat = M.woodDark) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const g = G(parent, (x1 + x2) / 2, y, (z1 + z2) / 2, Math.atan2(dx, dz) + Math.PI / 2);
  B(g, mat, len, .09, .14, 0, .98, 0);
  B(g, mat, len, .06, .08, 0, .12, 0);
  const n = Math.max(2, Math.floor(len / .46));
  for (let i = 0; i <= n; i++)
    CYL(g, mat, .032, .042, .86, -len / 2 + i * len / n, .55, 0, { seg: 8 });
  B(g, mat, .14, 1.06, .14, -len / 2, .53, 0);
  B(g, mat, .14, 1.06, .14, len / 2, .53, 0);
  SPH(g, M.gold, .09, -len / 2, 1.12, 0); SPH(g, M.gold, .09, len / 2, 1.12, 0);
  return g;
}
function stairs(parent, x, y, z, ry, steps = 15, rise = .293, run = .34, w = 1.9) {
  const g = G(parent, x, y, z, ry);
  for (let i = 0; i < steps; i++) {
    B(g, M.marble, w, .09, run + .06, 0, (i + 1) * rise - .045, -i * run);
    B(g, M.woodDark, w, rise, .05, 0, (i + .5) * rise, -i * run + run / 2);
  }
  // سجادة حمرا على السلم
  for (let i = 0; i < steps; i++)
    B(g, colorMat(0x8c3b34, 1),
      w * .55, .025, run + .02, 0, (i + 1) * rise + .012, -i * run, { cast: false });
  // درابزين مائل
  const totalRise = steps * rise, totalRun = steps * run;
  const ang = Math.atan2(totalRise, totalRun), len = Math.hypot(totalRise, totalRun);
  for (const side of [-1, 1]) {
    const rail = B(g, M.woodDark, .1, .12, len, side * (w / 2 - .06),
      totalRise / 2 + .95, -totalRun / 2 + run / 2, { rx: ang });
    rail.castShadow = true;
    for (let i = 0; i < steps; i += 3)
      CYL(g, M.woodDark, .03, .04, .92, side * (w / 2 - .06),
        (i + 1) * rise + .46, -i * run, { seg: 8 });
    B(g, M.woodDark, .16, 1.1, .16, side * (w / 2 - .06), .55, run / 2);
    SPH(g, M.gold, .1, side * (w / 2 - .06), 1.16, run / 2);
  }
  return g;
}
function fireplace(parent, x, y, z, ry, anim) {
  const g = G(parent, x, y, z, ry);
  B(g, M.stone, 2.5, 2.9, .55, 0, 1.45, -.1);
  B(g, M.stoneDark, 2.8, .22, .8, 0, 1.78, 0);            // رف المدفأة
  B(g, M.black, 1.35, 1.15, .5, 0, .68, .05);             // فتحة النار
  B(g, M.marble, 2.9, .08, 1.1, 0, .04, .35);
  CYL(g, M.trunk, .09, .09, .95, -.15, .28, .18, { rz: Math.PI / 2, ry: .3 });
  CYL(g, M.trunk, .08, .08, .85, .18, .42, .14, { rz: Math.PI / 2, ry: -.35 });
  const flames = [];
  for (let i = 0; i < 5; i++) {
    const f = CONE(g, M.fire, .16 - Math.abs(i - 2) * .025, .75,
      (i - 2) * .2, .68, .16, { seg: 10 });
    f.castShadow = false; flames.push(f);
  }
  anim.flames.push(...flames);
  const light = new THREE.PointLight(0xff8c4a, 14, 9, 1.8);
  light.position.set(0, .9, .8); g.add(light); anim.fireLights.push(light);
  // ديكور على الرف: ساعة وشمعدانات ولوحة فوق
  CYL(g, M.gold, .3, .3, .09, 0, 2.28, .05, { rx: Math.PI / 2 });
  CYL(g, M.white, .25, .25, .1, 0, 2.28, .06, { rx: Math.PI / 2 });
  for (const sx of [-.95, .95]) {
    CYL(g, M.gold, .05, .08, .34, sx, 2.06, 0);
    SPH(g, M.lampGlow, .05, sx, 2.3, 0, { cast: false, sy: 1.6 });
  }
  painting(g, 0, 3.35, .16, 0, 1.7, 1.0, 28);
  return g;
}
function procTvUnit(parent, x, y, z, ry) {
  const g = G(parent, x, y, z, ry);
  B(g, M.woodDark, 2.7, .62, .55, 0, .42, 0);
  B(g, M.wood, 1.24, .44, .04, -.66, .42, .29);
  B(g, M.wood, 1.24, .44, .04, .66, .42, .29);
  B(g, M.black, 2.15, 1.28, .09, 0, 1.62, -.05);
  B(g, M.tvScreen, 2.02, 1.15, .03, 0, 1.62, .005, { cast: false });
  B(g, M.black, .5, .07, .3, 0, .93, -.02);
  plant(g, -1.75, 0, .15, .95); plant(g, 1.75, 0, .15, .8, 0x33526b);
  return g;
}
function wardrobe(parent, x, y, z, ry, w = 2.4, h = 2.9) {
  const g = G(parent, x, y, z, ry);
  B(g, M.wood, w, h, .72, 0, h / 2, 0);
  B(g, M.woodDark, w + .16, .16, .84, 0, h + .06, 0);
  const doors = Math.max(2, Math.round(w / .8));
  for (let i = 0; i < doors; i++) {
    const dx = -w / 2 + (i + .5) * w / doors;
    B(g, M.woodLight ? M.wood : M.wood, w / doors - .1, h - .34, .05, dx, h / 2, .38);
    B(g, M.woodDark, w / doors - .3, h - .8, .03, dx, h / 2, .405);
    SPH(g, M.gold, .045, dx + (i % 2 ? -1 : 1) * (w / doors / 2 - .14), h / 2, .45);
  }
  return g;
}
function procDeskSet(parent, x, y, z, ry) {
  const g = G(parent, x, y, z, ry);
  B(g, M.woodDark, 2.0, .1, .95, 0, .78, 0);
  B(g, M.wood, .62, .72, .85, -.64, .38, 0);
  B(g, M.wood, .62, .72, .85, .64, .38, 0);
  for (const sx of [-.64, .64]) for (let i = 0; i < 3; i++) {
    B(g, M.woodDark, .5, .17, .04, sx, .2 + i * .23, .44);
    SPH(g, M.gold, .035, sx, .2 + i * .23, .48);
  }
  // لابتوب وكتب وكرة أرضية
  B(g, M.black, .62, .04, .44, -.1, .86, .08);
  B(g, M.black, .62, .44, .035, -.1, 1.08, -.15, { rx: -.22 });
  B(g, M.tvScreen, .56, .38, .02, -.1, 1.08, -.13, { rx: -.22, cast: false });
  tableLamp(g, -.82, .83, -.22);
  SPH(g, colorMat(0x7fb2d9, .6), .24, .72, 1.14, -.18);
  CYL(g, M.brass, .03, .03, .3, .72, .95, -.18, { rz: .4 });
  B(g, colorMat(0x4e7a4a, .85), .42, .07, .32, .45, .87, .22, { ry: -.2 });
  chair(g, 0, 0, 1.05, Math.PI, M.blueFab);
  return g;
}

/* أثاث Kenney بأسلوب واحد في كل الأوض — نفس أسماء الدوال القديمة،
   فكل أوضة بتتفرش بالموديلات تلقائيًا والإجرائي احتياطي بس. */
function sofa(parent, x, y, z, ry, w = 3.4, mat = M.cream, opts = {}) {
  return furn(parent, 'loungeSofa', x, y, z, ry, Math.min(3.35, w * .94 / .98),
    () => procSofa(parent, x, y, z, ry, w, mat), opts);
}
function armchair(parent, x, y, z, ry, mat = M.greenFab) {
  return furn(parent, 'loungeChair', x, y, z, ry, 2.7,
    () => procArmchair(parent, x, y, z, ry, mat));
}
function coffeeTable(parent, x, y, z, ry = 0, s = 2.9) {
  return furn(parent, 'tableCoffee', x, y, z, ry, s,
    () => procCoffeeTable(parent, x, y, z, ry));
}
function chair(parent, x, y, z, ry, mat = M.cream) {
  return furn(parent, 'chair', x, y, z, ry, 2.55,
    () => procChair(parent, x, y, z, ry, mat));
}
function diningSet(parent, x, y, z, ry = 0) {
  if (!loadedModels.has('table')) {
    const g0 = procDiningSet(parent, x, y, z, ry);
    if (g0) notePending('table', g0, () => diningSet(parent, x, y, z, ry));
    return g0;
  }
  const g = G(parent, x, y, z, ry);
  model(g, 'table', 0, 0, 0, 0, 3.2);
  for (let i = -1; i <= 1; i++) { chair(g, i * 1.05, 0, 1.18, Math.PI); chair(g, i * 1.05, 0, -1.18, 0); }
  chair(g, -1.85, 0, 0, Math.PI / 2); chair(g, 1.85, 0, 0, -Math.PI / 2);
  model(g, 'books', -.55, 1.06, .15, .4, 2.2);
  model(g, 'pottedPlant', .45, 1.06, -.1, 0, .85);
  return g;
}
function bed(parent, x, y, z, ry, blanketColor = 0x5b7fa6, w = 1.9) {
  const name = w >= 1.85 ? 'bedDouble' : 'bedSingle';
  return furn(parent, name, x, y, z, ry, 2.55,
    () => procBed(parent, x, y, z, ry, blanketColor, w));
}
function nightstand(parent, x, y, z, ry = 0) {
  if (!loadedModels.has('sideTableDrawers')) {
    const g0 = procNightstand(parent, x, y, z, ry);
    if (g0) notePending('sideTableDrawers', g0, () => nightstand(parent, x, y, z, ry));
    return g0;
  }
  const g = G(parent, x, y, z, ry);
  model(g, 'sideTableDrawers', 0, 0, 0, 0, 2.3);
  model(g, 'lampRoundTable', 0, .9, 0, 0, 1.55);
  return g;
}
function tableLamp(parent, x, y, z, shade = 0xf6e3c0) {
  return furn(parent, 'lampRoundTable', x, y, z, 0, 1.8,
    () => procTableLamp(parent, x, y, z, shade));
}
function floorLamp(parent, x, y, z) {
  return furn(parent, 'lampRoundFloor', x, y, z, 0, 2.2,
    () => procFloorLamp(parent, x, y, z),
    { act: 'lamp', label: 'اللمبة 💡' });
}
function bookshelf(parent, x, y, z, ry, w = 2.6, h = 3.1) {
  if (!loadedModels.has('bookcaseOpen')) {
    const g0 = procBookshelf(parent, x, y, z, ry, w, h);
    if (g0) notePending('bookcaseOpen', g0, () => bookshelf(parent, x, y, z, ry, w, h));
    return g0;
  }
  const g = G(parent, x, y, z, ry);
  const n = Math.max(1, Math.round(w / 1.06));
  const name = h > 2 ? 'bookcaseOpen' : 'bookcaseOpenLow';
  for (let i = 0; i < n; i++) {
    const ux = (i - (n - 1) / 2) * 1.06;
    model(g, name, ux, 0, 0, 0, 2.6);
    // كتب ملونة على الأرفف بدل ما تبان فاضية
    const rows = h > 2 ? [.42, .98, 1.54] : [.42];
    for (const ry2 of rows) for (const dx of [-.24, .14])
      model(g, 'books', ux + dx, ry2, .02, 0, 2.3);
  }
  return g;
}
function plant(parent, x, y, z, s = 1, potColor = 0xb4663f) {
  return furn(parent, 'pottedPlant', x, y, z, 0, s * 2.0,
    () => procPlant(parent, x, y, z, s, potColor));
}
function tree(parent, x, z, s = 1, pine = false) {
  const palm = !pine && Math.abs(Math.round(x * 10 + z)) % 3 === 0;
  const name = palm ? 'tree_palm' : 'tree_oak';
  if (!loadedModels.has(name)) {
    const g0 = procTree(parent, x, z, s, pine);
    if (g0) notePending(name, g0, () => tree(parent, x, z, s, pine));
    return g0;
  }
  return model(parent, name, x, -.72, z, rnd(0, 6.28), s * (palm ? 3.9 : 4.7));
}
function tvUnit(parent, x, y, z, ry) {
  if (!loadedModels.has('cabinetTelevision')) {
    const g0 = procTvUnit(parent, x, y, z, ry);
    if (g0) {
      registerInteractive(g0, { act: 'tv', label: 'التلفزيون 📺' });
      notePending('cabinetTelevision', g0, () => tvUnit(parent, x, y, z, ry));
    }
    return g0;
  }
  const g = G(parent, x, y, z, ry);
  model(g, 'cabinetTelevision', 0, 0, 0, Math.PI, 3.1);
  model(g, 'televisionModern', 0, .98, -.05, Math.PI, 2.9,
    { act: 'tv', label: 'التلفزيون 📺' });
  plant(g, -1.85, 0, .15, .8); plant(g, 1.85, 0, .15, .7, 0x33526b);
  return g;
}
function deskSet(parent, x, y, z, ry) {
  if (!loadedModels.has('desk')) {
    const g0 = procDeskSet(parent, x, y, z, ry);
    if (g0) notePending('desk', g0, () => deskSet(parent, x, y, z, ry));
    return g0;
  }
  const g = G(parent, x, y, z, ry);
  model(g, 'desk', 0, 0, 0, 0, 2.55);
  model(g, 'computerScreen', -.15, .99, -.18, 0, 2.1);
  model(g, 'lampRoundTable', -.78, .99, -.15, 0, 1.35);
  model(g, 'books', .55, .99, .12, -.3, 2.0);
  furn(g, 'chairDesk', 0, 0, 1.02, Math.PI, 2.4,
    () => procChair(g, 0, 0, 1.02, Math.PI, M.blueFab));
  return g;
}

/* ============================ 5) عمارة البيت ============================ */
// شباك مقوس فخم: إطار حجر + زجاج بيعكس + تقسيمات + ستاير من جوّه
function archedWindow(parent, x, y, z, ry, w = 1.5, h = 2.6, curtains = true) {
  const g = G(parent, x, y, z, ry);
  B(g, M.stoneDark, w + .34, .3, .18, 0, h / 2 + .02, -.02);
  B(g, M.stoneDark, w + .34, .3, .18, 0, -h / 2 - .02, -.02);
  B(g, M.stoneDark, .3, h + .3, .18, -w / 2 - .05, 0, -.02);
  B(g, M.stoneDark, .3, h + .3, .18, w / 2 + .05, 0, -.02);
  B(g, M.woodDark, w + .12, .14, .16, 0, h / 2, .03);
  B(g, M.woodDark, w + .12, .14, .16, 0, -h / 2, .03);
  B(g, M.woodDark, .14, h, .16, -w / 2, 0, .03);
  B(g, M.woodDark, .14, h, .16, w / 2, 0, .03);
  const glass = B(g, M.glass, w, h, .05, 0, 0, .08, { cast: false });
  glass.receiveShadow = false;
  // قوس علوي
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 + .17, w / 2 + .17, .18, 24, 1, false, 0, Math.PI), M.stoneDark);
  arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
  arch.position.set(0, h / 2 + .15, -.02); arch.castShadow = true; g.add(arch);
  const archGlass = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 24, 0, Math.PI), M.glass);
  archGlass.position.set(0, h / 2, .09); g.add(archGlass);
  // تقسيمات الشباك
  B(g, M.woodDark, .05, h, .05, 0, 0, .11);
  B(g, M.woodDark, w, .05, .05, 0, h * .18, .11);
  B(g, M.woodDark, w, .05, .05, 0, -h * .22, .11);
  B(g, M.stoneDark, w + .5, .16, .34, 0, -h / 2 - .2, .05); // عتبة
  // صندوق ورد تحت الشباك
  B(g, M.woodDark, w * .9, .24, .3, 0, -h / 2 - .42, .18);
  for (let i = 0; i < 5; i++) {
    SPH(g, M.leafLight, .15, -w * .4 + i * w * .2, -h / 2 - .24, .2, { sy: .75, seg: 10 });
    if (i % 2) SPH(g, colorMat([0xe26a8a, 0xf2c14e, 0xffffff][i % 3], .8),
      .07, -w * .4 + i * w * .2, -h / 2 - .14, .24, { seg: 8 });
  }
  if (curtains) for (const s of [-1, 1]) {
    const cur = B(g, M.curtain, .34, h + .5, .1, s * (w / 2 + .12), .1, -.22);
    cur.geometry = new THREE.BoxGeometry(.34, h + .5, .1, 1, 8, 1);
    const pos = cur.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setZ(i, pos.getZ(i) + Math.sin(pos.getY(i) * 3.2) * .05);
    cur.geometry.computeVertexNormals();
    CYL(g, M.gold, .035, .035, .1, s * (w / 2 + .12), -.2, -.14, { rx: Math.PI / 2 });
  }
  if (curtains) CYL(g, M.brass, .035, .035, w + .8, 0, h / 2 + .42, -.22, { rz: Math.PI / 2 });
  return g;
}
function wallLantern(parent, x, y, z, ry, anim) {
  const g = G(parent, x, y, z, ry);
  B(g, M.black, .2, .52, .07, 0, .08, .02); B(g, M.black, .07, .07, .42, 0, .3, .2);
  B(g, M.black, .3, .06, .3, 0, .3, .38);
  const bulb = B(g, M.lampGlow, .2, .34, .2, 0, .08, .38, { cast: false });
  B(g, M.black, .34, .06, .34, 0, -.12, .38);
  CONE(g, M.black, .28, .2, 0, .43, .38, { seg: 4 });
  anim.lanterns.push(bulb);
  return g;
}
function column(parent, x, y, z, h, r = .3) {
  const g = G(parent, x, y, z);
  B(g, M.stoneDark, r * 2.7, .34, r * 2.7, 0, .17, 0);
  CYL(g, M.stone, r, r * 1.12, h - .8, 0, h / 2, 0, { seg: 18 });
  CYL(g, M.stoneDark, r * 1.45, r * 1.1, .3, 0, h - .32, 0, { seg: 18 });
  B(g, M.stoneDark, r * 2.7, .2, r * 2.7, 0, h - .08, 0);
  return g;
}
// حيطة بفتحات: segments = [[من, لحد, ارتفاع من تحت, ارتفاع لحد], ...] على محور الحيطة
function wallWithOpenings(parent, mat, x1, z1, x2, z2, yBase, height, thick, openings = []) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  // المحور المحلي +x على اتجاه الحيطة نفسه، فالفتحات تقع في أماكنها المقصودة
  // (قبل الجولة 12 كانت معكوسة: فتحات الأبواب مرآة لمكان الباب الحقيقي)
  const ry = Math.atan2(-dz, dx);
  const g = G(parent, (x1 + x2) / 2, yBase, (z1 + z2) / 2, ry);
  const solid = (a, b, y0, y1) => {
    if (b - a < .02 || y1 - y0 < .02) return;
    B(g, mat, b - a, y1 - y0, thick, (a + b) / 2, (y0 + y1) / 2, 0);
  };
  // قطع صلبة مع فتحات متداخلة في نفس المكان (شباك فوق باب مثلًا) من غير ما فتحة تقفل التانية
  const xs = [...new Set([-len / 2, len / 2, ...openings.flatMap(o => [o[0], o[1]])])]
    .filter(x => x >= -len / 2 && x <= len / 2).sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1], mid = (a + b) / 2;
    const holes = openings.filter(o => mid > o[0] && mid < o[1])
      .map(o => [Math.max(0, o[2]), Math.min(height, o[3])]).sort((p, q) => p[0] - q[0]);
    let y = 0;
    for (const [h0, h1] of holes) { solid(a, b, y, h0); y = Math.max(y, h1); }
    solid(a, b, y, height);
  }
  return g;
}

function buildShell(root, anim) {
  anim.doors = anim.doors || [];
  const house = G(root, 0, 0, 0);
  const W = 22, D = 14, F1 = 4.4, F2 = 8.2; // العرض والعمق وارتفاع الدورين
  // قاعدة حجرية ودرج المدخل
  B(house, M.stoneDark, W + 1.2, .7, D + 1.2, 0, -.35, 0);
  B(house, M.marble, W + .4, .18, D + .4, 0, .09, 0);
  B(house, M.stone, 6.4, .9, 2.6, 0, -.25, 8.15);              // رواق مدخل بسطح على مستوى الباب
  B(house, M.marble, 4.4, .62, .58, 0, -.41, 9.72);           // درجة أولى
  B(house, M.marble, 4.8, .32, .58, 0, -.56, 10.28);          // درجة تانية على مقاس طبيعي

  // ---- الحيطان الخارجية ----
  // الضهر (شمال) فيه شبابيك صغيرة
  wallWithOpenings(house, M.stone, -W / 2, -D / 2, W / 2, -D / 2, 0, F2, .45,
    [[-8.6, -6.9, 1.1, 3.7], [-3.4, -1.7, 1.1, 3.7], [2.2, 3.9, 1.1, 3.7], [6.8, 8.5, 1.1, 3.7],
     [-8.6, -6.9, 5.5, 7.8], [-3.4, -1.7, 5.5, 7.8], [2.2, 3.9, 5.5, 7.8], [6.8, 8.5, 5.5, 7.8]]);
  // الجوانب
  for (const s of [-1, 1])
    wallWithOpenings(house, M.stone, s * W / 2, -D / 2, s * W / 2, D / 2, 0, F2, .45,
      [[-3.6, -1.9, 1.1, 3.7], [1.6, 3.3, 1.1, 3.7], [-3.6, -1.9, 5.5, 7.8], [1.6, 3.3, 5.5, 7.8]]);
  // الواجهة (جنوب): شبابيك كبيرة وباب في النص
  const frontOpen = [
    [-9.3, -7.5, .95, 3.85], [-5.6, -3.8, .95, 3.85], [3.8, 5.6, .95, 3.85], [7.5, 9.3, .95, 3.85],
    [-1.25, 1.25, 0, 3.5],
    [-9.15, -7.65, 4.42, 7.75], [-5.35, -4.15, 4.42, 7.75], [-.9, .9, 5.35, 7.95],
    [2.2, 3.5, 4.42, 7.75], // باب زجاج من أوضة الصلاة للتراس (من جوه البيت بس)
    [3.8, 5.6, 5.35, 7.95], [7.65, 9.15, 4.42, 7.75]];
  wallWithOpenings(house, M.stone, -W / 2, D / 2, W / 2, D / 2, 0, F2, .45, frontOpen);
  // كرانيش حجرية بين الأدوار وتحت السقف
  for (const y of [F1 - .12, F2 - .1]) {
    B(house, M.stoneDark, W + .7, .3, .75, 0, y, D / 2);
    B(house, M.stoneDark, W + .7, .3, .75, 0, y, -D / 2);
    B(house, M.stoneDark, .75, .3, D + .7, -W / 2, y, 0);
    B(house, M.stoneDark, .75, .3, D + .7, W / 2, y, 0);
  }
  // زوايا حجرية (Quoins)
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    for (let i = 0; i < 10; i++)
      B(house, i % 2 ? M.stoneDark : M.stone, .85, .78, .85,
        sx * (W / 2 - .05), .45 + i * .82, sz * (D / 2 - .05));

  // شبابيك الواجهة والضهر والجوانب
  for (const x of [-8.4, -4.7, 4.7, 8.4]) archedWindow(house, x, 2.4, D / 2 + .1, 0, 1.7, 2.9);
  archedWindow(house, 4.7, 6.65, D / 2 + .1, 0, 1.7, 2.6); // باقي العلوي أبواب بلكونات زجاج
  archedWindow(house, 0, 6.65, D / 2 + .1, 0, 1.7, 2.6);
  for (const x of [-7.75, -2.55, 3.05, 7.65]) {
    archedWindow(house, x, 2.4, -D / 2 - .1, Math.PI, 1.6, 2.6, false);
    archedWindow(house, x, 6.65, -D / 2 - .1, Math.PI, 1.6, 2.3, false);
  }
  for (const s of [-1, 1]) for (const z of [-2.75, 2.45]) {
    archedWindow(house, s * (W / 2 + .1), 2.4, z, s * Math.PI / 2, 1.6, 2.6, false);
    archedWindow(house, s * (W / 2 + .1), 6.65, z, s * Math.PI / 2, 1.6, 2.3, false);
  }

  // ---- باب رئيسي مزدوج + رواق أعمدة (Portico) ----
  const door = G(house, 0, 0, D / 2);
  B(door, M.woodDark, 2.95, .22, .34, 0, 3.62, .02);
  B(door, M.woodDark, .22, 3.65, .34, -1.38, 1.82, .02);
  B(door, M.woodDark, .22, 3.65, .34, 1.38, 1.82, .02);
  B(door, M.marble, 3.1, .12, .7, 0, .06, .18);
  anim.mainDoors = [];
  for (const s of [-1, 1]) {
    // كل ضلفة على مفصلة عند الطرف عشان تفتح لما يوسف يقرب (مش لوح ثابت)
    const pivot = G(door, s * 1.21, 0, .1);
    const leaf = B(pivot, M.woodDark, 1.18, 3.5, .16, -s * .59, 1.75, 0);
    B(pivot, M.wood, .92, 1.25, .06, -s * .59, 2.62, .09);
    B(pivot, M.wood, .92, 1.05, .06, -s * .59, .95, .09);
    B(pivot, M.glass, .7, .85, .04, -s * .59, 2.72, .1, { cast: false });
    B(pivot, M.brass, .09, .34, .05, -s * 1.04, 1.62, .13); // لوحة أكرة على الضلفة
    CYL(pivot, M.brass, .032, .032, .42, -s * 1.04, 1.58, .2); // مقبض عمودي بمقاس حقيقي
    if (s === 1) B(pivot, M.woodDark, .09, 3.5, .2, -1.2, 1.75, .02); // شريط النص يقفل الفراغ بين الضلفتين
    pivot.userData.side = s;
    anim.mainDoors.push(pivot);
  }
  anim.mainDoors.forEach(pv => { pv.rotation.y = pv.userData.side * 1.85; });
  anim.doors.push({ id: 'main', label: 'باب المدخل', pos: [0, 0, 7], open: true,
    pivots: anim.mainDoors.map(pv => ({ pv, open: pv.userData.side * 1.85, closed: 0 })),
    box: [-1.08, 6.72, 1.08, 7.28, 0, 3.5] });
  const fan = new THREE.Mesh(new THREE.CircleGeometry(1.15, 26, 0, Math.PI), M.glass);
  fan.position.set(0, 3.52, .12); door.add(fan);
  wallLantern(house, -2.05, 2.72, D / 2 + .18, 0, anim);
  wallLantern(house, 2.05, 2.72, D / 2 + .18, 0, anim);
  // أعمدة الرواق والسقف المثلث فوقه
  for (const sx of [-2.7, 2.7]) column(house, sx, .45, 9.6, 4.35, .34);
  B(house, M.stone, 7.2, .42, 3.4, 0, 5.0, 8.55);
  B(house, M.roof, 7.6, .18, 3.7, 0, 5.28, 8.55, { rx: .1 });
  SPH(house, M.gold, .22, 0, 5.55, 10.05);
  chandelier(house, 0, 4.55, 8.6, .8);

  // بلكونات حقيقية قابلة للمشي: أبواب زجاج + أرضية على مستوى الأوضة + دعامات وكراسي وورد
  const frenchDoor = (x, w = 1.5, label = 'باب البلكونة') => {
    const leaves = [];
    const g = G(house, x, F1, D / 2 + .08);
    B(g, M.woodDark, w + .24, .16, .2, 0, 3.36, 0);
    B(g, M.woodDark, .16, 3.36, .2, -w / 2 - .04, 1.68, 0);
    B(g, M.woodDark, .16, 3.36, .2, w / 2 + .04, 1.68, 0);
    for (const sd of [-1, 1]) {
      const leaf = G(g, sd * w / 2, 0, .04); leaf.rotation.y = sd * -.72; leaves.push({ pv: leaf, open: sd * -.72, closed: 0 });
      B(leaf, M.woodDark, w / 2, .14, .09, -sd * w / 4, 3.2, 0);
      B(leaf, M.woodDark, w / 2, .34, .09, -sd * w / 4, .2, 0);
      B(leaf, M.woodDark, .1, 3.25, .09, -sd * .06, 1.62, 0);
      B(leaf, M.woodDark, .1, 3.25, .09, -sd * (w / 2 - .06), 1.62, 0);
      B(leaf, M.glass, w / 2 - .16, 2.55, .04, -sd * w / 4, 1.82, 0, { cast: false });
      SPH(leaf, M.brass, .055, -sd * .16, 1.55, .1);
    }
    // ستارة خفيفة جوه الأوضة
    B(g, M.curtain, .3, 3.1, .08, -w / 2 - .28, 1.72, -.28);
    B(g, M.curtain, .3, 3.1, .08, w / 2 + .28, 1.72, -.28);
    anim.doors.push({ id: 'balcony' + x, label, pos: [x, F1, 7], open: true,
      pivots: leaves, box: [x - w / 2, 6.78, x + w / 2, 7.28, F1, F1 + 3.3] });
  };
  const realBalcony = (x, w, label) => {
    frenchDoor(x, Math.min(1.5, w - .8));
    B(house, M.stone, w, .22, 1.95, x, F1 - .11, D / 2 + .98);          // أرضية البلكونة
    B(house, M.floorWood, w - .18, .06, 1.78, x, F1 + .03, D / 2 + .98);
    B(house, M.stoneDark, w + .18, .24, .22, x, F1 - .18, D / 2 + 1.92); // حافة حجرية
    for (const sd of [-1, 1]) {
      column(house, x + sd * (w / 2 - .32), -.7, D / 2 + 1.62, F1 + .45, .2); // دعامات لحد الأرض
      B(house, M.stoneDark, .24, 1.15, .24, x + sd * (w / 2 - .45), F1 - .72, D / 2 + .55, { rx: .65 });
    }
    railing(house, x - w / 2 + .08, D / 2 + 1.82, x + w / 2 - .08, D / 2 + 1.82, F1 + .05, M.woodDark);
    railing(house, x - w / 2 + .08, D / 2 + .12, x - w / 2 + .08, D / 2 + 1.82, F1 + .05, M.woodDark);
    railing(house, x + w / 2 - .08, D / 2 + .12, x + w / 2 - .08, D / 2 + 1.82, F1 + .05, M.woodDark);
    armchair(house, x - w / 2 + .72, F1 + .06, D / 2 + 1.18, Math.PI + .35, M.cream);
    CYL(house, M.woodDark, .34, .28, .55, x + .15, F1 + .34, D / 2 + 1.25, { seg: 14 });
    const balPlant = plant(house, x + w / 2 - .48, F1 + .06, D / 2 + 1.38, .58);
    /* بلكونة يوسف: زرعها بيسقي (فعل water من اللعبة الحية) */
    if (balPlant && Math.abs(x + 8.4) < .05) registerInteractive(balPlant, { act: 'water', label: 'اسقي الزرع 🌿' });
    rug(house, x, F1 + .07, D / 2 + .95, w - .8, 1.25, '#7a8b6f', '#e8dcc2', '#9a5f4d');
  };
  frenchDoor(2.85, 1.3, 'باب التراس'); // من أوضة الصلاة للتراس على طول
  realBalcony(-8.4, 3.2);   // بلكونة أوضة يوسف
  // أصيص صغير زيادة في ركن بلكونة يوسف (إضافة، مش تغيير) — الدوسة عليه تفتح «أزواج»
  const balconyPot = plant(house, -9.45, F1 + .06, 8.62, .45);
  if (balconyPot) registerInteractive(balconyPot, { act: 'balcony', label: 'أزواج 🪴' });
  realBalcony(-4.75, 2.55); // بلكونة أوضة ماما وبابا
  realBalcony(8.4, 3.2);    // بلكونة أوضة اللعب/الضيوف تطل على حمام السباحة
  // تراس علوي واسع فوق الرواق (مكان الصلاة والقعدة) مدعوم بأعمدة الرواق وكمرات
  B(house, M.floorWood, 7.0, .16, 3.2, 0, 5.3, 8.55);
  B(house, M.woodDark, 7.2, .28, .3, 0, 5.08, 10.02);
  B(house, M.woodDark, .3, .28, 3.3, -3.42, 5.08, 8.55);
  B(house, M.woodDark, .3, .28, 3.3, 3.42, 5.08, 8.55);
  railing(house, -3.45, 10.1, 3.45, 10.1, 5.38, M.woodDark);
  railing(house, -3.45, 7.1, -3.45, 10.1, 5.38, M.woodDark);
  railing(house, 3.45, 7.1, 3.45, 10.1, 5.38, M.woodDark);

  // ---- الأرضيات والأسقف والكمرات ----
  B(house, M.floorWood, W - .6, .14, D - .6, -3.4, .16, 0);            // أرضي: خشب للقعدة
  B(house, M.marble, 8.6, .15, D - .6, 6.6, .17, 0);                    // أرضي: رخام للمطبخ
  // بلاطة الدور العلوي مع فتحة للسلم على اليمين
  B(house, M.floorWood, 19.6, .3, D - .5, -1.05, F1 - .15, 0);
  B(house, M.floorWood, 2.0, .3, 1.6, 9.95, F1 - .15, -6.0);
  B(house, M.ceiling, W - .5, .18, D - .5, 0, F2 + .05, 0);             // سقف العلوي
  // سقف جبسي للأرضي مع فتحة بئر سلّم مفتوحة (جولة 14): البلاطة الكاملة كانت
  // داخلة في كاميرا عين الطفل وهو طالع السلّم وقاطعة نص الشاشة بلون بيج
  B(house, M.ceiling, 19.4, .1, D - .6, -1.0, F1 - .36, 0);
  B(house, M.wood, .22, .3, D - .6, 8.72, F1 - .42, 0);                // كمرة تشطيب حافة الفتحة
  B(house, M.wood, .18, .34, D - .6, 8.78, F1 - .17, 0);               // واجهة بلاطة العلوي عند السلّم
  // كمرات خشب في سقف القعدة والمطبخ
  for (let i = 0; i < 5; i++)
    B(house, M.wood, .24, .3, D - .8, -9.6 + i * 3.1, F1 - .46, 0);
  for (let i = 0; i < 4; i++)
    B(house, M.wood, .22, .26, D - .8, -8.5 + i * 5.4, F2 - .24, 0);
  // كرانيش داخلية
  B(house, M.plaster2, W - .8, .24, .3, 0, F1 - .85, -D / 2 + .4);
  B(house, M.plaster2, W - .8, .24, .3, 0, F2 - .55, -D / 2 + .4);

  // بطانة جبسية داخلية: الأوض ما تبقاش حيطانها حجر بلاط من جوّه
  const lining = (x1,z1,x2,z2,y0,y1,openings=[]) =>
    wallWithOpenings(house, M.plaster, x1, z1, x2, z2, y0, y1-y0, .07, openings);
  const backWin=[[-8.55,-6.95],[ -3.35,-1.75],[2.25,3.85],[6.85,8.45]];
  lining(-10.7,-6.72,10.7,-6.72,0,F1,backWin.map(([a,b])=>[a,b,1.05,3.75]));
  lining(-10.7,-6.72,10.7,-6.72,F1,F2,backWin.map(([a,b])=>[a,b,1.05,3.45]));
  const frontWin=[[-9.25,-7.55],[-5.55,-3.85],[3.85,5.55],[7.55,9.25]];
  lining(-10.7,6.72,10.7,6.72,0,F1,[...frontWin.map(([a,b])=>[a,b,.9,3.9]),[-1.25,1.25,0,3.55]]);
  lining(-10.7,6.72,10.7,6.72,F1,F2,[[3.85,5.55,.9,3.6],[-9.15,-7.65,0,3.35],[-5.35,-4.15,0,3.35],[7.65,9.15,0,3.35],[-.9,.9,.9,3.6],[2.2,3.5,0,3.35]]);
  for (const sx of [-10.72,10.72]) {
    lining(sx,-6.7,sx,6.7,0,F1,[[-3.55,-1.95,1.05,3.75],[1.65,3.25,1.05,3.75]]);
    lining(sx,-6.7,sx,6.7,F1,F2,[[-3.55,-1.95,1.05,3.45],[1.65,3.25,1.05,3.45]]);
  }
  // ---- حيطان داخلية ----
  // علوي: أوضة يوسف | حمام | مكتب | ضيوف
  wallWithOpenings(house, M.plaster, -4, -D / 2 + .3, -4, D / 2 - .3, F1, F2 - F1, .26,
    [[3.4, 4.6, 0, 2.5]]);
  wallWithOpenings(house, M.plaster, .5, -D / 2 + .3, .5, D / 2 - .3, F1, F2 - F1, .26,
    [[-4.6, -3.4, 0, 2.5], [3.4, 4.6, 0, 2.5]]);
  wallWithOpenings(house, M.plaster, 5.2, -D / 2 + .3, 5.2, D / 2 - .3, F1, F2 - F1, .26,
    [[3.4, 4.6, 0, 2.5]]);
  // تقسيمات الجولة 11: يوسف | ماما وبابا، ضيوف | لعب، حمام رئيسي | حمام تاني
  wallWithOpenings(house, M.plaster, -7.5, -D / 2 + .3, -7.5, D / 2 - .3, F1, F2 - F1, .24,
    [[3.4, 4.6, 0, 2.5]]);
  wallWithOpenings(house, M.plaster, 5.2, 1.0, 10.7, 1.0, F1, F2 - F1, .24,
    [[-1.85, -.65, 0, 2.5]]);
  wallWithOpenings(house, M.plaster, -4, 2.8, .5, 2.8, F1, F2 - F1, .24,
    [[.15, 1.35, 0, 2.5]]);
  // أوضة ضيوف أرضية جنوب القعدة + أوضة لعب جنوب السفرة (ببراح بعد التوسيع)
  wallWithOpenings(house, M.plaster, -11, 2.9, -1.2, 2.9, 0, F1, .24, [[2.45, 3.65, 0, 2.5]]);
  wallWithOpenings(house, M.plaster, -1.2, 3.1, 5.2, 3.1, 0, F1, .24, [[-.4, .8, 0, 2.5]]);
  // حيطة غرفة الغسيل/المخزن تحت السلّم الداخلي بباب من المطبخ
  // باب الغسيل/المخزن: الفتحة كانت ٢.٤م والباب ١.٣٨م فكان فيه فراغ ١.١١م جنب الباب
  // + فتحة فوق الضلفة. اتقفلت على مقاس الإطار بالظبط (٠.٤١ → ١.٧٩ محلي = ١.٣٨م)
  // الحيطة رجعت لطولها الأصلي ٣.٤م (كانت مرفوعة ٤.٤م فطلعت بلوك كريمي جنب السلّم)
  // الغسيل مقفول من فوق بالسقف المايل الموجود جواه (soffit عند ~٣.٢٣م أعلى حافة)، فالحيطة ٣.٤م كفاية
  wallWithOpenings(house, M.plaster, 9.0, -4.2, 9.0, 3.2, 0, 3.4, .22,
    [[0.41, 1.79, 0, 2.62]]);
  // أوضة صلاة مخصوصة جنوب المكتب
  wallWithOpenings(house, M.plaster, .5, 2.2, 5.2, 2.2, F1, F2 - F1, .24,
    [[-.6, .6, 0, 2.5]]);
  // أرضي: فاصل خفيف بين القعدة والسفرة بأعمدة وقوس
  column(house, -1.2, .2, -3.4, 4.0, .26);
  column(house, -1.2, .2, 3.4, 4.0, .26);
  B(house, M.plaster2, .4, .7, 7.6, -1.2, 3.95, 0);
  // أبواب داخلية مفتوحة
  const innerDoor = (x, y, z, ry, label = 'باب الأوضة', openAngle = -1.82, pivotSide = -1) => {
    const g = G(house, x, y, z, ry);
    B(g, M.woodDark, .14, 2.62, .16, -.62, 1.31, 0);
    B(g, M.woodDark, .14, 2.62, .16, .62, 1.31, 0);
    B(g, M.woodDark, 1.38, .16, .16, 0, 2.58, 0);
    const pivot = G(g, pivotSide * .56, 0, 0); pivot.rotation.y = openAngle; // مفتوح افتراضيًا
    const lc = -pivotSide * .56, kx = -pivotSide * 1.0;
    const leaf = B(pivot, M.wood, 1.12, 2.44, .08, lc, 1.22, 0);
    B(pivot, M.woodDark, .86, .95, .04, lc, 1.78, .055);
    B(pivot, M.woodDark, .86, .8, .04, lc, .62, .055);
    SPH(pivot, M.brass, .06, kx, 1.25, .1);
    CYL(pivot, M.brass, .025, .025, .3, kx, 1.08, .1);
    // سدّ الفراغ بين فتحة الحيطة وإطار الباب: كان فيه فتحة فوق الضلفة وشقوق جنب القوائم
    B(g, M.plaster, 1.36, .13, .26, 0, 2.50, 0);
    B(g, M.plaster, .17, 2.66, .26, -.705, 1.33, 0);
    B(g, M.plaster, .17, 2.66, .26, .705, 1.33, 0);
    const alongZ = Math.abs(Math.sin(ry)) > .5;
    anim.doors.push({ id: 'door' + x + '_' + z, label, pos: [x, y, z], open: true,
      pivots: [{ pv: pivot, open: openAngle, closed: 0 }],
      box: alongZ ? [x - .2, z - .62, x + .2, z + .62, y, y + 2.5]
                  : [x - .62, z - .2, x + .62, z + .2, y, y + 2.5] });
  };
  innerDoor(-4, F1, 4.0, Math.PI / 2, 'باب أوضة ماما وبابا');
  innerDoor(.5, F1, -4.0, Math.PI / 2, 'باب الحمام والمكتب');
  innerDoor(.5, F1, 4.0, Math.PI / 2, 'باب المكتب');
  innerDoor(5.2, F1, 4.0, Math.PI / 2, 'باب أوضة أنس');
  innerDoor(-7.5, F1, 4.0, Math.PI / 2, 'باب أوضة يوسف');
  innerDoor(6.7, F1, 1.0, 0, 'باب أوضة ليان');
  innerDoor(-1.0, F1, 2.8, 0, 'باب الحمام');
  innerDoor(9.0, 0, .6, Math.PI / 2, 'باب الغسيل والمخزن', -1.82, 1); // يفتح على حيطة الغسيل، مش على السلّم
  innerDoor(2.85, F1, 2.2, 0, 'باب أوضة الصلاة');
  innerDoor(-3.0, 0, 2.9, 0, 'باب أوضة الضيوف');
  innerDoor(2.2, 0, 3.1, 0, 'باب أوضة اللعب');

  // السلم الرئيسي على اليمين
  stairs(house, 9.85, .2, 5.6, 0, 15, .28, .72, 1.85);
  // جسم السلم الصلب من تحت والجنب عشان ما يبانش درجات طافية
  // (شيلنا الحيطة الجانبية الصلبة عشان السلّم يبان من الصالة)
  // (بلاطة تحت السلّم اتشالت في الجولة 12 — كانت سادّة الغسيل وقاطعة الشاشة)
  railing(house, 8.85, 5.9, 8.85, 1.35, F1, M.wood); railing(house, 8.85, -.15, 8.85, -4.6, F1, M.wood); // فتحة عند باب الغسيل
  // إضاءة بئر السلّم الدافية (جولة 14): نجفة معلقة من سقف العلوي وأباليك
  // على الحيطة الشرقية بارتفاع يتبع الدرجات — مفيش فراغ غامق فوق السلّم
  chandelier(house, 9.85, 7.35, -.6, .8);
  const stairLamps = [[2.5, 3.4], [3.7, .4], [4.9, -2.6], [6.1, -5.2]];
  for (let li = 0; li < stairLamps.length; li++) {
    const [sy, sz] = stairLamps[li];
    // أول لمبة (أقرب واحدة لكادر السلّم) في مجموعة لوحدها عشان تبقى قابلة للدوس
    const lampG = G(house, 0, 0, 0);
    B(lampG, M.brass, .08, .26, .12, 10.64, sy, sz);
    SPH(lampG, M.lampGlow, .095, 10.52, sy + .18, sz, { cast: false, sy: 1.35 });
    CYL(lampG, M.gold, .12, .08, .1, 10.52, sy + .34, sz, { seg: 10 });
    if (li === 0) registerInteractive(lampG, { act: 'stairs', label: 'في البيت 🏠' });
  }
  painting(house, 9.85, 6.35, -6.6, 0, 1.25, .95, 32);                  // لوحة عند بسطة السلّم
  painting(house, 10.66, 3.1, 5.6, -Math.PI / 2, 1.0, 1.3, 150);

  // ---- السقف المائل + نوافذ سقف (Dormers) + مدخنة ----
  const roofH = 3.4, over = 1.0;
  const slopeLen = Math.hypot(D / 2 + over, roofH);
  const slopeAng = Math.atan2(roofH, D / 2 + over);
  for (const s of [-1, 1]) {
    const slab = B(house, M.roof, W + over * 2, .22, slopeLen,
      0, F2 + roofH / 2 + .1, s * (D / 4 + over / 2 - .1), { rx: s * slopeAng });
    slab.castShadow = true;
    B(house, M.woodDark, W + over * 2, .3, .24, 0, F2 + .12, s * (D / 2 + over - .05));
  }
  CYL(house, M.roof, .32, .32, W + over * 2, 0, F2 + roofH + .18, 0, { rz: Math.PI / 2, seg: 12 });
  // جوانب مثلثة تحت السقف
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(-D / 2, 0); shape.lineTo(D / 2, 0); shape.lineTo(0, roofH); shape.closePath();
    const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .4, bevelEnabled: false }), M.stone);
    tri.rotation.y = Math.PI / 2;
    tri.position.set(s * (W / 2 - .2), F2, 0);
    tri.castShadow = true; tri.receiveShadow = true; house.add(tri);
    archedWindow(house, s * (W / 2 + .05), F2 + 1.15, 0, s * Math.PI / 2, 1.1, 1.5, false);
  }
  for (const x of [-7.5, 0, 7.5]) { // Dormers على الواجهة
    const d = G(house, x, F2 + 1.05, D / 2 - .55);
    B(d, M.stone, 1.9, 1.9, 1.7, 0, 0, 0);
    archedWindow(d, 0, .05, .92, 0, 1.15, 1.5, false);
    B(d, M.roof, 2.3, .16, 2.1, 0, 1.18, 0, { rx: .42 });
    B(d, M.roof, 2.3, .16, 1.1, 0, 1.32, -.75, { rx: -.42 });
  }
  // مدخنة حجرية بدخان خفيف
  B(house, M.stone, 1.3, 3.2, 1.3, -8.6, F2 + roofH - .4, -1.6);
  B(house, M.stoneDark, 1.6, .3, 1.6, -8.6, F2 + roofH + 1.25, -1.6);
  for (let i = 0; i < 6; i++) {
    const puff = SPH(house, cheapMat({ color: 0xffffff, transparent: true,
      opacity: .17 - i * .02, roughness: 1 }), .3 + i * .1,
      -8.6 + i * .07, F2 + roofH + 1.75 + i * .5, -1.6 - i * .04, { cast: false, seg: 12 });
    anim.smoke.push(puff);
  }
  return house;
}

/* ============================ 6) الأوض من جوّه ============================ */
function buildLiving(root, anim) {
  const g = G(root, 0, 0, 0);
  rug(g, -6.2, .24, .4, 6.4, 4.6, '#9a5f4d', '#d9c39a', '#5a6b7a', 0, true);
  fireplace(g, -10.55, .2, .4, Math.PI / 2, anim);
  const livSofa = sofa(g, -5.6, .24, .4, -Math.PI / 2, 3.8, M.cream, { act: 'rest', label: 'استريح شوية 🛋️' });
  // الكرسيين كانوا متداخلين (المسافة بينهم ١.١٩ والكرسى عرضه ١.٥) وواقفين بره السجادة
  // (z = -2.0 و -2.3 وحرف السجادة -1.9) ومش بيبصوا للترابيزة.
  // دلوقتى: على طرفى الترابيزة، جوه السجادة، والاتنين قبال بعض بمسافة ٣.١.
  const livChair1 = armchair(g, -7.5, .24, -1.15, .22);
  const livChair2 = armchair(g, -7.5, .24, 1.95, Math.PI - .22, M.blueFab);
  const livTable = coffeeTable(g, -7.5, .24, .4, Math.PI / 2, 2.4);
  // قماش كحلى للكنبة والكرسيين عشان يبانوا على السجادة الطينى
  tintFurn(livSofa, 0x3f5b7a, 0x2f4a63);
  tintFurn(livChair1, 0x3f5b7a, 0x2f4a63);
  tintFurn(livChair2, 0x3f5b7a, 0x2f4a63);
  sofaPillows(g, -5.6, .24, .4, -Math.PI / 2, 3.8);
  tableBooks(livTable);
  floorLamp(g, -4.35, .24, 2.1); floorLamp(g, -4.35, .24, -1.5);
  chandelier(g, -6.4, 3.7, .4, .82);
  const livingLib = bookshelf(g, -8.6, .2, -6.35, 0, 3.4, 3.5);
  bookshelf(g, -4.6, .2, -6.35, 0, 2.2, 3.5);
  // الرف الكبير في أوضة القعدة: الدوسة عليه بتفتح حكايات الأنبيا
  if (livingLib) registerInteractive(livingLib, { act: 'stories', label: 'حكايات الأنبيا 📖' });
  painting(g, -6.6, 2.7, -6.58, 0, 2.2, 1.4, 210);
  painting(g, -2.4, 2.6, -6.58, 0, 1.3, 1.7, 140);
  // بيانو صغير في ركن القعدة
  const piano = G(g, -9.55, .24, 1.85, .55);
  B(piano, M.black, 2.3, .32, 1.5, 0, .78, 0);
  B(piano, M.black, 2.3, .1, 1.5, 0, 1.28, -.28, { rx: -.5 });
  B(piano, M.white, 1.9, .06, .34, 0, .82, .82);
  for (let i = 0; i < 14; i++) B(piano, M.black, .07, .05, .2, -.85 + i * .13, .86, .86);
  [[-1, -1], [1, -1], [0, 1]].forEach(([a, b]) => CYL(piano, M.black, .06, .045, .72, a * .95, .36, b * .55));
  B(piano, M.black, 1.1, .12, .4, 0, .55, 1.35);
  registerInteractive(piano, { act: 'piano', label: 'البيانو 🎹' });
  plant(g, -10.35, .24, -5.9, .68); plant(g, -2.4, .24, 5.7, .8, 0x33526b);
  plant(g, -10.35, .24, 2.5, .7);
  // ساعة جدارية ومراية مزخرفة
  CYL(g, M.gold, .55, .55, .09, -6.4, 3.1, 2.74, { rx: Math.PI / 2 });
  CYL(g, M.white, .47, .47, .1, -6.4, 3.1, 2.73, { rx: Math.PI / 2 });
  B(g, M.black, .05, .34, .03, -6.4, 3.22, 2.66);
  B(g, M.black, .05, .26, .03, -6.28, 3.1, 2.66, { rz: Math.PI / 2 });
  return g;
}
function buildKitchenDining(root, anim) {
  const g = G(root, 0, 0, 0);
  // سفرة: كانت قدام باب الأوضة وسادّة الدخول — اتنقلت للمساحة الفاضية شمال
  // (نفس الأوضة، نفس العفش، نفس الاتجاه) والباب بقى مفتوح
  rug(g, 1.0, .26, -2.0, 5.6, 4.2, '#4a6076', '#d9c39a', '#9a5f4d');
  const kDining = diningSet(g, 1.0, .26, -2.0, 0);
  if (kDining) registerInteractive(kDining, { act: 'kitchenqa', label: 'الأكل والآداب 🍽️' });
  chandelier(g, 1.0, 3.75, -2.0, .75);
  const diningSide = tvUnit(g, 2.2, .24, -6.2, 0); // سايد بورد السفرة: الدوسة عليه تفتح «قيم»
  if (diningSide) registerInteractive(diningSide, { act: 'dining', label: 'قيم 🤝' });
  painting(g, 2.2, 3.0, -6.58, 0, 2.4, 1.2, 35);
  // مطبخ مفتوح على اليمين: دواليب علوية وسفلية على الحيطة الخلفية
  const cab = colorMat(0x46685a, .6);
  const cabTop = M.marble;
  // صف دواليب Kenney: سفلية وعلوية، وبينهم البوتاجاز والحوض
  const cabX = [4.55, 5.68, 7.95, 9.08];
  for (const x of cabX) {
    furn(g, 'kitchenCabinet', x, .24, -6.18, 0, 2.55,
      () => { B(g, cab, 1.1, 1.15, .8, x, .82, -6.18); });
    furn(g, 'kitchenCabinetUpper', x, 2.62, -6.38, 0, 2.55,
      () => { B(g, cab, 1.1, 1.0, .55, x, 3.1, -6.38); });
  }
  furn(g, 'kitchenStove', 6.82, .24, -6.18, 0, 2.55,
    () => { B(g, M.black, 1.1, 1.15, .8, 6.82, .82, -6.18); },
    { act: 'stove', label: 'البوتاجاز 🔥' });
  furn(g, 'hoodModern', 6.82, 2.35, -6.35, 0, 2.55,
    () => { B(g, M.chrome, 1.1, .9, .7, 6.82, 2.9, -6.35); });
  furn(g, 'kitchenSink', 10.15, .24, -6.18, 0, 2.55,
    () => { B(g, cab, 1.1, 1.15, .8, 10.15, .82, -6.18); },
    { act: 'dishes', label: 'اغسل المواعين 🍽️' });
  B(g, cabTop, 6.9, .07, .9, 7.35, 1.42, -6.18);
  // تلاجة كبيرة بتتفتح بالدوس
  furn(g, 'kitchenFridgeLarge', 10.15, .24, -4.55, 0, 2.6,
    () => { B(g, M.chrome, 1.3, 2.4, 1.0, 10.15, 1.44, -4.55); },
    { act: 'fridge', label: 'التلاجة 🧊' });
  // جزيرة مطبخ بكراسي ولمبات معلقة
  B(g, cab, 3.4, .95, 1.25, 7.0, .68, -3.4);
  B(g, cabTop, 3.7, .1, 1.55, 7.0, 1.2, -3.4);
  for (let i = 0; i < 3; i++) {
    const x = 5.9 + i * 1.1;
    furn(g, 'stoolBar', x, .24, -2.25, Math.PI, 2.55,
      () => { CYL(g, M.woodDark, .3, .3, .09, x, .82, -2.25);
              CYL(g, M.chrome, .045, .045, .78, x, .42, -2.25); });
    // لمبة معلقة فوق الجزيرة
    CYL(g, M.black, .02, .02, 1.5, x, 3.65, -3.4);
    CONE(g, M.brass, .3, .36, x, 2.82, -3.4, { seg: 18 });
    SPH(g, M.lampGlow, .09, x, 2.66, -3.4, { cast: false });
  }
  // فاكهة وأدوات على الجزيرة
  const fruitBowl = CYL(g, M.white, .42, .3, .16, 6.3, 1.33, -3.5);
  if (fruitBowl) registerInteractive(fruitBowl, { act: 'eat', label: 'كل أكل 🍎' });
  for (let i = 0; i < 8; i++)
    SPH(g, colorMat([0xe4572e, 0xf2c14e, 0x9bc53d][i % 3], .55),
      .11, 6.3 + rnd(-.22, .22), 1.48 + (i > 5 ? .14 : 0), -3.5 + rnd(-.2, .2));
  B(g, M.wood, .7, .05, .45, 7.9, 1.28, -3.3, { ry: .3 });
  CYL(g, M.chrome, .14, .17, .3, 8.55, 1.4, -3.7);
  plant(g, 4.3, .24, 6.0, 1.1);
  // (ركن القهوة اتشال من تحت السلّم عشان ما يسدش باب الغسيل)
  return g;
}
function buildBedroom(root, anim) { // أوضة يوسف
  const g = G(root, 0, 4.4, 0);
  rug(g, -9.2, .02, .6, 4.2, 4.4, '#4a6076', '#d9c39a', '#9a5f4d');
  const yBed = bed(g, -9.15, .02, -.6, Math.PI / 2, 0x5b7fa6, 2.0);
  if (yBed) registerInteractive(yBed, { act: 'yusuf', label: 'يوم يوسف 🛏️' });
  nightstand(g, -10.35, .02, 1.55); nightstand(g, -10.35, .02, -2.75);
  const wd = wardrobe(g, -9.3, .02, -6.25, 0, 3.0, 3.1);
  if (wd) registerInteractive(wd, { act: 'wardrobe', label: 'الدولاب 👕' });
  deskSet(g, -9.55, .02, 5.65, Math.PI);
  bookshelf(g, -10.45, .02, 4.9, Math.PI / 2, 2.4, 2.7);
  armchair(g, -8.15, .02, 1.75, 2.25, M.blueFab);
  floorLamp(g, -7.9, .02, -6.05);
  chandelier(g, -9.2, 3.45, .4, .72);
  painting(g, -9.2, 2.65, -6.58, 0, 2.0, 1.25, 255);
  painting(g, -10.68, 2.5, -.6, Math.PI / 2, 1.7, 1.15, 200);
  // لعب يوسف: عربية وصاروخ ومكعبات وكورة
  const car = G(g, -6.3, .06, 3.9, .6); car.scale.setScalar(.72);
  B(car, colorMat(0xe4572e, .4), .95, .3, .5, 0, .28, 0);
  B(car, colorMat(0xc73e1d, .4), .52, .28, .46, -.05, .55, 0);
  B(car, M.glass, .46, .2, .48, -.05, .57, 0, { cast: false });
  for (const [dx, dz] of [[-.32, -.27], [.32, -.27], [-.32, .27], [.32, .27]])
    CYL(car, M.black, .14, .14, .09, dx, .14, dz, { rx: Math.PI / 2 });
  const rocket = G(g, -10.15, .06, 4.75, 0);
  CYL(rocket, M.white, .22, .26, .95, 0, .62, 0);
  CONE(rocket, colorMat(0xe4572e, .5), .23, .45, 0, 1.32, 0);
  CYL(rocket, M.glass, .11, .11, .06, 0, .85, .24, { rx: Math.PI / 2, cast: false });
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2;
    B(rocket, colorMat(0xe4572e, .5),
      .06, .42, .3, Math.cos(a) * .3, .22, Math.sin(a) * .3, { ry: -a });
  }
  const blockCols = [0xe4572e, 0xf2c14e, 0x4e9b47, 0x3a7bd5, 0xe26a8a];
  for (let i = 0; i < 12; i++)
    B(g, colorMat(blockCols[i % 5], .7),
      .3, .3, .3, -6.9 + rnd(-.7, .7), .2 + (i > 8 ? .3 : 0), 4.3 + rnd(-.5, .5), { ry: rnd(0, 1) });
  SPH(g, colorMat(0xf2c14e, .5), .26, -7.55, .3, 1.85); // كورة يوسف في أوضته (مش في أوضة ماما وبابا)
  // خيمة لعب صغيرة
  const tent = G(g, -9.85, .02, 3.15, .4);
  CONE(tent, cachedTex('fabmat' + '#f2d8b8', () => cachedTex('fabmat'+'#f2d8b8', () => cheapMat({ map: fabricTexture('#f2d8b8'), roughness: .95 }))),
    1.05, 1.7, 0, .85, 0, { seg: 4 });
  B(tent, M.woodDark, .62, .95, .06, 0, .48, .72, { rx: -.32 });
  plant(g, -7.9, .02, -.6, .85);
  return g;
}
function buildBathroom(root, anim) {
  const g = G(root, 0, 4.4, 0);
  B(g, cachedTex('bathtile', () => cheapMat({ map: tileTexture('#eef3f6', '#c8d2d8'), roughness: .5 })), 4.2, .06, 13.2, -1.75, .05, 0);
  /* حزام بلاط على الحيطة — الحمام كان أرضه وحيطانه مسطّحة */
  for (const [wx, wz, ww, wd] of [[-3.82, 0, .06, 13.0], [.32, 0, .06, 13.0], [-1.75, -6.54, 4.1, .06], [-1.75, 6.54, 4.1, .06]])
    B(g, cachedTex('bathtile2', () => cheapMat({ map: tileTexture('#dfeaf0', '#b9c6cd', 3), roughness: .45 })), ww, 1.5, wd, wx, .8, wz);
  // بانيو Kenney + مياه وفقاقيع وبطة
  const tub = G(g, -2.6, .06, -4.4, .12);
  /* بانيو إجرائي بدل موديل Kenney: كان بيطلع صندوق أبيض مسطّح */
  { const b = CYL(tub, M.white, 1.06, .86, .8, 0, .42, 0, { seg: 34 }); b.scale.set(1.42, 1, .8); }
  { const lip = new THREE.Mesh(new THREE.TorusGeometry(1.03, .07, 12, 46), M.white);
    lip.rotation.x = Math.PI / 2; lip.scale.set(1.42, 1, .8); lip.position.y = .82; tub.add(lip); }
  { const foot = CYL(tub, M.chrome, .06, .06, .18, 1.15, .12, 0); foot.scale.set(1, 1, 1); }
  registerInteractive(tub, { act: 'wash', label: 'اغسل إيديك 🧼', obj: 'bathtub' });
  /* سطح المية جوّه البانيو بدل القرص الطاير فوقه + حرف كروم لامع */
  const tubWater = B(tub, M.water, 1.92, .03, .92, 0, .74, 0, { cast: false });
  anim.waters.push(tubWater);
  const tubRim = new THREE.Mesh(new THREE.TorusGeometry(1, .055, 10, 44), M.chrome);
  tubRim.rotation.x = Math.PI / 2; tubRim.scale.set(1.36, 1, .78); tubRim.position.y = .84; tub.add(tubRim);
  CYL(tub, M.gold, .04, .04, .85, -1.5, .95, 0);
  CYL(tub, M.gold, .035, .035, .5, -1.28, 1.36, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 14; i++) // فقاقيع
    SPH(tub, cheapMat({ color: 0xffffff, roughness: .25, transparent: true, opacity: .85 }),
      rnd(.07, .16), rnd(-1.1, 1.1), .88, rnd(-.45, .45), { cast: false, seg: 10 });
  // بطة صفرا
  const duck = G(tub, .75, .86, .2, -.6);
  SPH(duck, colorMat(0xffd23f, .5), .17, 0, .08, 0, { sx: 1.25 });
  SPH(duck, colorMat(0xffd23f, .5), .12, .16, .26, 0);
  CONE(duck, colorMat(0xf28c28, .5), .07, .14, .3, .24, 0, { rz: -Math.PI / 2 });
  // أحواض Kenney مزدوجة ومراية بإضاءة
  for (const dx of [-.8, .8]) {
    furn(g, 'bathroomSinkSquare', -1.75 + dx, .06, -6.2, 0, 2.1,
      () => { B(g, M.woodDark, 1.1, .9, .75, -1.75 + dx, .5, -6.2); },
      dx < 0 ? { act: 'wudu', label: 'اتوضّى 💧' } : { act: 'wash', label: 'اغسل إيديك 🚰', obj: 'sink' });
    /* المراية أصغر بكتير وبعيد عن الشباك (كانت حلقتين نحاس كبار فوق الشباك) */
    const mir = framedMirror(g, -3.72, 1.95 + (dx < 0 ? .18 : 0), -6.1 + (dx < 0 ? 0 : .9), .15, { rz: Math.PI / 2 });
    mir.castShadow = false;
    wallLantern(g, -1.75 + dx - .72, 2.35, -6.55, 0, anim);
  }
  /* ---- حوض الوضوء: حوض حجر + صنبور + مية بتنزل منه ----
     البانيو للحمّام واللعب بس، والوضوء ليه حوضه وصنبوره. */
  const wuduUnit = G(g, -3.3, .06, -2.2, -Math.PI / 2);
  B(wuduUnit, M.marble, 1.1, .88, .62, 0, .44, 0);           // قاعدة حجر
  B(wuduUnit, M.marble, 1.24, .12, .72, 0, .92, 0);          // رخامة الحوض
  /* حوض مفتوح فعلاً: سلندر مفتوح من فوق (جوّه باين) + حرف + مية راكدة + بلاعة */
  { const inside = new THREE.Mesh(new THREE.CylinderGeometry(.40, .26, .24, 30, 1, true),
      cheapMat({ color: 0xdfe8ee, roughness: .28, side: THREE.BackSide }));
    inside.position.set(0, 1.03, -.02); inside.scale.set(1.15, 1, .85); wuduUnit.add(inside); }
  { const rim = new THREE.Mesh(new THREE.TorusGeometry(.40, .04, 10, 34),
      cheapMat({ color: 0xf8fbfd, roughness: .16 }));
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.15, 1, .85); rim.position.set(0, 1.15, -.02); wuduUnit.add(rim); }
  /* مية راكدة في الحوض — الخيط بينزل عليها */
  { const still = CYL(wuduUnit, cheapMat({ color: 0x9fd8ee, transparent: true, opacity: .82, roughness: .06 }),
      .36, .36, .012, 0, 1.02, -.02, { seg: 26, cast: false });
    still.scale.set(1.15, 1, .85); anim.wuduStill = still; }
  CYL(wuduUnit, M.chrome, .05, .05, .012, 0, .915, -.02, { cast: false });   // البلاعة
  /* صنبور: القاعدة ورا، والبوز قدام عشان خيط المية يبان مش متخبي ورا الصنبور */
  CYL(wuduUnit, M.chrome, .045, .045, .5, 0, 1.22, -.44);
  CYL(wuduUnit, M.chrome, .038, .038, .3, 0, 1.44, -.29, { rx: Math.PI / 2 });
  CYL(wuduUnit, M.chrome, .052, .052, .07, 0, 1.42, -.15);
  /* خيط المية: من بقّ الصنبور لحد سطح المية في الحوض */
  const wStream = CYL(wuduUnit, cheapMat({ color: 0xd6f2ff, transparent: true, opacity: .8, roughness: .03 }),
    .034, .055, .38, 0, 1.21, -.15, { seg: 14, cast: false });
  wStream.visible = false;
  const wSplash = new THREE.Mesh(new THREE.TorusGeometry(.075, .014, 8, 22), cheapMat({ color: 0xeaf9ff, transparent: true, opacity: .8 }));
  wSplash.rotation.x = Math.PI / 2; wSplash.position.set(0, 1.04, -.15); wuduUnit.add(wSplash);
  wSplash.visible = false;
  const wDrops = [];
  for (let i = 0; i < 8; i++) {
    const d = SPH(wuduUnit, cheapMat({ color: 0xeaf9ff, transparent: true, opacity: .85 }), rnd(.012, .022),
      rnd(-.07, .07), rnd(1.05, 1.12), rnd(-.22, -.08), { cast: false, seg: 8 });
    d.visible = false; wDrops.push(d);
  }
  anim.wuduStream = { stream: wStream, splash: wSplash, drops: wDrops, tid: 0 };
  registerInteractive(wuduUnit, { act: 'wudu', label: 'اتوضّى من الصنبور 💧' });
  // دش Kenney بيشتغل بالدوس
  furn(g, 'shower', -3.05, .06, 5.5, Math.PI / 4, 2.55,
    () => { B(g, M.glass, 1.7, 2.5, .05, -3.05, 1.35, 4.65, { cast: false }); },
    { act: 'shower', label: 'الدش 🚿' });
  // تواليت وسجادة وفوط
  furn(g, 'toilet', -3.45, .06, .7, Math.PI / 2, 2.55,
    () => { B(g, M.white, .62, .85, .3, -3.45, .75, .28); },
    { act: 'toilet', label: 'التواليت 🚽' });
  rug(g, -1.9, .1, -1.2, 2.6, 1.5, '#7fb2d9', '#ffffff', '#33526b');
  for (let i = 0; i < 3; i++)
    B(g, cachedTex('fabmat'+['#ffffff', '#bcd9ea', '#f6d8a8'][i], () => cheapMat({ map: fabricTexture(['#ffffff', '#bcd9ea', '#f6d8a8'][i]), roughness: 1 })),
      .55, .85, .09, .28, 1.75, -2.6 + i * .68);
  CYL(g, M.gold, .03, .03, 2.1, .28, 2.22, -1.92, { rx: Math.PI / 2 });
  plant(g, -.25, .06, 5.95, .75); plant(g, -.2, .06, -5.9, .8, 0xffffff);
  chandelier(g, -1.75, 3.3, 1.8, .8);
  painting(g, -1.75, 2.6, 6.58, Math.PI, 1.6, 1.1, 185);
  return g;
}
function buildOffice(root, anim) {
  const g = G(root, 0, 4.4, 0);
  rug(g, 2.85, .02, .2, 4.2, 5.4, '#4e5d3a', '#d9b878', '#7a3b34');
  const officeLib = bookshelf(g, 1.55, .02, -6.35, 0, 1.9, 3.4);
  if (officeLib) registerInteractive(officeLib, { act: 'facts', label: 'معلومات 📚' });
  bookshelf(g, 3.55, .02, -6.35, 0, 1.9, 3.4);
  bookshelf(g, 4.95, .02, -3.4, -Math.PI / 2, 3.6, 3.4);
  // سلم مكتبة متحرك
  const ladder = G(g, 2.6, .02, -5.55, 0);
  for (const s of [-1, 1]) B(ladder, M.woodDark, .09, 3.3, .09, s * .34, 1.6, 0, { rx: .18 });
  for (let i = 0; i < 8; i++)
    CYL(ladder, M.wood, .035, .035, .68, 0, .35 + i * .4, -.06 - i * .072, { rz: Math.PI / 2 });
  deskSet(g, 2.85, .02, .55, Math.PI);
  // ركن قراءة جوه المكتب نفسه (كان متداخل مع أوضة الصلاة وده سبب الفوضى)
  armchair(g, 1.25, .02, -1.15, 2.35, cachedTex('fabmat'+'#8a5a3b', () => cheapMat({ map: fabricTexture('#8a5a3b'), roughness: .8 })));
  floorLamp(g, .82, .02, -2.05);
  coffeeTable(g, 2.15, .02, -1.55, .4);
  chandelier(g, 2.85, 3.3, .2, .95);
  painting(g, .72, 2.6, 1.5, Math.PI / 2, 1.8, 1.25, 95);
  plant(g, 4.65, .02, 1.55, .95);
  // ركن صلاة صغير في المكتب: سجادة وفانوس ورف مصحف
  rug(g, 1.6, .04, -3.4, 1.15, 1.9, '#2e6f5e', '#d9b878', '#f3ead9');
  const lantern = G(g, 1.05, .02, -4.6);
  CYL(lantern, M.gold, .2, .26, .08, 0, .04, 0, { seg: 8 });
  B(lantern, M.lampGlow, .3, .5, .3, 0, .36, 0, { cast: false });
  CONE(lantern, M.gold, .34, .3, 0, .76, 0, { seg: 8 });
  anim.lanterns.push(lantern.children[1]);
  B(g, M.woodDark, .7, .75, .4, 2.25, .4, -4.7);
  B(g, colorMat(0x2e6f5e, .7), .5, .09, .38, 2.25, .84, -4.7, { ry: .15 });
  B(g, M.gold, .52, .03, .4, 2.25, .9, -4.7, { ry: .15 });
  return g;
}
function buildGuest(root, anim) {
  const g = G(root, 0, 4.4, 0);
  rug(g, 7.05, .02, .4, 3.4, 5.2, '#7a4a5e', '#d9b878', '#33526b');
  bed(g, 6.7, .02, -4.3, 0, 0x9b7bb8, 1.8);
  nightstand(g, 5.55, .02, -5.5); nightstand(g, 7.55, .02, -5.5);
  wardrobe(g, 5.78, .02, -3.3, Math.PI / 2, 2.6, 2.9);
  sofa(g, 5.95, .02, -.4, Math.PI / 2, 2.5, M.greenFab);
  coffeeTable(g, 7.05, .02, -.4, Math.PI / 2);
  armchair(g, 5.95, .02, 5.85, Math.PI + .6, M.cream); // ركن قراءة ليان
  tvUnit(g, 9.55, .02, 6.05, -Math.PI / 2);
  chandelier(g, 7.05, 3.3, .4, .9);
  painting(g, 7.05, 2.7, -6.58, 0, 1.9, 1.2, 320);
  plant(g, 10.35, .02, .45, .95); // نبات عند باب أنس (مش على السلّم ولا في أوضة ليان)
  // صندوق لعب وألعاب للأطفال الضيوف
  B(g, M.wood, 1.15, .62, .7, 5.85, .33, -2.6);
  B(g, M.woodDark, 1.25, .1, .8, 5.85, .69, -2.6);
  SPH(g, colorMat(0xe4572e, .5), .26, 6.6, .3, -2.2);
  SPH(g, colorMat(0x3a7bd5, .5), .2, 5.5, .24, -1.6);
  return g;
}
function buildTerrace(root, anim) {
  const g = G(root, 0, 5.38, 8.55);
  // 3 درجات رخام نضيفة من باب أوضة الصلاة (أرضية 4.42) لسطح التراس (5.38)
  for (let i = 0; i < 3; i++)
    B(g, M.marble, 1.3, .32, .52, 2.85, -.8 + i * .32, -1.32 + i * .5);
  // برجولة خشب
  for (const [dx, dz] of [[-3.1, -1.25], [3.1, -1.25], [-3.1, 1.25], [3.1, 1.25]])
    B(g, M.woodDark, .18, 2.7, .18, dx, 1.35, dz);
  for (let i = 0; i < 7; i++)
    B(g, M.wood, .16, .14, 3.1, -3.1 + i * 1.03, 2.78, 0);
  B(g, M.woodDark, 6.7, .18, .2, 0, 2.62, -1.25);
  B(g, M.woodDark, 6.7, .18, .2, 0, 2.62, 1.25);
  // كراسي وترابيزة وزرع
  /* الكنبة والترابيزة اتزوّقوا لداخل التراس (كانوا بيتقطعوا على شمال الكادر) */
  sofa(g, -1.9, 0, .55, Math.PI, 2.6, M.cream, { act: 'terrace', label: 'التراس 🌙' });
  coffeeTable(g, -1.9, 0, -.45, 0);
  armchair(g, .6, 0, .6, Math.PI - .5, M.greenFab);
  plant(g, -3.0, 0, -1.1, .7); plant(g, 3.0, 0, -1.1, .7, 0x33526b);
  plant(g, 2.9, 0, 1.05, .6);
  // سجادة صلاة وفانوس على التراس
  rug(g, 2.15, .02, -.35, 1.15, 1.9, '#2e6f5e', '#d9b878', '#f3ead9');
  const lantern = G(g, 1.35, 0, -1.15);
  CYL(lantern, M.gold, .18, .24, .07, 0, .04, 0, { seg: 8 });
  B(lantern, M.lampGlow, .27, .46, .27, 0, .33, 0, { cast: false });
  CONE(lantern, M.gold, .3, .28, 0, .7, 0, { seg: 8 });
  anim.lanterns.push(lantern.children[1]);
  // لمبات سلسلة تحت البرجولة — ومعاها السلك، كانت اللمبات طايرة فى الهوا لوحدها
  for (const zz of [1.25, -1.25]) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const x = -3.1 + i * (6.2 / 12);
      const sag = Math.sin(i / 12 * Math.PI) * -.35;
      SPH(g, M.lampGlow, .07, x, 2.5 + sag, zz, { cast: false, seg: 10 });
      pts.push(new THREE.Vector3(x, 2.5 + sag + .075, zz));
    }
    try {
      const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x30343c, transparent: true, opacity: .6 }));
      wire.name = 'stringWire';
      g.add(wire);
    } catch (e) {}
  }
  return g;
}


/* أوض إضافية الجولة 11: ماما وبابا، لعب، حمام تاني، غسيل/مخزن، وممر حقيقي */
function buildExtraRooms(root, anim) {
  // كل أوضة مجموعة لوحدها عشان اللي بعيد عن الكاميرا ما يترسمش (أداء)
  const parents = G(root, 0, 4.4, 0), playUp = G(root, 0, 4.4, 0),
        bath2 = G(root, 0, 4.4, 0), prayer = G(root, 0, 4.4, 0),
        anasLayan = G(root, 0, 4.4, 0);
  let g = parents;
  // أوضة ماما وبابا (بين يوسف والحمام، ببلكونة على الواجهة)
  rug(g, -5.75, .02, -.4, 3.0, 5.6, '#6e4a5e', '#e8dcc2', '#33526b');
  const parentsBed = bed(g, -5.75, .02, -3.55, 0, 0x8c4a5e, 2.05);
  if (parentsBed) registerInteractive(parentsBed, { act: 'parents', label: 'ضمير 💛' });
  nightstand(g, -6.95, .02, -5.15); nightstand(g, -4.55, .02, -5.15);
  B(g, M.wood, 1.7, .85, .55, -4.55, .45, -1.1); // تسريحة
  framedMirror(g, -4.55, 1.55, -1.32, .3, { rx: Math.PI / 2 });
  chair(g, -4.55, .02, -.35, Math.PI, M.cream);
  painting(g, -5.75, 2.65, -6.58, 0, 1.9, 1.2, 330);
  chandelier(g, -5.75, 3.35, -.4, .8);
  plant(g, -7.05, .02, 5.95, .72);
  g = playUp;
  // أوضة اللعب (جنوب أوضة الضيوف، ببلكونة على حمام السباحة)
  rug(g, 7.9, .04, 3.9, 4.6, 4.6, '#3a7bd5', '#f2c14e', '#e4572e');
  const cols = [0xe4572e, 0xf2c14e, 0x4e9b47, 0x3a7bd5, 0xe26a8a];
  for (let i = 0; i < 16; i++)
    B(g, colorMat(cols[i % 5], .7), .34, .34, .34,
      8.9 + rnd(-.8, .8), .22 + (i > 11 ? .34 : 0), 5.35 + rnd(-.45, .45), { ry: rnd(0, 1) });
  CYL(g, M.wood, .75, .75, .08, 6.35, .58, 3.35, { seg: 22 });
  CYL(g, M.woodDark, .09, .13, .55, 6.35, .3, 3.35);
  chair(g, 5.65, .02, 3.35, Math.PI / 2, M.blueFab);
  chair(g, 7.05, .02, 3.35, -Math.PI / 2, colorMat(0xf2c14e, .85));
  const tidyBall = SPH(g, colorMat(0xe4572e, .5), .34, 9.85, .38, 2.15);
  if (tidyBall) registerInteractive(tidyBall, { act: 'tidy', label: 'رتّب اللعب 🧸' });
  SPH(g, colorMat(0x3a7bd5, .5), .26, 9.25, .3, 1.65);
  painting(g, 7.9, 2.6, 6.58, Math.PI, 2.0, 1.25, 45);
  chandelier(g, 7.9, 3.35, 3.9, .72);
  g = bath2;
  // حمام تاني (جنوب الحمام الرئيسي): دش موجود + حوض وتواليت ومراية
  furn(g, 'bathroomSinkSquare', -.15, .06, 6.2, Math.PI, 2.1,
    () => { B(g, M.woodDark, 1.1, .9, .7, -.15, .5, 6.2); },
    { act: 'wash', label: 'اغسل إيديك 🚰', obj: 'sink' });
  framedMirror(g, -.15, 2.05, 6.62, .32, { rx: Math.PI / 2 });
  furn(g, 'toilet', -3.45, .06, 3.65, Math.PI / 2, 2.55,
    () => { B(g, M.white, .62, .85, .3, -3.45, .75, 3.23); },
    { act: 'toilet', label: 'التواليت 🚽' });
  rug(g, -1.75, .1, 4.55, 2.3, 1.35, '#7fb2d9', '#ffffff', '#33526b');
  g = prayer;
  // ممر علوي حقيقي: سجادة طويلة ولوحات وفوانيس حيطة وأبواب باينة (مش ممر فاضي)
  rug(g, 1.2, .03, 4.0, 15.5, 1.55, '#8c5a4a', '#e8dcc2', '#33526b');
  painting(g, -5.75, 2.55, 6.58, Math.PI, 1.5, 1.05, 150);
  painting(g, 2.85, 2.55, 6.58, Math.PI, 1.5, 1.05, 210);
  painting(g, 7.9, 2.55, 1.16, 0, 1.5, 1.05, 280);
  wallLantern(g, -2.2, 2.75, 6.55, Math.PI, anim);
  wallLantern(g, 4.4, 2.75, 6.55, Math.PI, anim);
  plant(g, 10.25, .02, 5.95, .62);
  // أوضة الصلاة: سجادة كبيرة ومحراب ورف مصاحف وفوانيس ومكان وضوء
  rug(g, 2.85, .05, 4.65, 3.5, 3.6, '#2e6f5e', '#d9b878', '#f3ead9');
  rug(g, 2.85, .07, 4.9, 1.25, 2.1, '#1f5c4d', '#e8dcc2', '#d9b878');
  const mihrab = G(g, 2.85, .02, 6.52);
  B(mihrab, M.plaster2, 2.1, 3.2, .16, 0, 1.6, .1);
  B(mihrab, M.gold, 1.86, 3.0, .08, 0, 1.52, .04);              // إطار دهبي
  // لوحة زخرفة إسلامية مرسومة بالكود (نجمة ثمانية) بدل الأخضر السادة
  const mihTex = cachedTex('mihrab', () => canvasTex(256, (gg2, ss) => {
    gg2.fillStyle = '#1f5c4d'; gg2.fillRect(0, 0, ss, ss);
    gg2.strokeStyle = '#d9b878'; gg2.lineWidth = 5;
    gg2.strokeRect(14, 14, ss - 28, ss - 28);
    gg2.save(); gg2.translate(ss / 2, ss / 2);
    for (let k = 0; k < 2; k++) {
      gg2.rotate(Math.PI / 4); gg2.strokeRect(-62, -62, 124, 124);
    }
    gg2.beginPath(); gg2.arc(0, 0, 34, 0, 7); gg2.stroke();
    gg2.fillStyle = '#d9b878';
    gg2.beginPath(); gg2.arc(0, 0, 12, 0, 7); gg2.fill();
    gg2.restore();
    for (const [cx, cy] of [[34, 34], [ss - 34, 34], [34, ss - 34], [ss - 34, ss - 34]]) {
      gg2.beginPath(); gg2.arc(cx, cy, 9, 0, 7); gg2.fill();
    }
  }));
  const mihPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.5),
    cachedTex('mihrabmat', () => cheapMat({ map: mihTex, roughness: .8 })));
  mihPanel.position.set(0, 1.35, -.01); mihPanel.rotation.y = Math.PI; mihrab.add(mihPanel);
  const mihArch = new THREE.Mesh(new THREE.TorusGeometry(.82, .09, 10, 28, Math.PI), M.gold);
  mihArch.position.set(0, 2.62, -.02); mihArch.rotation.z = 0; mihrab.add(mihArch);
  for (const sx of [-.82, .82]) { // عمودين دهبي بقاعدة وتاج
    CYL(mihrab, M.gold, .09, .11, 2.62, sx, 1.31, -.02, { seg: 12 });
    B(mihrab, M.gold, .3, .18, .24, sx, .09, -.02);
    B(mihrab, M.gold, .3, .18, .24, sx, 2.56, -.02);
  }
  SPH(mihrab, M.gold, .16, 0, 3.62, 0);                          // قبة صغيرة وهلال
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 8, 20, Math.PI * 1.45), M.gold);
  crescent.position.set(0, 3.95, 0); crescent.rotation.z = Math.PI * .78; mihrab.add(crescent);
  const mihLamp = SPH(mihrab, M.lampGlow, .13, 0, 2.3, -.3, { cast: false });
  anim.lanterns.push(mihLamp);
  CYL(mihrab, M.gold, .02, .02, .5, 0, 2.62, -.3);
  // رف مصاحف نضيف: مكتبة واطية + مصاحف مرتبة فوقها (قابلة للدوس)
  const quranShelf = bookshelf(g, 4.95, .02, 5.65, -Math.PI / 2, 2.2, 1.4);
  if (quranShelf) registerInteractive(quranShelf, { act: 'quran', label: 'رف المصاحف 📖' });
  model(g, 'books', 4.95, 1.1, 5.30, .3, 2.4);
  model(g, 'books', 4.95, 1.1, 6.00, -.2, 2.4);
  for (const [lx, lz] of [[1.05, 6.05], [3.55, 6.05]]) {
    const lan = G(g, lx, .02, lz);
    CYL(lan, M.gold, .2, .26, .08, 0, .04, 0, { seg: 8 });
    B(lan, M.lampGlow, .3, .52, .3, 0, .37, 0, { cast: false });
    CONE(lan, M.gold, .34, .3, 0, .78, 0, { seg: 8 });
    anim.lanterns.push(lan.children[1]);
  }
  // مكان وضوء قريب: حوض صغير ومراية وفوطة
  B(g, M.marble, .72, .82, 1.15, .92, .43, 5.95);
  CYL(g, M.white, .3, .23, .18, .92, .92, 5.95, { seg: 20 });
  CYL(g, M.gold, .035, .035, .42, .68, 1.12, 5.95);
  CYL(g, M.gold, .03, .03, .34, .82, 1.3, 5.95, { rz: Math.PI / 2 });
  framedMirror(g, .62, 1.95, 5.95, .3, { rz: Math.PI / 2 });
  B(g, cachedTex('fabmat'+'#ffffff', () => cheapMat({ map: fabricTexture('#ffffff'), roughness: 1 })), .08, .72, .5, .62, 1.45, 5.15);
  // سبحة وكرسي مصحف
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    SPH(g, colorMat(0x6b4426, .6), .035, 3.65 + Math.cos(a) * .22, .14, 4.15 + Math.sin(a) * .22, { seg: 8 });
  }
  B(g, M.woodDark, .62, .08, .45, 2.85, .48, 5.72, { rx: -.5 });
  B(g, colorMat(0x2e6f5e, .7), .5, .07, .38, 2.85, .56, 5.7, { rx: -.5 });
  chandelier(g, 2.85, 3.35, 4.65, .78);
  g = anasLayan;
  // أنس (شمال) وليان (جنوب): شخصية وألوان لكل واحد
  const anasShelf = bookshelf(g, 10.35, .02, -3.2, -Math.PI / 2, 2.2, 1.4);
  // الدوسة على رف أنس بتفتح «مواقف» (بلوك SITS بالنص)
  if (anasShelf) registerInteractive(anasShelf, { act: 'anas', label: 'مواقف 🧢' });
  chair(g, 9.45, .02, -1.7, -Math.PI / 2, M.blueFab);
  SPH(g, colorMat(0x3a7bd5, .5), .34, 6.15, .38, -1.55);
  painting(g, 8.1, 2.6, -6.58, 0, 1.7, 1.15, 215);
  const layanDesk = B(g, M.wood, 1.5, .82, .55, 9.9, .43, 5.55); // تسريحة ليان
  // الدوسة على تسريحة ليان بتفتح «حروفي» (حروف/كلمات/جمل/تمرين)
  if (layanDesk) {
    layanDesk.userData.modelSize = new THREE.Vector3(1.5, .82, .55);
    registerInteractive(layanDesk, { act: 'lian', label: 'حروفي 🔤' });
  }
  framedMirror(g, 10.18, 1.5, 5.55, .3, { rz: Math.PI / 2 });
  chair(g, 9.15, .02, 5.55, -Math.PI / 2, colorMat(0xe26a8a, .85));
  for (let i = 0; i < 5; i++)
    SPH(g, colorMat([0xe26a8a, 0xf2c14e, 0x9b7bb8][i % 3], .7), .17, 6.0 + i * .38, .2, 6.15, { sy: 1.25 });
  painting(g, 10.68, 2.55, 3.9, -Math.PI / 2, 1.6, 1.15, 320);
  // أوضة ضيوف أرضية + أوضة لعب أرضية
  const gg = G(root, 0, 0, 0);
  rug(gg, -6.1, .26, 4.9, 6.2, 3.1, '#7a6a8a', '#e8dcc2', '#33526b');
  bed(gg, -6.1, .24, 5.0, Math.PI / 2, 0x7a9b76, 1.9);
  nightstand(gg, -7.15, .24, 6.15);
  sofa(gg, -3.2, .24, 5.55, Math.PI, 2.4, M.cream);
  const guestTable = coffeeTable(gg, -3.2, .24, 4.25, 0);
  if (guestTable) registerInteractive(guestTable, { act: 'guestroom', label: 'بيئة 🌿' });
  wardrobe(gg, -2.05, .24, 5.9, Math.PI, 2.0, 2.7);
  painting(gg, -6.1, 2.65, 6.58, Math.PI, 1.9, 1.2, 160);
  chandelier(gg, -6.1, 3.65, 4.9, .75);
  rug(gg, 2.0, .28, 4.95, 5.4, 3.0, '#e4572e', '#f2c14e', '#3a7bd5');
  furn(gg, 'rugRectangle', -6.1, .3, 4.9, Math.PI / 2, 2.4, () => null);
  const playTable = CYL(gg, M.wood, .85, .85, .09, 1.0, .62, 4.9, { seg: 24 });
  if (playTable) { playTable.userData.modelSize = new THREE.Vector3(1.7, .7, 1.7); registerInteractive(playTable, { act: 'playroom', label: 'ارسم إيه 🖍️' }); }
  CYL(gg, M.woodDark, .1, .15, .58, 1.0, .32, 4.9);
  chair(gg, .05, .24, 4.9, Math.PI / 2, colorMat(0xf2c14e, .85));
  chair(gg, 1.95, .24, 4.9, -Math.PI / 2, M.blueFab);
  for (let i = 0; i < 14; i++)
    B(gg, colorMat(cols[i % 5], .7), .36, .36, .36, 3.9 + rnd(-.7, .7), .46 + (i > 9 ? .36 : 0), 5.5 + rnd(-.45, .45), { ry: rnd(0, 1) });
  SPH(gg, colorMat(0xe26a8a, .5), .36, 4.55, .62, 3.95);
  const tent2 = G(gg, -.35, .24, 5.85, .3);
  CONE(tent2, cachedTex('fabmat'+'#bcd9ea', () => cheapMat({ map: fabricTexture('#bcd9ea'), roughness: .95 })), .7, 1.16, 0, .58, 0, { seg: 4 });
  bookshelf(gg, 4.75, .24, 6.25, Math.PI, 1.8, 2.3);
  painting(gg, 2.0, 2.65, 6.58, Math.PI, 2.0, 1.25, 20);
  chandelier(gg, 2.0, 3.65, 4.95, .72);
  // غرفة غسيل نضيفة تحت السلّم: غسالة ومجفف Kenney وسلة وفوط مرتبة
  const l = G(root, 0, 0, 0);
  B(l, M.marble, 1.65, .07, 7.2, 9.85, .2, -.5);
  furn(l, 'washer', 10.05, .24, -1.5, -Math.PI / 2, 2.6,
    () => { B(l, M.white, 1.0, 1.25, 1.0, 10.05, .86, -1.5); },
    { act: 'washer', label: 'الغسالة 🫧', obj: 'washer' });
  furn(l, 'dryer', 10.05, .24, -0.3, -Math.PI / 2, 2.6,
    () => { B(l, M.white, 1.0, 1.25, 1.0, 10.05, .86, -0.3); },
    { act: 'washer', label: 'المجفف 🌬️', obj: 'dryer' });
  // كاونتر خشب فوقهم عليه فوط مطوية مرتبة وسلة صغيرة
  B(l, M.wood, 1.15, .07, 2.9, 10.05, 1.52, -0.9);
  for (let i = 0; i < 3; i++)
    B(l, cachedTex('fabmat' + ['#ffffff', '#bcd9ea', '#f6d8a8'][i],
      () => cheapMat({ map: fabricTexture(['#ffffff', '#bcd9ea', '#f6d8a8'][i]), roughness: 1 })),
      .62, .13, .48, 10.05, 1.62 + i * .14, -1.7);
  model(l, 'pottedPlant', 10.3, 1.56, -2.15, 0, .5);
  furn(l, 'rugRound', 9.85, .26, .35, 0, 2.6,
    () => { rug(l, 9.85, .26, .35, 1.5, 1.5, '#7fb2d9', '#ffffff', '#33526b'); });
  // سلة غسيل واحدة نضيفة جنب الباب وترابيزة جانبية
  CYL(l, colorMat(0xc9a876, .9), .36, .28, .58, 10.2, .53, 2.55, { seg: 14 });
  SPH(l, M.white, .3, 10.2, .86, 2.55, { sy: .55 });
  SPH(l, M.blueFab, .23, 10.32, .9, 2.65, { sy: .5 });
  furn(l, 'sideTableDrawers', 10.15, .24, 1.55, -Math.PI / 2, 2.2,
    () => { B(l, M.wood, .6, .8, 1.0, 10.15, .64, 1.55); });
  const lLan = wallLantern(l, 10.6, 3.05, -2.7, -Math.PI / 2, anim); lLan.scale.setScalar(.78);
  // سجادة ممر ملونة على أرضية الغسيل (مش أرضية بيج فاضية بعين الطفل)
  rug(l, 9.7, .25, -.7, 1.35, 4.6, '#2e7d86', '#f2d492', '#ffffff');
  // بطانة مائلة نضيفة تحت السلّم فوق الغسيل بدل بلاطات الدرجات الخام
  const soffit = B(l, M.ceiling, 1.95, .07, 3.7, 9.85, 2.52, -.5, { rx: -.365 });
  soffit.castShadow = false;
  B(l, M.wood, .09, .12, 3.7, 8.9, 2.48, -.5, { rx: -.365 }); // كمرة تشطيب خشب على الحافة
  return { parents, playUp, bath2, prayer, anasLayan, groundRooms: gg, laundry: l };
}

/* ============================ 7) الجنينة وحمام السباحة والنافورة ============================ */
function buildGarden(root, anim) {
  const g = G(root, 0, 0, 0);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(46, 36), M.grass);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.72;
  ground.receiveShadow = true; g.add(ground);
  // ممر حجر من البوابة للباب
  const pathG = G(g, 0, 0, 0);
  for (let i = 0; i < 13; i++) {
    const slab = CYL(pathG, M.stone, .56, .62, .11, Math.sin(i * 1.7) * .22, -.64, 11.15 + i * 1.18, { seg: 9 });
    slab.scale.z = .8;
  }
  registerInteractive(pathG, { act: 'outside', label: 'برّه البيت 🏡' });
  // ممر للحمام السباحة
  for (let i = 0; i < 7; i++)
    B(g, M.stone, 1.5, .13, 1.05, 4.6 + i * 1.75, -.63, 12.6 + Math.sin(i) * .3, { ry: rnd(-.08, .08) });
  // سور وبوابة
  const fence = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const fg = G(g, (x1 + x2) / 2, -.7, (z1 + z2) / 2, Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2);
    B(fg, M.stone, len, .55, .4, 0, .28, 0);
    const n = Math.floor(len / 1.7);
    for (let i = 0; i <= n; i++)
      B(fg, M.black, .045, 1.15, .045, -len / 2 + i * len / n, 1.08, 0);
    B(fg, M.black, len, .08, .08, 0, 1.72, 0);
    B(fg, M.black, len, .06, .06, 0, .95, 0);
  };
  fence(-19, 26, -2.6, 26); fence(2.6, 26, 19, 26);
  fence(-19, 26, -19, -12); fence(19, 4, 19, -12); // جهة حمام السباحة مفتوحة (سياج أخضر بدل سور أسود)
  B(g, M.stone, .5, .45, 19, 19.2, -.48, 15); // حد حجري قصير على حدود حمام السباحة
  for (let i = 0; i < 10; i++)
    SPH(g, colorMat([0xe26a8a, 0xf2c14e, 0xffffff][i % 3], .8), .13, 19.2, -.18, 7 + i * 1.8, { seg: 8 });
  fence(-19, -12, 19, -12);
  for (const s of [-1, 1]) { // أعمدة البوابة وفوانيسها
    B(g, M.stone, .95, 3.1, .95, s * 2.6, .85, 26);
    B(g, M.stoneDark, 1.25, .3, 1.25, s * 2.6, 2.55, 26);
    SPH(g, M.lampGlow, .3, s * 2.6, 3.05, 26, { cast: false });
    const gate = G(g, s * 2.15, -.7, 26, s * -.55);
    for (let i = 0; i < 5; i++) B(gate, M.black, .07, 2.0, .07, s * i * .42, 1.05, 0);
    B(gate, M.black, 1.85, .09, .09, s * .84, 1.95, 0);
    B(gate, M.black, 1.85, .09, .09, s * .84, .35, 0);
    CYL(gate, M.gold, .3, .3, .07, s * .84, 1.35, 0, { rx: Math.PI / 2, seg: 20 });
  }
  // شجر وسياج أخضر وورد
  const treeSpots = [[-15, 18, 1.25], [-16.5, 6, 1.05], [-14.5, -6, 1.3], [-8, -11, 1.1],
    [7, -11, 1.2], [15, -7, 1.05], [18.4, 7.5, .7], [-16, 24, .95], [13.5, -11, .9], [-13, 11, .85]];
  treeSpots.forEach(([x, z, s], i) => tree(g, x, z, s, i % 3 === 2));
  const gardenTree = tree(g, -12.6, 14.5, .7); // شجرة قريبة من ولد الجنينة: الدوسة عليها تفتح «أزواج»
  if (gardenTree) registerInteractive(gardenTree, { act: 'garden', label: 'أزواج 🌳' });
  tree(g, 11.2, 1.2, .45);
  for (let i = 0; i < 26; i++) { // شجيرات مقصوصة حوالين البيت
    const side = i % 2 ? 1 : -1;
    const x = side * rnd(12.2, 17.5), z = rnd(-10, 24);
    if (x > 11 && z > 6 && z < 22) continue; // سيب مكان حمام السباحة
    SPH(g, i % 2 ? M.leaf : M.leafLight, rnd(.55, .95), x, -.25, z, { sy: .78, seg: 12 });
  }
  for (const x of [-9.5, -6.5, -3.6, 3.6, 6.5, 9.5]) { // أحواض ورد تحت الواجهة
    B(g, M.stoneDark, 2.5, .5, .85, x, -.45, 8.35);
    SPH(g, M.leafLight, .62, x - .7, -.05, 8.35, { sy: .7, seg: 12 });
    SPH(g, M.leaf, .68, x + .15, 0, 8.35, { sy: .72, seg: 12 });
    SPH(g, M.leafLight, .58, x + .85, -.08, 8.35, { sy: .7, seg: 12 });
    for (let i = 0; i < 6; i++)
      SPH(g, colorMat([0xe26a8a, 0xf2c14e, 0xe4572e, 0xffffff][i % 4], .8),
        .1, x + rnd(-1.05, 1.05), rnd(.18, .42), 8.35 + rnd(-.3, .3), { seg: 8 });
  }
  // لمبات ممر
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const lx = s * 2.1, lz = 12.5 + i * 3.4;
    CYL(g, M.black, .05, .07, 1.05, lx, -.18, lz);
    SPH(g, M.lampGlow, .16, lx, .48, lz, { cast: false, seg: 12 });
    CONE(g, M.black, .26, .22, lx, .72, lz, { seg: 10 });
  }
  // مرجيحة وبيت لعب صغير
  const swing = G(g, -13.5, -.7, 20.5, .5);
  for (const s of [-1, 1]) {
    CYL(swing, M.woodDark, .07, .07, 2.9, s * 1.55, 1.45, -.55, { rx: .32 });
    CYL(swing, M.woodDark, .07, .07, 2.9, s * 1.55, 1.45, .55, { rx: -.32 });
  }
  CYL(swing, M.woodDark, .07, .07, 3.5, 0, 2.82, 0, { rz: Math.PI / 2 });
  const seat = G(swing, -.75, 2.82, 0);
  for (const s of [-1, 1]) CYL(seat, M.chrome, .022, .022, 1.7, s * .34, -.85, 0);
  B(seat, M.wood, .85, .08, .42, 0, -1.72, 0);
  anim.swing = seat;
  const seat2 = G(swing, .85, 2.82, 0);
  for (const s of [-1, 1]) CYL(seat2, M.chrome, .022, .022, 1.7, s * .34, -.85, 0);
  B(seat2, colorMat(0xe4572e, .6), .85, .08, .42, 0, -1.72, 0);
  anim.swing2 = seat2;

  /* ---- حمام السباحة (إعادة تصميم الجولة التاسعة) ---- */
  const pool = G(g, 16.2, 0, 14.5, 0);
  // سطح خشب دافئ واسع حوالين المياه + إطار حجر هادي
  const deckMat = cheapMat({ map: stoneTexture(), color: 0xcbb493, roughness: .85 });
  B(pool, deckMat, 13.4, .42, 10.8, 0, -.52, 0);
  B(pool, M.stone, 11.2, .3, 8.4, 0, -.36, 0);
  // قاع الحمام: بلاط فيروزي هادي تحت مياه شفافة
  const poolFloorTex = canvasTex(256, (gg, ss) => {
    gg.fillStyle = '#7fc9dc'; gg.fillRect(0, 0, ss, ss);
    gg.strokeStyle = 'rgba(255,255,255,.35)'; gg.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      gg.beginPath(); gg.moveTo(i * 32, 0); gg.lineTo(i * 32, ss); gg.stroke();
      gg.beginPath(); gg.moveTo(0, i * 32); gg.lineTo(ss, i * 32); gg.stroke();
    }
  }, 5, 4);
  B(pool, cheapMat({ map: poolFloorTex, roughness: .35 }), 9.4, .5, 6.4, 0, -.55, 0);
  // جدران داخلية فاتحة
  const innerMat = colorMat(0xbfe3ee, .4);
  B(pool, innerMat, 9.4, .55, .18, 0, -.32, -3.12, { cast: false });
  B(pool, innerMat, 9.4, .55, .18, 0, -.32, 3.12, { cast: false });
  B(pool, innerMat, .18, .55, 6.4, -4.62, -.32, 0, { cast: false });
  B(pool, innerMat, .18, .55, 6.4, 4.62, -.32, 0, { cast: false });
  // سطح المياه: شفاف لامع بموجات ناعمة (بيتحرك في حلقة الرسم)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(9.25, 6.25, 28, 19), M.poolWater);
  water.rotation.x = -Math.PI / 2; water.position.y = -.12; // سطح المية تحت حرف الحجر بـ١٠سم — كان أعلى من الحرف فكان باين إن يوسف واقف جوّه المية
  water.receiveShadow = true; pool.add(water); anim.poolWater = water;
  // رغوة خفيفة على الحواف
  const foamMat = cheapMat({ color: 0xffffff, transparent: true, opacity: .5, roughness: .6 });
  for (const [w, d, x, z] of [[9.3, .16, 0, -3.05], [9.3, .16, 0, 3.05], [.16, 6.2, -4.56, 0], [.16, 6.2, 4.56, 0]])
    B(pool, foamMat, w, .03, d, x, -.105, z, { cast: false });
  // حافة حجر فاتحة هادية (بدل الفسيفساء الصارخة) + خط فيروزي رفيع
  const copingMat = cheapMat({ map: marbleTexture(), color: 0xe8e0d0, roughness: .45 });
  B(pool, copingMat, 10.1, .16, .55, 0, -.16, -3.48, { cast: false });
  B(pool, copingMat, 10.1, .16, .55, 0, -.16, 3.48, { cast: false });
  B(pool, copingMat, .55, .16, 6.5, -4.9, -.16, 0, { cast: false });
  B(pool, copingMat, .55, .16, 6.5, 4.9, -.16, 0, { cast: false });
  const trimMat = colorMat(0x2a9dc4, .3);
  B(pool, trimMat, 9.6, .05, .12, 0, -.1, -3.24, { cast: false });
  B(pool, trimMat, 9.6, .05, .12, 0, -.1, 3.24, { cast: false });
  // درجات نزول مدمجة في الركن + إضاءة تحت المياه (بتولع بالليل)
  for (let i = 0; i < 3; i++)
    B(pool, innerMat, 1.7 - i * .35, .16, .62, -3.75 + i * .18, -.22 - i * .17, 2.72 - i * .3, { cast: false });
  anim.poolGlow = new THREE.Mesh(new THREE.CircleGeometry(.34, 20),
    cheapMat({ color: 0xbdf1ff, emissive: 0x35c8ee, emissiveIntensity: .25, roughness: .3 }));
  for (const gx of [-2.8, 0, 2.8]) {
    const disc = anim.poolGlow.clone();
    disc.rotation.x = -Math.PI / 2; disc.position.set(gx, -.28, -2.95); pool.add(disc);
  }
  // سلّم معدني نضيف بمقابض منحنية
  for (const sz of [-1, 1]) {
    CYL(pool, M.chrome, .035, .035, 1.05, 4.35, .28, sz * .4);
    const bend = new THREE.Mesh(new THREE.TorusGeometry(.34, .035, 8, 14, Math.PI / 2), M.chrome);
    bend.position.set(4.02, .8, sz * .4); bend.rotation.y = Math.PI / 2; bend.castShadow = true; pool.add(bend);
    CYL(pool, M.chrome, .035, .035, .75, 3.68, .43, sz * .4);
  }
  for (let i = 0; i < 3; i++)
    CYL(pool, M.chrome, .028, .028, .8, 3.68, .05 + i * .3, 0, { rx: Math.PI / 2 });
  // كراسي استلقاء مصممة: إطار خشب بشرائح + مخدة كريمي + مسند مائل + مخدة صغيرة
  const cushionMat = cachedTex('fabmat'+'#f4ead6', () => cheapMat({ map: fabricTexture('#f4ead6'), roughness: .95 }));
  const towelMat = cachedTex('fabmat'+'#3fa7c4', () => cheapMat({ map: fabricTexture('#3fa7c4'), roughness: .95 }));
  const loungerAt = (x, z, ry, towel) => {
    const L = G(pool, x, -.3, z, ry);
    for (const [lx, lz] of [[-.36, -.85], [.36, -.85], [-.36, .85], [.36, .85]])
      B(L, M.woodDark, .09, .34, .09, lx, .17, lz);
    B(L, M.wood, .86, .09, 2.05, 0, .38, 0);                       // قاعدة الإطار
    for (let i = 0; i < 5; i++) B(L, M.woodDark, .8, .04, .16, 0, .44, -.75 + i * .38); // شرائح
    B(L, cushionMat, .74, .13, 1.3, 0, .5, .34);                    // مخدة الجسم
    const back = B(L, cushionMat, .74, .13, .95, 0, .78, -.72, { rx: -.72 }); // مسند مائل
    B(L, towelMat, .5, .09, .34, 0, .98, -.92, { rx: -.72 });       // مخدة راس فيروزية
    if (towel) B(L, towelMat, .6, .05, .8, 0, .59, .55);            // فوطة
    return L;
  };
  // الكراسي على الحافة البعيدة (شمال) وشها للمياه والكاميرا — مش سدّة المشهد
  loungerAt(-3.1, -4.55, 0, true);
  registerInteractive(loungerAt(-.9, -4.55, 0, false), { act: 'pool', label: 'المية 💧' });
  loungerAt(1.3, -4.55, 0, true);
  // ترابيزة جانبية بمشروبات بين الكراسي
  CYL(pool, M.woodDark, .3, .24, .5, -.0, -.05, -4.55, { seg: 14 });
  CYL(pool, colorMat(0xf2a541, .4), .07, .055, .2, -.1, .3, -4.5, { seg: 10 });
  CYL(pool, colorMat(0xe26a8a, .4), .07, .055, .2, .12, .3, -4.62, { seg: 10 });
  // شمسية صغيرة مخططة فيروزية/بيضاء ورا الكراسي — ما تسدش المشهد
  const stripeTex = canvasTex(256, (gg, ss) => {
    for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? '#f6efe0' : '#2f9db8'; gg.fillRect(i * 32, 0, 32, ss); }
  }, 2, 1);
  const umb = G(pool, .15, -.3, -4.95); umb.rotation.z = .07;
  CYL(umb, M.woodDark, .04, .05, 2.5, 0, 1.25, 0);
  CYL(umb, M.stoneDark, .3, .36, .22, 0, .11, 0, { seg: 14 });
  CONE(umb, cheapMat({ map: stripeTex, roughness: .9, side: THREE.DoubleSide }),
    1.25, .48, 0, 2.62, 0, { seg: 12 });
  SPH(umb, M.woodDark, .07, 0, 2.92, 0, { seg: 10 });

  // عوامة ملونة عائمة + كورة شاطئ
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.42, .16, 12, 26),
    cheapMat({ map: stripeTex, roughness: .5 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(2.1, .1, 1.15); ring.castShadow = true;
  pool.add(ring); anim.poolRing = ring;
  SPH(pool, colorMat(0xf2c14e, .45), .3, -5.6, .0, 3.9, { seg: 16 });
  SPH(pool, colorMat(0xe4572e, .45), .22, -5.05, -.08, 4.35, { seg: 16 });
  // أصص نباتات حوالين السطح الخشبي
  for (const [px, pz, ps] of [[-6.1, -4.6, 1.0], [6.1, -4.6, .9], [-6.1, 4.6, .9], [6.1, 4.6, 1.05], [5.9, 0, .8]]) {
    CYL(pool, colorMat(0xb0653f, .85), .34 * ps, .26 * ps, .55 * ps, px, -.05, pz, { seg: 14 });
    SPH(pool, M.leaf, .5 * ps, px, .5 * ps, pz, { sy: .9, seg: 12 });
    SPH(pool, M.leafLight, .36 * ps, px + .3 * ps, .72 * ps, pz + .12, { seg: 12 });
    SPH(pool, M.leafLight, .3 * ps, px - .32 * ps, .66 * ps, pz - .1, { seg: 12 });
  }
  // حاجز زجاجي قصير فخم على الجهة البعيدة بس (مش سجن، ومش قدام الكاميرا)
  const railGlass = cheapMat({ color: 0xcfeef6, transparent: true, opacity: .28,
    roughness: .06, metalness: 0, side: THREE.DoubleSide });
  B(pool, railGlass, 12.6, .85, .05, 0, .15, -5.32, { cast: false });
  CYL(pool, M.chrome, .035, .035, 12.6, 0, .6, -5.32, { rz: Math.PI / 2 });
  for (let i = 0; i < 7; i++) CYL(pool, M.chrome, .03, .03, .9, -6 + i * 2, .15, -5.32);
  // (السلّم الخارجي بدعاماته اتشال نهائيًا في الجولة 12 — التراس من جوه البيت بس)
  // شجيرات Kenney مقصوصة حوالين البيت بدل كرات خضرا
  for (const [bx, bz, bs] of [[-12.3, 9.5, 2.6], [12.3, 9.5, 2.6], [-12.3, -3, 2.2],
      [12.3, -3, 2.2], [-6, 11.8, 2.0], [6, 11.8, 2.0], [-13.5, 15, 2.4], [11.5, 21.5, 2.4]])
    furn(g, 'plant_bush', bx, -.72, bz, rnd(0, 3), bs,
      () => { SPH(g, M.leaf, .7, bx, -.25, bz, { sy: .78, seg: 12 }); });
  // نافورة صغيرة جنب الحمام
  const fountain = G(g, -9.5, -.7, 17.5);
  registerInteractive(fountain, { act: 'gardenq', label: 'الجنينة 🌳' });
  CYL(fountain, M.stone, 1.85, 2.05, .75, 0, .38, 0, { seg: 24 });
  CYL(fountain, M.stoneDark, 1.95, 1.95, .18, 0, .8, 0, { seg: 24 });
  const fWater = CYL(fountain, M.water, 1.68, 1.68, .08, 0, .93, 0, { seg: 24, cast: false });
  anim.waters.push(fWater);
  CYL(fountain, M.stone, .24, .36, 1.25, 0, 1.35, 0, { seg: 14 });
  CYL(fountain, M.stone, .95, .6, .3, 0, 2.05, 0, { seg: 20 });
  CYL(fountain, M.stone, .13, .2, .7, 0, 2.5, 0, { seg: 12 });
  SPH(fountain, M.gold, .2, 0, 2.98, 0);
  anim.fountainJets = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const jet = CYL(fountain, cheapMat({ color: 0xbfefff, transparent: true,
      opacity: .55, roughness: .1 }), .028, .05, 1.15,
      Math.cos(a) * .62, 2.45, Math.sin(a) * .62, { seg: 6, cast: false });
    jet.rotation.z = Math.cos(a) * .62; jet.rotation.x = -Math.sin(a) * .62;
    anim.fountainJets.push(jet);
  }
  // برجولة جنينة بكراسي
  const perg = G(g, -14.5, -.7, 1.5, .25);
  for (const [dx, dz] of [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]])
    B(perg, M.woodDark, .2, 3.0, .2, dx, 1.5, dz);
  for (let i = 0; i < 8; i++) B(perg, M.wood, .16, .14, 3.9, -2.2 + i * .63, 3.1, 0);
  sofa(perg, 0, 0, .9, Math.PI, 2.8, M.cream);
  coffeeTable(perg, 0, 0, -.35, 0);
  plant(perg, -2.5, 0, -1.8, 1.0); plant(perg, 2.5, 0, -1.8, .9, 0x33526b);
  return g;
}

/* ============================ 8) الشخصيات ============================
   سجلّ الشخصيات: كل شخصية تعريف واحد هنا (الاسم، الأوضة، المكان، الألوان).
   لما محمود يبعت شخصياته: حط ملفها (صورة sprite أو موديل GLB) وغيّر
   type إلى 'sprite' أو 'model' وحط src — من غير ما تلمس باقي الكود.
   أي شخصية لازم ترجع مجموعة فيها userData: { armL, armR, bird, eyes }
   عشان أنيميشن التلويح والترميش يشتغل عليها زي الحالية بالظبط. */
export const CHARACTERS = [
  // الشخصيات الحقيقية: موديلات GLB بمقاساتها بالمتر (وحدة البيت = نص متر)
  { id: 'boy', name: 'يوسف', type: 'model', src: './fam/boy.glb' + V, units: 2.02, hero: true, child: true },
  { id: 'mother', name: 'ماما', type: 'model', src: './fam/mother.glb' + V, units: 3.24, adult: true,
    dress: true, hijab: 0x7fb2a8, shirt: 0x2e8f86,
    x: -5.9, y: 4.42, z: 1.3, ry: 2.0, rooms: ['parents'], wanderR: .8 },
  { id: 'father', name: 'بابا', type: 'model', src: './fam/father.glb' + V, units: 3.56, adult: true,
    beard: true, shirt: 0x3f6fb5,
    x: -4.5, y: 4.42, z: .5, ry: 2.4, rooms: ['parents'], wanderR: .8 },
  { id: 'sister', name: 'ليان', type: 'model', src: './fam/girl.glb' + V, units: 1.92, child: true,
    dress: true, hijab: 0xf2b8c6, shirt: 0xe56aa0,
    x: 7.7, y: 4.42, z: 2.9, ry: 3.0, rooms: ['play'] },
  { id: 'anas', name: 'أنس', type: 'model', src: './fam/boy.glb' + V, units: 1.96, child: true,
    cap: 0x2e8f86, shirt: 0x2e9e8f,
    x: 7.2, y: 4.42, z: -2.6, ry: 2.9, rooms: ['guest'] },
  { id: 'grandpa', name: 'الجد', type: 'model', src: './models/grandpa.glb' + V, units: 3.24, adult: true,
    beard: true, shirt: 0x8a6a4a, hair: 0xd8d8d8,
    x: -6.4, y: .26, z: 4.6, ry: 2.2, rooms: ['guestRoom'] },
  { id: 'grandma', name: 'الجدة', type: 'model', src: './models/grandma.glb' + V, units: 3.00, adult: true,
    dress: true, hijab: 0xb8a8d8, shirt: 0x7a6ab5, hair: 0xd8d8d8,
    x: -5.55, y: .26, z: 5.05, ry: 2.5, rooms: ['guestRoom'] },
  { id: 'rabbit', name: 'الأرنب', type: 'model', src: './models/rabbit.glb' + V, units: 0.80,
    x: -9.35, y: 4.42, z: 1.35, ry: 2.6, rooms: ['bedroom'], wanderR: .55 },
];
/* حوار العيلة: كل زوج بيتكلم سطرين-تلاتة، وفي كل واحد قيمة صغيرة.
   who: مفتاح الشخصية. النص بصيغة الطفل المصرية، قصير عشان الأربع سنين يتابع. */
const FAM_NAME = { mother: 'ماما', father: 'بابا', sister: 'ليان', grandpa: 'الجد', grandma: 'الجدة', boy: 'يوسف', anas: 'أنس' };
/* صوت كل فرد: مقطع واحد بس في نفس الوقت (playVoice بيقطع اللي قبله) */
const FAM_VOICE = { mother: 'fam_mother_1', father: 'fam_father_1', sister: 'fam_sister_1', anas: 'fam_anas_1' };
const FAM_TALK = {
  father: [
    { who: 'father', text: 'يوسف رتّب أوضته النهاردة لوحده، أنا فخور بيه.' },
    { who: 'mother', text: 'برافو يا يوسف! اللي يخلّي مكانه نضيف يبقى كبير.' },
    { who: 'father', text: 'وأنا هساعدك في الفطار بكره الصبح.' },
  ],
  mother: [
    { who: 'mother', text: 'إحنا هنرتّب السفرة سوا، كل واحد يشيل طبقه.' },
    { who: 'father', text: 'ماشي، وأنا أشيل الكوبايات.' },
    { who: 'mother', text: 'شوفت يا يوسف؟ اللي بيساعد أهله ربنا بيحبه.' },
  ],
  sister: [
    { who: 'sister', text: 'أنس، ممكن نلعب سوا بالعربية؟' },
    { who: 'boy', text: 'أيوه، بس ناخد دور بعض.' },
    { who: 'sister', text: 'ماشي، أنا الأول وإنت التاني. الدور بالعدل.' },
  ],
  grandpa: [
    { who: 'grandpa', text: 'النهاردة ساعدت ولد صغير في الشارع.' },
    { who: 'grandma', text: 'ربنا بيحب اللي يساعد. إيدك الخير ما تتعبش أبدًا.' },
    { who: 'grandpa', text: 'تعالى يا يوسف، الحكاية الجاية عن الأمانة.' },
  ],
  anas: [
    { who: 'anas', text: 'يوسف! تعالى نرتّب أوضتي سوا وبعدين نلعب.' },
    { who: 'boy', text: 'ماشي يا أنس، الترتيب الأول وبعدين اللعب.' },
  ],
  grandma: [
    { who: 'grandma', text: 'خُد حتة حلوى يا يوسف، بس قول الحمد لله الأول.' },
    { who: 'grandpa', text: 'وقول شكرًا لجدة، الكلمة الحلوة بترجّع الحب.' },
  ],
};
/* بناء شخصية من تعريفها: procedural (الحالية) أو sprite (صورة) أو model (GLB).
   الصورة/الموديل بيتحمّلوا في الخلفية ولو فشلوا الشخصية الإجرائية بتفضل. */
const charModels = new Map();   // id -> مشهد GLB محمّل مقدمًا
const CHAR_QUEUE = [];          // شخصيات مستنية التحميل بعد الجهوزية
/* تركيب موديل بمقاسه الحقيقي:
   units = طول الشخصية بوحدات البيت (نص متر للوحدة).
   parent = مقاس الأب اللي الشخصية هتتحط جواه (world متوسّع 1.52×1.2×1.52)،
   outer = أي تكبير برّه الشخصية (الولد البطل مثلًا)، فبنقسم عليهم عشان
   الطول النهائي يطلع بالظبط وبعرض ما يتشوّهش. */
function fitCharacterModel(o, def, parent, outer) {
  const box = new THREE.Box3().setFromObject(o);
  const h = Math.max(.001, box.max.y - box.min.y);
  const H = def.units || 2.4;
  const py = h * (parent.y || 1) * (outer || 1);
  const pxz = h * (parent.x || 1) * (outer || 1);
  o.scale.set(H / pxz, H / py, H / pxz);
  o.position.set(0, -box.min.y * (H / py), 0);
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return o;
}
let visitorG = null;          // الزائر برّه الباب
function buildCharacter(root, def, parentScale = { x: 1, y: 1, z: 1 }, outerScale = 1) {
  const g = buildYoussef(root, def);
  /* الإجرائي: طوله النهائي متناسب مع وحداته مقارنة بالبطل، من غير تمديد العالم */
  if (def.units && !def.hero) {
    const target = def.units * .826;
    const base = def.child ? 2.25 : 2.32;
    g.scale.set(target / base / 1.52, target / base / 1.2, target / base / 1.52);
  }
  if (def.type === 'sprite' && def.src) {
    new THREE.TextureLoader().load(def.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.scale.set(1.5, 2.3, 1); sp.position.y = 1.15; g.add(sp);
      g.children.forEach(c => { if (c !== sp) c.visible = false; });
    }, undefined, () => { /* الصورة فشلت: الإجرائية تفضل باينة */ });
  } else if (def.type === 'model' && def.src) {
    const mount = (src) => {
      g.scale.setScalar(1); // الموديل الحقيقي مقاسه محسوب في fitCharacterModel
      const rigged = !!(def.src && def.src.indexOf('/fam/') >= 0);
      const o = rigged ? skelClone(src) : src.clone(true);
      fitCharacterModel(o, def, parentScale, outerScale);
      /* خامات الشخصيات Lambert خفيفة زي العفش (كانت Standard تقيلة) */
      o.traverse((m) => { if (m.isMesh && m.material && m.material.isMeshStandardMaterial) {
        const mm = m.material;
        m.material = new THREE.MeshLambertMaterial({ color: mm.color ? mm.color.clone() : 0xffffff,
          map: mm.map || null, transparent: !!mm.transparent, opacity: mm.opacity ?? 1,
          alphaTest: mm.alphaTest || 0, side: mm.side });
        m.material.name = mm.name || '';
      } });
      /* نِسب طفل على الموديل نفسه: راس أكبر ورجلين وجذع ودراعات أقصر —
         الموديلات أصلها كبار، وتصغيرها بس بيخليهم كبار صغيرين مش أطفال */
      if (def.child) {
        o.traverse((b) => {
          if (!b.isBone) return;
          const nm = (b.name || '').toLowerCase();
          if (nm.indexOf('head') >= 0) b.scale.multiplyScalar(1.48);
          else if (nm.indexOf('neck') >= 0) b.scale.multiplyScalar(1.16);
          else if (nm.indexOf('thigh') >= 0 || nm.indexOf('calf') >= 0 || nm.indexOf('shin') >= 0) b.scale.y *= .76;
          else if (nm.indexOf('spine') >= 0) b.scale.y *= .86;
          else if (nm.indexOf('pelvis') >= 0) { b.scale.x *= .9; b.scale.z *= .9; }
          else if (nm.indexOf('upperarm') >= 0 || nm.indexOf('forearm') >= 0 || nm.indexOf('clavicle') >= 0) b.scale.multiplyScalar(.8);
        });
        o.position.y -= (def.units || 2.3) * .085; // تعويض تقصير الرجلين عشان الرجل تلمس الأرض
      }
      g.add(o);
      /* مقاس نهائي بالقياس على العالم الحقيقي: قياس الـbbox قبل التركيب
         كان بيطلع أصغر من الحقيقي (الكبار +٢٠٪، الأطفال +٩٥٪، الأرنب
         ٤ أضعاف). بنقيس بعد التركيب والعظام ونظبط لحد الطول المطلوب
         بالظبط، والرجل على أصل المجموعة. يوسف البطل مستثنى (حركته
         محسوبة على إزاحة رجله الحالية). */
      if (def.id !== 'boy' && def.units) {
        const fitWorld = (tries) => {
          try {
            let root = g; while (root.parent) root = root.parent;
            if (!root.isScene && tries > 0) { setTimeout(() => fitWorld(tries - 1), 300); return; }
            g.updateWorldMatrix(true, true);
            const bb = new THREE.Box3().setFromObject(o);
            const h = bb.max.y - bb.min.y;
            if (!(h > .01) || !isFinite(h)) return;
            const f = def.units / h;
            if (Math.abs(f - 1) > .01) {
              o.scale.multiplyScalar(f);
              g.updateWorldMatrix(true, true);
              const bb2 = new THREE.Box3().setFromObject(o);
              const gw = new THREE.Vector3(); g.getWorldPosition(gw);
              const parentY = (parentScale && parentScale.y) || 1;
              o.position.y += (gw.y - bb2.min.y) / parentY;
              g.userData.modelH = bb2.max.y - bb2.min.y;
            } else g.userData.modelH = h;
            if (tries > 0 && Math.abs(f - 1) > .03)
              requestAnimationFrame(() => fitWorld(tries - 1));
            else if (typeof window !== 'undefined' && window.__fixFamilyFeet)
              setTimeout(() => { try { window.__fixFamilyFeet(); } catch (e) {} }, 350);
          } catch (e) {}
        };
        requestAnimationFrame(() => requestAnimationFrame(() => fitWorld(24)));
      }
      /* ماما كانت بتظهر بلوك أبيض لحظة التحميل: الموديل ما يبانش غير لما خاماته تخلص */
      o.visible = false;
      try { renderer.compile(scene, camera); } catch (e) {}
      requestAnimationFrame(() => requestAnimationFrame(() => { o.visible = true; }));
      g.userData.modelObj = o;
      g.userData.rigSex = (def.id === 'mother' || def.id === 'sister') ? 'female' : 'male';
      if (rigged) {
        try {
          g.userData.rig = attachRig(o, { sex: (def.id === 'mother' || def.id === 'sister') ? 'female' : 'male', clip: 'idle' });
        } catch (e) { if (typeof window !== 'undefined') window.__rigErr = String(e && e.message || e); }
      }
      if (def.id !== 'boy') { g.userData.familyId = def.id; g.userData.familyName = def.name; }
      if (typeof window !== 'undefined') { (window.__mountLog = window.__mountLog || []).push({ id: def.id, rigged, famRig: !!window.__famRig, got: !!(g.userData && g.userData.rig) }); }
      // العصفور الأصفر بيفضل ظاهر مع الموديل: الموديل بيخفي الأجزاء الإجرائية كلها
      // فكان العصفور بيختفي أول ما boy.glb يتحمّل. بنستثنيه من الإخفاء.
      const keepBird = g.userData && g.userData.bird;
      g.children.forEach(c => { if (c !== o && c !== keepBird) c.visible = false; });
      g.userData.isModel = true;
      g.userData.modelH = def.units;
      return o;
    };
    const cached = charModels.get(def.id);
    if (cached) mount(cached);
    else CHAR_QUEUE.push({ def, mount });   // بيتحمّل بعد ما البيت يبقى قابل للعب
  }
  return g;
}

/* مراية بإطار: القرص الرمادي الكبير من غير إطار كان بيقرأ «جليتش» على البعد
   (شكوى محمود). بنصغّر القطر وبنحط وراه إطار نحاسي عشان تتقرأ مراية. */
function framedMirror(g, x, y, z, r, rot) {
  const back = CYL(g, M.brass, r + .09, r + .09, .04, x, y, z, Object.assign({ seg: 26 }, rot));
  const glass = CYL(g, M.mirror, r, r, .05, x, y, z, Object.assign({ seg: 26 }, rot));
  const off = rot && rot.rx ? [0, 0, -.045] : [-.045, 0, 0];
  back.position.x += off[0]; back.position.z += off[2];
  glass.position.x += off[0]; glass.position.z += off[2];
  return glass;
}
/* ============================ يوسف والسما ============================ */
function buildYoussef(root, opts = {}) {
  const g = G(root, opts.x ?? -6.2, opts.y ?? .24, opts.z ?? 2.9, opts.ry ?? .5);
  const skin = colorMat(opts.skin || 0xf2b98a, .65);
  const hoodie = colorMat(opts.shirt || 0xf2704d, .85);
  const pants = colorMat(opts.pants || 0x33526b, .85);
  const hair = colorMat(opts.hair || 0x3a2a1c, .9);
  if (opts.scale) g.scale.setScalar(opts.scale);
  else if (opts.adult || opts.child) g.scale.setScalar(1); // المقاس النهائي في buildCharacter
  /* نِسب: الطفل راسه كبيرة (قريب من ربع طوله) ورجليه وجذعه قصيرين وكتافه ضيقة،
     والكبير راسه أصغر نسبيًا وجسمه أطول وأعرض */
  const P = opts.child
    ? { legH: .5, legY: .3, legX: .15, bodyR: .33, bodyH: .68, bodyY: .94, starY: 1.04,
        armX: .36, armY: 1.2, headR: .47, headY: 1.78, eyeR: .098, pupilR: .052, cheekR: .11 }
    : opts.adult
    ? { legH: .74, legY: .42, legX: .18, bodyR: .39, bodyH: .86, bodyY: 1.08, starY: 1.18,
        armX: .45, armY: 1.4, headR: .37, headY: 1.94, eyeR: .075, pupilR: .04, cheekR: .07 }
    : { legH: .62, legY: .36, legX: .17, bodyR: .36, bodyH: .78, bodyY: 1.02, starY: 1.12,
        armX: .4, armY: 1.32, headR: .42, headY: 1.86, eyeR: .085, pupilR: .045, cheekR: .09 };
  // رجلين وحذاء
  for (const s of [-1, 1]) {
    CYL(g, pants, .13, .15, P.legH, s * P.legX, P.legY, 0);
    B(g, colorMat(0xe4572e, .55), .26, .15, .46, s * P.legX, .07, .07);
    B(g, M.white, .27, .06, .47, s * P.legX, .03, .07);
  }
  // جسم الهودي ونجمة على الصدر (أو فستان لماما وليان)
  if (opts.dress) {
    const skirt = CONE(g, hoodie, .52, 1.05, 0, .72, 0, { seg: 20 });
    skirt.scale.z = .85;
  }
  const body = CYL(g, hoodie, P.bodyR, P.bodyR + .08, P.bodyH, 0, P.bodyY, 0, { seg: 20 });
  body.scale.z = .82;
  const star = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .05, 5),
    cheapMat({ color: 0xf2c14e, emissive: 0xa87800, emissiveIntensity: .35, roughness: .5 }));
  star.rotation.x = Math.PI / 2; star.position.set(0, P.starY, P.bodyR); g.add(star);
  // دراعات
  const armL = G(g, -P.armX, P.armY, 0); const armR = G(g, P.armX, P.armY, 0);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    CYL(arm, hoodie, .11, .13, .58, s * .1, -.28, 0, { rz: s * .28 });
    SPH(arm, skin, .12, s * .2, -.6, 0);
  }
  // راس وشعر وملامح
  SPH(g, skin, P.headR, 0, P.headY, 0, { sy: .96 });
  const hairCap = SPH(g, hair, P.headR * 1.06, 0, P.headY + P.headR * .26, -.05, { sy: .82 });
  hairCap.scale.z = .96;
  const tuft = SPH(g, hair, P.headR * .48, .18, P.headY + P.headR * .9, .18, { sy: .6 });
  if (opts.hijab) { hairCap.visible = false; tuft.visible = false; } // الشعر ما يبانش من تحت الحجاب
  const eyes = [];
  for (const s of [-1, 1]) {
    eyes.push(SPH(g, M.white, P.eyeR, s * P.headR * .38, P.headY + .04, P.headR * .9, { cast: false }));
    eyes.push(SPH(g, M.black, P.pupilR, s * P.headR * .38, P.headY + .04, P.headR * 1.08, { cast: false }));
    SPH(g, colorMat(0xf6a08a, .8), P.cheekR, s * P.headR * .66, P.headY - P.headR * .3, P.headR * .78,
      { cast: false, sx: 1, sy: .7, sz: .4 });
    SPH(g, skin, .09, s * P.headR, P.headY, 0);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.09, .017, 8, 18, Math.PI),
    colorMat(0x8a4a34, .7));
  smile.position.set(0, P.headY - P.headR * .4, P.headR * .97); smile.rotation.z = Math.PI; g.add(smile);
  if (opts.hijab) { // حجاب ماما بلون هادي حوالين الوش
    const hj = SPH(g, colorMat(opts.hijab, .9), P.headR * 1.18, 0, P.headY + .06, -.1, { sy: 1.08 });
    hj.scale.z = .95;
    CYL(g, colorMat(opts.hijab, .9), P.headR * .95, P.headR * 1.22, .55, 0, P.headY - P.headR * 1.05, -.05, { seg: 16 });
  }
  if (opts.beard) SPH(g, hair, P.headR * .72, 0, P.headY - P.headR * .68, P.headR * .52, { sy: .8, sz: .7 });
  if (opts.cap) { // كاب أنس
    const cap = SPH(g, colorMat(opts.cap, .8), P.headR * 1.1, 0, P.headY + P.headR * .52, -.02, { sy: .55 });
    B(g, colorMat(opts.cap, .8), .55, .06, .34, 0, P.headY + P.headR * .38, P.headR * 1.14);
  }
  if (opts.bow) for (const s of [-1, 1]) // فيونكة ليان
    SPH(g, colorMat(0xe26a8a, .7), .13, .3 + s * .13, P.headY + P.headR * 1.1, .18, { sx: 1.3, sy: .7 });
  // عصفور أصفر على كتفه (يوسف بس)
  const bird = G(g, P.armX + .14, P.armY + .3, .1);
  if (!opts.bird) bird.visible = false;
  const birdMat = colorMat(0xffd23f, .7);
  SPH(bird, birdMat, .17, 0, .12, 0, { sy: .92 });
  SPH(bird, birdMat, .13, .05, .32, .03);
  CONE(bird, colorMat(0xf28c28, .6), .06, .14, .2, .3, .05, { rz: -Math.PI / 2 });
  SPH(bird, M.black, .032, .13, .37, .12, { cast: false });
  SPH(bird, birdMat, .11, -.1, .16, .13, { sx: 1.2, sy: .55, sz: .35 });
  g.userData = { armL, armR, bird, eyes };
  return g;
}
function buildButterflies(root, anim) {
  anim.butterflies = [];
  const cols = [0xe26a8a, 0xf2c14e, 0x7fb2d9];
  for (let i = 0; i < 3; i++) {
    const g = G(root, -8 + i * 7, 1.6, 15 + i * 2.5);
    const wl = B(g, colorMat(cols[i], .7), .34, .03, .26, -.18, 0, 0, { cast: false });
    const wr = B(g, colorMat(cols[i], .7), .34, .03, .26, .18, 0, 0, { cast: false });
    CYL(g, M.black, .035, .035, .3, 0, 0, 0, { rx: Math.PI / 2, cast: false });
    /* أول فريم قبل الأنيميشن: الفراشة طايرة بجناحين مفتوحين، مش مرمية على العشب.
       (كانت بتفضل نايمة على الأرض على وضع «سريع» لأن الحركة كانت مربوطة بالجودة) */
    g.position.set(-8 + i * 7, 1.62, 15 + i * 2.5);
    wl.rotation.z = .45; wr.rotation.z = -.45;
    g.userData.butterfly = true;
    anim.butterflies.push({ g, wl, wr, phase: i * 2.1, cx: -8 + i * 7, cz: 15 + i * 2.5 });
  }
}
function buildSky(root, anim) {
  const sky = G(root, 0, 0, 0);
  anim.clouds = [];
  for (let i = 0; i < 9; i++) {
    const cloud = G(sky, rnd(-46, 46), rnd(27, 38), rnd(-44, 18));
    const cm = cheapMat({ color: 0xffffff, roughness: 1, transparent: true, opacity: .34, emissive: 0x8899aa, emissiveIntensity: .12 });
    for (let j = 0; j < 5; j++)
      SPH(cloud, cm, rnd(1.1, 2.0), j * 1.45 - 2.8, rnd(-.3, .4), rnd(-.7, .7),
        { sy: .55, cast: false, seg: 12 });
    anim.clouds.push(cloud);
  }
  // شمس وقمر ونجوم (بيظهروا حسب نهار/ليل)
  anim.sunBall = SPH(sky, new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), 2.4, 34, 30, -30, { cast: false });
  anim.moonBall = SPH(sky, new THREE.MeshBasicMaterial({ color: 0xf4f0dc }), 1.7, -32, 28, -28, { cast: false });
  anim.moonBall.visible = false;
  const starGeo = new THREE.BufferGeometry();
  const pts = [];
  for (let i = 0; i < 700; i++) {
    const a = rnd(0, Math.PI * 2), e = rnd(.18, 1.35), r = 85;
    pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  anim.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .55,
    transparent: true, opacity: 0 }));
  sky.add(anim.stars);
  // تلال بعيدة
  for (const [x, z, r] of [[-38, -34, 20], [36, -36, 23], [0, -44, 26], [-44, 8, 17], [44, 10, 18]])
    SPH(sky, colorMat(0x5d9455, 1),
      r, x, -r * .72, z, { sy: .5, cast: false, seg: 16 });
  return sky;
}


/* دمج الأجزاء الثابتة: آلاف القطع الصغيرة بتتجمع حسب الخامة في عدد قليل
   من الشبكات، فالرسم يبقى خفيف على الموبايل من غير ما الشكل يتغير.
   الأجزاء المتحركة (يوسف، المياه، النار، السحاب، المرجيحة) بتفضل لوحدها. */
/* تسوية العفش: أي قطعة موديل قاعدة فوق الأرض بشوية بتتنزّل لحد ما تلمس
   أول سطح تحتها. بتشتغل على مجموعة القطعة كلها (مش ميش ميش) عشان القطعة
   ما تتفكش. الأبواب واللوحات الحيطة مش مربوطة بـ model() فمش بتتأثر. */
function settleFurniture(world) {
  const isDesc = (o, root) => { let c = o; while (c) { if (c === root) return true; c = c.parent; } return false; };
  world.updateMatrixWorld(true);
  const list = [];
  world.traverse(o => { if (o.userData && o.userData.furniture) list.push(o); });
  const meshes = [];
  world.traverse(o => { if (o.isMesh && o.visible && o.geometry) meshes.push(o); });
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), sc = new THREE.Vector3();
  /* [أداء] كل قطعة كانت بتعمل raycast على كل مشات العالم (٢٣١٩ مش) والشعاع طوله
     مترين بس. بنحسب صندوق كل مش مرة واحدة، وبعد كده بنرشّح المرشحين القريبين
     بأرقام بس — الـraycast بيقع على عشرات مش على مئات. */
  const meshBoxes = new Array(meshes.length);
  for (let mi = 0; mi < meshes.length; mi++) {
    const mb = new THREE.Box3();
    try { mb.setFromObject(meshes[mi]); } catch (e) { mb.makeEmpty(); }
    meshBoxes[mi] = mb;
  }
  const candCache = new Map();
  const candsFor = (cx, cz, topY) => {
    const key = Math.round(cx * 2) + '|' + Math.round(cz * 2) + '|' + Math.round(topY * 2);
    const got = candCache.get(key);
    if (got) return got;
    const out = [];
    for (let mi = 0; mi < meshes.length; mi++) {
      const b = meshBoxes[mi];
      if (b.isEmpty()) { out.push(meshes[mi]); continue; }
      if (b.max.y > topY + 0.02) continue;              /* أعلى من القطعة: مش أرض تحتها */
      if (b.max.x < cx - 2.2 || b.min.x > cx + 2.2) continue;
      if (b.max.z < cz - 2.2 || b.min.z > cz + 2.2) continue;
      out.push(meshes[mi]);
    }
    candCache.set(key, out);
    return out;
  };
  /* مرشحو الحيطة: نفس فلتر المكان (x/z ±٢.٢) من غير شرط max.y —
     الحيطة أطول من القطعة، فلو رميناها wallDist بترجع ٩٩ والقطعة المعلّقة على الحيطة
     (لوحة/رف/مرآة/لمبة) كانت هتتنزّل على الأرض. */
  /* الحيطة بس: مشات ارتفاعها ١.٨ م أو أكتر — هى السطح الرأسى الوحيد اللى يهم wallDist.
     (المجموعة كلها كانت بترجّع البطء: ٦٨٤٨ مللى لايف — المتبقى كان مثلثات مش كائنات) */
  const wallMeshes = [];
  for (let mi = 0; mi < meshes.length; mi++) {
    const b = meshBoxes[mi];
    if (!b.isEmpty() && (b.max.y - b.min.y) >= 1.8) wallMeshes.push(mi);
  }
  const candCacheWall = new Map();
  const candsWallFor = (cx, cz) => {
    const key = Math.round(cx * 2) + '|' + Math.round(cz * 2);
    const got = candCacheWall.get(key);
    if (got) return got;
    const out = [];
    for (let k = 0; k < wallMeshes.length; k++) {
      const mi = wallMeshes[k], b = meshBoxes[mi];
      if (b.max.x < cx - 2.2 || b.min.x > cx + 2.2) continue;
      if (b.max.z < cz - 2.2 || b.min.z > cz + 2.2) continue;
      out.push(mi);
    }
    candCacheWall.set(key, out);
    return out;
  };
  let moved = 0;
  for (let pass = 0; pass < 3; pass++) {
  /* [أداء] مسافة الحيطة بحساب AABB أفقى بدل ٤ أشعة × مثلثات:
     ٤ أشعة لكل قطعة كانت بتاكل ٥٨٣٢ مللى لوحدها على اللايف (٩٧٪ من الشغل). */
  const wallDist = (g, box, candIdx) => {
    let best = 99;
    for (let k = 0; k < candIdx.length; k++) {
      const b = meshBoxes[candIdx[k]];
      if (b.isEmpty()) continue;
      const dx = Math.max(b.min.x - box.max.x, box.min.x - b.max.x, 0);
      const dz = Math.max(b.min.z - box.max.z, box.min.z - b.max.z, 0);
      const d = dx > dz ? dx : dz;
      if (d < best) { best = d; if (best <= 0) break; }
    }
    return best;
  };

  for (const g of list) {
    box.setFromObject(g);
    if (!isFinite(box.min.y)) continue;
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
    if ((box.max.x - box.min.x) * (box.max.z - box.min.z) > 30) continue;
    ray.set(new THREE.Vector3(cx, box.min.y - 0.002, cz), new THREE.Vector3(0, -1, 0));
    ray.far = 2.0;
    const cands = candsFor(cx, cz, box.max.y);
    const hits = ray.intersectObjects(cands, true).filter(h => h.object.visible && !isDesc(h.object, g));
    if (!hits.length) continue;
    const gap = box.min.y - hits[0].point.y;
    if (gap > 0.03 && gap < 0.65) {
      g.parent.getWorldScale(sc);
      g.position.y -= gap / (sc.y || 1);
      moved++;
    } else if (gap >= 0.65 && gap < 1.6 && (gap < 0.8 || wallDist(g, box, candsWallFor(cx, cz)) > 0.9)) {
      // قطعة عالية بس مش على حيطة: دي طايرة في الفراغ — ننزّلها
      g.parent.getWorldScale(sc);
      g.position.y -= gap / (sc.y || 1);
      moved++;
    }
  }
  world.updateMatrixWorld(true);
  }
  if (moved) world.updateMatrixWorld(true);
  if (typeof window !== 'undefined') window.__settled = moved;
  return moved;
}
/* جرد العفش: لكل قطعة عفش، الفرق بين أقل نقطة فيها وأول سطح تحتها.
   بيتنفّذ مرة واحدة وقت البناء قبل الدمج، والنتيجة على window.__inventory. */
function inventoryFurniture(world, groups) {
  const isDesc = (o, root) => { let c = o; while (c) { if (c === root) return true; c = c.parent; } return false; };
  const groupOf = new Map();
  for (const [n, g] of Object.entries(groups || {})) if (g) groupOf.set(g, n);
  const roomOf = (o) => { let c = o; while (c) { if (groupOf.has(c)) return groupOf.get(c); c = c.parent; } return '?'; };
  world.updateMatrixWorld(true);
  const list = [];
  world.traverse(o => { if (o.userData && o.userData.furniture) list.push(o); });
  const meshes = [];
  world.traverse(o => { if (o.isMesh && o.visible && o.geometry) meshes.push(o); });
  const ray = new THREE.Raycaster(), box = new THREE.Box3();
  const by = {};
  for (const g of list) {
    box.setFromObject(g);
    if (!isFinite(box.min.y)) continue;
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
    ray.set(new THREE.Vector3(cx, box.min.y + 0.03, cz), new THREE.Vector3(0, -1, 0));
    ray.far = 2.4;
    const hits = ray.intersectObjects(meshes, true).filter(h => h.object.visible && !isDesc(h.object, g));
    const gap = hits.length ? box.min.y - hits[0].point.y : null;
    const room = roomOf(g);
    by[room] = by[room] || { pieces: 0, floating: 0, worst: 0 };
    by[room].pieces++;
    if (gap === null || gap > 0.03) { by[room].floating++; if (gap) { by[room].worst = Math.max(by[room].worst, +gap.toFixed(2)); (by[room].list = by[room].list || []).push([+gap.toFixed(2), +cx.toFixed(1), +cz.toFixed(1), +box.min.y.toFixed(2)]); } }
  }
  return by;
}
/* ---- دمج جوه العناصر التفاعلية --------------------------------------
   العناصر التفاعلية (تلاجة، تلفزيون، كرسي، سرير...) كانت مستثناة من الدمج
   لأنها بتتحرك، فبقيت لوحدها أغلب الرسمات (٢٧٦ رسمة من ٣٣٤ في أوضة القعدة).
   اللي بيتحرك فعلاً أجزاء قليلة (باب تلاجة، شاشة تلفزيون، رشاش دش، قرص
   بوتاجاز، لمبة). فبندمج باقي قطع العنصر جوه مجموعته، ونسيب المتحرك لوحده.
   الشكل ما بيتغيرش: نفس الهندسة، نفس الخامات، نفس المكان. */
const IM_VC = new Map();
function imVCMat(m) {
  const k = [m.type, m.side, m.flatShading ? 1 : 0, m.roughness ?? '', m.metalness ?? '', m.toneMapped ? 1 : 0,
    m.map ? m.map.uuid : '', m.emissive ? m.emissive.getHexString() : '', m.emissiveIntensity ?? ''].join('|');
  let x = IM_VC.get(k);
  if (!x) {
    x = m.clone();
    x.color = new THREE.Color(1, 1, 1);
    x.vertexColors = true; x.transparent = false; x.opacity = 1;
    x.needsUpdate = true; IM_VC.set(k, x);
  }
  return x;
}
function imMergeGeom(list, inv, useVC) {
  let vCount = 0, iCount = 0;
  const geos = list.map(o => {
    let geo = o.geometry;
    if (!geo.attributes.uv) {
      geo = geo.clone();
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    }
    if (!geo.attributes.normal) { if (geo === o.geometry) geo = geo.clone(); geo.computeVertexNormals(); }
    vCount += geo.attributes.position.count;
    iCount += geo.index ? geo.index.count : geo.attributes.position.count;
    return { geo, matrix: new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld),
      color: useVC && o.material && o.material.color ? o.material.color : null };
  });
  const pos = new Float32Array(vCount * 3), nor = new Float32Array(vCount * 3),
    uv = new Float32Array(vCount * 2), idx = new Uint32Array(iCount),
    col = useVC ? new Float32Array(vCount * 3) : null;
  let vOff = 0, iOff = 0;
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const { geo, matrix, color } of geos) {
    nm.getNormalMatrix(matrix);
    const pp = geo.attributes.position, nn = geo.attributes.normal, uu = geo.attributes.uv;
    for (let i = 0; i < pp.count; i++) {
      v.fromBufferAttribute(pp, i).applyMatrix4(matrix);
      pos[(vOff + i) * 3] = v.x; pos[(vOff + i) * 3 + 1] = v.y; pos[(vOff + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize();
      nor[(vOff + i) * 3] = v.x; nor[(vOff + i) * 3 + 1] = v.y; nor[(vOff + i) * 3 + 2] = v.z;
      uv[(vOff + i) * 2] = uu.getX(i); uv[(vOff + i) * 2 + 1] = uu.getY(i);
      if (col) {
        const ci = (vOff + i) * 3, sc = geo.attributes.color;
        if (sc) { col[ci] = sc.getX(i); col[ci + 1] = sc.getY(i); col[ci + 2] = sc.getZ(i); }
        else { col[ci] = color ? color.r : 1; col[ci + 1] = color ? color.g : 1; col[ci + 2] = color ? color.b : 1; }
      }
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) idx[iOff + i] = geo.index.getX(i) + vOff;
    else for (let i = 0; i < pp.count; i++) idx[iOff + i] = i + vOff;
    iOff += geo.index ? geo.index.count : pp.count;
    vOff += pp.count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  merged.computeBoundingSphere();
  return merged;
}
function mergeInteractiveParts(anim) {
  const list = (anim && anim.interactives) || [];
  const stat = { groups: 0, before: 0, after: 0 };
  if (!list.length) return stat;
  const protect = new Set();
  const keep = (o) => { if (!o) return; if (o.traverse) o.traverse(c => protect.add(c)); else protect.add(o); };
  ['clouds', 'butterflies', 'flames', 'smoke', 'waters', 'fountainJets'].forEach(k => (anim[k] || []).forEach(o => keep(o && o.g ? o.g : o)));
  [anim.swing, anim.swing2, anim.poolWater, anim.sunBall, anim.moonBall].forEach(keep);
  (anim.family || []).forEach(f => keep(f && f.g));
  for (const it of list) {
    const g = it && it.group;
    if (!g || !g.isObject3D || !g.children || !g.children.length) continue;
    if (it.act === 'family' || it.act === 'lamp') continue; // الشخصيات، واللمبة خاماتها مقلَّدة لكل ميش
    keep(it.screen); keep(it.rain); keep(it.swirl); keep(it.glow);
    (it.glows || []).forEach(keep);
    (it.doors || []).forEach(d => keep(d && d.o));
    if (it.act === 'fridge') g.traverse(o => { if (o.isMesh && /door(Left|Right)/i.test(o.name || '')) keep(o); });
    const buckets = new Map();
    g.traverse(o => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
      if (protect.has(o)) return;
      let c = o.parent;
      while (c && c !== g) { if (protect.has(c)) return; c = c.parent; }
      const m = o.material;
      if (!m || m.transparent || (m.opacity != null && m.opacity < .999) || (m.alphaTest || 0) > 0 || m.wireframe) return;
      const simple = !m.map && !m.emissiveMap && !m.alphaMap && !m.envMap && !m.transparent && (m.opacity == null || m.opacity >= .999) && !(m.alphaTest > 0) && !m.wireframe;
      const key = simple
        ? 'V|' + [m.type, m.side, m.flatShading ? 1 : 0, m.roughness ?? '', m.metalness ?? '', m.toneMapped ? 1 : 0,
          m.map ? m.map.uuid : '', m.emissive ? m.emissive.getHexString() : '', m.emissiveIntensity ?? ''].join('|')
        : 'M|' + m.uuid;
      if (!buckets.has(key)) buckets.set(key, { mat: m, simple, items: [] });
      buckets.get(key).items.push(o);
    });
    if (!buckets.size) continue;
    g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    let mergedAny = false;
    for (const { mat, simple, items } of buckets.values()) {
      stat.before += items.length;
      if (items.length < 2) { stat.after += 1; continue; }
      try {
        const mesh = new THREE.Mesh(imMergeGeom(items, inv, simple), simple ? imVCMat(mat) : mat);
        mesh.matrixAutoUpdate = false; mesh.updateMatrix();
        mesh.castShadow = items.some(o => o.castShadow);
        mesh.receiveShadow = items.some(o => o.receiveShadow);
        g.add(mesh);
        items.forEach(o => o.parent && o.parent.remove(o));
        stat.after += 1; mergedAny = true;
      } catch (e) { stat.after += items.length; }
    }
    if (mergedAny) stat.groups++;
  }
  if (typeof window !== 'undefined') window.__imStat = stat;
  return stat;
}
function mergeStatic(world, anim, kid, groups) {
  const dynamic = new Set();
  const mark = (o) => { if (o) o.traverse ? o.traverse(c => dynamic.add(c)) : dynamic.add(o); };
  mark(kid);
  (anim.clouds || []).forEach(mark);
  [anim.swing, anim.swing2, anim.poolWater, anim.sunBall, anim.moonBall].forEach(mark);
  (anim.doors || []).forEach(d => d.pivots.forEach(({pv}) => mark(pv)));
  (anim.interactives || []).forEach(it => mark(it.group)); // القابل للدوس يفضل لوحده
  (anim.pendingFurniture || []).forEach(mark);             // القطع المستنية للموديل تفضل لوحدها
  (anim.family || []).forEach(f => mark(f.g));
  (anim.butterflies || []).forEach(b => mark(b.g));
  [...(anim.flames || []), ...(anim.smoke || []), ...(anim.waters || []),
   ...(anim.fountainJets || [])].forEach(m => dynamic.add(m));
  world.updateMatrixWorld(true);
  const groupOf = new Map();
  for (const [name, grp] of Object.entries(groups || {})) groupOf.set(grp, name);
  const findGroup = (o) => { let c = o; while (c) { if (groupOf.has(c)) return c; c = c.parent; } return world; };
  /* دمج الخامات المتكررة: أي خامتين ليهم نفس النوع واللون والخريطة والإعدادات
     بيبقوا خامة واحدة. مفيش أي فرق بصري، بس الـ merge اللي بعده بيبقى بيفرق. */
  const matKey = (m) => [
    m.type, m.color ? m.color.getHexString() : '',
    m.map ? m.map.uuid : '', m.emissive ? m.emissive.getHexString() : '',
    m.emissiveIntensity ?? '', m.emissiveMap ? m.emissiveMap.uuid : '',
    m.opacity, m.transparent, m.side, m.vertexColors, m.alphaTest, m.depthWrite,
    m.flatShading, m.wireframe, m.toneMapped,
  ].join('|');
  const matUniq = new Map();
  let matSaved = 0;
  world.traverse(o => {
    if (!o.isMesh || dynamic.has(o) || !o.material) return;
    if (Array.isArray(o.material)) {
      o.material = o.material.map(m => {
        const k = matKey(m);
        if (matUniq.has(k)) { matSaved++; return matUniq.get(k); }
        matUniq.set(k, m); return m;
      });
    } else {
      const k = matKey(o.material);
      if (matUniq.has(k)) { o.material = matUniq.get(k); matSaved++; }
      else matUniq.set(k, o.material);
    }
  });
  if (typeof window !== 'undefined') window.__matSaved = matSaved;

  if (typeof window !== 'undefined') window.__mergeInfo = { dyn: dynamic.size,
    pend: (anim.pendingFurniture || []).length,
    pendMeshes: (() => { let n = 0; (anim.pendingFurniture || []).forEach(g => { if (g && g.traverse) g.traverse(c => { if (c.isMesh) n++; }); }); return n; })(),
    dynMeshes: (() => { let n = 0; dynamic.forEach(c => { if (c && c.isMesh) n++; }); return n; })() };
  const byKey = new Map();
  world.traverse(o => {
    if (!o.isMesh || dynamic.has(o)) return;
    if (o.material === M.water || o.material === M.poolWater) return;
    if (o.material.transparent && o.material.opacity < .15) return;
    const grp = findGroup(o);
    const gname = groupOf.get(grp) || 'world';
    let cell = '';
    if (gname === 'garden') { // الجنينة بس خلايا: تقسيم الهيكل زوّد الرسمات أكتر ما وفّر
      // خلايا مكانية: اللي برّه الكاميرا (أو في دور تاني) ما يترسمش خالص
      const e = o.matrixWorld.elements;
      cell = ''; // دمج الجنينة كلها في قطعة واحدة لكل خامة (الرسمات أقل بكتير)
    }
    // برّه البيت (جنينة/سما/تراس/هيكل) بنلم كل حاجة في قطعة واحدة لكل خامة،
    // لأنها كلها بتظهر مع بعض. جوّه البيت بنسيب التقسيم لكل أوضة عشان الإخفاء.
    const OUT = { garden: 'ext', sky: 'ext', terrace: 'ext', shell: 'shell' };
    const mm = o.material;
    /* خامة "بسيطة": لون بس من غير خرائط ولا شفافية. دي بنحوّل لونها لـ vertex color
       فكل القطع اللي في نفس الأوضة تترسم بنداء واحد بدل عشرات. الشكل زي ما هو.
       (جرّبنا كمان دمج اللي ليهم نفس الخريطة: ما وفّرش في البيت، وخرائط المتجر
       هي اللي استفادت، فسِبناه للمتجر بس.) */
    /* خامة "بسيطة": لون بس من غير خرائط ولا شفافية. دي بنحوّل لونها لـ vertex color
       فكل القطع اللي في نفس الأوضة تترسم بنداء واحد بدل عشرات. الشكل زي ما هو.
       (جرّبنا دمج اللي بيشاركوا نفس الخريطة كمان: طلع أسوأ في أوض البيت،
       فسِبناه.) */
    const simple = !mm.map && !mm.emissiveMap && !mm.alphaMap && !mm.envMap && !mm.transparent &&
      mm.opacity === 1 && !mm.alphaTest && !mm.wireframe && mm.visible !== false && mm.isMaterial;
    const key = simple
      ? (OUT[gname] || gname) + '|VC|' + mm.type + '|' + mm.side + '|' + (mm.flatShading ? 1 : 0) +
        '|' + (mm.roughness ?? '') + '|' + (mm.metalness ?? '') + '|' + (mm.toneMapped ? 1 : 0) +
        '|' + (mm.map ? mm.map.uuid : '') + '|' + (mm.emissive ? mm.emissive.getHexString() : '') +
        '|' + (mm.emissiveIntensity ?? '') + '|' + cell
      : (OUT[gname] || gname) + '|' + mm.uuid + '|' + cell;
    if (!byKey.has(key)) byKey.set(key, { grp, gname, mat: mm, items: [], vc: simple });
    byKey.get(key).items.push(o);
  });
  const outBuckets = {};
  for (const nm of ['ext', 'shell']) {
    let bg = world.children.find(c => c.name === '__' + nm);
    if (!bg) { bg = new THREE.Group(); bg.name = '__' + nm; world.add(bg); }
    outBuckets[nm] = bg;
  }
  world.updateMatrixWorld(true);
  const outInv = { ext: new THREE.Matrix4().copy(outBuckets.ext.matrixWorld).invert(),
                   shell: new THREE.Matrix4().copy(outBuckets.shell.matrixWorld).invert() };
  const vcMats = new Map();
  const vcMatFor = (m) => {
    const k = [m.type, m.side, m.flatShading ? 1 : 0, m.roughness ?? '', m.metalness ?? '', m.toneMapped ? 1 : 0,
      m.map ? m.map.uuid : '', m.emissive ? m.emissive.getHexString() : '', m.emissiveIntensity ?? ''].join('|');
    let x = vcMats.get(k);
    if (!x) {
      x = m.clone();
      x.color = new THREE.Color(1, 1, 1);
      x.vertexColors = true;
      x.transparent = false; x.opacity = 1;
      x.needsUpdate = true;
      vcMats.set(k, x);
    }
    return x;
  };
  const dbg = { buckets: byKey.size, skipped: 0, maxItems: 0, merged: 0 };
  if (typeof window !== 'undefined') window.__mergeDbg = dbg;
  for (const { grp, gname, mat, items, vc } of byKey.values()) {
    dbg.maxItems = Math.max(dbg.maxItems, items.length);
    try {
    const isOut = (gname === 'garden' || gname === 'sky' || gname === 'terrace' || gname === 'shell');
    if (items.length < 2 && !isOut) { dbg.skipped++; continue; }
    const bk = (gname === 'shell') ? 'shell' : (isOut ? 'ext' : null);
    const grpInv = bk ? outInv[bk] : new THREE.Matrix4().copy(grp.matrixWorld).invert();
    let vCount = 0, iCount = 0;
    const geos = items.map(o => {
      let geo = o.geometry;   // الدمج بيتعامل مع indexed وغير indexed — النداء الغلط كان بيطلع تحذير مرتين
      if (!geo.attributes.uv) {
        geo = geo.clone();
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      }
      if (!geo.attributes.normal) {   // قطعة من غير normals كانت بتوقّف الدمج كله
        if (geo === o.geometry) geo = geo.clone();
        geo.computeVertexNormals();
      }
      vCount += geo.attributes.position.count;
      iCount += geo.index ? geo.index.count : geo.attributes.position.count;
      return { geo, matrix: new THREE.Matrix4().multiplyMatrices(grpInv, o.matrixWorld),
               color: vc && o.material && o.material.color ? o.material.color : null };
    });
    const pos = new Float32Array(vCount * 3), nor = new Float32Array(vCount * 3),
          uv = new Float32Array(vCount * 2), idx = new Uint32Array(iCount),
          col = vc ? new Float32Array(vCount * 3) : null;
    let vOff = 0, iOff = 0;
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    for (const { geo, matrix, color } of geos) {
      nm.getNormalMatrix(matrix);
      const pp = geo.attributes.position, nn = geo.attributes.normal, uu = geo.attributes.uv;
      for (let i = 0; i < pp.count; i++) {
        v.fromBufferAttribute(pp, i).applyMatrix4(matrix);
        pos.set([v.x, v.y, v.z], (vOff + i) * 3);
        v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize();
        nor.set([v.x, v.y, v.z], (vOff + i) * 3);
        uv.set([uu.getX(i), uu.getY(i)], (vOff + i) * 2);
        if (col) {
          const ci = (vOff + i) * 3;
          const sc = geo.attributes.color;
          if (sc) { col[ci] = sc.getX(i); col[ci + 1] = sc.getY(i); col[ci + 2] = sc.getZ(i); }
          else {
            const cr = color ? color.r : 1, cg = color ? color.g : 1, cb = color ? color.b : 1;
            col[ci] = cr; col[ci + 1] = cg; col[ci + 2] = cb;
          }
        }
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) idx[iOff + i] = geo.index.getX(i) + vOff;
      else for (let i = 0; i < pp.count; i++) idx[iOff + i] = i + vOff;
      iOff += geo.index ? geo.index.count : pp.count;
      vOff += pp.count;
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (col) merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
    merged.setIndex(new THREE.BufferAttribute(idx, 1));
    merged.computeBoundingSphere();
    const useMat = vc ? vcMatFor(mat) : mat;
    const mesh = new THREE.Mesh(merged, useMat);
    mesh.matrixAutoUpdate = false; mesh.updateMatrix(); // قطعة ثابتة: مفيش حساب مصفوفة كل فريم
    // ظلال للهيكل والجنينة والتراس بس — الأثاث الداخلي من غير ظل (أداء)
    mesh.castShadow = ['shell', 'garden', 'terrace'].includes(gname) &&
      !useMat.transparent && items.some(o => o.castShadow);
    mesh.receiveShadow = true;
    (bk ? outBuckets[bk] : grp).add(mesh);
    items.forEach(o => o.parent && o.parent.remove(o));
    dbg.merged += items.length;
    } catch (err) {
      if (typeof window !== 'undefined') { window.__mergeErr = (window.__mergeErr || 0) + 1; window.__mergeErrMsg = String((err && err.message) || err); }
    }
  }
  if (anim) anim.outBuckets = outBuckets;
  /* العناصر التفاعلية: دمج جوه كل عنصر (أكبر مكسب في عدد الرسمات) */
  try { mergeInteractiveParts(anim); } catch (e) {
    if (typeof window !== 'undefined') window.__imErr = String((e && e.message) || e);
  }
}

/* إعادة دمج بعد ما موديلات العفش تتحمّل — دي اللي بتسيب القطع من غير دمج */
let REMERGE = null;
/* ============================ 9) أماكن الكاميرا لكل أوضة ============================ */
// pos = مكان الكاميرا، look = بتبص على إيه، kid = يوسف يقف فين
/* ===== التلميح: فوق الشريط السفلى ويختفى بعد ٤ ثوانى (كان بيغطى زرار «هدية») ===== */
try {
  const stEl = document.createElement('style');
  stEl.textContent = '.h3d-hint{max-width:56vw !important;bottom:calc(118px + env(safe-area-inset-bottom,0px)) !important;transition:opacity .35s ease}' +
  '[data-role="toast"]{max-width:64vw !important;bottom:calc(200px + env(safe-area-inset-bottom,0px)) !important;font-size:15px !important;line-height:1.45 !important;padding:8px 14px !important}' +
  '[data-role="birdtalk"]{left:50% !important;right:auto !important;transform:translateX(-50%) !important;bottom:calc(152px + env(safe-area-inset-bottom,0px)) !important;max-width:min(60vw,300px) !important;transition:opacity .35s ease}';
  document.head.appendChild(stEl);
  const bindHint = () => {
    const h = document.querySelector('[data-role="hint"]');
    if (!h) return false;
    if (h.__ui3dBound) return true;
    h.__ui3dBound = true;
    let timer = 0;
    const hide = () => { h.style.opacity = '0'; };
    const show = () => { h.style.opacity = '1'; clearTimeout(timer); timer = setTimeout(hide, 4000); };
    try { new MutationObserver(show).observe(h, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    show();
    return true;
  };
  if (!bindHint()) { let n = 0; const iv = setInterval(() => { if (bindHint() || ++n > 40) clearInterval(iv); }, 250); }
} catch (e) {}
/* تلميح العصفورة: يختفى بعد ٤ ثوانى من آخر تغيير */
try {
  const bindBird = () => {
    const bt = document.querySelector('[data-role="birdtalk"]');
    if (!bt) return false;
    if (bt.__ui3dBound) return true;
    bt.__ui3dBound = true;
    let tmr = 0;
    const hide = () => { bt.style.opacity = '0'; };
    const show = () => { bt.style.opacity = '1'; clearTimeout(tmr); tmr = setTimeout(hide, 4000); };
    try { new MutationObserver(show).observe(bt, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    return true;
  };
  if (!bindBird()) { let n = 0; const iv = setInterval(() => { if (bindBird() || ++n > 40) clearInterval(iv); }, 250); }
} catch (e) {}

/* ===== أصوات الواجهة (ui3d): أسماء الأوض وزراير الهيدر وتابات الصلاة ===== */
const GAME_VOICE = { sallat_alghaseel:'gname_01', meen_yakol_eh:'gname_02', feen_sahbo:'gname_03', eh_elle_etghayyar:'gname_04', bel_tarteeb:'gname_05', elharf_elnakes:'gname_06', elshakl_elle_ynfa:'gname_07', sot_meen_dah:'gname_08', negnma3_w_natrah:'gname_09', elle_ba3doh_eh:'gname_10' };
try {
  document.addEventListener('click', function (ev) {
    try {
      const t = ev.target;
      const el = (t && t.closest) ? t.closest('[data-gm]') : null;
      if (!el) return;
      const k = GAME_VOICE[el.getAttribute('data-gm')];
      if (k) setTimeout(function () { ui3dSay(k); }, 150);
    } catch (e) {}
  }, false);
} catch (e) {}
const ROOM_VOICE = { outside:'room_outside', living:'room_living', dining:'room_dining', kitchen:'room_kitchen', laundry:'room_laundry', stairs:'room_stairs', bedroom:'room_bedroom', balcony:'room_balcony', parents:'room_parents', parentsBalcony:'room_parentsBalcony', bath:'room_bath', bath2:'room_bath2', office:'room_office', prayer:'room_prayer', guest:'room_guest', play:'room_playRoom', guestRoom:'room_guestRoom', playRoom:'room_playRoom', terrace:'room_terrace', roof:'room_roof', pool:'room_pool' };
const ACT_VOICE = { map:'hdr_rooms', rooms:'hdr_rooms', shop:'hdr_shop', family:'hdr_stories', stories:'hdr_stories', games:'hdr_games', more:'hdr_more', prayertimes:'hdr_prayer', prayerbar:'tab_prayer', wudubar:'tab_wudu', quranbar:'tab_quran', islam:'tab_islam', arkan:'tab_arkan' };
function ui3dSay(key){ if (!key) return; try { (window.__ui3dLog = window.__ui3dLog || []).push(key); } catch (e) {}
  try { const r = playVoice(key); if (r && r.catch) r.catch(function(){}); } catch (e) {} }
function ui3dRoomSay(id){ ui3dSay(ROOM_VOICE[id]); }
try {
  document.addEventListener('click', function (ev) {
    try {
      const t = ev.target;
      const el = (t && t.closest) ? t.closest('[data-act]') : null;
      if (!el) return;
      const k = ACT_VOICE[el.getAttribute('data-act')];
      if (k) setTimeout(function(){ ui3dSay(k); }, 120);   // بعد ما الشيت يفتح، عشان مايتقطعش
    } catch (e) {}
  }, false);
} catch (e) {}
const ROOMS = [
  { id: 'outside', label: '🏰 البيت من برّه', pos: [7.5, 3.6, 24], look: [0, 2.8, 7], posLand: [15.5, 6.4, 25], lookLand: [-1.0, 3.6, 4], fpLook: [0, 2.2, 7], fpPitch: -.04, kid: [3.0, -.7, 17.5] },
  { id: 'living',  label: '🛋️ أوضة القعدة',  pos: [-1.6, 3.5, 1.8], look: [-4.2, 1.15, 0.3], posLand: [-8.55, 3.35, 2.6], lookLand: [-5.92, 1.0, .13], fpLook: [1.0, 1.2, -2.0], kid: [-4.2, .24, .3], kidLand: [-7.24, .26, -1.45] },
  { id: 'dining',  label: '🍽️ السفرة',       pos: [-1.6, 3.5, 2.5], look: [-0.2, 1.2, 1.15], posLand: [-1.5, 3.4, 2.4], lookLand: [-0.2, 1.2, 1.15], fpLook: [1.0, 1.0, -4.0], fpYaw: 0.785, kid: [-.2, .26, 1.15] },
  { id: 'kitchen', label: '🍳 المطبخ',        pos: [2.53, 3.5, 1.58], look: [5.07, .75, -2.57], fpLook: [6.8, 1.2, -3.8], kid: [5.2, .26, -1.4] },
  { id: 'laundry', label: '🧺 الغسيل والمخزن', pos: [10.45, 1.15, -3.75], look: [9.4, 1.4, -.4], posLand: [10.45, 1.15, -3.75], lookLand: [9.4, 1.4, -.4], fpLook: [9.9, .9, -2.6], fpPitch: -.1, fpYaw: 2.356, kid: [9.45, .24, -.2] },
  { id: 'stairs',  label: '🪜 السلّم',        pos: [9.32, 2.07, 4.03], look: [9.85, 3.17, 0.6], fpLook: [9.85, 3.4, -5.5], kid: [9.85, 2.32, .6] },
  { id: 'bedroom', label: '🛏️ أوضة يوسف',    pos: [-7.9, 7.5, 5.2], look: [-9.6, 5.0, -1.6], posLand: [-8.2, 7.6, 6.0], lookLand: [-9.2, 5.0, -1.4], fpLook: [-9.3, 5.5, -2.6], fpPitch: -.05, kid: [-8.3, 4.42, 1.6] },
  { id: 'balcony', label: '🌿 بلكونة يوسف',   pos: [-11.0, 7.2, 12.0], look: [-8.1, 5.3, 7.9], posLand: [-11.5, 7.4, 13.5], lookLand: [-8.1, 5.3, 7.9], fpLook: [-8.4, 5.0, 18], fpPitch: -.08, kid: [-8.05, 4.48, 7.55] },
  { id: 'parents', label: '💛 أوضة ماما وبابا', pos: [-5.76, 5.16, -0.65], look: [-4.2, 5.27, 2.2], posLand: [-6.6, 6.6, -2.2], lookLand: [-5.7, 5.56, .9], fpLook: [-5.75, 5.23, 0.0], kid: [-4.2, 4.42, 2.2] },
  { id: 'parentsBalcony', label: '🌸 بلكونة ماما وبابا', pos: [-6.2, 6.03, 10.21], look: [-4.35, 5.33, 7.3], posLand: [-8.2, 7.4, 13.6], lookLand: [-4.7, 5.3, 7.9], fpLook: [-4.75, 5.0, 18], fpPitch: -.08, kid: [-4.35, 4.48, 7.3] },
  { id: 'bath',    label: '🛁 الحمام',        pos: [-3.59, 5.82, -3.17], look: [-1.75, 5.23, 0.0], fpLook: [-1.75, 5.23, 0.0], kid: [-2.4, 4.46, -.8] },
  { id: 'bath2',   label: '🚿 الحمام التاني', pos: [.35, 8.75, 2.85], look: [-3.6, 5.35, 5.55], posLand: [.35, 8.75, 2.85], lookLand: [-3.6, 5.35, 5.55], fpLook: [-3.2, 5.4, 5.2], kid: [-1.6, 4.46, 4.2] },
  { id: 'office',  label: '📚 المكتب',        pos: [4.35, 5.05, -2.5], look: [1.9, 5.27, 1.1], fpLook: [2.85, 5.23, 0.0], kid: [1.9, 4.42, 1.1] },
  { id: 'prayer', label: '🕌 أوضة الصلاة', pos: [2.85, 8.0, 2.5], look: [2.85, 5.2, 4.6], posLand: [2.85, 8.0, 2.5], lookLand: [2.85, 5.2, 4.6], fpLook: [2.85, 5.6, 6.8], fpPitch: -.1, kid: [2.85, 4.42, 4.15] },
  { id: 'guest',   label: '🧢 أوضة أنس',  pos: [7.17, 5.01, -1.6], look: [6.5, 5.27, 1.9], fpLook: [7.9, 5.84, -2.2], kid: [6.5, 4.42, 1.9] },
  { id: 'play',    label: '🎀 أوضة ليان',    pos: [8.6, 6.6, 6.2], look: [7.6, 5.3, 2.0], posLand: [8.6, 6.6, 6.2], lookLand: [7.6, 5.3, 2.0], fpLook: [7.7, 5.7, 3.4], fpPitch: -.05, kid: [6.75, 4.42, 1.55] },
  { id: 'guestRoom', label: '🛎️ أوضة الضيوف', pos: [-2.75, 3.45, 5.6], look: [-5.2, 1.0, 3.35], posLand: [-2.5, 3.55, 3.7], lookLand: [-7.6, .9, 5.5], fpLook: [-6.4, 1.3, 4.8], kid: [-5.2, .26, 3.4] },
  { id: 'playRoom', label: '🧸 أوضة اللعب', pos: [.2, 3.6, 6.6], look: [3.0, .8, 3.8], posLand: [-.95, 3.6, 6.55], lookLand: [2.9, .9, 4.5], fpLook: [3.6, 1.0, 5.2], kid: [3.2, .28, 3.6] },
  { id: 'terrace', label: '🌙 التراس',        pos: [1.94, 6.65, 11.03], look: [0.0, 6.23, 8.15], posLand: [4.6, 7.8, 13.8], lookLand: [-.2, 5.6, 8.4], fpLook: [-1.0, 5.4, 18], fpPitch: -.08, kid: [0, 5.38, 8.15] },
  { id: 'roof',    label: '🕌 السطح',         pos: [3.19, 7.3, 11.36], look: [1.6, 6.23, 8.15], posLand: [5.8, 9.2, 14.8], lookLand: [.6, 5.8, 8.5], fpLook: [1.5, 5.5, 18], fpPitch: -.08, kid: [1.6, 5.38, 8.15] },
  { id: 'pool',    label: '🏊 حمام السباحة',  pos: [17.58, 1.76, 21.91], look: [15.8, 0.55, 18.6], posLand: [21.5, 5.4, 23.5], lookLand: [13.8, -.1, 13.6], fpLook: [15.8, .1, 13.0], fpPitch: -.08, kid: [15.8, -.3, 18.6] },
  { id: 'garden',  label: '🌳 الجنينة',       pos: [-4.26, 1.27, 19.33], look: [-6.8, 0.15, 16.4], posLand: [.5, 3.8, 23.0], lookLand: [-7.5, .3, 14.5], fpLook: [-4.0, 1.8, 10.0], fpPitch: -.05, kid: [-6.8, -.7, 16.4] },
];

/* الكليبات بقت صغيرة (idle+walk بس) وبتوصل بعد الموديلات — فبنربط أي موديل
   سبق وتركّب من غير عظام أول ما الكليبات تجهز. */
function attachPendingRigs() {
  let n = 0;
  for (const f of anim.family) {
    const g = f.g;
    if (!g || !g.userData || !g.userData.isModel || g.userData.rig || !g.userData.modelObj) continue;
    try {
      const rig = attachRig(g.userData.modelObj, { sex: g.userData.rigSex || 'male', clip: 'idle' });
      if (rig) { g.userData.rig = rig; n++; }
    } catch (e) {}
  }
  if (typeof window !== 'undefined') window.__lateRigs = (window.__lateRigs || 0) + n;
  return n;
}
/* بعد ما البيت يبقى قابل للعب: نبدأ نحمّل الموديلات والشخصيات في الخلفية */
function startDeferredLoads() {
  const famDone = [];
  for (const { def, mount } of CHAR_QUEUE.splice(0)) {
    const loader = new GLTFLoader();
    try { if (typeof MeshoptDecoder !== 'undefined') loader.setMeshoptDecoder(MeshoptDecoder); } catch (e) {}
    famDone.push(new Promise((res) => loader.load(def.src, (gltf) => { charModels.set(def.id, gltf.scene); mount(gltf.scene); res(); },
      undefined, (e) => { if (typeof window !== 'undefined') (window.__charErr = window.__charErr || []).push(def.id + ':' + String(e && e.message || e).slice(0, 60)); res(); })));
  }
  if (typeof window !== 'undefined') window.__modelsStarted = true;
  /* ماما وبابا الأول (أول اتنين في القائمة)، والعفش يستنى لما يتركّبوا —
     كانوا بيتنافسوا على نفس النت فالموديلات كانت بتوصل متأخرة. */
  Promise.all(famDone.slice(0, 2)).then(() => preloadModels()).then(() => {
    swapAllPending();
    if (REMERGE) REMERGE();
    try { if (window.__applyCulling) window.__applyCulling((window.__house3d && window.__house3d.state().room) || 'outside'); } catch (e) {}
    try { if (window.__applyOutfit) window.__applyOutfit(); } catch (e) {}
    if (typeof window !== 'undefined') {
      window.__modelsReady = true;
      window.__modelsSwapped = PENDING.filter(r => r.done).length;
    }
  });
}
/* ============================ 10) التشغيل والواجهة والحركة ============================ */
const MK = (n) => { if (typeof window !== 'undefined') { window.__mk = window.__mk || {}; window.__mk[n] = Math.round(performance.now()); } };
/* ---- معدل تحديث الشاشة من توقيت الـrequestAnimationFrame ----
   أسرع فريم متكرر = مدة الشاشة. بنقرّب لأقرب معدل معروف، والسقف ١٢٠. */
const HZ_STEPS = [30, 48, 60, 72, 90, 120, 144];
function snapHz(hz) {
  if (!(hz > 0)) return 60;
  let best = 60, bd = 1e9;
  for (const h of HZ_STEPS) { const d = Math.abs(h - hz); if (d < bd) { bd = d; best = h; } }
  return best;
}
function hzFromSamples(arr) {
  const a = (arr || []).filter(v => v > 3 && v < 140);
  if (a.length < 5) return 60;
  /* هيستوجرام بملى ثانية: بناخد أصغر فاصل متكرر فعلاً (٤ عيّنات على الأقل
     و٤٠٪ من العيّنات) — فريم سريع شاذ أو متقطع ما يغيّرش القراءة. */
  const hist = new Map();
  for (const v of a) { const k = Math.round(v); hist.set(k, (hist.get(k) || 0) + 1); }
  const need = Math.max(4, Math.round(a.length * .4));
  const keys = [...hist.keys()].sort((x, y) => x - y);
  for (const k of keys) {
    const near = (hist.get(k) || 0) + (hist.get(k + 1) || 0) + (hist.get(k - 1) || 0);
    if (near >= need) return snapHz(1000 / k);
  }
  return snapHz(1000 / keys[keys.length - 1]);
}
export async function initHouse3D(container, opts = {}) {
  MK('initStart');
  /* قياس معدل الشاشة بدري: قبل ما البيت يتبنى الصفحة فاضية، فالفريمات
     بتيجي بمعدل الشاشة بالظبط (لو قِسنا بعد البناء هنقرا حمل الرسم مش الشاشة).
     ٣٠٠ مللي بس، وممكن يتخطى بـ?hz= أو ?fps= */
  let displayHz = +(new URLSearchParams(location.search).get('hz') || 0) || 0;
  const fpsParam = +(new URLSearchParams(location.search).get('fps') || 0) || 0;
  if (!displayHz) {
    try {
      displayHz = await new Promise((res) => {
        const t = []; let start = 0, done = false;
        const finish = () => {
          if (done) return; done = true;
          const iv = []; for (let i = 1; i < t.length; i++) iv.push(t[i] - t[i - 1]);
          res(hzFromSamples(iv));
        };
        const step = (now) => {
          if (done) return;
          if (!start) start = now;
          t.push(now);
          if (now - start < 300) requestAnimationFrame(step); else finish();
        };
        requestAnimationFrame(step);
        setTimeout(finish, 900);
      });
    } catch (e) { displayHz = 60; }
  }
  if (typeof window !== 'undefined') window.__displayHz = displayHz;
  makeMaterials();
  MK('materials');
  // شاشة تحميل بسيطة لحد ما موديلات Kenney تجهز (أو 9 ثواني بالكتير)
  container.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;' +
    'justify-content:center;font-weight:700;color:#2e3a59;font-size:21px;background:#9fd4f2;' +
    'font-family:system-ui">🏰 بنجهّز بليّة: بيتي…</div>';
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  /* جولة الأداء: مفيش انتظار للموديلات على المسار الحرج.
     البيت بيتبني فورًا بالبدائل الإجرائية، والموديلات بتوصل في الخلفية. */
  // توسعة الجولة 12: البيت والأرض أوسع بكتير (1.52× أفقيًا و1.2× ارتفاعًا)
  // أوض وممرات وسلالم أعرض وسقوف أعلى وجنينة وحمام سباحة أرحب — صفر حشر
  const SX = 1.52, SY = 1.2, SZ = 1.52;
  const scalePt = a => [a[0] * SX, a[1] * SY, a[2] * SZ];
  if (!ROOMS._scaled) {
    for (const r of ROOMS) { r.pos = scalePt(r.pos); r.look = scalePt(r.look); r.kid = scalePt(r.kid); if (r.fpLook) r.fpLook = scalePt(r.fpLook); if (r.lookLand) r.lookLand = scalePt(r.lookLand); if (r.posLand) r.posLand = scalePt(r.posLand); if (r.kidLand) r.kidLand = scalePt(r.kidLand); }
    ROOMS._scaled = true;
  }
  container.innerHTML = '';
  // ما نمسحش ستايل الحاوية الأصلي (position/height) — بنضيف بس اللي ناقص
  if (!container.style.position) container.style.position = 'relative';
  container.style.overflow = 'hidden';
  container.style.background = '#9fd4f2';
  container.style.fontFamily = 'system-ui,"Segoe UI",Tahoma,sans-serif';
  container.style.direction = 'rtl';
  if (!container.clientHeight) container.style.height = '100%';

  const isMobile = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
  // جولة 16: محمود قال «بطئ موت» على موبايله — الوضع الافتراضي على الموبايل
  // بقى «سريع» (دقة 0.8، تأثيرات واقفة، إضاءات أقل ما يمكن)، وفيه زرار
  // جودة واضح: سريع/متوازن/عالي، والاختيار بيتحفظ.
  const qParam = new URLSearchParams(location.search).get('quality');
  let savedQ = null; try { savedQ = localStorage.getItem('bayty-quality'); } catch (e) {}
  let qualityMode = ['fast','balanced','high'].includes(qParam) ? qParam
    : (qParam === 'low' || opts.lowQuality) ? 'fast'
    : ['fast','balanced','high'].includes(opts.quality) ? opts.quality
    : ['fast','balanced','high'].includes(savedQ) ? savedQ
    : (isMobile ? 'fast' : 'balanced');
  const lowQuality = qualityMode === 'fast';
  // الظلال شغالة على الموبايل كمان (طلب المستخدم: الصورة كانت طرية من غير عمق)
  const shadowsOn = new URLSearchParams(location.search).get('shadows') !== '0' && qualityMode !== 'fast';
  // Antialias على الموبايل كان بياكل نص قوة الرسم — مقفول على الموبايل،
  // والدقة الأقل في وضع سريع بتخلي الصورة ناعمة من غيره
  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile && qualityMode !== 'fast', stencil: false,
    alpha: false, powerPreference: 'high-performance' });
  // نبدأ خفيف: الظلال بتشتغل بعد ما المشهد يبان (كانت شغالة من أول فريم = أتقل بداية)
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // الظل بيترسم عند الحاجة بس (أداء موبايل)
  renderer.toneMapping = qualityMode === 'fast' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // جولة 14: دقة 1.0 كانت مبيّنة البكسلات على موبايل محمود — بداية 1.15
  // وسقف 1.3، والجودة التكيفية تنزل فورًا لو الإطارات وقعت (السرعة محفوظة)
  /* دقة الرسم: بنبدأ على min(devicePixelRatio, 2) — قبل كده كانت 1.0 والجهاز
     بيكبّر الصورة 3 مرات فبتبان طرية. التكيّف بينزل لأرضية 1.5، والـ1.0
     مش بيوصلها غير لو الإطارات وحشة فترة طويلة. */
  /* دقة الرسم حسب الوضع — قبل كده «سريع» كان بيبدأ 1.5 زي الباقي فمكانش
     سريع أصلًا على موبايل محمود (848 ألف بكسل كل فريم). دلوقتي:
     سريع يبدأ 0.85 وسقفه 1.0، متوازن 1.15/1.5، عالي 1.5/2.
     والتكيّف بينزل لحد 0.7 لو الإطارات وقعت، وبيرفع بس لما تستقر. */
  const PR_HARD = .7;
  const PR_BY_MODE = { fast: { start: .85, cap: 1.0 }, balanced: { start: 1.15, cap: 1.5 }, high: { start: 1.5, cap: 2 } };
  let maxPixelRatio = Math.min(window.devicePixelRatio || 1, PR_BY_MODE[qualityMode].cap);
  let pixelRatio = Math.min(PR_BY_MODE[qualityMode].start, maxPixelRatio);
  renderer.setPixelRatio(pixelRatio);
  MK('renderer');
  container.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.skyDay);
  scene.fog = new THREE.Fog(CONFIG.skyDay, 85, 175);
  const camera = new THREE.PerspectiveCamera(70, 1, .05, 190); // near أقصر: ما يقصش الدرابزين القريب

  /* ---- الإضاءة السينمائية ---- */
  const hemi = new THREE.HemisphereLight(0xffe2b8, 0xa8845c, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd08a, 3.2);
  sun.position.set(30, 38, 26);
  sun.castShadow = shadowsOn;
  sun.shadow.mapSize.set(qualityMode === 'high' ? 1024 : 512, qualityMode === 'high' ? 1024 : 512);
  sun.shadow.camera.left = -46; sun.shadow.camera.right = 46;
  sun.shadow.camera.top = 46; sun.shadow.camera.bottom = -46;
  sun.shadow.camera.near = 4; sun.shadow.camera.far = 110;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = .03;
  scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(0xbfd9ff, .5);
  fill.position.set(-26, 18, 30); fill.visible = false; scene.add(fill); // مقفولة: إضاءة أقل = أخف
  // إضاءة داخلية دافية في كل أوضة (من غير ظلال عشان الأداء)
  const roomLights = [];
  const addRoomLight = (x, y, z, rooms, intensity = 30, dist = 15) => {
    const l = new THREE.PointLight(CONFIG.lampWarm, intensity, dist * 1.3, 1.7);
    l.position.set(x, y, z); l.userData.rooms = rooms; l.userData.base = intensity;
    scene.add(l); roomLights.push(l); return l;
  };
  addRoomLight(-6.4, 3.3, .4, ['living', 'outside', 'garden', 'guestRoom']);
  addRoomLight(2.0, 3.4, 4.9, ['playRoom'], 20, 10);
  addRoomLight(4.6, 3.4, -.6, ['kitchen', 'outside']);
  addRoomLight(-8.8, 7.6, .4, ['bedroom', 'balcony']);
  addRoomLight(-5.75, 7.6, .2, ['parents', 'parentsBalcony'], 24);
  addRoomLight(-1.75, 7.7, -.6, ['bath', 'bath2'], 22);
  addRoomLight(2.85, 7.7, .2, ['office', 'prayer'], 24);
  addRoomLight(7.05, 7.7, .4, ['guest', 'play', 'terrace', 'roof'], 24);
  addRoomLight(9.6, 2.1, .6, ['laundry'], 30, 9);
  addRoomLight(2.2, 3.5, .6, ['dining'], 22, 11);
  addRoomLight(9.85, 5.6, -.4, ['stairs'], 34, 15); // نور بئر السلّم فوق الدرجات
  const poolLight = new THREE.PointLight(0x35c8ee, 0, 18, 1.6);
  poolLight.position.set(16.2, 1.2, 14.5); scene.add(poolLight);
  const moonLight = new THREE.DirectionalLight(0x9db8e8, 0);
  moonLight.position.set(-28, 34, 18); scene.add(moonLight);

  /* ---- بناء العالم ---- */
  const anim = { flames: [], fireLights: [], lanterns: [], waters: [], smoke: [], clouds: [],
                 interactives: [], tweens: [], family: [] };
  CUR_ANIM = anim;
  const world = G(scene, 0, 0, 0); world.scale.set(SX, SY, SZ);
  const groups = {};
  const DEFERRED = [];
  MK('b_sky_0'); groups.sky = buildSky(world, anim); MK('b_sky_1');
  MK('b_garden_0'); groups.garden = buildGarden(world, anim); MK('b_garden_1');
  MK('b_shell_0'); groups.shell = buildShell(world, anim); MK('b_shell_1');
  MK('b_living_0'); groups.living = G(world, 0, 0, 0); DEFERRED.push(['living', () => buildLiving(world, anim)]); MK('b_living_1');
  MK('b_kitchen_0'); groups.kitchen = G(world, 0, 0, 0); DEFERRED.push(['kitchen', () => buildKitchenDining(world, anim)]); MK('b_kitchen_1');
  MK('b_bedroom_0'); groups.bedroom = G(world, 0, 0, 0); DEFERRED.push(['bedroom', () => buildBedroom(world, anim)]); MK('b_bedroom_1');
  MK('b_bath_0'); groups.bath = G(world, 0, 0, 0); DEFERRED.push(['bath', () => buildBathroom(world, anim)]); MK('b_bath_1');
  MK('b_office_0'); groups.office = G(world, 0, 0, 0); DEFERRED.push(['office', () => buildOffice(world, anim)]); MK('b_office_1');
  MK('b_guest_0'); groups.guestUp = G(world, 0, 0, 0); DEFERRED.push(['guestUp', () => buildGuest(world, anim)]); MK('b_guest_1');
  MK('b_terrace_0'); groups.terrace = G(world, 0, 0, 0); DEFERRED.push(['terrace', () => buildTerrace(world, anim)]); MK('b_terrace_1');
  MK('b_extra_0'); for (const nm of ['guestRoom','playRoom','anasLayan','playUp','groundRooms','laundry','stairs']) groups[nm] = G(world, 0, 0, 0);
  DEFERRED.push(['__extra', () => { const g = buildExtraRooms(world, anim); for (const k in g) { if (groups[k]) world.remove(groups[k]); groups[k] = g[k]; } return null; }]); MK('b_extra_1');
  buildButterflies(world, anim);
  // العيلة من سجلّ الشخصيات CHARACTERS (جاهز لشخصيات محمود اللي هيبعتها)
  const charDefs = (opts.characters || CHARACTERS);
  for (const fd of charDefs.filter(c => !c.hero)) {
    const member = buildCharacter(world, fd, { x: SX, y: SY, z: SZ }, 1);
    member.position.set(fd.x ?? 0, fd.y ?? 0, fd.z ?? 0);
    if (fd.ry != null) member.rotation.y = fd.ry;
    anim.family.push({ g: member, baseY: fd.y, phase: rnd(0, 6), rooms: fd.rooms, id: fd.id, home: [fd.x ?? 0, fd.z ?? 0], wanderR: fd.wanderR });
  }
  const heroDef = charDefs.find(c => c.hero) || { bird: true };
  const kidOuter = .74 * SY;
  const kid = buildCharacter(world, { ...heroDef, bird: true }, { x: 1, y: 1, z: 1 }, kidOuter);
  world.remove(kid); scene.add(kid); kid.scale.setScalar(kidOuter);
  /* قياس ثابت: أصل الموديل فوق رجله بكام — بيتقاس مرة واحدة في وضع الوقوف
     قبل ما الحركة تبدأ، عشان ما يتغيّرش مع الأنيميشن */
  let modelFootOff = 0;
  try {
    kid.updateWorldMatrix(true, true);
    const _kv = new THREE.Vector3(); kid.getWorldPosition(_kv);
    modelFootOff = _kv.y - new THREE.Box3().setFromObject(kid).min.y;
    if (!(modelFootOff > 0.02 && modelFootOff < 0.6)) modelFootOff = 0.172;
  } catch (e) { modelFootOff = 0.172; }
  /* ---- الزائر اللي بيخبط على الباب: نسخة من يوسف واقفة برّه الباب ---- */
  try {
    visitorG = kid.clone(true);
    visitorG.traverse((o) => { if (o.isMesh && o.material) o.material = o.material.clone(); });
    scene.add(visitorG);
    const vx = 1.7, vz = 12.6;
    visitorG.position.set(vx, .29, vz);   // مستوى أرضية البيت — الزائر واقف على الأرض برّه
    visitorG.rotation.y = Math.PI;
    visitorG.visible = false;
  } catch (e) { visitorG = null; try { (window.__baytiDebug ? console.warn : function(){})('visitor build failed', e && e.message); } catch (e2) {} }
  for (const l of [...roomLights, poolLight]) l.position.set(l.position.x * SX, l.position.y * SY, l.position.z * SZ);
  for (const d of (anim.doors || [])) {
    d.pos = scalePt(d.pos);
    if (d.box) d.box = [d.box[0] * SX, d.box[1] * SZ, d.box[2] * SX, d.box[3] * SZ, d.box[4] * SY, d.box[5] * SY];
  }
  MK('settle_0'); settleFurniture(world); MK('settle_1');
  if (typeof window !== 'undefined') window.__inventory = inventoryFurniture(world, groups);
  MK('worldBuilt');
  /* الدمج بيأخد 0.7 ثانية — بنعمله بعد أول إطار مش قبله */
  MK('merged');
  if (typeof window !== 'undefined') window.__remerge = () => REMERGE();
  REMERGE = () => {
    try {
      /* القطع اللي موديلها وصل بقت ثابتة وممكن تتدمج؛ اللي لسه مستنية تفضل محمية */
      anim.pendingFurniture = (anim.pendingFurniture || []).filter(g => PENDING.some(r => !r.done && r.group === g));
      mergeStatic(world, anim, kid, groups);
    } catch (e) { try { (window.__baytiDebug ? console.warn : function(){})('[bayty] remerge failed', e && e.message); } catch (e2) {} }
  };
  /* إخفاء مجموعات الأوض البعيدة عن الأوضة الحالية (room culling) */
  const ROOM_GROUPS = {
    outside: [], garden: [], pool: [],
    balcony: ['bedroom'], parentsBalcony: ['parents'],
    terrace: ['prayer'], roof: ['prayer'],
    living: ['living', 'kitchen', 'groundRooms'],
    dining: ['kitchen', 'living'], kitchen: ['kitchen', 'living'],
    laundry: ['kitchen', 'laundry'],
    stairs: ['kitchen', 'living', 'guestUp'],
    bedroom: ['bedroom', 'parents'], parents: ['parents', 'bedroom'],
    bath: ['bath', 'bath2'], bath2: ['bath2', 'bath'],
    office: ['office', 'prayer'], prayer: ['prayer', 'office'],
    guest: ['guestUp', 'anasLayan', 'playUp'],
    play: ['playUp', 'guestUp', 'anasLayan'],
    guestRoom: ['groundRooms', 'living'], playRoom: ['groundRooms', 'kitchen'],
  };
  /* إخفاء صارم: برّه البيت بس بنشوف الجنينة والسما والتراس. جوه الأوض
     بنخفي اللي ورا الحيطان (كان بيترسم كله وبيعمل overdraw وتهنيج). */
  const EXTERIOR_GROUPS = {
    outside: ['shell', 'garden', 'sky', 'terrace'],
    garden: ['shell', 'garden', 'sky', 'terrace'],
    pool: ['shell', 'garden', 'sky', 'terrace'],
    balcony: ['shell', 'garden', 'sky', 'terrace'],
    parentsBalcony: ['shell', 'garden', 'sky', 'terrace'],
    terrace: ['shell', 'garden', 'sky', 'terrace'],
    roof: ['shell', 'garden', 'sky', 'terrace'],
    living: ['shell', 'garden'], dining: ['shell', 'garden'],
    kitchen: ['shell', 'garden'], laundry: ['shell'],
    stairs: ['shell'], guestRoom: ['shell', 'garden'], playRoom: ['shell', 'garden'],
    bedroom: ['shell', 'garden', 'terrace'], parents: ['shell', 'garden', 'terrace'],
    prayer: ['shell', 'garden', 'terrace'],
    bath: ['shell'], bath2: ['shell'], office: ['shell'],
    guest: ['shell'], play: ['shell'],
  };
  let visibleGroups = [];
  function applyCulling(roomId) {
    const show = new Set([...(EXTERIOR_GROUPS[roomId] || ['shell']),
                          ...(ROOM_GROUPS[roomId] || [])]);
    visibleGroups = [...show];
    for (const [name, grp] of Object.entries(groups)) grp.visible = show.has(name);
    if (anim.outBuckets) {
      anim.outBuckets.ext.visible = ['garden', 'terrace'].some(g => show.has(g));
      anim.outBuckets.shell.visible = show.has('shell');
    }

    for (const f of anim.family) f.g.visible = f.rooms.includes(roomId);
    for (const b of anim.butterflies || []) b.g.visible = show.has('garden');
    if (typeof markDayNightDirty === 'function') markDayNightDirty();
  }
  try { window.__applyCulling = applyCulling; } catch (e) {}
  /* ---- هوك وضع الشخصيات: يحط أي شخصية في أي مكان في العالم بإحداثيات العالم
     الحقيقية، ويحوّلها لإحداثيات الأب اللي الشخصية متربطة بيه، ويثبّت ارتفاعها
     عشان حركة التمايل ما ترجّعهاش لمكانه الأصلي. ---- */
  function placeCharacter(id, wx, wy, wz, ry, rooms) {
    const f = anim.family.find(f => f.id === id);
    if (!f || !f.g) return null;
    f.g.parent.updateWorldMatrix(true, false);
    const inv = new THREE.Matrix4().copy(f.g.parent.matrixWorld).invert();
    const v = new THREE.Vector3(wx, wy, wz).applyMatrix4(inv);
    f.g.position.copy(v);
    f.baseY = v.y;
    if (ry != null) f.g.rotation.y = ry;
    if (rooms) f.rooms = rooms;
    f.g.visible = true;
    return { id: f.id, local: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] };
  }
  /* ---- رجل يوسف على الأرض بالظبط ----
     الموديل أصله فوق رجله بـ١٧سم، وgroundY مش دقيق جوّه الأوض (بيرجّع ٠.٢٤
     والأرض الحقيقية ٠.٣٣ مثلاً). فبنقيس بالراي على أرض الأوضة نفسها وبعدين
     نظبط الارتفاع بالفرق المقاس. مفيش تخمين. */
  let footFix = 0, footFixRoom = null, floorAbs = NaN;
  /* أرض الأوضة الحقيقية: أكبر سطح أفقي في جروب الأوضة (مش تخمين، ومش راي
     ممكن يخبط في كنبة). النتيجة بتتخزن لكل أوضة. */
  const floorTopCache = new Map();
  function floorUnder(x, z, refY) {
    const key = state.room + '@' + x.toFixed(1) + ',' + z.toFixed(1);
    if (floorTopCache.has(key)) return floorTopCache.get(key);
    let best = NaN;
    const bb = new THREE.Box3(), sz = new THREE.Vector3();
    const consider = (root) => {
      root.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        let q = o; while (q) { if (!q.visible) return; q = q.parent; }
        bb.setFromObject(o);
        if (!isFinite(bb.min.y)) return;
        bb.getSize(sz);
        if (sz.y > 1.4) return;                       // مش بلاطة، ده جسم
        if (sz.x * sz.z < 0.5) return;
        if (x < bb.min.x || x > bb.max.x || z < bb.min.z || z > bb.max.z) return;  // النقطة مش فوقها
        const top = bb.max.y;
        if (top > refY + 0.45) return;                // أعلى من رجله = ترابيزة/سرير مش أرض
        if (!isFinite(best) || top > best) best = top;  // أعلى سطح تحته = اللي واقف عليه
      });
    };
    if (groups[state.room]) consider(groups[state.room]);
    if (!isFinite(best)) consider(world);
    floorTopCache.set(key, best);
    return best;
  }
  const roomFloorTop = () => floorUnder(kidTarget.x, kidTarget.z, kidTarget.y + 0.25);
  function measureFootFix() {
    try {
      const x = kidTarget.x, z = kidTarget.z;
      const groundGuess = groundY(x, z, kidTarget.y);
      let floorReal = roomFloorTop();
      if (!isFinite(floorReal)) {
        const grp = groups[state.room] || scene;
        const ray = new THREE.Raycaster(new THREE.Vector3(x, kidTarget.y + 2.5, z),
          new THREE.Vector3(0, -1, 0), 0, 6);
        const hits = ray.intersectObject(grp, true).filter((h) => {
          let q = h.object; while (q) { if (!q.visible) return false; q = q.parent; } return true;
        });
        if (hits.length) {
          floorReal = hits[0].point.y;
          for (const h of hits) if (Math.abs(h.point.y - groundGuess) < Math.abs(floorReal - groundGuess)) floorReal = h.point.y;
        }
      }
      if (!isFinite(floorReal)) { floorAbs = NaN; return modelFootOff; }
      /* تصحيح الأرض ما ينزّلش يوسف تحت الأرض المعروفة: فى المطبخ الـraycast كان بيصطاد
         الأرض اللى برّه البيت (تحت الأوضة) فينزل يوسف متر تحت الأرض ويعلق. */
      /* فى المطبخ الـraycast بيصطاد الأرض اللى برّه البيت (-0.86) بدل أرضية المطبخ (0.24)
         فينزل يوسف تحت الأرض ويعلق. أرضية groundY هى المرجع، والتصحيح يبقى فى حدود معقولة. */
      if (Math.abs(floorReal - groundGuess) > .6) floorReal = groundGuess;  // قراية غلط (أرض برّه البيت): نرجع لأرضية groundY
      floorAbs = THREE.MathUtils.clamp(floorReal, groundGuess - .2, groundGuess + .5);
      return THREE.MathUtils.clamp(modelFootOff + (floorAbs - groundGuess), -.2, .5);
    } catch (e) { return modelFootOff || 0; }
  }
  /* رجل كل فرد من العيلة على أرض أوضته */
  function fixFamilyFeet() {
    for (const f of anim.family) {
      const g = f.g;
      if (!g || !g.visible) continue;
      if (f.rooms && typeof state !== 'undefined' && state.room && f.rooms.indexOf(state.room) < 0) continue;
      try {
        g.updateWorldMatrix(true, true);
        const wp = new THREE.Vector3(); g.getWorldPosition(wp);
        let ft = floorUnder(wp.x, wp.z, wp.y + 0.1);
        if (!isFinite(ft)) ft = groundY(wp.x, wp.z, wp.y); /* مفيش بلاطة متقاسة فوقه (أنس): أرضية groundY بدل ما نسيبه غايص */
        if (!isFinite(ft)) continue;
        /* بنقيس الرجل نفسها دلوقتي (مش إزاحة محفوظة) — القياس ده بيثبت على نفسه */
        const feet = new THREE.Box3().setFromObject(g).min.y;
        const d = ft - feet;
        if (Math.abs(d) > 0.6) continue; /* قراية أرض غلط (دور تاني) ما تنزّلش الشخصية */
        if (Math.abs(d) > 0.004) { f.baseY = g.position.y + d / SY; g.position.y = f.baseY; }
      } catch (e) {}
    }
  }
  try { window.__fixFamilyFeet = fixFamilyFeet; } catch (e) {}
  const kidTarget = new THREE.Vector3(-.8 * SX, -.7 * SY, 16.5 * SZ);
  /* ---- واجهة التحكم ---- */
  const ui = document.createElement('div');
  ui.className = 'h3d-ui';
  ui.style.fontFamily = "var(--bayti-ar, 'HeroAr', system-ui)";
  ui.innerHTML = `
    <style>
      .h3d-top{position:absolute;top:0;right:0;left:0;z-index:6;display:flex;flex-direction:column;gap:6px;
        padding:calc(8px + env(safe-area-inset-top,0px)) 10px 10px;box-sizing:border-box;
        background:linear-gradient(180deg,rgba(20,28,44,.55),rgba(20,28,44,0));pointer-events:none}
      .h3d-row{display:flex;flex-wrap:nowrap;gap:5px;align-items:stretch;justify-content:center;pointer-events:none}
      .h3d-row button{pointer-events:auto;border:0;border-radius:16px;padding:6px 6px;min-height:44px;
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
        min-width:0;flex:0 1 auto;overflow:hidden;
        font-size:clamp(9px,2.55vw,13px);line-height:1.1;white-space:nowrap;font-weight:700;
        box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;font-family:inherit}
      .h3d-row button .e{font-size:1.35em;line-height:1;display:block}
      .h3d-row button .t{display:block;font-size:.92em;letter-spacing:-.6px}
      .h3d-title{flex:1 1 auto;min-width:0;text-align:center;color:#fff;font-weight:700;
        font-size:clamp(13px,4vw,16px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        text-shadow:0 2px 8px rgba(0,0,0,.45)}
      .h3d-hint{align-self:center;max-width:96%;text-align:center;color:#fff;
        font-size:clamp(11px,3.1vw,12.5px);font-weight:700;line-height:1.5;
        text-shadow:0 2px 6px rgba(0,0,0,.6);background:rgba(20,28,44,.35);
        border-radius:999px;padding:3px 12px;pointer-events:none}
      @media (max-width:560px){ .h3d-title{display:none} }
      /* ---- أفقي: الشريطين في سطر واحد فوق شمال، والكلام تحتهم في النص ----
         قبل كده كانوا سطرين فوق بعض والكلام تحتهم، فالصف التاني كان بيركب على الشريط
         وعلى العنوان، والزراير كانت بتتقص ورا لوحة الصلاة. */
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-top{flex-direction:row;flex-wrap:wrap;align-items:flex-start;justify-content:center;
          gap:6px 10px;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px}
        .h3d-row{justify-content:center;flex-wrap:nowrap;gap:4px}
        .h3d-row button{min-height:38px;padding:4px 7px;border-radius:13px;font-size:clamp(9.5px,1.2vw,12.5px)}
        .h3d-row button .t{font-size:.8em;letter-spacing:-.8px}
        .h3d-row button .e{font-size:1.15em}
        .h3d-title{display:none}
        .h3d-hint{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom,0px));
          max-width:62vw;font-size:11.5px;z-index:71;background:rgba(20,28,44,.55)}
      }
      /* لوحة مفتوحة: الشريط العلوي يفضل ظاهر وفوق اللوحة، والأزرار بس هي اللي بتستقبل اللمس */
      .h3d-ui.sheet-open .h3d-top{opacity:1;pointer-events:none;z-index:71;transition:none}
      .h3d-ui.sheet-open .h3d-top button{pointer-events:none !important}
      /* تنبيه الصلاة ما يبانش فوق أى شيت مفتوح */
      .h3d-ui.sheet-open [data-role="prayprompt"]{display:none !important}
      .h3d-ui [data-role="map"],.h3d-ui [data-role="shop"],.h3d-ui [data-role="stories"],.h3d-ui [data-role="prayer"],.h3d-ui [data-role="hub"]{padding:150px 10px 86px;box-sizing:border-box}
      /* ---- وضع اللعب الحر: شريط المهام والأهداف والوقت يختفي، ويفضل زرار رجوع واضح ---- */
      .h3d-fp{pointer-events:auto;align-self:center;border:2px solid rgba(255,255,255,.85);border-radius:999px;
        padding:9px 18px;min-height:40px;font-family:inherit;font-weight:700;white-space:nowrap;
        font-size:clamp(12px,3.4vw,14.5px);background:#fff;color:#2e3a59;cursor:pointer;
        box-shadow:0 6px 18px rgba(0,0,0,.3)}
      .h3d-ui.freeplay .h3d-row button:not([data-act="shop"]),
      .h3d-ui.freeplay .h3d-title,
      .h3d-ui.freeplay .h3d-hint{display:none !important}
      .h3d-ui.freeplay [data-role="ms-chip"]{display:none !important}
      .h3d-ui.freeplay .h3d-fp{background:#2e6f5e;color:#fff}
  /* ---- هدية الأسبوع: صندوق بيلف عليه لمعة، دوسة واحدة تفتحه ---- */
      .h3d-gift{pointer-events:auto;position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:10px;z-index:73;
        width:54px;height:54px;border-radius:50%;border:3px solid #ffd23f;background:#fffdf3;
        font-size:26px;line-height:1;display:none;align-items:center;justify-content:center;
        box-shadow:0 8px 22px rgba(0,0,0,.32);cursor:pointer;font-family:inherit;
        animation:h3dGiftPulse 1.4s ease-in-out infinite}
      .h3d-ui.has-gift .h3d-gift{display:flex}
      @keyframes h3dGiftPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
      /* في الوضع العادي الزرارين تحت الشريط عشان ما يغطوش زراير الأنشطة */
      .h3d-ui:not(.freeplay) .h3d-gift{top:calc(150px + env(safe-area-inset-top,0px))}
      .h3d-ui:not(.freeplay) .h3d-music{top:calc(212px + env(safe-area-inset-top,0px))}
      /* ---- أفقي: زرار الهدية والموسيقى ينزلوا جوه الشريط السفلي (شمال ويمين) ----
         في الوضع الأفقي الشاشة قصيرة، وكانوا بيركبوا على كلام البليّة وعلى الجويستيك
         وعلى زرار العصفورة. هنا بقوا في الأطراف الفاضية من الشريط السفلي. */
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-ui .h3d-gift,.h3d-ui:not(.freeplay) .h3d-gift{position:fixed;top:auto;bottom:calc(7px + env(safe-area-inset-bottom,0px));
          left:10px;width:46px;height:46px;font-size:22px;border-width:2px}
        .h3d-ui .h3d-music,.h3d-ui:not(.freeplay) .h3d-music{position:fixed;top:auto;bottom:calc(7px + env(safe-area-inset-bottom,0px));
          left:auto;right:10px;width:46px;height:46px;font-size:20px;border-width:2px}
        /* كارت الاحتفال/الهدية في الأفقي: الشاشة قصيرة فبنصغّره عشان يدخل في ارتفاع ٣٦٠ و٣٩٠ */
        .h3d-ui [data-role="celebrate"]{align-items:center;z-index:72 !important}
      }
      .h3d-music{pointer-events:auto;position:absolute;top:calc(70px + env(safe-area-inset-top,0px));left:10px;z-index:73;
        width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:#fff;
        color:#2e3a59;font-size:21px;line-height:1;display:flex;align-items:center;justify-content:center;
        box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;font-family:inherit}
      /* واللوحة تبدأ تحت الشريط عشان ما يتغطاش محتواها */
      .h3d-ui.sheet-open [data-role]{padding-top:calc(70px + env(safe-area-inset-top,0px))}
      .h3d-ui.sheet-open .pr-sheet{top:auto;max-height:44%}
      /* الشريط السفلي: أربع أزرار بس (العين/الصوت/العملات/ارجع) */
      .h3d-bottom{position:absolute;bottom:0;right:0;left:0;z-index:70;display:flex;gap:10px;
        align-items:center;justify-content:center;
        padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));box-sizing:border-box;
        background:linear-gradient(0deg,rgba(20,28,44,.55),rgba(20,28,44,0));pointer-events:none}
      .h3d-bottom button{pointer-events:auto;border:0;border-radius:999px;padding:11px 14px;
        font-size:clamp(12px,3.6vw,15px);font-weight:700;line-height:1.15;white-space:nowrap;
        min-height:48px;min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;
        background:#fff;color:#2e3a59;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;font-family:inherit}
      @media (max-width:380px){
        .h3d-bottom{gap:6px;padding:8px 6px calc(8px + env(safe-area-inset-bottom,0px))}
        .h3d-bottom button{flex:1 1 0;padding:10px 6px;font-size:12px;min-height:46px}
      }
      .h3d-bottom button[data-act="eye"]{background:#ffc23c}
      @media (orientation:landscape) and (max-height:620px){
        .h3d-bottom{padding:6px 12px calc(6px + env(safe-area-inset-bottom,0px))}
        .h3d-bottom button{padding:8px 14px;font-size:13px}
      }
      /* نافذة الأوض: صغيرة وشيكة — 3 أعمدة على الشاشات الأعرض */
      .h3d-ui [data-role="mapsheet"]{padding:14px !important;width:min(92vw,440px) !important;max-height:84vh !important}
      /* الدكان: القاعدة العامة بتزود ٧٠px فوق كل [data-role] فبتعمل فراغ جوه الشيت */
      .h3d-ui.sheet-open [data-role="shop-coins"],
      .h3d-ui.sheet-open [data-role="char-list"],
      .h3d-ui.sheet-open [data-role="skin-list"],
      .h3d-ui.sheet-open [data-role="shop-list"]{padding-top:0 !important}
      /* كارت الاحتفال/الهدية مش لوحة: لما يظهر كان بيتحسب "لوحة مفتوحة" فياخد
         الـ٧٠px بتاعت اللوحات، فالكارت كان يكبر ويطلع برّه الشاشة في الوضع الأفقي */
      .h3d-ui.sheet-open [data-role="celebrate"],
      .h3d-ui.sheet-open [data-role="celebrate"] [data-role]{padding-top:0 !important}
      @media (min-width:600px){ .h3d-ui [data-role="mapgrid"]{grid-template-columns:repeat(3,1fr) !important} }
      /* إصلاح ٢٤-١٢: الشيتات تقف فوق الشريط السفلي، وآخر سطر يوصل بالسكرول */
      .pr-root .pr-sheet,.sr-root .sr-sheet,.fr-root .fr-sheet,.lr-root .lr-sheet,
      .as-root .as-sheet,.gd-root .gd-sheet{
        bottom:calc(84px + env(safe-area-inset-bottom,0px)) !important;
        max-height:calc(100% - 216px) !important}
      .pr-body,.sr-body,.fr-body,.lr-body,.as-body,.gd-body{
        padding-bottom:30px !important;scroll-padding-bottom:30px}
      .h3d-ui [data-role="shop"],.h3d-ui [data-role="family"],.h3d-ui [data-role="math"],
      .h3d-ui [data-role="games"],.h3d-ui [data-role="album"],.h3d-ui [data-role="act"],
      .h3d-ui [data-role="sadaqah"],.h3d-ui [data-role="prayer"],.h3d-ui [data-role="map"],
      .h3d-ui [data-role="door"],.h3d-ui [data-role="whoplay"]{
        padding-bottom:calc(88px + env(safe-area-inset-bottom,0px)) !important;box-sizing:border-box}
      .h3d-ui [data-role="shop"]>div,.h3d-ui [data-role="family"]>div,.h3d-ui [data-role="math"]>div,
      .h3d-ui [data-role="games"]>div,.h3d-ui [data-role="album"]>div,.h3d-ui [data-role="act"]>div,
      .h3d-ui [data-role="sadaqah"]>div,.h3d-ui [data-role="prayer"]>div,.h3d-ui [data-role="map"]>div,
      .h3d-ui [data-role="door"]>div,.h3d-ui [data-role="whoplay"]>div{
        max-height:100% !important;box-sizing:border-box;scroll-padding-bottom:34px}
      .h3d-ui [data-role="mapsheet"]{max-height:100% !important}
      /* الدكان: مسافة فوق العنوان عشان الشريط العلوي العائم ما يغطيهوش */
      .h3d-ui [data-role="char-list"]{padding-top:0 !important}
      .h3d-ui.sheet-open .h3d-hint{display:none !important}
      .h3d-ui.sheet-open .h3d-bottom{padding-top:10px !important}
      .h3d-ui.sheet-open [data-role]{padding-top:0}
      .h3d-ui [data-role="math"],.h3d-ui [data-role="games"],.h3d-ui [data-role="album"],
      .h3d-ui [data-role="act"],.h3d-ui [data-role="sadaqah"],.h3d-ui [data-role="prayer"],
      .h3d-ui [data-role="map"],.h3d-ui [data-role="door"],.h3d-ui [data-role="whoplay"]{
        padding-top:calc(136px + env(safe-area-inset-top,0px)) !important}
      @media (orientation:landscape) and (max-height:620px){
        .pr-root .pr-sheet,.sr-root .sr-sheet,.fr-root .fr-sheet,.lr-root .lr-sheet,
        .as-root .as-sheet,.gd-root .gd-sheet{
          bottom:calc(68px + env(safe-area-inset-bottom,0px)) !important;
          max-height:calc(100% - 140px) !important}
        .h3d-ui [data-role="shop"],.h3d-ui [data-role="family"],.h3d-ui [data-role="math"],
        .h3d-ui [data-role="games"],.h3d-ui [data-role="album"],.h3d-ui [data-role="act"],
        .h3d-ui [data-role="sadaqah"],.h3d-ui [data-role="prayer"],.h3d-ui [data-role="map"],
        .h3d-ui [data-role="door"],.h3d-ui [data-role="whoplay"]{
          padding-bottom:calc(70px + env(safe-area-inset-bottom,0px)) !important}
      }

      /* ---- تنظيم الواجهة (٢٤-١٢ بالليل): نظام واحد لكل الزراير ----
         فوق: صفين متساويين. شمال: عمود واحد (حاجاتي/هدية/موسيقى) بمقاس
         واحد ومسافات ثابتة من غير ركوب على بعض. تحت: شريط متساوي.
         ولوحة مفتوحة = الزراير العائمة تختفي عشان ما تزحمش المحتوى. */
      .h3d-row{gap:4px}
      .h3d-row button{flex:1 1 0;border:2px solid rgba(255,255,255,.55);border-radius:14px;
        min-height:46px;padding:5px 2px;box-shadow:0 3px 10px rgba(0,0,0,.22)}
      .h3d-bottom{gap:6px}
      .h3d-bottom button{flex:1 1 0;border:2px solid rgba(255,255,255,.55);min-height:50px;
        padding:10px 4px;font-size:13px;letter-spacing:-.3px;
        box-shadow:0 3px 10px rgba(0,0,0,.22)}
      .h3d-ui [data-act="hub"],.h3d-gift,.h3d-music,.h3d-ui [data-act="bird"]{
        width:52px !important;height:52px !important;border-radius:50% !important;
        border:3px solid #ffd23f !important;background:#fffdf3 !important;
        box-shadow:0 5px 14px rgba(0,0,0,.26) !important}
      .h3d-ui [data-act="hub"]{left:10px !important;top:calc(196px + env(safe-area-inset-top,0px)) !important;z-index:12}
      .h3d-ui:not(.freeplay) .h3d-gift{top:calc(316px + env(safe-area-inset-top,0px))}
      .h3d-ui:not(.freeplay) .h3d-music{top:calc(256px + env(safe-area-inset-top,0px))}
      .h3d-ui.freeplay [data-act="hub"]{top:calc(132px + env(safe-area-inset-top,0px)) !important}
      .h3d-ui.sheet-open .h3d-gift,.h3d-ui.sheet-open .h3d-music,
      .h3d-ui.sheet-open [data-act="bird"]{display:none !important}
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-ui [data-act="hub"]{top:calc(58px + env(safe-area-inset-top,0px)) !important;
          width:46px !important;height:46px !important}
        .h3d-ui [data-act="bird"]{bottom:calc(64px + env(safe-area-inset-bottom,0px)) !important;
          width:46px !important;height:46px !important}
        .h3d-ui .h3d-gift,.h3d-ui:not(.freeplay) .h3d-gift{top:auto !important;bottom:calc(64px + env(safe-area-inset-bottom,0px)) !important}
        .h3d-ui .h3d-music,.h3d-ui:not(.freeplay) .h3d-music{top:auto !important;bottom:calc(118px + env(safe-area-inset-bottom,0px)) !important}
        .h3d-row button{flex:0 1 auto;min-height:40px}
      }
    </style>
    <div class="h3d-top" style="z-index:70">
      <div class="h3d-row">
        <div class="h3d-title">🏰 بليّة: بيتي</div>
        <button data-act="prayerbar" style="background:#fff;color:#2e3a59"><span class="e">🕌</span><span class="t">الصلاة</span></button>
        <button data-act="wudubar" style="background:#fff;color:#2e3a59"><span class="e">💧</span><span class="t">الوضوء</span></button>
        <button data-act="quranbar" style="background:#fff;color:#2e3a59"><span class="e">📗</span><span class="t">القرآن</span></button>
        <button data-act="family" style="background:#fff;color:#2e3a59"><span class="e">📖</span><span class="t">الحكايات</span></button>
        <button data-act="shop" style="background:#fff;color:#2e3a59"><span class="e">🛍️</span><span class="t">الدكان</span></button>
        <button data-act="sadaqahbar" style="background:#fff;color:#2e3a59"><span class="e">🤲</span><span class="t">الصدقة</span></button>
      </div>
      <div class="h3d-row">
        <button data-act="map" style="background:#fff;color:#2e3a59"><span class="e">🗺️</span><span class="t">الأوض</span></button>
        <button data-act="prayertimes" style="background:#fff;color:#2e3a59"><span class="e">⏰</span><span class="t">المواقيت</span></button>
        <button data-act="math" style="background:#fff;color:#2e3a59"><span class="e">🔢</span><span class="t">الحساب</span></button>
        <button data-act="games" style="background:#fff;color:#2e3a59"><span class="e">🎮</span><span class="t">الألعاب</span></button>
        <button data-act="night" style="background:#2e3a59;color:#ffe9b0"><span class="e">🌙</span><span class="t">ليل</span></button>
        <button data-act="quality" style="background:#2e6f5e;color:#fff"><span class="e">⚡</span><span class="t">سريع</span></button>
      </div>
      <div data-role="hint" class="h3d-hint">بليّة: بيتي · دوس على أوضة… أو على أي حاجة جوّه ✨</div>
      <button data-act="freeplay" class="h3d-fp">🎈 لعب حر</button>
      <button data-act="gift" class="h3d-gift" aria-label="هدية الأسبوع">🎁</button>
      <button data-act="music" class="h3d-music" aria-label="الموسيقى">🎵</button>
    </div>
    <div data-role="doorprompt" style="position:absolute;right:12px;bottom:92px;z-index:10;
      box-sizing:border-box;max-width:calc(100vw - 192px);display:none;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;
      background:rgba(20,28,44,.86);border:2px solid rgba(255,255,255,.7);
      border-radius:26px;padding:9px 11px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
      <span data-role="doorlabel" style="color:#fff;font-weight:700;font-size:15px;white-space:nowrap;flex:1 1 100%;text-align:center">باب</span>
      <button data-act="dooropen" style="border:0;border-radius:999px;padding:11px 18px;font-size:16px;font-weight:700;min-height:46px;background:#ffc23c;color:#2e3a59;cursor:pointer">افتح 🚪</button>
      <button data-act="doorclose" style="border:0;border-radius:999px;padding:11px 18px;font-size:16px;font-weight:700;min-height:46px;background:#fff;color:#2e3a59;cursor:pointer">اقفل</button>
    </div>
    <button data-act="bird" aria-label="العصفورة" style="position:absolute;right:12px;bottom:150px;z-index:12;
      width:56px;height:56px;border-radius:50%;border:3px solid #ffd23f;background:#fffdf3;
      font-size:26px;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;
      display:flex;align-items:center;justify-content:center">🦜</button>
    <div data-role="birdtalk" style="position:absolute;left:8px;bottom:92px;transform:translateY(6px) scale(.96);
      z-index:12;max-width:min(74vw,320px);background:rgba(255,253,243,.94);border:2px solid #ffd23f;color:#4a3a10;
      font-weight:700;font-size:12.5px;line-height:1.5;border-radius:14px;padding:7px 10px;
      box-shadow:0 6px 16px rgba(0,0,0,.2);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;
      text-align:right"></div>
    <div data-role="toast" style="position:absolute;left:50%;bottom:150px;transform:translateX(-50%) scale(.9);
      z-index:98;background:rgba(255,194,60,.96);color:#2e3a59;font-weight:700;font-size:19px;
      border-radius:999px;padding:10px 22px;box-shadow:0 8px 24px rgba(0,0,0,.3);opacity:0;
      pointer-events:none;transition:opacity .25s,transform .25s;white-space:nowrap"></div>
    <div data-role="learn" style="position:absolute;right:8px;left:8px;bottom:212px;
      z-index:10;display:none;gap:8px;flex-wrap:wrap;justify-content:flex-end;box-sizing:border-box;pointer-events:none">
      <button data-act="roomcontent" style="pointer-events:auto;border:3px solid #fff;border-radius:22px;padding:11px 14px;
        white-space:normal;word-break:break-word;max-width:100%;box-sizing:border-box;
        font-size:clamp(13px,3.9vw,16px);line-height:1.35;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer;
        box-shadow:0 8px 22px rgba(0,0,0,.3)">🕌 المحتوى هنا — افتح</button>
    </div>
    <div class="h3d-bottom" data-role="bottombar">
      <button data-act="eye">👁️ العين</button>
      <button data-act="sound">🔊 الصوت</button>
      <button data-act="coins">🪙 <span data-role="coincount">0</span></button>
      <button data-act="back">↩️ بيتي</button>
    </div>
    <div data-role="roomfade" style="position:absolute;inset:0;z-index:55;background:#0e2a3a;opacity:0;pointer-events:none"></div>
    <div data-role="celebrate" style="position:absolute;inset:0;z-index:60;display:none;
      align-items:center;justify-content:center;pointer-events:none">
      <div data-role="celebrate-card" style="position:relative;background:linear-gradient(180deg,#fff8e6 0%,#ffeec4 55%,#ffe3a8 100%);
        border:4px solid #ffc23c;border-radius:28px;padding:16px 22px 18px;box-shadow:0 18px 50px rgba(0,0,0,.35),0 0 0 8px rgba(255,255,255,.35) inset;
        text-align:center;max-width:min(84vw,330px);box-sizing:border-box;
        transform:scale(.7);opacity:0;transition:transform .25s cubic-bezier(.2,1.4,.5,1),opacity .25s">
        <button data-role="celebrate-x" class="h3d-x" style="display:none">✕</button>
        <div data-role="celebrate-emoji" style="font-size:40px;line-height:1">🎉</div>
        <div data-role="celebrate-imgwrap" style="display:none;margin:2px auto 0;width:min(52vw,170px);height:min(52vw,170px);
          border-radius:24px;background:radial-gradient(circle at 50% 42%,#ffffff 0%,#fff6de 62%,#ffe9b8 100%);
          border:3px solid #ffe0a0;box-shadow:0 6px 16px rgba(180,120,20,.18) inset;
          align-items:center;justify-content:center">
          <img data-role="celebrate-img" alt="" style="width:82%;height:82%;object-fit:contain;display:block">
        </div>
        <div data-role="celebrate-title" style="font-size:21px;font-weight:700;color:#5a3a00;margin-top:10px"></div>
        <div data-role="celebrate-sub" style="font-size:15px;font-weight:700;color:#7a5a20;margin-top:6px;line-height:1.5"></div>
        <button data-role="celebrate-btn" style="display:none;margin-top:12px;width:100%;border:0;border-radius:999px;
          padding:13px;font-size:17px;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer;font-family:inherit">خد الهدية</button>
      </div>
    </div>
    <div data-role="door" style="position:absolute;inset:0;z-index:42;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,420px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto;text-align:center">
        <div style="font-size:20px;font-weight:700;color:#2e3a59">🚪 حد خبط على الباب</div>
        <div data-role="door-body" style="margin-top:8px"></div>
        <button data-act="door-help" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:13px;
          font-size:16px;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer">أساعده</button>
        <button data-act="door-later" style="margin-top:8px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">مش دلوقتي</button>
      </div>
    </div>
    <div data-role="shop" style="position:absolute;inset:0;z-index:42;display:none;align-items:flex-start;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px);padding:204px 10px 12px;box-sizing:border-box">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:100%;overflow-y:auto">
        <div style="height:6px;flex:0 0 auto"></div>
        <div style="font-size:20px;font-weight:700;color:#2e3a59;text-align:center">🛍️ دكان يوسف</div>
        <div data-role="shop-coins" style="display:flex;align-items:center;justify-content:center;gap:6px;height:22px;overflow:hidden;line-height:1.2;font-size:14px;font-weight:700;color:#6b7a99;margin:4px 0 10px"></div>
        <div style="font-size:15px;font-weight:700;color:#2e3a59;text-align:center;line-height:1.2;margin:2px 0 8px">🧑 شخصيات يوسف</div>
        <div data-role="char-list" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        <div style="font-size:15px;font-weight:700;color:#2e3a59;text-align:center;line-height:1.2;margin:2px 0 8px">✨ أشكال الأيقونات</div>
        <div data-role="skin-list" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        <div style="font-size:15px;font-weight:700;color:#2e3a59;text-align:center;line-height:1.2;margin:14px 0 8px">🛍 هدوم يوسف</div>
        <div data-role="shop-list" style="display:flex;flex-direction:column;gap:8px"></div>
        <button data-act="shop-close" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="family" style="position:absolute;inset:0;z-index:43;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px);padding:156px 10px 10px;box-sizing:border-box">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:100%;overflow-y:auto">
        <div style="position:sticky;top:-16px;z-index:2;background:rgba(255,251,242,.985);
          display:flex;align-items:center;gap:8px;padding:8px 0 6px;margin:-4px 0 2px">
          <div data-role="fam-title" style="flex:1;font-size:19px;font-weight:700;color:#2e3a59;text-align:center">📖 حكايات العيلة</div>
          <button data-act="fam-close" style="border:0;background:#eef2f7;border-radius:10px;padding:8px 12px;
            font-weight:700;color:#2e3a59;font-size:14px;cursor:pointer">اقفل</button>
        </div>
        <div data-role="fam-body" style="margin-top:10px"></div>
        <button data-act="fam-close" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="math" style="position:absolute;inset:0;z-index:44;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto;text-align:center">
        <div style="font-size:20px;font-weight:700;color:#2e3a59">🔢 الحساب</div>
        <div data-role="mth-q" style="font-weight:700;color:#2e3a59;font-size:22px;line-height:1.5;margin:10px 0 4px"></div>
        <div data-role="mth-dots" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0 10px"></div>
        <div data-role="mth-opts" style="display:flex;gap:8px;justify-content:center"></div>
        <div data-role="mth-stars" style="margin-top:12px;font-weight:700;color:#7a5a3a;font-size:14px"></div>
        <button data-act="mth-close" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="games" style="position:absolute;inset:0;z-index:45;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto;text-align:center">
        <div data-role="gm-title" style="font-size:20px;font-weight:700;color:#2e3a59">🎮 لعبة</div>
        <div data-role="gm-body" style="margin-top:10px"></div>
        <button data-act="gm-close" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="album" style="position:absolute;inset:0;z-index:46;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,249,238,.98);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto;text-align:center">
        <div style="font-size:21px;font-weight:700;color:#7a5a3a">ستيكراتي</div>
        <div data-role="alb-count" style="font-size:14px;font-weight:700;color:#9a7b5a;margin-top:2px"></div>
        <div data-role="alb-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px"></div>
        <div data-role="alb-empty" style="display:none;margin-top:12px;font-size:15px;font-weight:700;color:#b49b80">لسه مفيش ستيكرات، العب واجمع</div>
        <button data-act="alb-close" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#7a5a3a;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="act" style="position:absolute;inset:0;z-index:47;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.30);backdrop-filter:blur(2px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,420px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);text-align:center">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px">
          <div data-role="act-title" style="font-size:20px;font-weight:700;color:#2e3a59">فعل</div>
          <button data-act="act-say" title="اسمع" style="border:0;border-radius:999px;width:44px;height:44px;min-width:44px;min-height:44px;
            background:#fff3d6;color:#9a6a12;font-size:16px;cursor:pointer;font-family:inherit">🔊</button>
        </div>
        <div data-role="act-hint" style="font-size:13.5px;font-weight:700;color:#6b7a99;margin-top:4px"></div>
        <div data-role="act-prog" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;min-height:44px;margin:10px 0 4px"></div>
        <button data-act="act-tap" style="width:100%;border:3px solid #9fd0e8;background:#fff;border-radius:20px;
          padding:16px 8px;font-size:38px;cursor:pointer;font-family:inherit"></button>
        <div data-role="act-status" style="margin-top:10px;font-weight:700;color:#1f5136;font-size:15px;min-height:20px"></div>
        <div data-role="act-choices" style="display:none;gap:8px;margin-top:10px"></div>
        <button data-act="act-close" style="margin-top:10px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="whoplay" style="position:absolute;inset:0;z-index:70;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.62);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.98);border-radius:24px;padding:14px 16px;width:min(92vw,400px);
        max-height:calc(100% - 12px);overflow-y:auto;box-sizing:border-box;
        box-shadow:0 18px 50px rgba(0,0,0,.45);text-align:center">
        <div style="font-size:19px;font-weight:700;color:#2e3a59">مين بيلعب؟</div>
        <div style="font-size:12px;font-weight:700;color:#6b7a99;margin-top:2px">كل طفل ليه نجومه وعملاته وستيكراته لوحده</div>
        <div data-role="wp-grid" style="display:flex;gap:8px;justify-content:center;margin-top:10px"></div>
        <button data-act="wp-play" style="margin-top:10px;width:100%;border:0;border-radius:999px;padding:11px;
          font-size:17px;font-weight:700;background:#ffc23c;color:#3a2c10;cursor:pointer;
          box-shadow:0 4px 0 #d9a021">يلا نلعب</button>
        <button data-act="wp-cancel" style="margin-top:14px;width:100%;border:0;border-radius:999px;padding:11px;
          font-size:15px;font-weight:700;background:#e8e0d0;color:#5b4a33;cursor:pointer">رجوع</button>
      </div>
    </div>
    <div data-role="sadaqah" style="position:absolute;inset:0;z-index:41;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,420px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto;text-align:center">
        <div style="font-size:20px;font-weight:700;color:#2e3a59;margin-bottom:2px">🤲 الصدقة</div>
        <div data-role="sd-body" style="margin-top:8px"></div>
        <button data-act="sd-help" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:13px;
          font-size:16px;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer">ساعده</button>
        <button data-act="sd-close" style="margin-top:8px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">مش دلوقتي</button>
      </div>
    </div>
    <div data-role="prayer" style="position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div style="background:rgba(255,251,242,.97);border-radius:24px;padding:16px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto">
        <div style="font-size:20px;font-weight:700;color:#2e3a59;text-align:center;margin-bottom:2px">🕌 مواقيت الصلاة</div>
        <div data-role="pt-city" style="text-align:center;font-size:13px;font-weight:700;color:#6b7a99;margin-bottom:8px"></div>
        <label style="display:flex;align-items:center;gap:8px;background:#fff;border:2px solid #eadfc6;border-radius:16px;padding:8px 12px;margin-bottom:10px">
          <span style="font-weight:700;color:#2e3a59;font-size:14px;white-space:nowrap">📍 مدينتي</span>
          <select data-role="pt-city-select" aria-label="اختر مدينتك" style="flex:1;min-width:0;min-height:44px;border:0;background:#f4f8ff;border-radius:12px;padding:8px;font-family:inherit;font-weight:700;font-size:15px;color:#2e3a59"></select>
        </label>
        <div data-role="qibla" style="display:flex;flex-direction:column;align-items:center;margin:2px 0 12px"></div>
        <div data-role="pt-next" style="background:#eaf6ee;border:2px solid #9fd0b2;border-radius:18px;padding:11px 13px;
          margin-bottom:10px;text-align:center;color:#1f5136;font-weight:700;font-size:15px;line-height:1.5"></div>
        <div data-role="pt-list" style="display:flex;flex-direction:column;gap:7px"></div>
        <button data-act="adhan" style="margin-top:12px;width:100%;border:0;border-radius:999px;padding:13px;
          font-size:16px;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer">🔊 اسمع الأذان</button>
        <button data-act="closeprayer" style="margin-top:8px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
      </div>
    </div>
    <div data-role="map" style="position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;
      background:rgba(18,24,40,.55);backdrop-filter:blur(3px)">
      <div data-role="mapsheet" style="background:rgba(255,251,242,.97);border-radius:24px;padding:18px;width:min(92vw,430px);
        box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:88vh;overflow-y:auto">
        <div style="font-size:21px;font-weight:700;color:#2e3a59;text-align:center;margin-bottom:12px">🏰 بليّة: بيتي — اختار أوضة</div>
        <div data-role="mapgrid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"></div>
        <button data-act="who" style="margin-top:14px;width:100%;border:2px solid #d8e2f0;border-radius:16px;padding:9px 10px;
          background:#f4f8ff;cursor:pointer;font-family:inherit;font-weight:700;color:#2e3a59;font-size:14px">
          <span data-role="wp-chip">👤 بيلعب دلوقتي</span></button>
        <div data-role="ms-chip" style="margin-top:8px;border:2px dashed #cfe0d2;border-radius:16px;padding:9px 10px;
          background:#f2faf4;font-weight:700;color:#1f5136;font-size:14px;text-align:center">🎯 مهمة النهاردة</div>
        <button data-act="album" style="margin-top:8px;width:100%;border:2px solid #e8dcc2;border-radius:16px;padding:10px;
          background:#fff9ee;cursor:pointer;font-family:inherit;font-weight:700;color:#7a5a3a;font-size:14.5px">
          🎒 <span data-role="alb-chip">ستيكراتي</span></button>
        <div style="font-size:15px;font-weight:700;color:#2e3a59;margin:16px 0 8px;text-align:center">🎮 ألعاب صغيرة</div>
        <div data-role="gm-list" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        <button data-act="closemap" style="margin-top:14px;width:100%;border:0;border-radius:999px;padding:12px;
          font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button>
        <!-- مؤشر «فيه أوض تحت»: يبان لما يكون فيه محتوى مستخبى، ويختفى عند آخر السكرول -->
        <div data-role="mapscroll" style="position:sticky;bottom:2px;margin:10px auto 0;width:max-content;
          pointer-events:none;display:none;align-items:center;gap:5px;z-index:5;
          background:#2e3a59;color:#fff;font-weight:700;font-size:13px;padding:6px 13px;
          border-radius:999px;box-shadow:0 5px 16px rgba(0,0,0,.35)">⌄ انزل تحت</div>
      </div>
    </div>
    <div data-role="joy" style="position:absolute;bottom:92px;left:18px;z-index:85;display:none;
      width:132px;height:132px;border-radius:50%;direction:ltr;touch-action:none;cursor:pointer;
      background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.34),rgba(255,255,255,.14) 62%,rgba(20,28,44,.28));
      border:3px solid rgba(255,255,255,.75);box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 2px 10px rgba(255,255,255,.35)">
      <div style="position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;
        padding-top:7px;color:#fff;font-size:17px;font-weight:700;text-shadow:0 1px 5px rgba(0,0,0,.6);pointer-events:none">▲</div>
      <div style="position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;
        padding-bottom:7px;color:#fff;font-size:17px;font-weight:700;text-shadow:0 1px 5px rgba(0,0,0,.6);pointer-events:none">▼</div>
      <div data-role="joyknob" style="position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;
        border-radius:50%;pointer-events:none;
        background:radial-gradient(circle at 38% 32%,#ffe9a8,#ffc23c 58%,#e8a51c);
        border:3px solid rgba(255,255,255,.9);box-shadow:0 6px 16px rgba(0,0,0,.4)"></div>
    </div>
    </div>`;
  container.appendChild(ui);
  MK('uiAttached');
  // الأوض اللي محتواها خلص فعلاً — الأسماء دي هي أسماء الأوض في ROOMS نفسها
  // (يوسف = bedroom، حروفي = play، مواقف = guest)، عشان العلامة تظهر على الخانة الصح.
  /* «خلصت» = الطفل زار الأوضة فعلاً (محفوظة لكل طفل لوحده)، مش مجرد إن محتواها جاهز */
  const DONE_ROOMS = new Set((() => {
    try { const v = getSave().visitedRooms; return Array.isArray(v) ? v : []; } catch (e) { return []; }
  })());
  const markVisited = (roomId) => {
    if (!roomId || DONE_ROOMS.has(roomId)) return;
    DONE_ROOMS.add(roomId);
    try {
      const sv = getSave();
      sv.visitedRooms = Array.from(DONE_ROOMS);
      putSave(sv);
    } catch (e) {}
    refreshChips();
  };
  /* شيت واحد بس في المرة: أي فتح جديد يقفل اللي قبله (داخلي أو من موديول أوضة) */
  let roomUIs = [];
  const OVERLAY_ROLES = ['shop', 'family', 'math', 'games', 'album', 'act',
    'sadaqah', 'prayer', 'map', 'door', 'hub', 'placeact', 'more', 'whoplay'];
  const closeAllSheets = (except) => {
    for (const role of OVERLAY_ROLES) {
      const el = ui.querySelector('[data-role="' + role + '"]');
      if (el && el !== except && el.style.display !== 'none') el.style.display = 'none';
    }
    for (const api2 of roomUIs) {
      if (api2 === except) continue;
      try { if (api2.isOpen && api2.isOpen()) api2.close(); } catch (e) {}
    }
    for (const [rid, reg2] of SHEETS) {
      if (reg2 === except) continue;
      try { if (reg2.isOpen && reg2.isOpen()) reg2.close(); } catch (e) {}
    }
    try { if (typeof wdEl !== 'undefined' && wdEl !== except) wdEl.style.display = 'none'; } catch (e) {}
    try { stopVoice(); } catch (e) {}
  };
  const chips = {};
  const mapCellStyle = (done, active) => 'border:2px solid ' + (active ? '#ffc23c' : '#e8dcc2') +
    ';border-radius:16px;padding:9px 5px;font-size:14.5px;font-weight:700;cursor:pointer;text-align:center;' +
    'background:' + (active ? '#fff5dc' : '#fff') + ';color:#2e3a59;box-shadow:0 3px 10px rgba(0,0,0,.08)';
  /* ---- سجل الشيتات (registry): أي موديول يركّب شيت في أي أوضة ---- */
  const SHEETS = new Map();          // roomId -> { open, close, isOpen, camera }
  const STORAGE_KEYS = [SAVE_KEY(), LEARN_KEY(), 'bayti.child'];
  const chipHTML = (room, done) => '<span style="display:block">' + room.label + '</span>' +
    '<span style="display:block;margin-top:3px;font-size:11px;font-weight:700;color:' +
    (done ? '#1d7a4d' : '#6b7a99') + '">' + (done ? '✅ خلصت' : 'لسه') + '</span>';
  function refreshChips() {
    for (const r of ROOMS) {
      const c = chips[r.id];
      if (!c) continue;
      const done = DONE_ROOMS.has(r.id);
      c.innerHTML = chipHTML(r, done);
      c.style.cssText = mapCellStyle(done, r.id === state.room);
    }
  }
  const openSheetId = () => {
    for (const [rid, reg2] of SHEETS) { try { if (reg2.isOpen && reg2.isOpen()) return rid; } catch (e) {} }
    return null;
  };
  function registerSheet(def) {
    if (!def || !def.roomId) throw new Error('registerSheet: roomId مطلوب');
    const roomId = def.roomId;
    const entry = { open: def.open || (() => {}), close: def.close || (() => {}),
      isOpen: def.isOpen || (() => false), camera: def.camera || null };
    SHEETS.set(roomId, entry);
    refreshChips();
    return () => unregisterSheet(roomId);
  }
  function unregisterSheet(roomId) {
    const reg2 = SHEETS.get(roomId);
    if (reg2 && reg2.isOpen && reg2.isOpen()) { try { reg2.close(); } catch (e) {} }
    SHEETS.delete(roomId);
    refreshChips();
  }
  /* الإطار العام: لو الشيت المسجّل له كاميرا نستخدمها، وإلا CONTENT_CAM ثم ROOMS */
  function frameContent(roomId, on) {
    const reg2 = SHEETS.get(roomId);
    const cam = reg2 && reg2.camera;
    if (on && cam && !fp.on && state.room === roomId) {
      roomFov = cam.fov || 0;
      camTo(cam.pos, cam.look, .9, cam.fov || 0);
      return;
    }
    frameRoomContent(roomId, on);
  }
  const nightBtn = ui.querySelector('[data-act="night"]');
  ui.querySelector('[data-act="back"]').onclick = (ev) => {
    /* جوّه أي أوضة: «ارجع» بيطلّعه برّه البيت (مخرج ظاهر دايمًا على الشاشة).
       وهو برّه البيت: بيرجع بيتي.
       بنقول «رجوع» الأول ونستنى ٦٠٠ مللى — والزرار بيدي إحساس الضغط فورًا. */
    try {
      const btn = (ev && ev.currentTarget) || ui.querySelector('[data-act="back"]');
      if (btn) {
        btn.style.transform = 'scale(.94)';
        btn.style.opacity = '.7';
        setTimeout(() => { try { btn.style.transform = ''; btn.style.opacity = ''; } catch (e) {} }, 200);
      }
    } catch (e) {}
    try { playVoice('ui3d_back'); } catch (e) {}
    const st = (typeof window !== 'undefined' && window.__house3d && window.__house3d.state) ? window.__house3d.state() : null;
    setTimeout(() => {
      if (st && st.room && st.room !== 'outside' && typeof window.__house3d.goRoom === 'function') {
        window.__house3d.goRoom('outside');
        return;
      }
      if (opts.onBack) opts.onBack();
      else { try { location.href = '../bayti2d.html'; } catch (e) {} }
    }, 180);
  };
  nightBtn.onclick = () => setNight(!state.night, true);
  /* ---- الصوت: كتم/تشغيل ---- */
  const soundBtn = ui.querySelector('[data-act="sound"]');
  /* الحالة المحفوظة (adv.muted) بتتقرا بعد تعريف muted تحت (سطر ~٦٩٠٣) —
     هنا بنرسم الزرار بس، والقيمة بتتظبط فى mutedRestore بعد التعريف */
  const paintSound = () => { if (soundBtn) soundBtn.textContent = muted ? '🔇 الصوت مقفول' : '🔊 الصوت شغال'; };
  soundBtn.onclick = () => {
    const willMute = !muted;
    if (willMute) {
      /* بنقفل الصوت: بنوقّف اللي شغال الأول، وبعدين بنقول «الصوت مقفول» */
      try { document.querySelectorAll('audio').forEach(a => a.pause()); } catch (e) {}
      try { playVoice('ui3d_sound_off'); } catch (e) {}
    }
    muted = !muted;
    paintSound();
    try { localStorage.setItem('adv.muted', muted ? '1' : '0'); } catch (e) {}
    if (!muted) { tone(660, .12, 'sine', .12); try { playVoice('ui3d_sound_on'); } catch (e) {} }
  };
  /* ---- وضع اللعب الحر ----
     المهام والأهداف والوقت يختفوا (شريط الأنشطة + سطر الإرشاد + شارة مهمة النهاردة)،
     والطفل يلف في البيت ويلعب براحته. مفيش حاجة بتتشال من اللعبة — الوضع بس بيتخفي
     ويرجع بزرار واحد، والحالة بتتحفظ في الجهاز. */
  const FP_KEY = 'bayti.freeplay3d';
  const fpBtn = ui.querySelector('[data-act="freeplay"]');
  let freePlay = false;
  const freePlayOn = () => freePlay;
  const paintFreePlay = () => {
    ui.classList.toggle('freeplay', freePlay);
    if (fpBtn) fpBtn.innerHTML = freePlay ? '↩️ رجوع للمهام' : '🎈 لعب حر';
  };
  const setFreePlay = (on, silent) => {
    freePlay = !!on;
    try { localStorage.setItem(FP_KEY, freePlay ? '1' : '0'); } catch (e) {}
    paintFreePlay();
    if (!silent) {
      try { toast(freePlay ? 'لعب حر 🎈 العب براحتك' : 'رجعت للمهام 🎯'); } catch (e) {}
      try { playVoice(freePlay ? 'free_on' : 'free_off'); } catch (e) {}
      try { tone(freePlay ? 700 : 520, .14, 'sine', .1); } catch (e) {}
    }
  };
  try { freePlay = localStorage.getItem(FP_KEY) === '1'; } catch (e) {}
  if (fpBtn) fpBtn.onclick = () => setFreePlay(!freePlay);
  paintFreePlay();
  if (typeof window !== 'undefined') window.__freePlay = { on: freePlayOn, set: setFreePlay };
  /* ---- موسيقى بس: إعداد بيتحفظ، بيسري على الموسيقى الخلفية لوحدها ---- */
  const MUSIC_KEY = 'bayti.musicOff';
  let musicOff = false;
  const musicBtn = ui.querySelector('[data-act="music"]');
  const paintMusic = () => {
    if (!musicBtn) return;
    /* الليبل قصير: «موسيقى» بس — الأيقونة (🎵/🔇) هى اللى بتقول الحالة،
       عشان الكلمة ما تتقطعش على عرض ٣٦٠. الزرار الكبير فى شاشة الأهل زى ما هو. */
    musicBtn.innerHTML = '<span>' + (musicOff ? '🔇' : '🎵') + '</span><span class="h3d-flabel">موسيقى</span>';
    musicBtn.style.background = musicOff ? '#b9c3d4' : '#fff';
    musicBtn.style.color = '#2e3a59';
  };
  const setMusicOff = (on, silent) => {
    musicOff = !!on;
    try { localStorage.setItem(MUSIC_KEY, musicOff ? '1' : '0'); } catch (e) {}
    paintMusic();
    try { document.querySelectorAll('audio[data-music], [data-role="music"]').forEach(a => { a.muted = musicOff; if (musicOff) a.pause(); }); } catch (e) {}
    if (!silent) {
      try { toast(musicOff ? 'من غير موسيقى' : 'الموسيقى رجعت'); } catch (e) {}
      try { playVoice(musicOff ? 'music_off' : 'music_on'); } catch (e) {}
      try { tone(musicOff ? 420 : 660, .13, 'sine', .1); } catch (e) {}
    }
  };
  try { musicOff = localStorage.getItem(MUSIC_KEY) === '1'; } catch (e) {}
  if (musicBtn) musicBtn.onclick = () => setMusicOff(!musicOff);
  paintMusic();
  if (typeof window !== 'undefined') window.__music = { off: () => musicOff, set: setMusicOff };

  /* ---- هدية الأسبوع: كل ٧ أيام من آخر استلام، صندوق بيلف عليه لمعة ---- */
  const arDigits = (v) => String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  /* عدد + اسم بصيغة عربية صح: عملة/عملتين/٣ عملات/١١ عملة */
  const arCount = (n, one, two, few, many) => {
    n = Math.max(0, Math.round(+n || 0));
    if (n === 0) return 'ولا ' + one.replace(' واحدة', '');
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arDigits(n) + ' ' + few;
    return arDigits(n) + ' ' + (many || few);
  };
  const arCoins = (n) => arCount(n, 'عملة واحدة', 'عملتين', 'عملات', 'عملة');
  const arStars = (n) => arCount(n, 'نجمة واحدة', 'نجمتين', 'نجوم', 'نجمة');
  /* هدية الأسبوع لكل طفل لوحده (كان مفتاح واحد مشترك: اللى ياخد الأول ياخد وإخواته يستنوا أسبوع) */
  const GIFT_KEY_OLD = 'bayti.giftAt';
  const GIFT_MIGRATED = 'bayti.giftAt.migrated';
  const giftKey = () => GIFT_KEY_OLD + '.' + (activeChild() || 'yusuf');
  /* ترحيل مرة واحدة بس من المفتاح المشترك القديم، وللطفل الحالى بس:
     إخواته بيبدأوا عدّادهم من أول قراءة ليهم. المفتاح القديم ما بيتكتبش تانى. */
  const giftMigrate = () => {
    try {
      if (localStorage.getItem(GIFT_MIGRATED) === '1') return;
      const old = parseInt(localStorage.getItem(GIFT_KEY_OLD) || '0', 10) || 0;
      const mine = giftKey();
      if (old > 0 && !(parseInt(localStorage.getItem(mine) || '0', 10) || 0)) localStorage.setItem(mine, String(old));
      localStorage.setItem(GIFT_MIGRATED, '1');
    } catch (e) {}
  };
  const GIFT_COINS = 15;
  const giftBtn = ui.querySelector('[data-act="gift"]');
  const giftDue = () => {
    try {
      let at = parseInt(localStorage.getItem(giftKey()) || '0', 10) || 0;
      if (!at) { at = Date.now(); try { localStorage.setItem(giftKey(), String(at)); } catch (e) {} } /* أول مرة: الهدية بعد ٧ أيام */
      if (at > Date.now()) { at = Date.now(); try { localStorage.setItem(giftKey(), String(at)); } catch (e) {} }
      return (Date.now() - at) >= 7 * 24 * 60 * 60 * 1000;
    } catch (e) { return false; }
  };
  const giftDaysLeft = () => {
    try {
      let at = parseInt(localStorage.getItem(giftKey()) || '0', 10) || 0;
      if (!at) return 7;
      const left = 7 * 24 * 60 * 60 * 1000 - (Date.now() - at);
      return Math.max(0, Math.ceil(left / 86400000));
    } catch (e) { return 7; }
  };
  const paintGift = () => {
    const due = giftDue();
    ui.classList.toggle('has-gift', due);
    if (giftBtn) {
      giftBtn.style.display = 'flex';
      const lbl = giftBtn.querySelector('.h3d-flabel');
      if (lbl) lbl.textContent = due ? 'هدية — خدها' : ('بعد ' + arDigits(giftDaysLeft()) + (giftDaysLeft() === 1 ? ' يوم' : ' أيام'));
      giftBtn.style.opacity = due ? '1' : '.72';
      giftBtn.style.filter = due ? '' : 'grayscale(.55)';
      giftBtn.setAttribute('aria-label', due ? 'هدية الأسبوع جاهزة' : ('هدية الأسبوع بعد ' + giftDaysLeft() + ' أيام'));
    }
  };
  const openGift = () => {
    if (!giftDue()) { try { toast('🎁 هدية الأسبوع جاية بعد ' + arDigits(giftDaysLeft()) + (giftDaysLeft() === 1 ? ' يوم' : ' أيام')); } catch (e) {} return; }
    const cur = outfitOf();
    const have = Array.isArray(cur.owned) ? cur.owned : [];
    const free = SHOP_ITEMS.find((it) => have.indexOf(it.id) < 0 && cur[it.kind] !== it.color);
    /* الجايزة بتتسلم لما الطفل يدوس «خد الهدية» — الكارت ما بيختفيش لوحده */
    const claim = () => {
      try { localStorage.setItem(giftKey(), String(Date.now())); } catch (e) {}
      if (free) {
        const owned = have.slice(); owned.push(free.id);
        const patch = { owned }; patch[free.kind] = free.color;
        saveOutfit(patch);
        shopParts = null;
        try { applyOutfit(); } catch (e) {}
        try { refreshChips(); } catch (e) {}
        try { toast(free.name + ' بقت بتاعتك 🎁'); } catch (e) {}
        try { playVoice('gift_item_' + free.id); } catch (e) {}
      } else {
        addCoins(GIFT_COINS);
        try { paintCoins(); } catch (e) {}
        try { toast('خد ' + arDigits(GIFT_COINS) + ' عملة 🪙'); } catch (e) {}
        try { playVoice('gift_coins'); } catch (e) {}
      }
      paintGift();
    };
    try { playVoice('gift_open'); } catch (e) {}
    celebrate('هدية الأسبوع 🎁', free ? (free.name + ' — خدها والبسها') : ('خد ' + arDigits(GIFT_COINS) + ' عملة'),
      free ? free.icon : '🪙', free ? free.img : null, 'gift_open',
      { sticky: true, action: 'خد الهدية', onAction: claim });
  };
  if (giftBtn) giftBtn.onclick = openGift;
  try { giftMigrate(); } catch (e) {}
  paintGift();
  if (typeof window !== 'undefined') window.__gift = { due: giftDue, open: openGift };
  /* ---- العملات ---- */
  const coinsEl = ui.querySelector('[data-role="coincount"]');
  /* العملات من نفس مفتاح اللعبة الحية (bayti.save.coins) — ومعاها ترحيل من المفتاح القديم */
  const readCoins = () => {
    try {
      const s = getSave();
      if (s && typeof s.coins === 'number') return s.coins;
      return Math.max(0, Math.min(99999, parseInt(localStorage.getItem('bayti.coins') || '0', 10) || 0));
    } catch (e) { return 0; }
  };
  const paintCoins = () => { coinsEl.textContent = arDigits(readCoins()); };
  paintCoins();
  progressOnChange(paintCoins);
  /* ---- دكان الهدوم: شراء بالعملات + الهدوم تظهر على يوسف وبتتحفظ ---- */
  const SHOP_ITEMS = [
    { id: 'shirt_green', name: 'قميص أخضر', price: 3, kind: 'shirt', color: '#3f8f6b', icon: '👕', img: './fam/shop_shirt_green.png' },
    { id: 'shirt_blue', name: 'قميص أزرق', price: 3, kind: 'shirt', color: '#3b6ea5', icon: '👕', img: './fam/shop_shirt_blue.png' },
    { id: 'shirt_yellow', name: 'قميص أصفر', price: 5, kind: 'shirt', color: '#e2b33c', icon: '👕', img: './fam/shop_shirt_yellow.png' }
    /* الكاب الأحمر متشال من الدكان مؤقتًا: بيركب على الراس مش مظبوط، وهنرجعه بعدين لما يتركب صح */
  ];
  /* لو رجّعنا الكاب للدكان، خلّي CAP_ENABLED = true */
  const CAP_ENABLED = false;
  const kidOf = () => (window.__house3d && window.__house3d._test && window.__house3d._test.kid) || null;
  let shopParts = null;
  const WARDROBE_HEX = ['#e4572e', '#3f6fb5', '#3f9b5e', '#f2c14e', '#7a4fb5', '#49b6d6'];
  /* الهدوم كانت بتتحفظ بشكلين متعارضين: الدكان كائن {shirt} والدولاب رقم —
     فالشراء كان بيضيع/يتلخبط. دلوقتي شكل واحد: {shirt,cap,shoes,owned,wardrobe} */
  const outfitOf = () => {
    const o = getSave().outfit;
    if (typeof o === 'number' && isFinite(o)) {
      const i = ((o % WARDROBE_HEX.length) + WARDROBE_HEX.length) % WARDROBE_HEX.length;
      return { shirt: WARDROBE_HEX[i], wardrobe: i, owned: [] };
    }
    if (o && typeof o === 'object') return Object.assign({ owned: [] }, o);
    return { owned: [] };
  };
  const saveOutfit = (patch) => {
    const sv = getSave();
    const cur = outfitOf();
    sv.outfit = Object.assign({}, cur, patch);
    if (!Array.isArray(sv.outfit.owned)) sv.outfit.owned = [];
    /* لو الطفل اختار قميص من الهدوم، الشخصية بتتشال عشان القميص يبان */
    if (patch && patch.shirt) sv.chars = Object.assign({ owned: [], active: null }, sv.chars || {}, { active: null });
    putSave(sv);
    return sv.outfit;
  };
  /* ---- خرائط قمصان موديل يوسف الحقيقي (fam/boy.glb) ----
     القميص في الموديل ده جزء من تكسترة الجسم، مش قطعة منفصلة، فالتلوين
     بيبدّل خريطة اللون نفسها (نفس القصّة والياقة والكم من الموديل). */
  const SHIRT_MAPS = {
    '#3f8f6b': './fam/boy_shirt_3f8f6b.png' + V,
    '#3b6ea5': './fam/boy_shirt_3b6ea5.png' + V,
    '#e2b33c': './fam/boy_shirt_e2b33c.png' + V
  };
  const shirtTexCache = {};
  /* ---- كاب بيسبول CC0 (grab3d.com — CC0) بدل المخروط ---- */
  let capProto = null, capReq = false;
  const ensureCapProto = (cb) => {
    if (capProto) return cb(capProto);
    if (capReq) return;
    capReq = true;
    // ملف الكاب مش موجود على الموقع (404) — كاب مرسوم بالكود بدل طلب فاشل
    const capG = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: 0xffffff }));
    dome.scale.y = .72; capG.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .05, 18, 1, false, -Math.PI / 2, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xffffff }));
    brim.position.set(.42, .02, 0); brim.scale.set(1.15, 1, .8); capG.add(brim);
    capProto = capG; cb(capProto);
  };
  const shirtMapFor = (hex) => {
    const src = SHIRT_MAPS[String(hex || '').toLowerCase()];
    if (!src) return null;
    if (!shirtTexCache[src]) {
      const t = new THREE.TextureLoader().load(src);
      t.flipY = false;
      if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 2;
      shirtTexCache[src] = t;
    }
    return shirtTexCache[src];
  };
  /* الجسم = الميش اللي مادته اسمها فيه body وليها خريطة لون */
  const bodyMeshes = (kid) => {
    const out = [];
    kid.traverse((m) => {
      if (!m.isMesh || !m.material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (mats.some((mm) => mm && /body/i.test(mm.name || '') && mm.map)) out.push(m);
    });
    return out;
  };
  /* الراس = الميش اللي مادته اسمها head (لها تكسترة لوحدها فيها الشعر) */
  const headMeshes = (kid) => {
    const out = [];
    kid.traverse((m) => {
      if (!m.isMesh || !m.material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (mats.some((mm) => mm && /head/i.test(mm.name || '') && mm.map)) out.push(m);
    });
    return out;
  };
  /* الهدوم بتتركّب فوق قطع الجسم نفسها: بناخد مقاس القطعة الأصلية بالظبط
     (القميص = أكبر أسطوانة، الراس = أكبر كورة) وبنبني عليها قطعة أكبر شوية */
  let outfitMeshes = null;
  const clearOutfitMeshes = () => {
    if (!outfitMeshes) return;
    outfitMeshes.forEach((m) => {
      try {
        if (m.userData && m.userData.__origMat) { m.material = m.userData.__origMat; delete m.userData.__origMat; }
        else if (m.parent) m.parent.remove(m);
      } catch (e) {}
    });
    outfitMeshes = null;
  };
  /* =====================================================================
     شخصيات الدكان — من نفس موديل يوسف (fam/boy.glb)
     ---------------------------------------------------------------------
     مفيش موديل جديد ولا أصل مدفوع: تكسترة الجسم بتتبدّل (قميص/بنطلون/جزمة)
     لملمس محضّر من تكسترة يوسف نفسه (fam/char_*.png)، وإكسسوار بيتولّد
     بالكود ويتركّب على عظام الموديل (كاب/بيريه/نضارة/شنطة).
     كل طفل ليه شخصياته لوحده، وبتتحفظ في نفس مكان حفظ النجوم والعملات.
     ===================================================================== */
  const SHOP_CHARS = [
    { id: 'captain',  name: 'الكابتن',  price: 20, acc: 'cap',     c1: '#2b4d7a', c2: '#e8eef6', build: 1.00 },
    { id: 'artist',   name: 'الرسّام',  price: 90, acc: 'beret',   c1: '#7a1f2b',                build: 0.96 },
    { id: 'engineer', name: 'المهندس',  price: 180, acc: 'glasses', c1: '#232b33',                build: 1.03 },
    { id: 'doctor',   name: 'الدكتور',  price: 280, acc: 'glasses', c1: '#2b3138',                build: 1.05 },
    { id: 'explorer', name: 'المستكشف', price: 400, acc: 'safari',  c1: '#8a7546', c2: '#4a3a24', bag: true, build: 0.98 },
    { id: 'hero',     name: 'البطل',    price: 800, acc: 'none',                                  build: 1.01 }
  ];
  SHOP_CHARS.forEach((c) => {
    c.tex = './fam/char_' + c.id + '.png' + V;
    c.head = './fam/char_' + c.id + '_head.png' + V;
    c.thumb = './fam/char_thumb_' + c.id + '.png' + V;
  });
  const charState = () => {
    const c = getSave().chars;
    const owned = (c && Array.isArray(c.owned)) ? c.owned.slice() : [];
    return { owned: owned, active: (c && c.active) || null };
  };
  const setCharState = (patch) => {
    const sv = getSave();
    sv.chars = Object.assign({ owned: [], active: null }, sv.chars || {}, patch);
    if (!Array.isArray(sv.chars.owned)) sv.chars.owned = [];
    putSave(sv);
    return sv.chars;
  };
  const activeChar = () => {
    const st = charState();
    if (!st.active) return null;
    return SHOP_CHARS.find((c) => c.id === st.active) || null;
  };
  /* نفس كاش تكسترات القميص — المفتاح هو المسار */
  const charTexFor = (src) => {
    if (!src) return null;
    if (!shirtTexCache[src]) {
      const t = new THREE.TextureLoader().load(src);
      t.flipY = false;
      if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 2;
      shirtTexCache[src] = t;
    }
    return shirtTexCache[src];
  };
  /* إطار الراس في العالم: العظمة، نقطة بين العينين، اتجاه النظر، مقاس الراس */
  const headFrame = (kid) => {
    let hb = null, nose = null, eL = null, eR = null, spine = null;
    kid.traverse((n) => {
      if (!n.isBone) return;
      const nm = n.name || '';
      if (!hb && /Bip01 Head$/i.test(nm)) hb = n;
      else if (!hb && /head/i.test(nm) && !/eyebrow|blink|eyelid/i.test(nm)) hb = n;
      if (!nose && /nose/i.test(nm)) nose = n;
      if (!eL && /LEye$/i.test(nm)) eL = n;
      if (!eR && /REye$/i.test(nm)) eR = n;
      if (!spine && /Spine2$/i.test(nm)) spine = n;
    });
    if (!hb) return null;
    kid.updateWorldMatrix(true, true);
    const hp = new THREE.Vector3(); hb.getWorldPosition(hp);
    let ref = hp.clone(), headW = 0.17, eyeSep = 0.07;
    if (eL && eR) {
      const a = new THREE.Vector3(), b = new THREE.Vector3();
      eL.getWorldPosition(a); eR.getWorldPosition(b);
      const d = a.distanceTo(b);
      if (d > 1e-5) { eyeSep = d; headW = d / 0.39; ref = a.clone().add(b).multiplyScalar(0.5); }
    }
    const fwd = new THREE.Vector3();
    if (nose) { const np = new THREE.Vector3(); nose.getWorldPosition(np); fwd.subVectors(np, ref); }
    if (fwd.lengthSq() < 1e-8) fwd.set(0, 0, 1);
    fwd.y = 0; fwd.normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
    return { bone: hb, spine: spine, ref: ref, fwd: fwd, right: right, up: up, headW: headW, eyeSep: eyeSep };
  };
  /* بيركّب مجسم متظبّط في إحداثيات العالم على عظمة — فبيتحرك مع الجسم */
  const addToBone = (kid, bone, obj) => {
    kid.updateWorldMatrix(true, true);
    obj.updateMatrix();
    const inv = new THREE.Matrix4().copy(bone.matrixWorld).invert();
    obj.matrix.premultiply(inv);
    obj.matrix.decompose(obj.position, obj.quaternion, obj.scale);
    bone.add(obj);
    obj.updateWorldMatrix(true, true);
    return obj;
  };
  /* بيلف المجسم عشان +Z بتاعه يبص في اتجاه نظر يوسف */
  const faceFwd = (obj, fr) => {
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fr.fwd);
    return obj;
  };
  const charMat = (color, rough) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough == null ? .92 : rough, metalness: 0, side: THREE.DoubleSide });
  /* مقاس الجمجمة الحقيقي في العالم: من رؤوس الميش بعد تحريك العظام (مش من الهندسة
     الساكنة) — الكاب والبيريه بيقعدوا على الراس بالظبط مهما كان مقاس يوسف */
  const headBoxOf = (kid, fr) => {
    let head = null;
    kid.traverse((m) => {
      if (!m.isMesh || !m.material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (mats.some((mm) => mm && /head/i.test(mm.name || ''))) head = m;
    });
    const box = new THREE.Box3();
    if (head && head.geometry && head.geometry.attributes.position) {
      kid.updateWorldMatrix(true, true);
      const pos = head.geometry.attributes.position;
      const v = new THREE.Vector3();
      const step = Math.max(1, Math.floor(pos.count / 1400));
      const fn = head.applyBoneTransform ? 'applyBoneTransform' : (head.boneTransform ? 'boneTransform' : null);
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i);
        try { if (fn) head[fn](i, v); } catch (e) {}
        v.applyMatrix4(head.matrixWorld);
        box.expandByPoint(v);
      }
    }
    if (!box.isEmpty() && box.max.y - box.min.y > 1e-3) return box;
    const w = (fr.eyeSep || 0.07) / 0.39, c = fr.ref.clone();
    return new THREE.Box3(
      new THREE.Vector3(c.x - w * 0.5, c.y - w * 0.60, c.z - w * 0.55),
      new THREE.Vector3(c.x + w * 0.5, c.y + w * 0.72, c.z + w * 0.55));
  };
  /* لوح منحني (حرف الكاب / حرف القبعة): سطح بيتولّد من دالة ارتفاع، وله سماكة */
  const plateGeom = (r0, r1, halfAng, NR, NA, yFn, th) => {
    const pos = [], idx = [], top = [], bot = [];
    const at = (arr, i, j) => arr[i * (NA + 1) + j];
    for (let i = 0; i <= NR; i++) {
      const t = i / NR, r = r0 + (r1 - r0) * t;
      for (let j = 0; j <= NA; j++) {
        const a = -halfAng + 2 * halfAng * j / NA;
        const y = yFn(r, a, t);
        const x = Math.sin(a) * r, z = Math.cos(a) * r;
        top.push(pos.length / 3); pos.push(x, y + th / 2, z);
        bot.push(pos.length / 3); pos.push(x, y - th / 2, z);
      }
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
      idx.push(at(top, i, j), at(top, i + 1, j), at(top, i, j + 1));
      idx.push(at(top, i + 1, j), at(top, i + 1, j + 1), at(top, i, j + 1));
      idx.push(at(bot, i, j), at(bot, i, j + 1), at(bot, i + 1, j));
      idx.push(at(bot, i + 1, j), at(bot, i, j + 1), at(bot, i + 1, j + 1));
    }
    for (let i = 0; i < NR; i++) {
      idx.push(at(top, i, 0), at(bot, i, 0), at(top, i + 1, 0));
      idx.push(at(top, i + 1, 0), at(bot, i, 0), at(bot, i + 1, 0));
      idx.push(at(top, i, NA), at(top, i + 1, NA), at(bot, i, NA));
      idx.push(at(top, i + 1, NA), at(bot, i + 1, NA), at(bot, i, NA));
    }
    for (let j = 0; j < NA; j++) {
      idx.push(at(top, NR, j), at(top, NR, j + 1), at(bot, NR, j));
      idx.push(at(top, NR, j + 1), at(bot, NR, j + 1), at(bot, NR, j));
      idx.push(at(top, 0, j), at(bot, 0, j), at(top, 0, j + 1));
      idx.push(at(top, 0, j + 1), at(bot, 0, j), at(bot, 0, j + 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  /* إطار موحّد للقبعات: عرض الوش من مسافة العينين، وقمة الراس من صندوق الميش،
     والحرف بيقعد فوق الحواجب مباشرة عشان القبعة تلبس الجمجمة مش تتحط فوق الشعر */
  const hatFrame = (kid, fr, lift) => {
    const hb = headBoxOf(kid, fr);
    const size = new THREE.Vector3(), ctr = new THREE.Vector3();
    hb.getSize(size); hb.getCenter(ctr);
    const WF = fr.headW || Math.max(size.x, size.z) * 0.41;
    const top = hb.max.y, eyeY = fr.ref.y;
    /* lift: قد إيه الحرف يطلع فوق الحواجب — القبعات الواسعة محتاجة تطلع أكتر
       عشان كاميرا اللعبة بتبص من فوق فالحرف الواسع بيغطي العين */
    const rimY = Math.max(top - WF * 0.50, eyeY + WF * (0.34 + (lift || 0)));
    return { ctr: ctr, top: top, WF: WF, HF: WF * 1.12, rimY: rimY, eyeY: eyeY };
  };
  /* كاب بيسبول: تاج كورة بيقعد على الجمجمة + حرف منحني من قدام بس */
  const buildCap = (kid, fr, c1, c2) => {
    const F = hatFrame(kid, fr);
    const RX = F.WF * 0.60, RZ = F.WF * 0.63;
    const CH = Math.max(F.top + F.WF * 0.07 - F.rimY, F.WF * 0.30);
    const mat = charMat(c1, .90);
    const g = new THREE.Group();
    const inner = new THREE.Group();
    g.add(inner);
    /* تاج نص كورة: خط الاستواء على الحرف بالظبط، فبيغطي الجمجمة من الحرف لفوق */
    const th0 = Math.PI * 0.5;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, th0), mat);
    dome.scale.set(RX, CH, RZ);
    dome.position.y = 0;
    inner.add(dome);
    /* الحرف: قوس قدام بس، خارج من الحرف وطالع لقدام */
    const HA = 0.92;
    const brim = new THREE.Mesh(plateGeom(RX * 0.92, RX + F.WF * 0.30, HA, 8, 26,
      (r, a, t) => -F.WF * 0.015 - F.WF * 0.05 * Math.pow(t, 1.7) - F.WF * 0.035 * Math.pow(Math.abs(a) / HA, 2) * t,
      Math.max(F.WF * 0.022, 0.003)), mat);
    inner.add(brim);
    /* شريط عرق حوالين الحرف + زرار فوق */
    const bandMat = charMat(c2 || c1, .85);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, F.WF * 0.10, 32, 1, true), bandMat);
    band.scale.set(RX * 1.01, 1, RZ * 1.01);
    band.position.y = F.WF * 0.045;
    inner.add(band);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(F.WF * 0.045, 12, 10), bandMat);
    btn.position.y = CH;
    inner.add(btn);
    g.position.set(F.ctr.x, F.rimY, F.ctr.z);
    faceFwd(g, fr);
    inner.rotation.x = -0.05;
    return g;
  };

  const buildBeret = (kid, fr, c1) => {
    const F = hatFrame(kid, fr, 0.02);
    /* بيريه: كورة مضغوطة قافلة على قمة الراس — مش أسطوانة واقفة فوق الشعر */
    const R = F.WF * 0.70, H = (F.top + F.WF * 0.06 - F.rimY) * 0.60;
    const mat = charMat(c1, .97);
    const g = new THREE.Group();
    const inner = new THREE.Group();
    g.add(inner);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), mat);
    dome.scale.set(R, H, R * 1.02);
    dome.position.y = H * 0.80;
    inner.add(dome);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.035, R * 0.05, H * 0.22, 8), mat);
    stem.position.y = H * 1.72;
    inner.add(stem);
    g.position.set(F.ctr.x, F.rimY, F.ctr.z);
    faceFwd(g, fr);
    g.position.addScaledVector(fr.fwd, -F.WF * 0.03);
    inner.rotation.z = -0.16;
    inner.rotation.x = -0.16;
    return g;
  };
  /* قبعة المستكشف: تاج أسطواني بحزام وحرف واسع مايل لتحت */
  const buildSafari = (kid, fr, c1, c2) => {
    const F = hatFrame(kid, fr, 0.04);
    const RC = F.WF * 0.60;
    const CH = Math.max(F.top + F.WF * 0.06 - F.rimY, F.WF * 0.34);
    const mat = charMat(c1, .95);
    const g = new THREE.Group();
    const inner = new THREE.Group();
    g.add(inner);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(RC * 0.86, RC, CH, 30, 1, false), mat);
    crown.position.y = CH * 0.5;
    inner.add(crown);
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(RC * 0.86, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mat);
    capTop.scale.y = 0.22;
    capTop.position.y = CH;
    inner.add(capTop);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(RC * 1.02, RC * 1.02, CH * 0.20, 30, 1, true), charMat(c2 || c1, .95));
    band.position.y = CH * 0.12;
    inner.add(band);
    const brim = new THREE.Mesh(plateGeom(RC * 0.96, RC * 1.40, Math.PI, 8, 44,
      (r, a, t) => -0.10 * CH * Math.pow(t, 1.9), Math.max(CH * 0.06, 0.004)), mat);
    inner.add(brim);
    g.position.set(F.ctr.x, F.rimY, F.ctr.z);
    faceFwd(g, fr);
    inner.rotation.x = -0.30;
    return g;
  };

  /* نضارة */
  const buildGlasses = (fr, c1) => {
    const g = new THREE.Group();
    const lensR = fr.eyeSep * 0.36;
    const tube = fr.headW * 0.020;
    const mat = charMat(c1, .55);
    const sep = fr.eyeSep * 0.5;
    [-1, 1].forEach((s) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(lensR, tube, 8, 22), mat);
      ring.position.set(s * sep, 0, 0);
      g.add(ring);
      /* ساق النضارة على الجنب */
      const arm = new THREE.Mesh(new THREE.BoxGeometry(tube * 1.5, tube * 1.5, fr.headW * 0.55), mat);
      arm.position.set(s * (sep + lensR * 0.92), lensR * 0.10, -fr.headW * 0.27);
      g.add(arm);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(Math.max(fr.eyeSep - lensR * 1.5, lensR * 0.6), tube * 1.5, tube * 1.5), mat);
    bridge.position.set(0, lensR * 0.18, 0);
    g.add(bridge);
    faceFwd(g, fr);
    g.position.copy(fr.ref).addScaledVector(fr.fwd, fr.headW * 0.30);
    return g;
  };
  /* شنطة ضهر */
  const buildBackpack = (fr, c1) => {
    const g = new THREE.Group();
    const W = fr.headW * 1.30, H = fr.headW * 1.15, D = fr.headW * 0.62;
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D, 1, 1, 1), charMat(c1, .95));
    g.add(body);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, H * 0.34, D * 0.28), charMat(c1, .95));
    pocket.position.set(0, -H * 0.18, -D * 0.56);
    g.add(pocket);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(W * 0.80, H * 0.14, D * 0.34), charMat('#3a3226', .95));
    flap.position.set(0, H * 0.36, -D * 0.52);
    g.add(flap);
    /* الحمّالات على الكتف */
    [-1, 1].forEach((s) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(W * 0.11, H * 0.70, D * 0.14), charMat('#3a3226', .95));
      strap.position.set(s * W * 0.30, H * 0.10, D * 0.55);
      g.add(strap);
    });
    /* الشنطة ورا الضهر: بتتعلّق على عظمة النص وتفضل ورا الجسم */
    const spinePos = new THREE.Vector3();
    if (fr.spine) fr.spine.getWorldPosition(spinePos); else spinePos.copy(fr.ref).setY(fr.ref.y - fr.headW * 1.1);
    faceFwd(g, fr);
    g.position.copy(spinePos)
      .addScaledVector(fr.fwd, -fr.headW * 0.62)
      .addScaledVector(fr.up, fr.headW * 0.02);
    return { obj: g, bone: fr.spine || fr.bone };
  };
  const applyCharAccessories = (kid, ch, made) => {
    const fr = headFrame(kid);
    if (!fr) return;
    try {
      if (ch.acc === 'cap') {
        const cap = buildCap(kid, fr, ch.c1, ch.c2);
        made.push(addToBone(kid, fr.bone, cap));
      } else if (ch.acc === 'beret') {
        const b = buildBeret(kid, fr, ch.c1);
        made.push(addToBone(kid, fr.bone, b));
      } else if (ch.acc === 'safari') {
        const s = buildSafari(kid, fr, ch.c1, ch.c2);
        made.push(addToBone(kid, fr.bone, s));
      } else if (ch.acc === 'glasses') {
        const gl = buildGlasses(fr, ch.c1);
        made.push(addToBone(kid, fr.bone, gl));
      }
      if (ch.bag) {
        const bp = buildBackpack(fr, '#6d5f36');
        made.push(addToBone(kid, bp.bone, bp.obj));
      }
    } catch (e) {}
  };

  const applyOutfit = () => {
    const t = window.__house3d && window.__house3d._test; if (!t || !t.kid) return;
    const kid = t.kid, o = outfitOf(), ch = activeChar();
    /* بنية كل شخصية: طول/عرض مختلف شوية — ولازم ترجع للأصل لما الشخصية تتشال */
    if (kid.userData.__baseScale == null) kid.userData.__baseScale = kid.scale.x || 1;
    kid.scale.setScalar(kid.userData.__baseScale * (ch && ch.build ? ch.build : 1));
    clearOutfitMeshes();
    if (!o.shirt && !o.cap && !o.shoes && !ch) return;
    let yMin = 1e9, yMax = -1e9;
    kid.traverse((m) => { if (!m.isMesh) return; yMin = Math.min(yMin, m.position.y); yMax = Math.max(yMax, m.position.y); });
    const H = Math.max(.001, yMax - yMin);
    let torso = null, torsoVol = 0, head = null, headR = 0;
    kid.traverse((m) => {
      if (!m.isMesh || !m.geometry) return;
      const g = m.geometry, pr = g.parameters || {};
      const rel = (m.position.y - yMin) / H;
      if (g.type === 'CylinderGeometry' && pr.height && rel > .40 && rel < .68) {
        const v = ((pr.radiusTop || 0) + (pr.radiusBottom || 0)) * pr.height;
        if (v > torsoVol) { torsoVol = v; torso = m; }
      }
      if (g.type === 'SphereGeometry' && pr.radius && pr.radius > headR && pr.radius < .7 && rel > .7) { headR = pr.radius; head = m; }
    });
    const made = [];
    if (o.shirt || ch) {
      /* بنلوّن قميص الشخصية نفسه — وبنعلّم قطع القميص مرة واحدة، عشان بعد ما
         لونه يتغيّر (أخضر/أزرق) نفضل عارفينها وما يرجعش للون قديم */
      const SHIRT_HEX = ['#f2704d', '#d97a4e', '#3f8f6b', '#3b6ea5', '#e2b33c',
        '#e4572e', '#3f6fb5', '#3f9b5e', '#f2c14e', '#7a4fb5', '#49b6d6'];
      if (!ch) kid.traverse((m) => {
        if (!m.isMesh || !m.material || !m.material.color) return;
        const hx = '#' + m.material.color.getHexString();
        const rel = (m.position.y - yMin) / H;
        const isShirt = m.userData.__shirtMesh ||
          hx === '#f2704d' || hx === '#d97a4e' ||
          (SHIRT_HEX.indexOf(hx) >= 0 && rel > .32 && rel < .82);
        if (!isShirt) return;
        m.userData.__shirtMesh = true;
        if (!m.userData.__origMat) m.userData.__origMat = m.material;
        const nm = m.material.clone(); nm.color.set(o.shirt); m.material = nm;
        made.push(m);
      });
      /* موديل يوسف الحقيقي (fam/boy.glb): نبدّل خريطة لون القميص */
      const shirtTex = ch ? charTexFor(ch.tex) : shirtMapFor(o.shirt);
      if (shirtTex) {
        bodyMeshes(kid).forEach((m) => {
          try {
            if (!m.userData.__origMat) m.userData.__origMat = m.material;
            const nm = m.material.clone();
            nm.map = shirtTex;
            nm.roughness = 0.95;
            nm.metalness = 0;
            nm.needsUpdate = true;
            m.material = nm;
            made.push(m);
          } catch (e) {}
        });
      }
      /* تكسترة الراس: لون شعر مختلف لكل شخصية (الوش نفسه ما بيتلمسش) */
      if (ch && ch.head) {
        const ht = charTexFor(ch.head);
        if (ht) headMeshes(kid).forEach((m) => {
          try {
            if (!m.userData.__origMat) m.userData.__origMat = m.material;
            const nm = m.material.clone();
            nm.map = ht;
            nm.needsUpdate = true;
            m.material = nm;
            made.push(m);
          } catch (e) {}
        });
      }
    }
    if (CAP_ENABLED && o.cap) {
      ensureCapProto((proto) => {
        /* مكان الراس من عظمة الراس، والاتجاه من عظمة المناخير (نفس اتجاه نظر يوسف) */
        let hb = null, nose = null, eyeL = null, eyeR = null, fb = null;
        kid.traverse((n) => {
          if (!n.isBone) return;
          const nm = n.name || '';
          if (!hb && /head/i.test(nm)) hb = n;
          else if (!nose && /nose/i.test(nm)) nose = n;
          else if (!eyeL && /LEye$/i.test(nm)) eyeL = n;
          else if (!eyeR && /REye$/i.test(nm)) eyeR = n;
          if (!fb && /foot/i.test(nm)) fb = n;
        });
        if (!hb) return;
        const hp = new THREE.Vector3(); hb.getWorldPosition(hp);
        const fp = new THREE.Vector3(); if (fb) fb.getWorldPosition(fp); else fp.copy(hp).setY(hp.y - 1.6);
        const H = Math.abs(hp.y - fp.y) || 1.6;
        /* مقاس الراس من المسافة بين العينين (ميش الراس مش موثوق مع الـskinning) */
        let headW = H * 0.115, ref = hp.clone();
        if (eyeL && eyeR) {
          const el = new THREE.Vector3(), er = new THREE.Vector3();
          eyeL.getWorldPosition(el); eyeR.getWorldPosition(er);
          const d = el.distanceTo(er);
          if (d > 1e-4) { headW = d / 0.42; ref = el.clone().add(er).multiplyScalar(0.5); }
        }
        const fwd = new THREE.Vector3();
        if (nose) { const np = new THREE.Vector3(); nose.getWorldPosition(np); fwd.subVectors(np, ref); }
        if (fwd.lengthSq() < 1e-8) fwd.set(0, 0, 1);
        fwd.y = 0; fwd.normalize();
        const cap = proto.clone(true);
        const b0 = new THREE.Box3().setFromObject(cap); const s0 = new THREE.Vector3(); b0.getSize(s0);
        const ks = new THREE.Vector3(); kid.getWorldScale(ks); const ksx = ks.x || 1;
        const sc = (headW * 0.70) / Math.max(s0.x, 1e-4);
        cap.scale.setScalar(sc / ksx);
        /* البرِيم (+X في الموديل) يروح في نفس اتجاه نظر يوسف، وبعدها ميل 11 درجة لتحت */
        const qA = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), fwd);
        const axis = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
        const qT = new THREE.Quaternion().setFromAxisAngle(axis, -3 * Math.PI / 180);
        const qW = qT.multiply(qA);
        const kq = new THREE.Quaternion(); kid.getWorldQuaternion(kq);
        cap.quaternion.copy(kq.invert().multiply(qW));
        cap.updateMatrixWorld(true);
        const b1 = new THREE.Box3().setFromObject(cap); const c1 = new THREE.Vector3(); b1.getCenter(c1);
        const target = new THREE.Vector3(ref.x - c1.x, ref.y + headW * 0.14 - b1.min.y, ref.z - c1.z);
        kid.updateWorldMatrix(true, true);
        cap.position.copy(kid.worldToLocal(target));
        const capMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.cap), roughness: .88, metalness: 0, side: THREE.DoubleSide });
        cap.traverse((x) => { if (x.isMesh) { x.material = capMat; x.castShadow = true; } });
        kid.add(cap);
        kid.updateWorldMatrix(true, true); cap.updateMatrixWorld(true);
        /* الكاب child لعظمة الراس نفسها: بيتبع الراس أوتوماتيك */
        try { hb.attach(cap); } catch (e) { }
        window.__capLocal = { p: cap.position.toArray().map((v) => +v.toFixed(4)), s: +cap.scale.x.toFixed(4) };
        
        made.push(cap);
      });
    }
    if (o.shoes) {
      kid.traverse((m) => {
        if (!m.isMesh || !m.geometry) return;
        const pr = m.geometry.parameters || {};
        if (m.geometry.type !== 'BoxGeometry' || pr.height == null || pr.height > .25) return;
        if (m.position.y > .8) return;
        const sh = new THREE.Mesh(new THREE.BoxGeometry(pr.width * 1.12, pr.height * 1.6, pr.depth * 1.12),
          new THREE.MeshLambertMaterial({ color: o.shoes }));
        sh.position.copy(m.position); sh.position.y += pr.height * .35;
        sh.scale.copy(m.scale);
        m.parent.add(sh); made.push(sh);
      });
    }
    if (ch) { try { applyCharAccessories(kid, ch, made); } catch (e) {} }
    outfitMeshes = made;
  };
  try { window.__applyOutfit = applyOutfit; } catch (e) {}
  const shopEl = ui.querySelector('[data-role="shop"]');
  const shopList = ui.querySelector('[data-role="shop-list"]');
  const shopCoins = ui.querySelector('[data-role="shop-coins"]');
  const renderShop = () => {
    const o = outfitOf();
    shopCoins.textContent = 'معاك ' + arCoins(coins());
    shopList.innerHTML = SHOP_ITEMS.map((it) => {
      const equipped = (it.kind === 'shirt' && o.shirt === it.color) || (it.kind === 'shoes' && o.shoes === it.color) || (it.kind === 'cap' && o.cap === it.color);
      const owned = equipped || (Array.isArray(o.owned) && o.owned.indexOf(it.id) >= 0);
      const can = coins() >= it.price;
      return '<div style="display:flex;gap:6px;align-items:stretch">' +
        '<button data-buy="' + it.id + '" style="flex:1;display:flex;align-items:center;gap:9px;border-radius:16px;padding:10px 12px;' +
        'background:' + (owned ? '#eaf6ee' : '#fff') + ';border:2px solid ' + (owned ? '#9fd0b2' : '#eadfc6') + ';cursor:pointer;font-family:inherit;text-align:right">' +
        '<img src="./fam/shop_' + it.id + '.png' + V + '" alt="" style="width:38px;height:38px;flex:0 0 38px;object-fit:contain;border-radius:9px;background:#f7f3ea">' +
        '<span style="flex:1;font-weight:700;color:#2e3a59;font-size:15px">' + it.name + '</span>' +
        (equipped ? '<span style="font-weight:700;color:#2e6f5e;font-size:13px">عليك ✅</span>'
               : owned ? '<span style="font-weight:700;color:#2e6f5e;font-size:13px">عندك — البسه</span>'
               : '<span style="font-weight:700;color:' + (can ? '#1f5136' : '#b3423a') + ';font-size:14px">🪙 ' + arDigits(it.price) + ' عملة</span>') +
        '</button>' +
        '<button data-say="' + it.id + '" aria-label="اسمع الاسم" title="اسمع الاسم" style="flex:0 0 46px;border-radius:16px;' +
          'border:2px solid #eadfc6;background:#fff;color:#22304f;font-size:18px;cursor:pointer;padding:0">🔊</button>' +
        '</div>';
    }).join('');
  };
  /* ---- كروت الشخصيات في الدكان ---- */
  const charList = ui.querySelector('[data-role="char-list"]');
  const paintShopCoins = () => { if (shopCoins) shopCoins.textContent = 'معاك ' + arCoins(coins()); };
  const renderChars = () => {
    if (!charList) return;
    const st = charState();
    const card = (id, name, price, owned, on, img) => {
      const border = on ? '#2e6f5e' : (owned ? '#9fd0b2' : '#eadfc6');
      const bg = on ? '#e6f4ec' : (owned ? '#f4fbf7' : '#fff');
      const my = coins();
      const pct = price > 0 ? Math.max(0, Math.min(100, Math.round((my / price) * 100))) : 100;
      const enough = my >= price;
      const tag = on ? '<span style="color:#2e6f5e">عليك ✅</span>'
        : owned ? '<span style="color:#2e6f5e">عندك — البسه</span>'
        : '<span style="color:' + (enough ? '#1f5136' : '#b3423a') + '">' + (enough ? ('تقدر تشتريه · ' + arCoins(price)) : ('السعر ' + arCoins(price) + ' · جمعت ' + arDigits(my))) + '</span>' +
          '<span style="display:block;width:100%;height:6px;border-radius:999px;background:#eee3cc;overflow:hidden;margin-top:2px">' +
          '<span style="display:block;height:100%;width:' + pct + '%;background:' + (enough ? '#2e6f5e' : '#c9a24a') + '"></span></span>';
      return '<button data-char="' + id + '" style="display:flex;flex-direction:column;align-items:center;gap:2px;' +
        'border-radius:16px;padding:6px 6px 7px;background:' + bg + ';border:2px solid ' + border + ';cursor:pointer;font-family:inherit">' +
        '<img src="' + img + '" alt="" style="width:100%;height:150px;object-fit:contain;object-position:50% 0%;transform:scale(.93);border-radius:12px;background:#f7f3ea">' +
        '<span style="font-weight:700;color:#2e3a59;font-size:13.5px">' + name + '</span>' +
        '<span style="font-size:12.5px;font-weight:700">' + tag + '</span></button>';
    };
    charList.innerHTML = card('none', 'زي يوسف الأصلي', 0, true, !st.active, './fam/kid_yusuf.png' + V) +
      SHOP_CHARS.map((c) => card(c.id, c.name, c.price, st.owned.indexOf(c.id) >= 0, st.active === c.id,
        c.thumb)).join('');
  };
  const wearChar = (id) => {
    setCharState({ active: id === 'none' ? null : id });
    shopParts = null;
    applyOutfit();
    renderChars();
    paintShopCoins();
    playVoice('sh_ok');
    if (id !== 'none') {
      const c = SHOP_CHARS.find((x) => x.id === id);
      try { toast(c ? (c.name + ' بقى عليك ✨') : 'اتغيّر الشكل'); } catch (e) {}
    } else {
      try { toast('رجعت زي يوسف الأصلي'); } catch (e) {}
    }
  };
  const buyChar = (id) => {
    const c = SHOP_CHARS.find((x) => x.id === id);
    if (!c) return;
    const st = charState();
    if (st.owned.indexOf(id) >= 0) { wearChar(id); return; }
    const now = getSave().coins || 0;
    if (now < c.price) {
      playVoice('sh_no');
      try { toast('محتاج ' + arDigits(c.price) + ' عملة — فاضل ' + arDigits(c.price - now)); } catch (e) {}
      return;
    }
    const sv = getSave();
    sv.coins = now - c.price;
    sv.chars = Object.assign({ owned: [], active: null }, sv.chars || {});
    if (sv.chars.owned.indexOf(id) < 0) sv.chars.owned.push(id);
    sv.chars.active = id;
    putSave(sv);
    shopParts = null;
    applyOutfit();
    addXP('values', 2);
    renderChars();
    renderShop();
    paintCoins();
    paintShopCoins();
    playVoice('sh_ok');
    try { toast(c.name + ' بقى بتاعك 🎉'); } catch (e) {}
  };
  if (charList) charList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-char]'); if (!b) return;
    const id = b.getAttribute('data-char');
    if (id === 'none') { wearChar('none'); return; }
    buyChar(id);
  });
  /* ---- أشكال الأيقونات: الشكل الأساسي مجاني والباقي بالعملات ---- */
  const SKINS = [
    { id: 'line', name: 'خط غامق', price: 0 },
    { id: 'thin', name: 'خط رفيع', price: 100 },
    { id: 'duo', name: 'دوتون', price: 200 },
    { id: 'gold', name: 'لمعة ذهبية', price: 300 }
  ];
  const SKIN_PREVIEW = ['prayer', 'games', 'shop'];
  const skinState = () => {
    const sv = getSave();
    const owned = Array.isArray(sv.skins) ? sv.skins.slice() : [];
    if (owned.indexOf('line') < 0) owned.unshift('line');
    return { owned: owned, active: sv.skin || 'line' };
  };
  let skinBusy = false;
  const renderSkins = () => {
    const el = ui.querySelector('[data-role="skin-list"]');
    if (!el) return;
    const st = skinState();
    el.innerHTML = SKINS.map((s) => {
      const owned = st.owned.indexOf(s.id) >= 0;
      const active = st.active === s.id;
      const can = coins() >= s.price;
      const prev = window.BAYTI_ICON ? SKIN_PREVIEW.map((n) => window.BAYTI_ICON.chip(n, s.id, 21)).join('') : '';
      const border = active ? '#2e6f5e' : (owned ? '#9fd0b2' : '#eadfc6');
      const bg = active ? '#e6f4ec' : (owned ? '#f4fbf7' : '#fff');
      const tag = active ? '<span style="color:#2e6f5e">مختار ✓</span>'
        : owned ? '<span style="color:#2e6f5e">اختار</span>'
        : '<span style="color:' + (can ? '#1f5136' : '#b3423a') + '">' + arDigits(s.price) + ' عملة</span>';
      return '<button data-skin="' + s.id + '" style="display:flex;flex-direction:column;align-items:center;gap:2px;' +
        'border-radius:16px;padding:9px 6px 8px;background:' + bg + ';border:2px solid ' + border + ';cursor:pointer;font-family:inherit">' +
        '<span style="display:flex;gap:5px;color:#2e3a59;height:22px">' + prev + '</span>' +
        '<span style="font-weight:700;color:#2e3a59;font-size:13px">' + s.name + '</span>' +
        '<span style="font-size:11px;font-weight:700">' + tag + '</span></button>';
    }).join('');
  };
  const pickSkin = (id) => {
    if (skinBusy) return;
    const s = SKINS.find((x) => x.id === id);
    if (!s) return;
    const st = skinState();
    if (st.owned.indexOf(id) >= 0) {
      const sv = getSave(); sv.skin = id; putSave(sv);
      if (window.BAYTI_ICON) window.BAYTI_ICON.setSkin(id);
      renderSkins(); playVoice('sh_ok');
      return;
    }
    if (coins() < s.price) { playVoice('sh_no'); try { toast('محتاج ' + arDigits(s.price) + ' عملة — معاك ' + arDigits(coins()) + ' بس'); } catch (e) {} return; }
    skinBusy = true;
    try {
      const sv = getSave();
      const owned = Array.isArray(sv.skins) ? sv.skins.slice() : [];
      if (owned.indexOf(id) >= 0) return;
      if ((sv.coins || 0) < s.price) { playVoice('sh_no'); try { toast('محتاج ' + arDigits(s.price) + ' عملة — معاك ' + arDigits(sv.coins || 0) + ' بس'); } catch (e) {} return; }
      sv.coins = (sv.coins || 0) - s.price;
      owned.push(id); sv.skins = owned; sv.skin = id;
      putSave(sv);
      if (window.BAYTI_ICON) window.BAYTI_ICON.setSkin(id);
      renderSkins(); renderShop(); paintCoins();
      playVoice('sh_ok');
    } finally { skinBusy = false; }
  };
  ui.querySelector('[data-role="skin-list"]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-skin]'); if (!b) return;
    pickSkin(b.getAttribute('data-skin'));
  });
  ui.querySelector('[data-act="shop"]').onclick = () => { closeAllSheets(shopEl); shopEl.style.display = 'flex'; { const h = ui.querySelector('[data-role="hint"]'); if (h) h.style.display = 'none'; } renderShop(); renderSkins(); renderChars(); { shopEl.scrollTop = 0; const inr = shopEl.firstElementChild; if (inr) inr.scrollTop = 0; } playVoice('sh_open'); };
  /* الألعاب: زرار ظاهر في الشريط — قبل كده الكتالوج كان موجود بس مفيش طريقة توصله */
  const gamesBtn = ui.querySelector('[data-act="games"]');
  if (gamesBtn) gamesBtn.onclick = () => {
    const ge = ui.querySelector('[data-role="games"]');
    if (!ge) return;
    closeAllSheets(ge);
    gm = null;
    const body = ui.querySelector('[data-role="gm-body"]');
    const title = ui.querySelector('[data-role="gm-title"]');
    if (title) title.textContent = '🎮 الألعاب';
    if (body) {
      body.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        GAME_CATALOG.map((g) => '<button data-gm="' + g.id + '" style="border:2px solid #e8dcc2;border-radius:16px;padding:10px 6px;' +
          'background:#fff;cursor:pointer;font-family:inherit;font-weight:700;color:#2e3a59;font-size:13.5px;' +
          'display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 10px rgba(0,0,0,.08)">' +
          g.name + '<span style="font-size:11px;font-weight:700;color:#9a8a6a">' + g.room + '</span></button>').join('') +
        '</div>';
      /* الضغط على لعبة في الشبكة يفتحها (كانت الأزرار من غير مستمع فمكانت بتعمل حاجة) */
      body.onclick = (ev) => {
        const b = ev.target.closest('[data-gm]');
        if (!b) return;
        gmOpen(b.getAttribute('data-gm'));
        ge.style.background = 'rgba(18,24,40,.55)';
      };
    }
    ge.style.display = 'flex';
    ge.style.background = 'rgba(18,24,40,.55)';
    try { tone(760, .1, 'triangle'); } catch (e) {}
  };
  /* الزرار بقى فى هيدر ثابت فوق + واحد تحت: الاتنين بيقفلوا */
  ui.querySelectorAll('[data-act="shop-close"]').forEach((b) => {
    b.onclick = () => { shopEl.style.display = 'none'; { const h = ui.querySelector('[data-role="hint"]'); if (h) h.style.display = ''; } };
  });
  shopList.addEventListener('click', (e) => {
    /* زرار 🔊 جنب القميص: يقول اسمه من غير ما يشتريه */
    const say = e.target.closest('[data-say]');
    if (say) { e.preventDefault(); e.stopPropagation(); playClip('shopnames', say.getAttribute('data-say')); return; }
    const b = e.target.closest('[data-buy]'); if (!b) return;
    const it = SHOP_ITEMS.find((x) => x.id === b.getAttribute('data-buy')); if (!it) return;
    const cur = outfitOf();
    const alreadyOwned = (Array.isArray(cur.owned) && cur.owned.indexOf(it.id) >= 0) ||
      cur[it.kind] === it.color;
    if (!alreadyOwned && coins() < it.price) { playVoice('sh_no'); try { toast('محتاج ' + arDigits(it.price) + ' عملة — معاك ' + arDigits(coins()) + ' بس'); } catch (e) {} return; }
    const owned = Array.isArray(cur.owned) ? cur.owned.slice() : [];
    if (owned.indexOf(it.id) < 0) owned.push(it.id);
    const patch = { owned };
    patch[it.kind] = it.color;
    saveOutfit(patch);                 /* الشراء واللبس بيتحفظوا قبل خصم العملات */
    if (!alreadyOwned) { addCoins(-it.price); addXP('values', 1); }
    shopParts = null;
    applyOutfit();
    refreshChips();
    renderShop();
    paintCoins();
    playVoice('sh_ok');
  });
  /* البيت بيخلص تجهيز بعد الشيت، فبنستنى __house3d يبقى موجود قبل ما نلبّس */
  let outfitTries = 0;
  const applyWhenReady = () => {
    const tt = window.__house3d && window.__house3d._test;
    if (!tt || !tt.kid) { if (++outfitTries < 120) setTimeout(applyWhenReady, 250); return; }
    applyOutfit();
    /* البيت بيعيد بناء المجسمات أول ثواني التحميل، فبنعيد التلبيس لحد 10 ثواني */
    if (++outfitTries < 40) setTimeout(applyWhenReady, 250);
  };
  applyWhenReady();

  /* ---- لعبة الحساب: نفس تمارين اللعبة الحية بالحرف ---- */
  const mthEl = ui.querySelector('[data-role="math"]');
  const mthQEl = ui.querySelector('[data-role="mth-q"]');
  const mthDotsEl = ui.querySelector('[data-role="mth-dots"]');
  const mthOptsEl = ui.querySelector('[data-role="mth-opts"]');
  const mthStarsEl = ui.querySelector('[data-role="mth-stars"]');
  let mthSt = null;
  const mthLevels = () => mathState(getLearn().math);
  const mthRender = () => {
    if (!mthSt) return;
    const q = mthSt.q;
    mthQEl.textContent = q.text;
    /* صور العدّ (نفس فكرة اللعبة الحية: دواير وناقص منها) */
    const total = (q.dots || 0) + (q.dots2 || 0);
    let dotsHtml = '';
    for (let i = 0; i < total; i++) {
      const taken = !!(q.take && i >= (q.dots || 0) - q.take && !q.dots2);
      dotsHtml += '<span style="width:34px;height:34px;border-radius:50%;display:inline-block;' +
        'background:' + (taken ? '#e3e3e3' : '#ffc23c') + ';' +
        (taken ? 'border:3px solid #b9b9b9' : '') + '"></span>';
    }
    mthDotsEl.innerHTML = dotsHtml;
    mthOptsEl.innerHTML = q.opts.map((v, k) => {
      const right = q.shown >= 0 && v === q.ans;
      const tried = !!(q.out && q.out[k]);
      return '<button data-mopt="' + k + '" style="flex:1;min-width:0;border:2px solid ' +
        (right ? '#7ed47c' : tried ? '#cfcfcf' : '#dce6f2') + ';background:' +
        (right ? '#e7f7ea' : tried ? '#f0f0f0' : '#fff') + ';border-radius:18px;padding:16px 6px;' +
        'font-size:26px;font-weight:700;color:#2e3a59;cursor:pointer">' + arN(v) + '</button>';
    }).join('');
    mthStarsEl.innerHTML = 'نجوم: ' + arN(mthSt.right) + ' من ' + arN(mthSt.need) +
      (q.shown >= 0 ? ' · الإجابة الصح ' + arN(q.ans) : '');
  };
  const mthSay = (q) => { const k = questionVoice(q); if (k) playVoice(k); };
  const mthNext = (ok) => {
    const m = mthLevels(), q = mthSt.q, op = q.op;
    if (ok) { m.ok[op] = (m.ok[op] || 0) + 1; m.miss[op] = 0; if (m.ok[op] >= 3 && m[op] < 3) { m[op]++; m.ok[op] = 0; } }
    const nop = pickOp(m);
    saveMath(m);
    mthSt.q = makeQuestion(nop, Math.max(1, Math.min(3, m[nop] || 1)));
    mthRender();
    mthSay(mthSt.q);
  };
  const mthTap = (k) => {
    if (!mthSt || mthSt.q.shown >= 0) return;
    const q = mthSt.q, v = q.opts[k];
    if (q.out && q.out[k]) return;
    if (v === q.ans) {
      q.shown = k; mthSt.right++;
      playVoice('m_correct');
      addXP('math', 1);
      if (mthSt.right >= mthSt.need) {
        /* زى باقى الألعاب: ٣ جولات مدفوعة فى اليوم، وبعدها الجولة بتخلص من غير عملات */
        const paid = gmPaidToday('math') < GM_DAILY_PAID;
        if (paid) { addCoins(2); gmPaidBump('math'); }
        mthRender();
        mthStarsEl.innerHTML = 'خلصت الجولة! 🌟 ' + arN(mthSt.need) + ' نجوم صح · ' +
          (paid ? '+٢ عملة' : 'جولات النهاردة المدفوعة خلصت');
        setTimeout(() => { if (mthSt) { mthSt.right = 0; mthNext(true); } }, 1400);
        return;
      }
      mthRender();
      setTimeout(() => { if (mthSt) mthNext(true); }, 700);
    } else {
      q.tried = (q.tried || 0) + 1;
      if (!q.out) q.out = {};
      q.out[k] = true;
      const m = mthLevels(); m.miss[q.op] = (m.miss[q.op] || 0) + 1; m.ok[q.op] = 0; saveMath(m);
      if (q.tried < 2) playVoice('m_retry');
      if (q.tried >= 2) {
        if (m.miss[q.op] >= 2 && m[q.op] > 1) { m[q.op]--; m.miss[q.op] = 0; saveMath(m); }
        q.shown = q.opts.indexOf(q.ans);
        mthRender();
        setTimeout(() => { if (mthSt) mthNext(false); }, 1800);
        return;
      }
      mthRender();
    }
  };
  const openMath = () => {
    closeAllSheets(mthEl);
    mthEl.style.display = 'flex';
    const m = mthLevels();
    const op = pickOp(m);
    mthSt = { q: makeQuestion(op, Math.max(1, Math.min(3, m[op] || 1))), right: 0, need: 5 };
    mthRender();
    playVoice('m_count');
    setTimeout(() => { if (mthSt) mthSay(mthSt.q); }, 900);
  };
  ui.querySelector('[data-act="math"]').onclick = openMath;
  ui.querySelector('[data-act="mth-close"]').onclick = () => { mthEl.style.display = 'none'; mthSt = null; };
  mthOptsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mopt]');
    if (b) mthTap(parseInt(b.getAttribute('data-mopt'), 10));
  });

  /* ---- الألعاب الصغيرة: نفس ألعاب اللعبة الحية بالحرف (٩ ألعاب) ---- */
  const gmEl = ui.querySelector('[data-role="games"]');
  const gmTitleEl = ui.querySelector('[data-role="gm-title"]');
  const gmBodyEl = ui.querySelector('[data-role="gm-body"]');
  const gmListEl = ui.querySelector('[data-role="gm-list"]');
  let gm = null;
  gmListEl.innerHTML = GAME_CATALOG.map((g) =>
    '<button data-gm="' + g.id + '" style="border:2px solid #e8dcc2;border-radius:16px;padding:9px 6px;' +
    'background:#fff;cursor:pointer;font-family:inherit;font-weight:700;color:#2e3a59;font-size:13.5px;' +
    'display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 10px rgba(0,0,0,.08)">' +
    g.name + '<span style="font-size:11px;font-weight:700;color:#9a8a6a">' + g.room + '</span></button>').join('');
  const gmRender = () => { if (gm) gmBodyEl.innerHTML = gm.engine.view(gm.st); };
  const gmArm = () => {
    if (!gm) return;
    if (gm.timer) { clearTimeout(gm.timer); gm.timer = null; }
    if (gm.engine.afterOpen) gm.timer = gm.engine.afterOpen(gm.st, () => { if (gm) gmRender(); });
  };
  const gmRound = () => { if (typeof gm !== 'undefined' && gm) gm.won = false;
    if (!gm) return;
    const right = gm.st.right || 0, need = gm.st.need || 0;
    gm.st = gm.engine.make();
    if (need > 1) { gm.st.right = right; gm.st.need = need; }
    gmRender(); gmArm();
  };
  /* إعادة اللعب من الأول: النجوم ترجع صفر (مش بتكمل على اللي قبلها) */
  const gmRestart = () => {
    if (!gm) return;
    if (gm.timer) { clearTimeout(gm.timer); gm.timer = null; }
    gm.st = gm.engine.make();
    gmRender(); gmArm();
    if (gm.engine.say) playVoice(gm.engine.say);
  };
  const gmOpen = (id) => { if (typeof gm !== 'undefined' && gm) gm.won = false;
    const g = GAME_CATALOG.find((x) => x.id === id);
    if (!g) return;
    closeAllSheets(gmEl);
    if (g.engine === 'maths') { gmEl.style.display = 'none'; openMath(); return; }
    const eng = GAME_ENGINES[g.engine];
    if (!eng) return;
    gm = { id: g.id, engine: eng, st: eng.make(), timer: null };
    gmTitleEl.textContent = '🎮 ' + g.name;
    gmRender(); gmArm();
    gmEl.style.display = 'flex';
    /* صوت اللعبة نفسها الأول (g.say) وبعده صوت المحرّك */
    if (g.say || eng.say) playVoice(g.say || eng.say);
  };
  ui.querySelector('[data-act="gm-close"]').onclick = () => {
    if (gm && gm.timer) { clearTimeout(gm.timer); gm.timer = null; }
    const wasRoomGame = !!(gm && (gm.id === 'sallat_alghaseel' || gm.id === 'elle_ba3doh_eh'));
    gm = null; gmEl.style.display = 'none';
    /* كاميرا الأوضة ترجع زي ما كانت أول ما الشيت يقفل */
    if (wasRoomGame) { try { frameRoomContent(state.room, false); } catch (e) {} }
  };
  gmListEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gm]');
    if (b) { gmOpen(b.getAttribute('data-gm')); gmEl.style.background = 'rgba(18,24,40,.55)'; }
  });
  /* فتح لعبة على طول من لينك: bayti2d.html?game=<id> — لوحة التعلّم في بيتي بتفتح ألعاب بليّة.
     بيستنى لحد ما الطفل يختار مين بيلعب (شاشة مين بيلعب بتمنع أي حاجة تظهر)، وبعدين
     بيفتح شبكة الألعاب واللعبة نفسها لوحدها. من غير أي تغيير في سلوك الشيت العادي. */
  const wantGame = (() => {
    try { return decodeURIComponent((/[?&]game=([^&]+)/.exec(location.search) || [])[1] || ''); }
    catch (e) { return ''; }
  })();
  if (wantGame && GAME_CATALOG.some((x) => x.id === wantGame)) {
    const wantIsMath = GAME_CATALOG.find((x) => x.id === wantGame).engine === 'maths';
    const wantVisible = () => {
      const el = ui.querySelector(wantIsMath ? '[data-role="math"]' : '[data-role="games"]');
      return !!(el && el.style.display === 'flex');
    };
    let wantTries = 0;
    const wantTick = () => {
      if (wantVisible()) return;
      const wp = ui.querySelector('[data-role="whoplay"]');
      const blocked = !!(wp && wp.style.display === 'flex');
      if (!blocked) {
        try { gamesBtn.onclick(); } catch (e) {}
        try { gmOpen(wantGame); } catch (e) {}
      }
      if (++wantTries < 80) setTimeout(wantTick, 500);
    };
    setTimeout(wantTick, 800);
  }

  /* حد يومى للمكافآت المتكررة فى الألعاب — ٣ جولات مدفوعة لكل لعبة فى اليوم */
  const GM_DAILY_PAID = 3;
  const gmPaidToday = (id) => {
    try {
      const { d } = devSave();
      const rec = d.gmPaid;
      if (!rec || rec.day !== cairoDayKey(new Date())) return 0;
      return (rec.by && rec.by[id]) || 0;
    } catch (e) { return 0; }
  };
  const gmPaidBump = (id) => {
    try {
      const { sv, d } = devSave();
      const day = cairoDayKey(new Date());
      if (!d.gmPaid || d.gmPaid.day !== day) d.gmPaid = { day, by: {} };
      d.gmPaid.by[id] = (d.gmPaid.by[id] || 0) + 1;
      devPut(sv);
    } catch (e) {}
  };
  gmBodyEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || !gm) return;
    const k = b.getAttribute('data-k');
    if (k === 'again') { gmRestart(); return; }
    const r = gm.engine.tap(gm.st, k) || {};
    if (r.play) setTimeout(() => { if (gm) playVoice(r.play); }, r.delay || 0);
    else if (r.ok) playVoice('m_correct');
    else if (r.wrong) playVoice('m_retry');
    if (r.render) gmRender();
    if (r.win && !gm.won) {
      gm.won = true; /* الجايزة مرة واحدة في الجولة */
      /* حد يومى للجولات المدفوعة: ٣ جولات لكل لعبة فى اليوم (بتوقيت القاهرة).
         الرقم بيتخزن مع حفظ اللعبة ويرجع صفر لما اليوم يتغيّر. */
      const paidLeft = Math.max(0, GM_DAILY_PAID - gmPaidToday(gm.id));
      if (paidLeft > 0) { addCoins(2); gmPaidBump(gm.id); }
      addSticker(); albRefresh(); missionTick('play');
      toast(paidLeft > 0 ? 'ستيكر جديد! 🎉' : 'ستيكر جديد 🎉 (جولات النهاردة المدفوعة خلصت)');
      const winLine = paidLeft > 0
        ? 'خلصتها! 🌟 +٢ عملة'
        : 'خلصتها! 🌟 برافو — جولات النهاردة المدفوعة خلصت، كمّل بلا عملات 🙂';
      gmBodyEl.insertAdjacentHTML('afterbegin',
        '<div style="background:#e7f7ea;border:3px solid #7ed47c;border-radius:18px;padding:12px;' +
        'font-weight:700;color:#1f5136;margin-bottom:10px">' + winLine +
        '<button data-k="again" style="display:block;margin:8px auto 0;border:0;border-radius:999px;' +
        'padding:9px 18px;font-size:14px;font-weight:700;background:#2e6f5e;color:#fff;cursor:pointer;' +
        'font-family:inherit">العب تاني</button></div>');
      playVoice('bravo');
    } else if (r.next) {
      setTimeout(() => { if (gm) gmRound(); }, 900);
    }
    if (r.then) setTimeout(() => { if (gm) { r.then(); gmRender(); } }, 900);
  });

  /* ---- الستيكرات: نفس كتالوج اللعبة الحية (١٠) وشاشة عرضهم ---- */
  const stickerSvg = (kind, size) => {
    const S = size || 44;
    let g = '';
    if (kind === 'star') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 === 0) ? 34 : 15;
        pts.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1));
      }
      g = '<polygon points="' + pts.join(' ') + '" fill="#FFC23C"/>';
    } else if (kind === 'ball') {
      g = '<circle cx="0" cy="0" r="34" fill="#FF8A65"/><circle cx="-10" cy="-10" r="10" fill="#FFFFFF"/><circle cx="12" cy="8" r="8" fill="#FFD54F"/>';
    } else if (kind === 'flower') {
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g += '<circle cx="' + (Math.cos(a) * 18).toFixed(1) + '" cy="' + (Math.sin(a) * 18).toFixed(1) + '" r="13" fill="#FF9EC4"/>'; }
      g += '<circle cx="0" cy="0" r="12" fill="#FFD54F"/>';
    } else if (kind === 'cat') {
      g = '<circle cx="0" cy="6" r="24" fill="#C9A96A"/><circle cx="-14" cy="-14" r="9" fill="#C9A96A"/><circle cx="14" cy="-14" r="9" fill="#C9A96A"/><circle cx="-8" cy="4" r="3" fill="#3B2A20"/><circle cx="8" cy="4" r="3" fill="#3B2A20"/>';
    } else if (kind === 'balloon') {
      g = '<ellipse cx="0" cy="4" rx="22" ry="26" fill="#7E9CFF"/><line x1="0" y1="30" x2="0" y2="42" stroke="#8FA3BF" stroke-width="2"/>';
    } else if (kind === 'rocket') {
      g = '<rect x="-12" y="-24" width="24" height="44" rx="10" fill="#FFFFFF" stroke="#DCE6F2" stroke-width="2"/>' +
        '<polygon points="-12,-24 0,-40 12,-24" fill="#FF8A65"/><circle cx="0" cy="6" r="7" fill="#4FC3F7"/>';
    } else if (kind === 'fish') {
      g = '<ellipse cx="0" cy="0" rx="26" ry="16" fill="#4DD0E1"/><polygon points="22,0 36,-12 36,12" fill="#4DD0E1"/><circle cx="-12" cy="-4" r="3" fill="#1B2A44"/>';
    } else if (kind === 'apple') {
      g = '<circle cx="0" cy="6" r="24" fill="#E45B5B"/><rect x="-2" y="-26" width="4" height="12" rx="2" fill="#8A6A3E"/><circle cx="10" cy="-20" r="8" fill="#57BE68"/>';
    } else if (kind === 'moon') {
      g = '<circle cx="0" cy="0" r="26" fill="#FFD54F"/><circle cx="12" cy="-6" r="22" fill="#FFF9EE"/>';
    } else {
      g = '<rect x="-30" y="-14" width="60" height="28" rx="8" fill="#4DD0E1"/><circle cx="-14" cy="12" r="9" fill="#2E3A59"/><circle cx="14" cy="12" r="9" fill="#2E3A59"/>';
    }
    return '<svg viewBox="-50 -50 100 100" width="' + S + '" height="' + S + '" style="display:block">' + g + '</svg>';
  };
  const albEl = ui.querySelector('[data-role="album"]');
  const albGrid = ui.querySelector('[data-role="alb-grid"]');
  const albCount = ui.querySelector('[data-role="alb-count"]');
  const albEmpty = ui.querySelector('[data-role="alb-empty"]');
  const albChip = ui.querySelector('[data-role="alb-chip"]');
  const albRefresh = () => {
    const list = stickerList();
    if (albChip) albChip.textContent = 'ستيكراتي — جمعت ' + gmAr(list.length);
    albCount.textContent = 'جمعت ' + gmAr(list.length) + ' ستيكر';
    let html = '';
    for (let i = 0; i < 10; i++) {
      const k = list[i];
      html += '<div style="background:' + (k ? '#fff' : '#f1e6d6') + ';border:2px solid ' + (k ? '#e8dcc2' : '#e2d3bd') +
        ';border-radius:18px;padding:6px;display:flex;align-items:center;justify-content:center;aspect-ratio:1/1">' +
        (k ? stickerSvg(k, 38) : '<span style="display:flex;flex-direction:column;align-items:center;gap:1px;opacity:.45;filter:grayscale(1)">' + stickerSvg(['star','ball','flower','cat','balloon','rocket','fish','apple','moon','car'][i], 30) + '<span style="font-size:10px;font-weight:700;color:#8a7a5f">لسه مقفول 🔒</span></span>') + '</div>';
    }
    albGrid.innerHTML = html;
    albEmpty.style.display = list.length ? 'none' : 'block';
  };
  ui.querySelector('[data-act="album"]').onclick = () => { closeAllSheets(albEl); albRefresh(); albEl.style.display = 'flex'; };
  ui.querySelector('[data-act="alb-close"]').onclick = () => { albEl.style.display = 'none'; };
  albRefresh();

  /* ---- مين بيلعب: كل طفل ليه تقدّمه لوحده (نجوم/عملات/ستيكرات/مهمة) ---- */
  const wpEl = ui.querySelector('[data-role="whoplay"]');
  const wpGrid = ui.querySelector('[data-role="wp-grid"]');
  const wpChip = ui.querySelector('[data-role="wp-chip"]');
  const wpCancel = ui.querySelector('[data-act="wp-cancel"]');
  const paintWho = () => {
    const c = CHILDREN.find((x) => x.id === activeChild()) || CHILDREN[0];
    if (wpChip) wpChip.textContent = '👤 بيلعب دلوقتي: ' + c.name + ' — غيّر';
  };
  let pendingChild = null;
  const paintWhoGrid = () => {
    const sel = pendingChild || activeChild();
    wpGrid.innerHTML = CHILDREN.map((c) =>
      '<button data-kid="' + c.id + '" aria-pressed="' + (c.id === sel) + '" style="flex:1;min-width:0;border:3px solid ' +
      (c.id === sel ? '#ffc23c' : '#e8dcc2') + ';background:' +
      (c.id === sel ? '#fff5dc' : '#fff') + ';border-radius:16px;padding:8px 5px;cursor:pointer;' +
      'font-family:inherit;font-weight:700;color:#2e3a59;font-size:14px;display:flex;flex-direction:column;' +
      'align-items:center;gap:5px"><span style="position:relative;display:block"><img src="./fam/kid_' + c.id + '.png" alt="" width="52" height="52" ' +
      'style="width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#f2ead8;display:block">' +
      '<span style="position:absolute;bottom:-4px;left:-4px;font-size:15px;background:#fff;border-radius:50%;padding:1px">' + (c.emoji || '🧒') + '</span></span>' +
      c.name + (c.id === sel ? ' ✓' : '') + '</button>').join('');
  };
  paintWho();
  ui.querySelector('[data-act="who"]').onclick = () => { closeAllSheets(wpEl); pendingChild = activeChild(); paintWhoGrid(); wpCancel.style.display = 'block'; wpEl.style.display = 'flex'; };
  wpCancel.onclick = () => { pendingChild = null; wpEl.style.display = 'none'; };
  const wpSwitchTo = (id) => {
    const changed = id !== activeChild() || !childChosen();
    setActiveChild(id);
    pendingChild = null;
    if (!changed) { wpEl.style.display = 'none'; paintWho(); return; }
    try { sessionStorage.setItem('bayti.skipSplash', '1'); } catch (e) {}
    location.reload(); /* كل الأنظمة تقرا تقدّم الطفل الجديد من أوله */
  };
  ui.querySelector('[data-act="wp-play"]').onclick = () => {
    const id = pendingChild || activeChild();
    /* حماية حد الوقت: التبديل لطفل تانى عليه حد وقت بيتطلب كلمة السر (لو فيه كلمة سر)،
       وإلا الطفل يبدّل لاسم أخوه ويلعب بوقته. */
    let needsPass = false;
    try { needsPass = id !== activeChild() && !!passHashOf() && limitFor(parentLoad(), id) > 0; } catch (e) { needsPass = false; }
    if (needsPass) { try { openLockSheet('enter', () => wpSwitchTo(id)); } catch (e) { wpSwitchTo(id); } return; }
    wpSwitchTo(id);
  };
  wpGrid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kid]'); if (!b) return;
    pendingChild = b.getAttribute('data-kid'); /* اختيار بس — اللعب بعد «يلا نلعب» */
    paintWhoGrid();
  });
  if (!childChosen()) { pendingChild = activeChild(); paintWhoGrid(); wpCancel.style.display = 'none'; wpEl.style.display = 'flex'; }

  /* ---- أفعال البيت الحقيقية: غسل الإيد · سقي الزرع · ترتيب اللعب · الأكل ----
     كل فعل: دوسة على حاجة الطفل شايفها في الأوضة → شيت فيه دوسات → نتيجة + صوت + مكافأة.
     المكافأة اليومية بتتحفظ جوّه سجل الطفل نفسه (bayti.save.<child>) مش في سجل البيت. */
  const ACT_STEPS = {
    wash:  [['🧼','حط الصابون'],['🫧','افرك إيديك'],['✋','بين صوابعك'],['🫧','رغوة كتير'],['💧','جاهز للشطف']],
    water: [['💧','املى الكوباية'],['🌱','اسقي الزرع'],['💧','شوية كمان'],['🌿','الزرع بيكبر']],
    tidy:  [['🧸','لمّ الدبدوب'],['🚗','العربية في مكانها'],['⚽','الكورة في الصندوق'],['✨','الأوضة بتلمع']],
    eat:   [['🍎','قضمة تفاح'],['🥛','شوية لبن'],['🍞','قضمة عيش'],['😋','شبعان وفرحان']],
    dishes:[['🍽️','طبق في الحوض'],['🧽','افرك بالسفنجة'],['🫧','رغوة الصابون'],['💧','اشطف الطبق'],['✨','بيلمع']],
    rest:  [['🛋️','اقعد وارتاح'],['😌','خد نفس عميق'],['🌤️','جاهز تكمل']],
  };
  const ACT_CHOICES = {
    wash:  [['💧 اشطف بمية دافية','مية دافية ومريحة'],['🚰 اشطف بمية باردة','منعشة!']],
    water: [['🌸 اسقي الورد','الورد فرحان'],['🌿 اسقي الزرع الأخضر','بيكبر بسرعة']],
    tidy:  [['📦 رتّب في الصندوق','كل حاجة في مكانها'],['🧺 رتّب في السلة','سريع ومرتب']],
    eat:   [['🍌 موزة للحلو','حلوة ومفيدة'],['🍊 برتقالة للحلو','فيتامينات']],
    dishes:[['🍽️ نشّف الطبق','ناشف وبيلمع'],['🥄 رتّب المعالق','ماما فرحانة بيك']],
    rest:  [['📖 اقرا حكاية','حكاية حلوة'],['🎵 اسمع أغنية هادية','هدوء وروقان']],
  };
  const ACT_DEF = {
    wash:  { title: '🚰 غسل الإيد', icon: '🧼', mark: '🫧', taps: 5, voice: 'wash',
             hint: 'دوس على الصابون ٥ مرات، وبعدين اشطف', tapHint: 'دلوقتي اشطف 💧',
             done: 'إيديك نضيفة', domain: 'health', coin: 1 },
    water: { title: '🌿 سقي الزرع', icon: '💧', mark: '💧', taps: 4, voice: 'water',
             hint: 'دوس على المية ٤ مرات لحد ما الزرع يشرب', tapHint: 'الزرع شرب 💚',
             done: 'سقيت الزرع', domain: 'env', coin: 1 },
    tidy:  { title: '🧸 ترتيب اللعب', icon: '🧸', mark: '✅', taps: 4, voice: 'tidy',
             hint: 'دوس على اللعب ٤ مرات ورتّبها', tapHint: 'خلصت الترتيب ✨',
             done: 'أوضتك حلوة', domain: 'values', coin: 1 },
    eat:   { title: '🍽️ الأكل', icon: '🍎', mark: '🍽️', taps: 4, voice: 'eat',
             hint: 'دوس على الأكل ٤ مرات لحد ما تخلص', tapHint: 'خلصت الأكل 😋',
             done: 'فطار جامد', domain: 'health', coin: 1 },
    dishes:{ title: '🍽️ غسل المواعين', icon: '🍽️', mark: '🫧', taps: 5, voice: 'wash',
             hint: 'دوس على المواعين ٥ مرات لحد ما تنضف', tapHint: 'المواعين نضفت ✨',
             done: 'ساعدت ماما', domain: 'values', coin: 1 },
    rest:  { title: '🛋️ استراحة', icon: '🛋️', mark: '😌', taps: 3, voice: 'tidy',
             hint: 'دوس ٣ مرات واستريح شوية', tapHint: 'ارتاحيت 😌',
             done: 'استريحت شوية', domain: 'values', coin: 1 },
  };
  const actEl = ui.querySelector('[data-role="act"]');
  const actTitle = ui.querySelector('[data-role="act-title"]');
  const actHint = ui.querySelector('[data-role="act-hint"]');
  const actProg = ui.querySelector('[data-role="act-prog"]');
  const actStatus = ui.querySelector('[data-role="act-status"]');
  const actTapBtn = ui.querySelector('[data-act="act-tap"]');
  const actChoicesEl = ui.querySelector('[data-role="act-choices"]');
  let actState = null;
  const actAward = (key, coin, domain) => {
    const sv = getSave();
    sv.acts = sv.acts || {};
    const today = cairoDayKey(new Date());
    if (sv.acts[key] === today) return false;
    sv.acts[key] = today;
    putSave(sv);
    addCoins(coin); addXP(domain, 1);
    return true;
  };
  const actPaint = () => {
    if (!actState) return;
    const d = ACT_DEF[actState.key];
    const steps = ACT_STEPS[actState.key] || [];
    let h = '';
    for (let i = 0; i < d.taps; i++) {
      const st = steps[i];
      h += '<span style="width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;' +
        'justify-content:center;font-size:18px;background:' + (i < actState.taps ? '#e6f6ff' : '#f1f1f1') + ';' +
        'border:2px solid ' + (i === actState.taps && !actState.done ? '#ffc23c' : i < actState.taps ? '#9fd0e8' : '#e2e2e2') + '">' +
        (i < actState.taps ? (st ? st[0] : d.mark) : '') + '</span>';
    }
    actProg.innerHTML = h;
    const full = actState.taps >= d.taps;
    const cur = steps[Math.min(actState.taps, steps.length - 1)];
    actTapBtn.textContent = actState.done ? '✅' : full ? '👇' : (cur ? cur[0] : d.icon);
    actTapBtn.style.opacity = actState.done ? '.7' : '1';
    actHint.textContent = actState.done ? d.done
      : full ? 'اختر هتكمل إزاي 👇'
      : (cur ? cur[1] + ' (' + (actState.taps + 1) + '/' + d.taps + ')' : d.hint);
    actStatus.textContent = actState.done ? d.done + ' ✨' : (actState.cheer || '');
    if (actChoicesEl) {
      const show = full && !actState.done;
      actChoicesEl.style.display = show ? 'flex' : 'none';
      if (show && !actChoicesEl.innerHTML) {
        actChoicesEl.innerHTML = (ACT_CHOICES[actState.key] || []).map((c, i) =>
          '<button data-act-choice="' + i + '" style="flex:1;min-height:52px;border:2px solid #9fd0b2;' +
          'background:#f2fbf5;border-radius:16px;padding:10px 6px;font-family:inherit;font-weight:700;' +
          'font-size:14.5px;color:#1f5136;cursor:pointer">' + c[0] + '</button>').join('');
      }
      if (!show) actChoicesEl.innerHTML = '';
    }
  };
  const actFinish = (choiceIdx) => {
    if (!actState || actState.done) return;
    const d = ACT_DEF[actState.key];
    const ch = (ACT_CHOICES[actState.key] || [])[choiceIdx || 0];
    actState.done = true;
    actState.cheer = ch ? ch[1] + ' ✨' : '';
    const got = actAward(actState.key, d.coin, d.domain);
    actPaint();
    toast(d.done + (got ? ' ✨ +🪙' : ' ✨'));
    try { tone(784, .16, 'triangle', .12); tone(1047, .22, 'triangle', .12, .14); } catch (e) {}
    playVoice('act_' + actState.key + '_done');
  };
  const actOpen = (key) => {
    const d = ACT_DEF[key]; if (!d) return;
    closeAllSheets(actEl);
    actState = { key, taps: 0, done: false, cheer: '' };
    actTitle.textContent = d.title;
    actPaint();
    actEl.style.display = 'flex';
    /* سطر واحد بس بيشتغل لوحده عند الفتح: الخطوة (hint) */
    playVoice('act_' + key + '_hint');
  };
  const actClose = () => { actEl.style.display = 'none'; actState = null; };
  actTapBtn.onclick = () => {
    if (!actState) return;
    const d = ACT_DEF[actState.key];
    if (actState.done || actState.taps >= d.taps) return;
    actState.taps++;
    const cheers = ['برافو! 👏', 'كمّل كده 💪', 'شطور! ⭐', 'قربت تخلص 🎉'];
    actState.cheer = cheers[(actState.taps - 1) % cheers.length];
    try { tone(520 + actState.taps * 90, .13, 'triangle', .11); } catch (e) {}
    actPaint();
  };
  if (actChoicesEl) actChoicesEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act-choice]');
    if (b) actFinish(parseInt(b.getAttribute('data-act-choice'), 10) || 0);
  });
  actEl.querySelector('[data-act="act-close"]').onclick = actClose;
  /* 🔊 يسمّع سطر الفعل الأساسي من اللعبة الحية (core) */
  actEl.querySelector('[data-act="act-say"]').onclick = () => {
    if (actState && ACT_DEF[actState.key]) playVoice(ACT_DEF[actState.key].voice);
  };

  /* ---- مهمة النهاردة: نفس فكرة اللعبة الحية (يوم + got/need + ستيكر لما تخلص) ----
     اللعبة الحية فيها ٧ أفعال (سقي/قراية/غسيل/ترتيب/أكل/صلاة/لعب)؛
     هنا بنستخدم التلاتة اللي ليهم فعل حقيقي في البيت الجديد. */
  const MS_POOL = [{ act: 'play', need: 2 }, { act: 'read', need: 2 }, { act: 'pray', need: 1 }];
  const MS_AR = { play: 'يلعب', read: 'يقرا', pray: 'يصلي' };
  const msEl = ui.querySelector('[data-role="ms-chip"]');
  const msToday = () => {
    /* رقم اليوم في السنة: المهمة بتتغيّر كل يوم فعلي (مش كل جلسة لعب) */
    let day;
    try {
      const pp = {};
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach((x) => { pp[x.type] = x.value; });
      day = Math.floor(Date.UTC(+pp.year, +pp.month - 1, +pp.day) / 86400000);
    } catch (e) { day = Math.floor(Date.now() / 86400000); }
    let m = getMission();
    if (!m || m.day !== day) {
      const p = MS_POOL[(day * 5 + 1) % MS_POOL.length];
      m = { day, act: p.act, need: p.need, got: 0, done: false };
      saveMission(m);
    }
    return m;
  };
  const msRefresh = () => {
    const m = msToday();
    if (!msEl) return;
    msEl.textContent = '🎯 مهمة النهاردة: ' + (MS_AR[m.act] || '') + ' — ' + gmAr(m.got) + '/' + gmAr(m.need) + (m.done ? ' ✅' : '');
    msEl.style.background = m.done ? '#e7f7ea' : '#f2faf4';
  };
  const missionTick = (act) => {
    const m = msToday();
    if (m.done || m.act !== act) return;
    m.got++;
    if (m.got >= m.need) {
      m.done = true;
      addSticker(); albRefresh();
      toast('خلصت مهمة النهاردة! 🎯');
      playVoice('prog_new');
    }
    saveMission(m);
    msRefresh();
  };
  msRefresh();

  /* ---- حكايات العيلة: 35 مشهد (بدون المشاهد الدينية لحد ما تتوافق) ---- */
  const famEl = ui.querySelector('[data-role="family"]');
  const famBody = ui.querySelector('[data-role="fam-body"]');
  const famTitle = ui.querySelector('[data-role="fam-title"]');
  const FAM_TITLES = {
    cs_cons_01: 'ماما شالت لوحدها', cs_cons_02: 'أنس لوحده', cs_cons_03: 'ليان لوحدها',
    cs_cons_04: 'بابا راجع تعبان', cs_cons_05: 'الفطار اتأخر', cs_cons_06: 'صلاة فاتتنا',
    cs_cons_07: 'أنس زعلان', cs_cons_08: 'ماما على التليفون', cs_cons_09: 'عند الدكتور',
  };
  const famTitleOf = (sc) => FAM_TITLES[sc.id] || sc.title;
  let famKeys = new Set();
  let famOpenScene = null;
  const famV = (k) => (famKeys.has(k) ? voiceButton(k) : '');
  const famList = () => {
    const rows = FAMILY_ALL.map((sc, i) =>
      '<button data-scene="' + i + '" style="width:100%;text-align:right;border:2px solid #e6dcc4;background:#fff;' +
      'border-radius:16px;padding:10px 12px;margin-bottom:7px;cursor:pointer;display:flex;gap:8px;align-items:center">' +
      '<span style="font-size:20px">' + (sc.options.length ? '💬' : '🏠') + '</span>' +
      '<span style="flex:1"><span style="display:block;font-weight:700;color:#2e3a59;font-size:15px">' + famTitleOf(sc) + '</span>' +
      '<span style="display:block;color:#6b7a99;font-weight:700;font-size:12.5px">' + (sc.who ? sc.who + ' · ' : '') + (sc.topic || '') + '</span></span>' +
      '</button>').join('');
    famTitle.textContent = '📖 حكايات العيلة';
    famBody.innerHTML = '<div style="color:#6b7a99;font-weight:700;font-size:13px;margin-bottom:8px">' +
      arCount(FAMILY_ALL.length, 'مشهد واحد', 'مشهدين', 'مشاهد', 'مشهد') + ' · دوس على أي مشهد</div>' + rows;
  };
  const famScene = (i) => {
    const sc = FAMILY_ALL[i]; if (!sc) { famList(); return; }
    famOpenScene = i;
    const head = '<div style="font-weight:700;color:#2e3a59;font-size:17px;text-align:center">' + famTitleOf(sc) + '</div>' +
      (sc.who ? '<div style="text-align:center;color:#6b7a99;font-weight:700;font-size:13px;margin-bottom:6px">' + sc.who + ' · ' + (sc.topic || '') + '</div>' : '');
    const bubble = (txt, key, col, bg) =>
      '<div style="background:' + bg + ';border:2px solid ' + col + ';border-radius:16px;padding:10px 12px;' +
      'margin:8px 0;display:flex;gap:8px;align-items:flex-start">' +
      '<div style="flex:1;min-width:0;color:#2e3a59;font-weight:700;font-size:14.5px;line-height:1.6">' + txt + '</div>' +
      famV(key) + '</div>';
    let html = head;
    html += bubble(sc.open, sc.id.indexOf('cs_') === 0 ? 'cs_' + sc.id.slice(3) : 'fs_' + sc.id + '_open', '#cfe3d8', '#f2fbf5');
    if (sc.options.length) {
      sc.options.forEach((o, k) => {
        html += '<button data-opt="' + k + '" style="width:100%;text-align:right;border:2px solid #d8c9a6;background:#fff;' +
          'border-radius:16px;padding:11px 12px;margin:6px 0;cursor:pointer;font-weight:700;color:#2e3a59;font-size:14.5px;line-height:1.55">' +
          o.say + famV('fs_' + sc.id + '_o' + (k + 1)) + '</button>';
      });
      html += '<div data-role="fam-res"></div>';
    } else {
      html += '<div style="color:#6b7a99;font-weight:700;font-size:13px;text-align:center;margin-top:8px">موقف من البيت — اتكلم مع حد كبير عليه.</div>';
    }
    html += '<button data-act="fam-back" style="margin-top:10px;width:100%;border:0;border-radius:999px;padding:11px;' +
      'font-size:15px;font-weight:700;background:#efe7d3;color:#2e3a59;cursor:pointer">رجوع للحكايات</button>';
    famBody.innerHTML = html;
  };
  const famChoose = (k) => {
    const sc = FAMILY_ALL[famOpenScene]; if (!sc || !sc.options[k]) return;
    missionTick('read');
    const o = sc.options[k];
    const kind = o.tone === 'kind';
    const rep = kind ? (sc.reply.kind || '') : (sc.reply.unkind || '');
    const box = famBody.querySelector('[data-role="fam-res"]');
    if (!box) return;
    /* بعد الاختيار: نعلّم اللي اختاره ونقفل التاني */
    famBody.querySelectorAll('[data-opt]').forEach((btn) => {
      const chosen = btn.getAttribute('data-opt') === String(k);
      btn.disabled = true;
      btn.style.opacity = chosen ? '1' : '.5';
      btn.style.borderColor = chosen ? (kind ? '#9fd0b2' : '#e0a08f') : '#e6dcc4';
      btn.style.background = chosen ? (kind ? '#f2fbf5' : '#fff6f2') : '#fff';
    });
    box.innerHTML =
      '<div style="background:#fffdf6;border:2px solid #e6dcc4;border-radius:16px;padding:10px 12px;margin:8px 0;' +
      'display:flex;gap:8px;align-items:flex-start">' +
      '<div style="flex:1;min-width:0;color:#2e3a59;font-weight:700;font-size:14px;line-height:1.6">' + o.then + '</div>' +
      famV('fs_' + sc.id + '_t' + (k + 1)) + '</div>' +
      (rep ? '<div style="background:#eef6ff;border:2px solid #b9d4ee;border-radius:16px;padding:10px 12px;margin:8px 0;' +
        'display:flex;gap:8px;align-items:flex-start">' +
        '<div style="flex:1;min-width:0;color:#1f3a5e;font-weight:700;font-size:14px;line-height:1.6">' + rep + '</div>' +
        famV('fs_' + sc.id + '_r' + (kind ? 'k' : 'u')) + '</div>' : '') +
      (!kind && sc.repair && sc.repair.say
        ? '<button data-fix="1" style="width:100%;text-align:right;border:2px solid #9fd0b2;background:#f2fbf5;' +
          'border-radius:16px;padding:11px 12px;margin:8px 0;cursor:pointer;font-weight:700;color:#1f5136;font-size:14.5px">' +
          sc.repair.say + famV('fs_' + sc.id + '_rs') + '</button><div data-role="fam-fix"></div>'
        : '');
    playVoice(sc.id.indexOf('cs_') === 0 ? 'cs_' + sc.id.slice(3) : 'fs_' + sc.id + '_t' + (k + 1));
  };
  const famFix = () => {
    const sc = FAMILY_ALL[famOpenScene]; if (!sc || !sc.repair) return;
    const box = famBody.querySelector('[data-role="fam-fix"]'); if (!box) return;
    box.innerHTML = '<div style="background:#f2fbf5;border:2px solid #9fd0b2;border-radius:16px;padding:10px 12px;' +
      'margin:8px 0;display:flex;gap:8px;align-items:flex-start">' +
      '<div style="flex:1;min-width:0;color:#1f5136;font-weight:700;font-size:14px;line-height:1.6">' + (sc.repair.reply || '') + '</div>' +
      famV('fs_' + sc.id + '_rr') + '</div>';
    playVoice('fs_' + sc.id + '_rr');
  };
  /* الفهرس الصغير بيتجاب أول مرة تتفتح الحكايات بس — مش وقت فتح اللعبة */
  const openFamily = () => {
    closeAllSheets(famEl);
    famEl.style.display = 'flex'; famOpenScene = null; famList();
    if (!famKeys.size) {
      voiceIndex().then((idx) => {
        famKeys = idx;
        if (famEl.style.display !== 'flex') return;
        /* لو المستخدم فتح مشهد قبل ما الفهرس يوصل، بنعيد رسم اللي هو فاتحه */
        if (famOpenScene === null) famList(); else famScene(famOpenScene);
      }).catch(() => {});
    }
  };
  ui.querySelector('[data-act="family"]').onclick = openFamily;
  ui.querySelectorAll('[data-act="fam-close"]').forEach((b) => { b.onclick = () => { famEl.style.display = 'none'; }; });
  famBody.addEventListener('click', (e) => {
    const b = e.target.closest('[data-scene]');
    if (b) { famScene(parseInt(b.getAttribute('data-scene'), 10)); return; }
    const o = e.target.closest('[data-opt]');
    if (o) { famChoose(parseInt(o.getAttribute('data-opt'), 10)); return; }
    if (e.target.closest('[data-fix]')) { famFix(); return; }
    if (e.target.closest('[data-act="fam-back"]')) { famList(); }
  });
  attachVoices(famBody);

  /* ---- خبط على الباب + زائر بيطلب لله ---- */
  const doorEl = ui.querySelector('[data-role="door"]');
  const doorBody = ui.querySelector('[data-role="door-body"]');
  const doorHelp = ui.querySelector('[data-act="door-help"]');
  const doorLater = ui.querySelector('[data-act="door-later"]');
  const DOOR_NEED = 2;
  /* مزاج الطفل بيتأثر بالصدقة: مساعدة تفرّحه، ورفض محتاج بيزعّله */
  /* ---- الدولاب: تغيير لون قميص يوسف ---- */
  const OUTFITS = [['أحمر', 0xe4572e], ['أزرق', 0x3f6fb5], ['أخضر', 0x3f9b5e],
                   ['أصفر', 0xf2c14e], ['بنفسجي', 0x7a4fb5], ['سماوي', 0x49b6d6]];
  /* ---- شاشة الدولاب: اختار اللون بدل توست بيعدّي ---- */
  const wdEl = document.createElement('div');
  wdEl.style.cssText = 'position:fixed;inset:0;z-index:60;display:none;align-items:flex-end;justify-content:center;background:rgba(18,24,40,.45);padding:10px 10px calc(92px + env(safe-area-inset-bottom,0px));box-sizing:border-box';
  document.body.appendChild(wdEl);
  const renderWardrobe = () => {
    const oo = outfitOf();
    let cur = WARDROBE_HEX.indexOf((oo.shirt || '').toLowerCase());
    if (cur < 0) cur = (typeof oo.wardrobe === 'number' ? oo.wardrobe : 0) % OUTFITS.length;
    const curHex = OUTFITS[cur][1].toString(16).padStart(6, '0');
    wdEl.innerHTML = '<div style="width:100%;max-width:430px;background:#fffdf6;border-radius:18px;padding:14px;' +
      'box-shadow:0 12px 30px rgba(0,0,0,.3);direction:rtl;font-family:system-ui">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<b style="font-size:17px;color:#2e3a59">الدولاب 👕</b>' +
      '<button data-wd-close style="border:0;background:#eef2f7;border-radius:10px;padding:7px 12px;font-weight:700;color:#2e3a59;font-size:14px">اقفل</button></div>' +
      '<div style="display:flex;gap:10px;align-items:flex-start">' +
      /* معاينة كبيرة للطفل بلون القميص المختار — هو بيبص على الشكل مش على الأوضة */
      '<div style="flex:0 0 118px;text-align:center">' +
      '<svg width="118" height="176" viewBox="0 0 118 176" style="display:block;margin:0 auto">' +
      '<circle cx="59" cy="34" r="23" fill="#f2c9a4"/>' +
      '<path d="M40 16 q19 -18 38 0 q3 12 -6 14 h-26 q-9 -2 -6 -14" fill="#3b2a20"/>' +
      '<circle cx="51" cy="33" r="3.2" fill="#2b2b2b"/><circle cx="67" cy="33" r="3.2" fill="#2b2b2b"/>' +
      '<path d="M53 44 q6 5 12 0" stroke="#b9744f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<rect x="27" y="60" width="13" height="44" rx="6.5" fill="#' + curHex + '"/>' +
      '<rect x="78" y="60" width="13" height="44" rx="6.5" fill="#' + curHex + '"/>' +
      '<rect x="38" y="57" width="42" height="56" rx="11" fill="#' + curHex + '"/>' +
      '<rect x="52" y="57" width="14" height="56" fill="rgba(255,255,255,.16)"/>' +
      '<rect x="42" y="113" width="15" height="46" rx="7" fill="#2f4a6b"/>' +
      '<rect x="61" y="113" width="15" height="46" rx="7" fill="#2f4a6b"/>' +
      '<rect x="38" y="158" width="22" height="9" rx="4" fill="#3a3a3a"/>' +
      '<rect x="58" y="158" width="22" height="9" rx="4" fill="#3a3a3a"/>' +
      '</svg>' +
      '<div style="font-size:11.5px;font-weight:700;color:#6b7a99;margin-top:4px">' + OUTFITS[cur][0] + '</div>' +
      '</div>' +
      '<div style="flex:1">' +
      '<div style="font-size:13px;color:#6b7a99;font-weight:700;margin-bottom:8px">اختار لون القميص</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' +
      OUTFITS.map((o, i) => '<button data-wd="' + i + '" style="border:3px solid ' + (i === cur ? '#2e6f5e' : '#e6ebf2') + ';' +
        'background:#fff;border-radius:14px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;' +
        'font-weight:700;font-size:12.5px;color:#2e3a59;cursor:pointer">' +
        '<span style="width:44px;height:44px;border-radius:50%;background:#' + o[1].toString(16).padStart(6, '0') + ';' +
        'box-shadow:inset 0 -3px 6px rgba(0,0,0,.18)"></span>' + o[0] + (i === cur ? ' ✓' : '') + '</button>').join('') +
      '</div></div></div></div>';
  };
  /* مقطع وبعده مقطع: بنستنى الأول يخلص */
  const sayThen = (first, next) => {
    try { playVoice(first); } catch (e) { return; }
    let done = false;
    const fire = () => {
      if (done) return; done = true;
      try { off(); } catch (e) {}
      clearTimeout(g);
      setTimeout(() => { try { playVoice(next); } catch (e) {} }, 250);
    };
    const off = onChange(() => { if (currentKey() === null) fire(); });
    const g = setTimeout(fire, 9000);
  };
  /* ألوان الدولاب بنفس ترتيب OUTFITS */
  const COL_KEY = ['col_red', 'col_blue', 'col_green', 'col_yellow', 'col_purple', 'col_sky'];
  const openWardrobe = () => {
    closeAllSheets(wdEl);
    renderWardrobe(); wdEl.style.display = 'flex';
    sayThen('wardrobe_title', 'wardrobe_pick');
    /* الكاميرا على يوسف عشان يشوف القميص بيتغيّر عليه وهو واقف */
    try {
      const k = kidOf();
      frameRoomContent('bedroom', true);
    } catch (e) {}
    try { tone(700, .12, 'triangle'); } catch (e) {}
  };
  wdEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-wd-close]')) {
      wdEl.style.display = 'none';
      try { frameRoomContent('bedroom', false); } catch (e) {}
      return;
    }
    const b = e.target.closest('[data-wd]'); if (!b) return;
    const i = parseInt(b.getAttribute('data-wd'), 10) || 0;
    saveOutfit({ shirt: WARDROBE_HEX[i], wardrobe: i });
    try { applyOutfit(); } catch (e) {}
    try { playVoice(COL_KEY[i]); } catch (e) {}
    renderWardrobe();
    toast('لبست قميص ' + OUTFITS[i][0] + ' 👕');
    try { tone(880, .18, 'sine', .12); } catch (e) {}
  });
  const bumpMood = (d) => {
    const sv = getSave();
    sv.meters = sv.meters || {};
    sv.meters.mood = Math.max(0, Math.min(100, (sv.meters.mood == null ? 60 : sv.meters.mood) + d));
    putSave(sv);
  };
  let doorOpen = false;
  const renderDoor = () => {
    const helped = !!getSave().doorHelpedToday && getSave().doorDay === cairoDayKey(new Date());
    if (helped) {
      // ساعد النهاردة خلاص: مفيش طلب تاني ومفيش سعر من غير زرار
      doorBody.innerHTML =
        '<div style="font-size:44px;margin:2px 0 6px">🤲</div>' +
        '<div style="background:#eaf6ee;border:2px solid #9fd0b2;border-radius:16px;padding:12px;' +
        'color:#1f5136;font-weight:700;font-size:14.5px;line-height:1.7">ساعدت اللي خبط النهاردة ✅' +
        '<div style="margin-top:6px;font-size:13px;font-weight:700;color:#3d6b52">تقدر تساعد تاني بكرة</div></div>';
      doorHelp.style.display = 'none';
      doorLater.textContent = 'تمام';
      return;
    }
    doorBody.innerHTML =
      '<div style="font-size:44px;margin:2px 0 6px">🚶</div>' +
      '<div style="font-weight:700;color:#2e3a59;font-size:16px">واقف برّه الباب</div>' +
      '<div style="margin-top:8px;background:#fff6df;border:2px solid #ffc23c;border-radius:16px;padding:11px;' +
      'color:#7a5b12;font-weight:700;font-size:14.5px;line-height:1.7">«السلام عليكم ورحمة الله»<br>' +
      '<span style="color:#2e6f5e">يوسف: «وعليكم السلام ورحمة الله»</span><br>«محتاج أكل، تقدر تساعدني؟»</div>' +
      '<div style="margin-top:8px;color:#6b7a99;font-weight:700;font-size:13.5px">محتاج ' + arDigits(DOOR_NEED) + ' عملة · معاك 🪙 ' + arDigits(coins()) + '</div>' +
      (coins() < DOOR_NEED
        ? '<div style="margin-top:4px;color:#c2185b;font-weight:700;font-size:13px">لسه محتاج ' + arDigits(DOOR_NEED - coins()) + ' عملة — اعمل حاجة في البيت وارجع له</div>'
        : '');
    doorHelp.style.display = helped ? 'none' : 'block';
    doorHelp.disabled = coins() < DOOR_NEED;
    doorHelp.style.opacity = coins() < DOOR_NEED ? .5 : 1;
  };
  // أي شيت أو لعبة مفتوحة (أوضة، حكايات، ألعاب، ألبوم، فعل...) = الخبط ما يقاطعش
  const anyOverlayOpen = () => {
    try { if (document.querySelector('.pr-root.pr-on')) return true; } catch (e) {}
    for (const el of ui.querySelectorAll('[data-role]')) {
      const st = el.getAttribute('style') || '';
      if (st.indexOf('inset:0') < 0 && st.indexOf('inset: 0') < 0) continue;
      if (getComputedStyle(el).display !== 'none') return true;
    }
    return false;
  };
  let knockWaiting = false;
  const openDoorSheet = () => {
    knockWaiting = false;
    const g = window.__house3d && window.__house3d.goRoom;
    if (g) { try { g('outside', false); } catch (e) {} }
    setTimeout(() => {
      closeAllSheets(doorEl);
      doorEl.style.display = 'flex'; doorOpen = true; renderDoor();
      playVoice('dz_hi');
      setTimeout(() => playVoice('dz_reply'), 2600);
      setTimeout(() => playVoice('dz_ask'), 5200);
    }, 500);
  };
  const knock = () => {
    if (doorOpen || knockWaiting) return;
    if (anyOverlayOpen()) return;
    if (visitorG) visitorG.visible = true;
    knockWaiting = true;
    playVoice('dz_knock');
    /* دعوة بس — الشيت ما بيفتحش لوحده ويقاطع اللعب؛ العصفورة أو التوست يفتحوه */
    toast('🚪 حد خبط على الباب — دوس على العصفورة 🦜');
    try { birdSay('في حد على الباب 🚪 دوس عليّا تاني وأنا أفتحلك'); } catch (e) {}
  };
  try { window.__openDoorSheet = openDoorSheet; window.__knockWaiting = () => knockWaiting; } catch (e) {}
  ui.querySelector('[data-act="door-help"]').onclick = () => {
    if (coins() < DOOR_NEED) return;
    addCoins(-DOOR_NEED);
    const sv = getSave();
    sv.hearts = (sv.hearts || 0) + 1;
    sv.helps = (sv.helps || []).concat([{ day: sdDay(), who: 'زائر على الباب', need: DOOR_NEED }]);
    sv.doorHelpedToday = true; sv.doorDay = cairoDayKey(new Date());
    putSave(sv);
    addXP('values', 2);
    bumpMood(10);
    refreshChips();
    doorBody.innerHTML = '<div style="font-size:44px;margin:2px 0 6px">🤲</div>' +
      '<div style="background:#eaf6ee;border:2px solid #9fd0b2;border-radius:16px;padding:12px;' +
      'color:#1f5136;font-weight:700;font-size:14.5px;line-height:1.7">برافو، ساعدته! ربنا بيحب اللي بيساعد.' +
      '<div style="margin-top:8px;font-size:13px;font-weight:700;color:#3d6b52">«والله في عون العبد ما كان العبد في عون أخيه» — مسلم ٢٦٩٩</div></div>';
    doorHelp.style.display = 'none';
    playVoice('sd_02');
    setTimeout(() => { doorEl.style.display = 'none'; doorOpen = false; if (visitorG) visitorG.visible = false; }, 1600);
  };
  ui.querySelector('[data-act="door-later"]').onclick = () => {
    const helpedToday = !!getSave().doorHelpedToday && getSave().doorDay === cairoDayKey(new Date());
    if (!helpedToday) bumpMood(-6);
    playVoice('sd_05');
    doorEl.style.display = 'none'; doorOpen = false;
    if (visitorG) visitorG.visible = false;
  };
  /* الأحداث بقت على فترات: أول خبطة بعد ٣-٥ دقايق لعب، وبعدها كل ٧-١١ دقيقة.
     مفيش حدث ورا حدث، ومفيش خبطة وهو بيلعب في حاجة (knock بيتأكد بنفسه). */
  const EV_GAP_MIN = 3 * 60 * 1000;
  let lastEventAt = Date.now();
  const eventSlot = (fn) => {
    if (Date.now() - lastEventAt < EV_GAP_MIN) return;
    if (anyOverlayOpen()) return;
    lastEventAt = Date.now();
    fn();
  };
  const scheduleKnock = (ms) => setTimeout(() => { eventSlot(knock); scheduleKnock(7 * 60 * 1000 + Math.random() * 4 * 60 * 1000); }, ms);
  scheduleKnock(3 * 60 * 1000 + Math.random() * 2 * 60 * 1000);
  try { window.__knock = knock; } catch (e) {}

  /* ---- الاحتفالات: الإنجازات الكبيرة بس، ثانيتين ومش بتقفل اللعب ---- */
  const celEl = ui.querySelector('[data-role="celebrate"]');
  const celCard = ui.querySelector('[data-role="celebrate-card"]');
  const celEmoji = ui.querySelector('[data-role="celebrate-emoji"]');
  const celTitle = ui.querySelector('[data-role="celebrate-title"]');
  const celSub = ui.querySelector('[data-role="celebrate-sub"]');
  const celBtn = ui.querySelector('[data-role="celebrate-btn"]');
  const celX = ui.querySelector('[data-role="celebrate-x"]');
  let celTimer = null, celHide = null;
  const celImgWrap = ui.querySelector('[data-role="celebrate-imgwrap"]');
  const celImg = ui.querySelector('[data-role="celebrate-img"]');
  function celebrate(title, sub, emoji, img, voiceKey, opts) {
    if (!celEl) return;
    const sticky = !!(opts && opts.sticky);
    if (img && celImg && celImgWrap) {
      celImg.src = img;
      celImg.alt = sub || '';
      celImgWrap.style.display = 'flex';
      celEmoji.style.display = 'none';
    } else {
      celEmoji.style.display = 'block';
      if (celImgWrap) celImgWrap.style.display = 'none';
    }
    celEmoji.textContent = emoji || '🎉';
    celTitle.textContent = title || 'برافو!';
    celSub.textContent = sub || '';
    /* الكارت العادي (شارة/مهمة) بيفضل بيعدّي لوحده، أما كارت الهدية فبيفضل
       مفتوح لحد ما الطفل يدوس «خد الهدية» أو يقفل — كان بيختفي في ١.٨ ثانية
       فالطفل كان بيلاقي نفسه قدام مشهد 3D ساكت من غير عنوان ولا زرار. */
    if (celBtn) {
      celBtn.style.display = sticky ? 'block' : 'none';
      celBtn.textContent = (opts && opts.action) || 'خد الهدية';
      celBtn.onclick = () => { hideCelebrate(); if (opts && opts.onAction) { try { opts.onAction(); } catch (e) {} } };
    }
    if (celX) {
      celX.style.display = sticky ? 'flex' : 'none';
      celX.onclick = (ev) => { ev.stopPropagation(); hideCelebrate(); };
    }
    celEl.style.pointerEvents = sticky ? 'auto' : 'none';
    celEl.style.background = sticky ? 'rgba(18,24,40,.55)' : 'transparent';
    celEl.style.display = 'flex';
    clearTimeout(celTimer); clearTimeout(celHide);
    const card = celEl.querySelector('[data-role="celebrate-card"]') || celCard;
    if (card) { card.style.transition = 'none'; card.style.transform = 'scale(1)'; card.style.opacity = '1'; }
    try { window.__baytiCel = { title: title, sub: sub, at: Date.now(), sticky: sticky }; } catch (e) {}
    playVoice(voiceKey || 'bravo');
    if (!sticky) {
      celTimer = setTimeout(() => { if (card) { card.style.transform = 'scale(.7)'; card.style.opacity = '0'; } }, 1500);
      celHide = setTimeout(() => { celEl.style.display = 'none'; }, 1850);
    }
  }
  function hideCelebrate() {
    clearTimeout(celTimer); clearTimeout(celHide);
    const card = celEl && celEl.querySelector('[data-role="celebrate-card"]');
    if (card) { card.style.transition = 'transform .2s,opacity .2s'; card.style.transform = 'scale(.7)'; card.style.opacity = '0'; }
    if (celEl) { celEl.style.display = 'none'; celEl.style.pointerEvents = 'none'; celEl.style.background = 'transparent'; }
  }
  /* شارة جديدة / سورة خلصت / الخمسة أركان / يوم كامل / العشرين سورة */
  const badgeCount = () => { const xp = getLearn().xp || {}; return DOMAINS.reduce((n, d) => n + badgesOf(xp[d] || 0), 0); };
  const pillarsDone = () => Object.keys(getLearn().pillars || {}).filter(k => getLearn().pillars[k]).length;
  const surahDone = () => {
    const lv = getLearn().quran || {};
    const Q = (typeof window !== 'undefined' && window.QURAN_DATA) || { surahs: {} };
    const map = {};
    for (const sid of Object.keys(Q.surahs || {})) {
      const vs = (Q.surahs[sid] && Q.surahs[sid].ayahs) || [];
      if (!vs.length) continue;
      const key3 = String(sid).padStart(3, '0');
      const okAll = vs.every((v, i) => ((lv[key3 + String(i + 1).padStart(3, '0')]) | 0) >= 3);
      if (okAll) map[key3] = 1;
    }
    return Object.keys(map).length;
  };
  let celSnap = null;
  const celRoomsDone = () => { try { return localStorage.getItem('bayti.celRooms20.' + activeChild()) === '1'; } catch (e) { return false; } };
  const markCelRooms = () => { try { localStorage.setItem('bayti.celRooms20.' + activeChild(), '1'); } catch (e) {} };
  const celTick = () => {
    try { window.__celTicks = (window.__celTicks || 0) + 1; } catch (e) {}
    const now = { badges: badgeCount(), pillars: pillarsDone(), surahs: surahDone(), rooms: (typeof DONE_ROOMS !== 'undefined' ? DONE_ROOMS.size : 0) };
    if (!celSnap) { celSnap = now; return; }
    if (now.badges > celSnap.badges) celebrate('شارة جديدة!', 'شطور يا يوسف — كمل كده', '🏅');
    else if (now.pillars > celSnap.pillars && now.pillars >= 5) celebrate('خلصت الأركان الخمسة!', 'أركان الإسلام كلهم ✅', '🕋');
    else if (now.surahs > celSnap.surahs) celebrate('سورة خلصت!', 'حفظت ' + arDigits(now.surahs) + ' سورة', '📖');
    else if (now.surahs >= 20 && celSnap.surahs < 20) celebrate('العشرين سورة!', 'ما شاء الله 🎉', '🌟');
    else if (celSnap.rooms < 20 && now.rooms >= 20 && !celRoomsDone()) { markCelRooms(); celebrate('يوم كامل!', 'لفّيت البيت كله واتعلمت', '🏠'); }
    celSnap = now;
  };
  setInterval(celTick, 2500);

  /* ---- الصدقة: نفس نظام اللعبة الحية (SADAQAH + sd_01..sd_06) ---- */
  const SD = (typeof window !== 'undefined' && window.SADAQAH_DATA) || { people: [], lines: {} };
  const sdEl = ui.querySelector('[data-role="sadaqah"]');
  const sdBody = ui.querySelector('[data-role="sd-body"]');
  const sdHelpBtn = ui.querySelector('[data-act="sd-help"]');
  const sdDay = () => { try { const p = cairoParts(new Date()); return Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 86400000); } catch (e) { return Math.floor(Date.now() / 86400000); } };
  const sdSave = () => getSave();
  const sdHelps = () => (sdSave().helps || []);
  const sdToday = () => sdHelps().find(h => h.day === sdDay()) || null;
  const sdPerson = () => {
    const t = sdToday();
    const n = SD.people.length || 1;
    if (t) return SD.people[t.idx % n];
    return SD.people[(sdDay() * 7 + 1) % n];
  };
  const renderSadaqah = () => {
    if (!SD.people.length) { sdBody.innerHTML = '<div style="color:#6b7a99;font-weight:700">مفيش بيانات صدقة.</div>'; return; }
    const p = sdPerson(), done = !!sdToday(), c = coins();
    sdBody.innerHTML =
      '<div style="font-size:44px;margin:4px 0 6px">' + (p.kind === 'sick' ? '🤒' : p.kind === 'kid' ? '🧒' : /ست|أم|جدة|بنت|امرأة/.test(p.who || '') ? '👩' : '🧔') + '</div>' +
      '<div style="font-weight:700;color:#2e3a59;font-size:17px">' + escHTML(p.who) + '</div>' +
      (done
        ? '<div style="margin-top:10px;background:#eaf6ee;border:2px solid #9fd0b2;border-radius:16px;padding:11px;' +
          'color:#1f5136;font-weight:700;font-size:14.5px;line-height:1.55">' + escHTML(SD.lines.sd_02 || '') + '</div>'
        : '<div style="margin-top:8px;color:#6b7a99;font-weight:700;font-size:14px">محتاج ' + arDigits(p.need) + ' عملة · معاك ' + arDigits(c) + ' عملة</div>' +
          (c < p.need ? '<div style="margin-top:4px;color:#c2185b;font-weight:700;font-size:13px">لسه محتاج ' + arDigits(p.need - c) + ' عملة — اعمل حاجة في البيت وارجع له</div>' : '')) +
      '<div style="margin-top:10px;font-size:13px;font-weight:700;color:#3d6b52">ساعدت ' + arCount(sdHelps().length, 'مرة واحدة', 'مرتين', 'مرات', 'مرة') + ' · قلوبك 🤍 ' + arDigits(sdSave().hearts || 0) + '</div>';
    sdHelpBtn.style.display = done ? 'none' : 'block';
    try { const sc = ui.querySelector('[data-act="sd-close"]'); if (sc) sc.textContent = done ? 'اقفل' : 'مش دلوقتي'; } catch (e) {}
    sdHelpBtn.disabled = c < p.need;
    sdHelpBtn.style.opacity = c < p.need ? .5 : 1;
  };
  const openSadaqah = () => { if (Date.now() - (window.__splashGoneAt || 0) < 900) return; /* ghost tap من السبلاش */ closeAllSheets(sdEl); sdEl.style.display = 'flex'; renderSadaqah();
    playVoice(sdToday() ? 'sd_02' : 'sd_01'); };
  const closeSadaqah = (skipped) => {
    sdEl.style.display = 'none';
    if (skipped && !sdToday()) {
      try { const sv3 = getSave(); sv3.meters = sv3.meters || {}; sv3.meters.mood = Math.max(0, Math.min(100, (sv3.meters.mood == null ? 60 : sv3.meters.mood) - 6)); putSave(sv3); } catch (e) {}
      playVoice('sd_05');
    }
  };
  ui.querySelector('[data-act="coins"]').onclick = openSadaqah;
  ui.querySelector('[data-act="sadaqahbar"]').onclick = openSadaqah;
  /* ---- العصفورة: دليل الطفل جوّه بليّة، نفس دورها في بيتي ---- */
  const birdTalkEl = ui.querySelector('[data-role="birdtalk"]');
  let birdTalkT = 0;
  const birdTip = () => {
    const st = window.__house3d && window.__house3d.state ? window.__house3d.state() : { room: 'outside' };
    const room = st.room || 'outside';
    const sv = getSave(), c = coins();
    const helped = !!sv.doorHelpedToday && sv.doorDay === cairoDayKey(new Date());
    if (room === 'outside' && c >= 3 && !helped) return 'في حد مستني مساعدة على الباب 🚪 لو معاك فلوس، ساعده — ربنا بيحب اللي بيساعد';
    if (room === 'outside') return freePlay
      ? 'إحنا برّه البيت 🏰 امشي ناحية البيت وادخل أي أوضة تحبها'
      : 'إحنا برّه البيت 🏰 دوس «الأوض» فوق واختار أوضة ندخلها';
    if (room === 'prayer') return 'دي أوضة الصلاة 🕌 دوس «المحتوى هنا» وهتلاقي الصلاة والوضوء والقرآن';
    if (room === 'living') return 'أوضة القعدة 🛋️ دوس على أي حاجة جوّه، وفيه حكايات على الرف';
    if (room === 'kitchen') return 'المطبخ 🍳 ساعد ماما في السفرة، وكل حاجة بتعملها بتزيد نجومك';
    if (room === 'bedroom') return 'أوضتك 🛏️ تقدر تنام أو تقرا أو ترتّب لعبك';
    if (room === 'play') return 'أوضة ليان 🎀 دوس على الطرابيزة وهتلاقي الحروف والكلمات';
    if (room === 'garden') return 'الجنينة 🌳 اسقي الزرع واتونس شوية';
    const TIPS = {
      dining: 'السفرة 🍽️ قول بسم الله وكل بإيدك اليمين',
      laundry: 'الغسيل 🧺 ساعد ماما ورتّب الغسيل',
      stairs: 'السلّم 🪜 اطلع وانزل على مهلك',
      balcony: 'بلكونة يوسف 🌿 اسقي الزرع وبص على الشارع',
      parents: 'أوضة ماما وبابا 💛 اخبط قبل ما تدخل',
      parentsBalcony: 'بلكونة ماما وبابا 🌸 هوا نضيف وزرع حلو',
      bath: 'الحمام 🛁 اغسل إيديك وسنانك',
      bath2: 'الحمام التاني 🚿 النضافة من الإيمان',
      office: 'المكتب 📚 اقرا معلومة جديدة',
      guest: 'أوضة أنس 🧢 العب مع أخوك وشاركه',
      guestRoom: 'أوضة الضيوف 🛎️ رحّب بالضيوف بابتسامة',
      playRoom: 'أوضة اللعب 🧸 رتّب لعبك بعد ما تخلص',
      terrace: 'التراس 🌙 بص على السما وعدّ النجوم',
      roof: 'السطح 🕌 هوا وسما واسعة',
      pool: 'حمام السباحة 🏊 العب في المية وخلي بالك',
      mosque: 'الجامع 🕌 ادخل بهدوء وصلّي مع الناس',
      school: 'المدرسة 🏫 اتعلم حروف وأرقام جديدة',
      park: 'الجنينة 🌳 العب وحافظ على النضافة',
      market: 'السوق 🛒 عدّ الفلوس وخليك أمين',
      farm: 'المزرعة 🚜 أأكّل الحيوانات وازرع',
      beach: 'الشاطئ 🏖️ العب وحافظ على نضافة البحر',
      hospital: 'المستشفى 🏥 زور العيانين وطمنهم',
      airport: 'المطار ✈️ جهّز شنطتك وقول دعاء السفر',
    };
    if (TIPS[room]) return TIPS[room];
    if (c < 3) return freePlay
      ? 'معاك فلوس قليلة 🪙 اعمل حاجة في البيت واجمع فلوس'
      : 'معاك فلوس قليلة 🪙 اعمل حاجة في البيت واجمع فلوس، وبعدين روح الدكان';
    const lbl = (ROOMS.find(r => r.id === room) || {}).label || 'البيت';
    return 'إنت في ' + lbl + ' — دوس على أي حاجة جوّه وشوف هي بتعمل إيه ✨';
  };
  let birdHideT = 0;
  /* صوت العصفورة: لكل أوضة مقطع مسجّل (audio/bird.json)، ولو مفيش نستخدم مقطع اسم الأوضة */
  const BIRD_KEYS = new Set(['bird_outside_help','bird_outside_free','bird_outside','bird_prayer','bird_living','bird_kitchen','bird_bedroom','bird_play','bird_garden','bird_dining','bird_laundry','bird_stairs','bird_balcony','bird_parents','bird_parentsBalcony','bird_bath','bird_bath2','bird_office','bird_guest','bird_guestRoom','bird_playRoom','bird_terrace','bird_roof','bird_pool','bird_mosque','bird_school','bird_park','bird_market','bird_farm','bird_beach','bird_hospital','bird_airport']);
  const birdKeyFor = (text, room) => {
    if (room === 'outside') {
      if (/مساعدة/.test(text)) return 'bird_outside_help';
      if (/امشي ناحية البيت/.test(text)) return 'bird_outside_free';
      if (/الأوض/.test(text)) return 'bird_outside';
    }
    const k = 'bird_' + room;
    return BIRD_KEYS.has(k) ? k : null;
  };
  const birdSay = (text) => {
    try {
      const st = window.__house3d && window.__house3d.state ? window.__house3d.state() : { room: 'outside' };
      const room = (st && st.room) || 'outside';
      const k = birdKeyFor(text, room);
      if (k) playClip('bird', k);
      else { try { playVoice('room_' + room); } catch (e) {} }
    } catch (e) {}
    birdTalkEl.textContent = '🦜 ' + text;
    birdTalkEl.style.opacity = '1';
    birdTalkEl.style.transform = 'translateY(0) scale(1)';
    birdTalkT = 7;
    /* تختفي لوحدها — مش كارت ثابت في نص الشاشة */
    clearTimeout(birdHideT);
    birdHideT = setTimeout(() => {
      birdTalkEl.style.opacity = '0';
      birdTalkEl.style.transform = 'translateY(6px) scale(.96)';
    }, 5200);
    try { tone(880, .09, 'sine', .06); } catch (e) {}
  };
  let lastAuto = 0;
  ui.querySelector('[data-act="bird"]').onclick = () => { if (typeof knockWaiting !== 'undefined' && knockWaiting) { openDoorSheet(); return; } birdSay(birdTip()); };
  /* أول ما الأوضة تتغيّر: كلام العصفورة القديم يتلغي فورًا ويتقال كلام الأوضة الجديدة */
  const birdRoomSay = () => {
    clearTimeout(birdHideT);
    birdTalkT = 0;
    birdSay(birdTip());
  };
  setInterval(() => {
    const now = Date.now();
    if (now - lastAuto < 45000) return;
    if (birdTalkT > 0) return;
    if (typeof anyOverlayOpen === 'function' && anyOverlayOpen()) return;
    lastAuto = now; birdSay(birdTip());
  }, 15000);
  setInterval(() => {
    if (birdTalkT > 0) { birdTalkT -= 1; if (birdTalkT === 0) { birdTalkEl.style.opacity = '0'; birdTalkEl.style.transform = 'translateX(-50%) scale(.9)'; } }
  }, 1000);
  ui.querySelector('[data-act="sd-close"]').onclick = () => closeSadaqah(true);
  ui.querySelector('[data-act="sd-help"]').onclick = () => {
    const p = sdPerson();
    if (sdToday() || coins() < p.need) return;
    addCoins(-p.need);
    const sv = getSave();
    sv.hearts = (sv.hearts || 0) + 1;
    sv.helps = (sv.helps || []).concat([{ day: sdDay(), idx: (sdDay() * 7 + 1) % (SD.people.length || 1), who: p.who, need: p.need }]);
    putSave(sv);
    addXP('values', 2);
    try { const sv2 = getSave(); sv2.meters = sv2.meters || {}; sv2.meters.mood = Math.max(0, Math.min(100, (sv2.meters.mood == null ? 60 : sv2.meters.mood) + 10)); putSave(sv2); } catch (e) {}
    refreshChips();
    renderSadaqah();
    playVoice('sd_02');
  };
  /* لوحة التقدّم: xp كل مجال + مستواه + شاراته */
  window.__baytiProfile = () => {
    const l = getLearn();
    return DOMAINS.map(d => ({ domain: d, ar: DOMAIN_AR[d], xp: l.xp[d] || 0,
      level: levelOf(l.xp[d] || 0), badges: badgesOf(l.xp[d] || 0) }));
  };
  const qualityBtn = ui.querySelector('[data-act="quality"]');
  const QLABEL = { fast: '⚡ الجودة: سريع', balanced: '⚖️ الجودة: متوازن', high: '✨ الجودة: عالي' };
  qualityBtn.textContent = QLABEL[qualityMode];
  qualityBtn.onclick = () => {
    const order = ['fast', 'balanced', 'high'];
    applyQualityMode(order[(order.indexOf(qualityMode) + 1) % 3]);
  };
  /* ---- الكاميرا: دوران باللمس + انتقال سينمائي ---- */
  const state = { room: 'outside', night: false, running: true, tween: null };
  const cam = { target: new THREE.Vector3(...ROOMS[0].look), radius: 40, theta: .55, phi: 1.12 };
  /* حدود الكاميرا: دوران حوالين لقطة الأوضة بس، فما تعدّيش حيطة ولا سقف */
  const camHome = { theta: .55, phi: 1.12, radius: 40 };
  const EXTERIOR_ROOMS = ['outside', 'garden', 'pool', 'balcony', 'parentsBalcony', 'terrace', 'roof'];
  const wrapAngle = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  function syncCamFromPreset(room) {
    const land = container.clientWidth > container.clientHeight * 1.15;
    const p = new THREE.Vector3(...((land && room.posLand) ? room.posLand : room.pos)),
          t = new THREE.Vector3(...((land && room.lookLand) ? room.lookLand : room.look));
    const off = p.clone().sub(t);
    cam.target.copy(t);
    cam.radius = off.length();
    cam.theta = Math.atan2(off.x, off.z);
    cam.phi = Math.acos(THREE.MathUtils.clamp(off.y / cam.radius, -1, 1));
    if (room.id === 'outside') fitOutsideCam();
    camHome.theta = cam.theta; camHome.phi = cam.phi; camHome.radius = cam.radius;
  }
  /* تأطير «البيت من برّه»: على البورتريه العدسة الأفقية ضيقة (~٤٠°)
     فكان البيت بيتقطع من الجناب. بنحسب أبعد نقطة في البيت والولد على
     محورَي الكاميرا ونبعّد الكاميرا على نفس الزاوية لحد ما الكل يدخل. */
  function fitOutsideCam() {
    try {
      const shell = groups && groups.shell;
      if (!shell || !camera) return;
      const box = new THREE.Box3().setFromObject(shell);
      if (box.isEmpty()) return;
      /* الهدف = مركز البيت نفسه، فالبيت يبقى في نص الشاشة
         (مش فوق والسما/العشب الفاضي واخدين باقي الكادر) */
      cam.target.set((box.min.x + box.max.x) / 2,
        (box.min.y + box.max.y) / 2 + .4,
        (box.min.z + box.max.z) / 2);
      const tgt = cam.target.clone();
      const dir = new THREE.Vector3(Math.sin(cam.phi) * Math.sin(cam.theta), Math.cos(cam.phi),
        Math.sin(cam.phi) * Math.cos(cam.theta)).normalize();
      const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
      if (right.lengthSq() < .01) right.set(1, 0, 0);
      const up = new THREE.Vector3().crossVectors(dir, right).normalize();
      let halfW = .001, halfH = .001, depth = 0;
      const v = new THREE.Vector3();
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(tgt);
        halfW = Math.max(halfW, Math.abs(v.dot(right)));
        halfH = Math.max(halfH, Math.abs(v.dot(up)));
        depth = Math.max(depth, Math.abs(v.dot(dir)));
      }
      const fovV = (camera.fov || 62) * Math.PI / 180;
      const fovH = 2 * Math.atan(Math.tan(fovV / 2) * (camera.aspect || 1));
      const margin = 1.03;
      const needW = (halfW * margin) / Math.tan(fovH / 2);
      const needH = (halfH * margin) / Math.tan(fovV / 2);
      const need = Math.max(needW, needH) + depth * .45;
      if (isFinite(need) && need > cam.radius) cam.radius = need;
    } catch (e) {}
  }
  function syncCamFromCamera() {
    const off = camera.position.clone().sub(cam.target);
    if (off.lengthSq() < .01) return;
    cam.radius = off.length();
    cam.theta = Math.atan2(off.x, off.z);
    cam.phi = Math.acos(THREE.MathUtils.clamp(off.y / cam.radius, -1, 1));
  }
  function applyCam() {
    const interior = EXTERIOR_ROOMS.indexOf(state.room) < 0;
    if (interior) {
      cam.theta = camHome.theta + THREE.MathUtils.clamp(wrapAngle(cam.theta - camHome.theta), -.55, .55);
      cam.phi = THREE.MathUtils.clamp(cam.phi,
        Math.max(.32, camHome.phi - .38), Math.min(1.46, camHome.phi + .38));
      cam.radius = THREE.MathUtils.clamp(cam.radius, 3.2, Math.max(4.5, camHome.radius * 1.08));
    } else {
      cam.phi = THREE.MathUtils.clamp(cam.phi, .3, 1.46);
      cam.radius = THREE.MathUtils.clamp(cam.radius, 3.2, 58);
      if (['balcony', 'parentsBalcony', 'terrace', 'roof'].indexOf(state.room) >= 0) {
        cam.theta = camHome.theta + THREE.MathUtils.clamp(wrapAngle(cam.theta - camHome.theta), -.7, .7);
        cam.radius = THREE.MathUtils.clamp(cam.radius, 3.2, Math.max(6, camHome.radius * 1.15));
      }
    }
    camera.position.set(
      cam.target.x + cam.radius * Math.sin(cam.phi) * Math.sin(cam.theta),
      cam.target.y + cam.radius * Math.cos(cam.phi),
      cam.target.z + cam.radius * Math.sin(cam.phi) * Math.cos(cam.theta));
    if (interior) {
      /* جوّه البيت: الكاميرا تفضل جوّه حدوده وتحت سقفه */
      const ceil = (camera.position.y > 5.6 || cam.target.y > 5.6) ? 9.75 : 5.05;
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -16.55, 16.55);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -10.35, 10.55);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, .7, ceil);
    } else if (camera.position.y < .8) camera.position.y = .8;
    camera.lookAt(cam.target);
  }

  /* ---- كاميرا «المحتوى»: لما شاشة أوضة الصلاة تفتح، الكاميرا تظبط لقطة
     فيها الولد واقف والأوضة باينة وراه. مفيش أي تغيير في تصميم البيت —
     دي مجرد لقطة زيادة بتترجع لأصلها أول ما الشاشة تقفل. ---- */
  const PRAYER_CONTENT_CAM = { pos: [2.85, 6.417, .395], look: [2.85, 4.292, 3.487] };
  /* أوضة القعدة: الكاميرا وقت ما شيت حكايات الأنبيا مفتوح — الولد يفضل فوق الشيت */
  const LIVING_CONTENT_CAM = { pos: [-1.6, 3.5, 1.8], look: [-8.0, .7, -1.0] };
  /* المكتب: الكاميرا وقت ما شيت المعلومات مفتوح */
  const OFFICE_CONTENT_CAM = { pos: [.9, 7.5, 1.9], look: [3.4, 4.7, -2.6] };
  PRAYER_CONTENT_CAM.pos = scalePt(PRAYER_CONTENT_CAM.pos);
  PRAYER_CONTENT_CAM.look = scalePt(PRAYER_CONTENT_CAM.look);
  LIVING_CONTENT_CAM.pos = scalePt(LIVING_CONTENT_CAM.pos);
  LIVING_CONTENT_CAM.look = scalePt(LIVING_CONTENT_CAM.look);
  OFFICE_CONTENT_CAM.pos = scalePt(OFFICE_CONTENT_CAM.pos);
  OFFICE_CONTENT_CAM.look = scalePt(OFFICE_CONTENT_CAM.look);
  let camAnim = null;
  let roomFov = 0;   // عدسة المحتوى للأوضة المفتوحة
  /* عدسة أوسع في الأوض اللي راس الولد كانت واخدة تلت الشاشة اللي تحت وبتغطي
     الأوضة — نفس الزاوية والكاميرا، عرض أوسع بس. السقف 88°. */
  const CONTENT_FOV = { living: 88, dining: 84, kitchen: 84, play: 84, parents: 86,
    bedroom: 86, balcony: 86, office: 86 };
  function camTo(pos, look, dur = .9, fov = 0) {
    fov = fov || baseFov();
    state.tween = null;
    camAnim = { t: 0, dur,
      from: camera.position.clone(), fromLook: cam.target.clone(),
      to: new THREE.Vector3(pos[0], pos[1], pos[2]),
      toLook: new THREE.Vector3(look[0], look[1], look[2]),
      fovFrom: camera.fov, fovTo: fov };
  }
  function frameLivingContent(on) {
    if (fp.on) return;
    if (on) {
      if (state.room !== 'living') return;
      const land = container.clientWidth > container.clientHeight * 1.15;
      if (land) { roomFov = 84; camTo([-8.5 * SX, 3.9 * SY, 3.0 * SZ], [-6.3 * SX, -.75 * SY, 1.4 * SZ], .9, 84); }
      else { roomFov = 88; camTo(LIVING_CONTENT_CAM.pos, LIVING_CONTENT_CAM.look, .9, 88); }
    } else {
      roomFov = 0;
      const r = ROOMS.find(x => x.id === state.room);
      if (r) { const L = container.clientWidth > container.clientHeight * 1.15;
        camTo((L && r.posLand) ? r.posLand : r.pos, (L && r.lookLand) ? r.lookLand : r.look, .8); }
    }
  }
  /* كاميرا محتوى عامة: نفس فكرة أوض الصلاة/القعدة — الولد يفضل فوق الشيت */
  const CONTENT_CAM = {
    bedroom: { pos: [-7.9, 7.5, 5.2], look: [-9.6, 4.6, -1.6] },
    kitchen: { pos: [4.2, 3.6, 2.4], look: [7.4, .6, -3.4] },
    play: { pos: [8.6, 6.9, 6.6], look: [7.4, 4.9, 2.2] },
    guest: { pos: [9.0, 7.2, .2], look: [6.9, 4.7, -3.0] },
    garden: { pos: [-4.2, 2.0, 20.2], look: [-7.0, -0.5, 16.5] },
    balcony: { pos: [-8.4, 6.6, 10.2], look: [-8.4, 4.9, 8.0] },
    dining: { pos: [-1.6, 3.5, 2.5], look: [1.4, .5, -2.6] },
    parents: { pos: [-4.6, 7.3, 5.4], look: [-6.0, 4.8, -1.0] },
    guestRoom: { pos: [-1.4, 3.7, 3.3], look: [-6.2, .7, 4.8] },
    playRoom: { pos: [.2, 3.6, 6.6], look: [3.0, .6, 3.8] },
    bath: { pos: [-3.6, 7.4, 2.2], look: [-1.9, 4.8, -3.2] },
    bath2: { pos: [-.2, 8.4, 8.2], look: [-2.0, 4.9, 3.6] },
    parentsBalcony: { pos: [-9.0, 7.4, 15.2], look: [-5.6, 5.0, 9.2] },
    laundry: { pos: [9.6, 2.5, -3.4], look: [9.5, .6, .8] },
    terrace: { pos: [4.2, 7.8, 13.6], look: [-.4, 5.6, 8.4] },
    roof: { pos: [5.4, 9.2, 14.6], look: [.8, 5.8, 8.5] },
    pool: { pos: [24.8, 6.0, 27.6], look: [14.6, -.2, 14.4] },
    outside: { pos: [7.5, 3.6, 24], look: [0, 2.5, 7] },
    stairs: { pos: [8.0, 2.4, 6.6], look: [9.85, 2.4, -2.0] },
  };
  for (const k in CONTENT_CAM) { CONTENT_CAM[k].pos = scalePt(CONTENT_CAM[k].pos); CONTENT_CAM[k].look = scalePt(CONTENT_CAM[k].look); }
  /* الإطار: في أوض كان راس الولد ماليّة تلت الشاشة اللي تحت وبيغطي المحتوى.
     بنبعّد الكاميرا على نفس خط النظر (نفس الزاوية والاتجاه) — مفيش أي
     تغيير في الأوضة ولا العفش ولا الكاميرا بتاعتها، بعد بس. */
  const FRAME_PULL = {};   // مفيش بعبدة مسافة — الأوض صغيرة والكاميرا كانت على الحيطة
  const pullCam = (pos, look, k) => [
    look[0] + (pos[0] - look[0]) * k,
    look[1] + (pos[1] - look[1]) * k + .22 * (k - 1) * 5,
    look[2] + (pos[2] - look[2]) * k
  ];
  for (const id in FRAME_PULL) {
    const k = FRAME_PULL[id];
    if (CONTENT_CAM[id]) CONTENT_CAM[id].pos = pullCam(CONTENT_CAM[id].pos, CONTENT_CAM[id].look, k);
    const r0 = ROOMS.find(x => x.id === id);
    if (r0) {
      r0.pos = pullCam(r0.pos, r0.look, k);
      if (r0.posLand && r0.lookLand) r0.posLand = pullCam(r0.posLand, r0.lookLand, k);
    }
  }
  if (FRAME_PULL.living) LIVING_CONTENT_CAM.pos = pullCam(LIVING_CONTENT_CAM.pos, LIVING_CONTENT_CAM.look, FRAME_PULL.living);
  function frameRoomContent(id, on) {
    if (fp.on) return;
    if (on) {
      if (state.room !== id) return;
      const c = CONTENT_CAM[id];
      if (c) { roomFov = CONTENT_FOV[id] || 0; camTo(c.pos, c.look, .9, CONTENT_FOV[id] || 0); }
    } else {
      roomFov = 0;
      const r = ROOMS.find(x => x.id === state.room);
      if (r) { const L = container.clientWidth > container.clientHeight * 1.15;
        camTo((L && r.posLand) ? r.posLand : r.pos, (L && r.lookLand) ? r.lookLand : r.look, .8); }
    }
  }
  function frameOfficeContent(on) {
    if (fp.on) return;
    if (on) {
      if (state.room !== 'office') return;
      const land = container.clientWidth > container.clientHeight * 1.15;
      roomFov = 86;
      if (land) camTo([2.58 * SX, 6.9 * SY, -1.74 * SZ], [1.2 * SX, 2.9 * SY, 1.6 * SZ], .9, 86);
      else camTo(OFFICE_CONTENT_CAM.pos, OFFICE_CONTENT_CAM.look, .9, 86);
    } else {
      const r = ROOMS.find(x => x.id === state.room);
      if (r) { const L = container.clientWidth > container.clientHeight * 1.15;
        camTo((L && r.posLand) ? r.posLand : r.pos, (L && r.lookLand) ? r.lookLand : r.look, .8); }
    }
  }
  function framePrayerContent(on) {
    if (fp.on) return;
    if (on) {
      if (state.room !== 'prayer') return;
      // بالعرض الشاشة بتبقى على اليمين، فنلف الكاميرا شوية عشان الولد يفضل باين على الشمال
      const land = container.clientWidth > container.clientHeight * 1.15;
      roomFov = 0;
      /* بالعرض: كاميرا واحدة على محور الأوضة بالظبط (مش مايلة على جنب) وبعيدة
         لفوق شوية، فالحيطان تفضل رأسية والسجادة تبان كلها فوق الشيت.
      */
      if (land) camTo([2.85 * SX, 7.9 * SY, 2.55 * SZ], [2.85 * SX, 4.9 * SY, 5.0 * SZ], .9);
      else camTo(PRAYER_CONTENT_CAM.pos, PRAYER_CONTENT_CAM.look, .9);
    } else {
      const r = ROOMS.find(x => x.id === state.room);
      if (r) { const L = container.clientWidth > container.clientHeight * 1.15;
        camTo((L && r.posLand) ? r.posLand : r.pos, (L && r.lookLand) ? r.lookLand : r.look, .8); }
    }
  }
  /* ---- التنقل الحقيقي: يوسف يمشي ويطلع السلالم بنفسه ---- */
  const NAV = {
    outside: [2.6, -.7, 17.6], garden: [-7, -.7, 16.8], pool: [14.6, -.3, 19.2],
    gate: [0, -.7, 21], doorOut: [0, -.2, 9.6], hall: [-1.35, .2, 4.6],
    living: [-7.4, .24, 2.1], dining: [2.2, .26, 3.25], kitchen: [5.2, .26, .9],
    laundry: [9.45, .24, -.2],
    stairB: [9.85, .2, 6.4], stairT: [9.85, 4.42, -5.4], stairW: [8.35, 4.42, -5.35],
    prayer: [2.85, 4.42, 3.65], guestRoom: [-3.6, .26, 4.2], playRoom: [2.6, .28, 3.7], guest: [7.9, 4.42, -2.2], play: [7.6, 4.42, 3.85], office: [1.2, 4.42, 1.6],
    bath: [-1.1, 4.46, -.9], bath2: [-.7, 4.46, 3.6],
    parents: [-5.7, 4.42, .9], bedroom: [-8.7, 4.42, 1.7], stairs: [9.85, 2.32, .6],
    balcony: [-8.05, 4.48, 7.6], parentsBalcony: [-4.35, 4.48, 7.45],
    terrace: [2.2, 5.38, 8.2],
    roof: [2.15, 5.38, 8.15],
  };
  for (const k in NAV) NAV[k] = scalePt(NAV[k]);
  const stairPts = (a, b, n = 7) => Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  });
  const EDGES = [
    ['outside','gate'],['outside','garden'],['outside','doorOut'],['garden','doorOut'],
    ['garden','pool'],['outside','pool'],
    ['doorOut','hall'],['hall','living'],['hall','dining'],['living','dining'],
    ['dining','kitchen'],['hall','kitchen'],['hall','guestRoom'],['living','guestRoom'],['hall','playRoom'],['dining','playRoom'],['kitchen','laundry'],
    ['kitchen','stairB'],['hall','stairB'],
    ['stairB','stairs'],['stairs','stairT'],['stairT','guest'],
    ['guest','play'],['guest','office'],['office','prayer'],['office','bath'],['bath','bath2'],
    ['bath','parents'],['parents','bedroom'],
    ['bedroom','balcony'],['parents','parentsBalcony'],
    ['prayer','terrace'],['terrace','roof'],
  ];
  const DOOR_PTS = { 'guest|office': [5.2, 4.42, 4.0], 'office|bath': [.5, 4.42, 4.0],
                     'bath|parents': [-4, 4.42, 4.0], 'bedroom|parents': [-7.5, 4.42, 4.0],
                     'guest|play': [6.7, 4.42, 1.0], 'bath|bath2': [-1.0, 4.42, 2.8],
                     'kitchen|laundry': [9.0, .24, .6], 'guestRoom|hall': [-3.0, .26, 2.9], 'hall|playRoom': [2.2, .28, 3.1],
                     'balcony|bedroom': [-8.4, 4.48, 7.0],
                     'parents|parentsBalcony': [-4.75, 4.48, 7.0],
                     'prayer|terrace': [2.85, 4.9, 7.9], 'doorOut|hall': [0, .2, 6.4],
                     'hall|kitchen': [2.2, .26, 3.25], 'hall|stairB': [5.2, .26, 3.6] };
  for (const k in DOOR_PTS) DOOR_PTS[k] = scalePt(DOOR_PTS[k]);
  function routePath(fromId, toId) {
    if (fromId === toId) return [NAV[toId]];
    const prev = { [fromId]: null }, q = [fromId];
    while (q.length) {
      const cur = q.shift(); if (cur === toId) break;
      for (const [a, b] of EDGES) {
        const nxt = a === cur ? b : b === cur ? a : null;
        if (nxt && !(nxt in prev)) { prev[nxt] = cur; q.push(nxt); }
      }
    }
    if (!(toId in prev)) return [NAV[toId]];
    const chain = []; let c = toId;
    while (c) { chain.unshift(c); c = prev[c]; }
    const pts = [];
    for (let i = 1; i < chain.length; i++) {
      const a = NAV[chain[i - 1]], b = NAV[chain[i]];
      const key = [chain[i - 1], chain[i]].sort().join('|');
      if (key === 'guest|stairT') pts.push(NAV.stairW); /* الخروج غربًا من آخر السلّم */
      if (DOOR_PTS[key]) pts.push(DOOR_PTS[key]);
      if (Math.abs(b[1] - a[1]) > 1.2) pts.push(...stairPts(a, b));
      pts.push(b);
    }
    return pts;
  }
  let kidPath = [];
  let kidStuckT = 0;
  let kidPass = false;
  let kidDetour = 0;   /* اتجاه الالتفاف حوالين العفش في المشي الموجّه (ثابت لحد النقطة الجاية) */
  let kidBestDist = 1e9;
  let walkSpeed = 4.5;   // سرعة المشي الموجّه (بتتحسب من طول المسار)
  /* ---- تنقّل العيلة: كل واحد جوه أوضته بس ----
     كانوا بيمشوا على مسار بيعدّي الحيطة: إحداثيات المسار محسوبة بمقاس العالم
     المكبّر (1.52×) والشخصية جوّه الأب المكبّر، فكل هدف كان بعيد 1.52× وبيخرج
     من الأوضة وبيعدّي الحيطة (شكوى محمود: «الاب بيعدى من الحيطه»).
     دلوقتي: كل فرد بيتنقّل جوه دايرة حوالين مكانه الأصلي في أوضته، وكل خطوة
     بتتحقق من نفس تصادمات يوسف — فمفيش عبور حيطة ولا عفش، ومفيش طلوع سلّم. */
  const FAM_R = 1.35;
  /* مسافة أمان حوالي الجسم: collides بتحسب نصف قطر يوسف الصغير، فالبابا كان
     يقدر يلزق في الحيطة ووشّه جواها. بنختبر نقطة + أربع نقط حوالينها. */
  const FAM_PAD = .5;
  function famFree(x, z, feetY) {
    if (collides(x * SX, z * SZ, feetY * SY)) return false;
    return !collides((x + FAM_PAD) * SX, z * SZ, feetY * SY) &&
           !collides((x - FAM_PAD) * SX, z * SZ, feetY * SY) &&
           !collides(x * SX, (z + FAM_PAD) * SZ, feetY * SY) &&
           !collides(x * SX, (z - FAM_PAD) * SZ, feetY * SY);
  }
  function famClear(x1, z1, x2, z2, feetY) {
    const d = Math.hypot(x2 - x1, z2 - z1);
    const n = Math.max(2, Math.ceil(d / .12));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
      if (!famFree(x, z, feetY)) return false;
    }
    return true;
  }
  /* بعض أفراد العيلة بذروا جوه حيطة/عفش (الجد مثلًا): بنزوّقهم لأقرب مكان فاضي
     مرة واحدة عند أول تكّة، وبنخلي بيتهم هو المكان الفاضي ده. */
  function famUnstick(f) {
    const g = f.g, feetY = f.baseY;
    if (!collides(g.position.x * SX, g.position.z * SZ, feetY * SY)) return false;
    for (let r = .2; r <= 2.2; r += .2) {
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        const tx = g.position.x + Math.cos(a) * r, tz = g.position.z + Math.sin(a) * r;
        if (collides(tx * SX, tz * SZ, feetY * SY)) continue;
        g.position.x = tx; g.position.z = tz;
        f.home = [tx, tz]; f.path = [];
        if (typeof window !== 'undefined') (window.__famUnstick = window.__famUnstick || []).push(f.id + '@' + r.toFixed(1));
        return true;
      }
    }
    return false;
  }
  function famWander(f) {
    const h = f.home || [f.g.position.x, f.g.position.z];
    const R = f.wanderR || FAM_R;
    for (let i = 0; i < 12; i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(R * .45, R);
      const tx = h[0] + Math.cos(a) * r, tz = h[1] + Math.sin(a) * r;
      if (famClear(f.g.position.x, f.g.position.z, tx, tz, f.baseY)) {
        f.path = [[tx, f.baseY, tz]];
        return true;
      }
    }
    return false;
  }
  function famRig(f, clip) { const rig = f.g && f.g.userData && f.g.userData.rig; if (rig) { try { rigPlay(rig, clip); } catch (e) {} } }
  function tickFamily(dt) {
    for (const f of anim.family) {
      const g = f.g; if (!g) continue;
      /* الأوض والعفش بيتبنوا بعد أول كام فريم، فبنحاول كذا مرة بدل مرة واحدة */
      if (!f.unstuck) {
        f.utry = (f.utry || 0) + 1;
        if (f.utry % 10 === 0) { try { if (famUnstick(f)) f.unstuck = true; } catch (e) {} }
        if (f.utry > 900) f.unstuck = true;
      }
      /* أول ما الشخصية تتركّب: نسجّلها كعنصر يتداس (سلام/مساعدة) */
      if (!f.tap && g.userData && g.userData.isModel && g.userData.familyId) {
        f.tap = true;
        /* صندوق لمس شفاف: الموديل المتحرّك بعظامه ما بيتلمسش بالراي كاست،
           فبنحط صندوق على مقاسه يتحرّك معاه ويستقبل الدوسة. */
        try {
          /* الصندوق لازم يغطي الموديل كله: موديلات العيلة طولها ~٣.٢م،
             فصندوق ٢.٣ كان بيسيب الراس والصدر من غير لمس (ده سبب «الراي كاست ملقاش حاجة»). */
          const bbF = new THREE.Box3().setFromObject(g);
          const szF = bbF.getSize(new THREE.Vector3());
          const wF = Math.max(1.1, Math.min(2.2, szF.x)), hF = Math.max(2.3, Math.min(4.0, szF.y));
          const tb = new THREE.Mesh(new THREE.BoxGeometry(wF, hF, wF),
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
          tb.position.y = hF / 2; tb.name = '__tap';
          g.add(tb);
        } catch (e) {}
        try { registerInteractive(g, { act: 'family', label: g.userData.familyName || '' }); } catch (e) {}
        if (typeof window !== 'undefined') window.__famTap = (window.__famTap || 0) + 1;
      }
      if (!f.path || !f.path.length) {
        f.wait = (f.wait || 0) - dt;
        if (f.wait > 0) { famRig(f, 'idle'); continue; }
        f.wait = rnd(5, 12);
        famWander(f);
        continue;
      }
      const p = f.path[0];
      const dx = p[0] - g.position.x, dz = p[2] - g.position.z;
      const d = Math.hypot(dx, dz);
      if (d < .12) { f.path.shift(); continue; }
      const sp = (f.speed || 1) * dt * 1.6;
      const nx = g.position.x + (dx / d) * Math.min(sp, d);
      const nz = g.position.z + (dz / d) * Math.min(sp, d);
      /* شبكة أمان أخيرة: مفيش خطوة تدخل حيطة أو عفش — ولو حصل، نلغي المسار */
      if (famFree(nx, nz, f.baseY)) { g.position.x = nx; g.position.z = nz; }
      else { f.path = []; f.wait = rnd(2, 5); }
      if (d > .05) g.rotation.y = Math.atan2(dx, dz);
      famRig(f, 'walk');
    }
  }
  const fp = { on: false, yaw: 0, pitch: .02, eyeY: 0, keys: {}, joy: { x: 0, y: 0 }, joyT: { x: 0, y: 0 }, doorSuppressUntil: 0 };
  const learnEl = ui.querySelector('[data-role="learn"]');
  // صفحات التعلّم: في النسخة المستقلة مضمّنة جوه الملف (window.__learnPages)
  // وبتتفتح كصفحة blob، وفي اللعبة بتتفتح من ملفاتها جنب اللعبة — مفيش رابط مكسور
  /* أوضة الصلاة: المحتوى بقى جوّه البيت نفسه — مفيش صفحة برّه ولا تاب جديد.
     نفس النصوص بالحرف من prayer.html و wudu.html (شوف prayerRoomData.js). */
  const prayerRoom = createPrayerRoomUI(container, {
    onOpen: () => { ui.classList.add('pr-open'); framePrayerContent(true); },
    onClose: () => { ui.classList.remove('pr-open'); framePrayerContent(false); },
  });
  ui.querySelector('[data-act="roomcontent"]').onclick = () => { prayerRoom.open('prayer'); };
  /* الصلاة والوضوء والقرآن من الشريط العلوي — من أي مكان في البيت */
  ui.querySelector('[data-act="prayerbar"]').onclick = () => { prayerRoom.open('prayer'); };
  ui.querySelector('[data-act="wudubar"]').onclick = () => { prayerRoom.open('wudu'); };
  ui.querySelector('[data-act="quranbar"]').onclick = () => { prayerRoom.open('quran'); };
  /* أوضة القعدة: حكايات الأنبيا جوّه الأوضة — نفس نمط أوضة الصلاة.
     النص من storiesData.js (المعتمد، منقول حرفيًا). */
  const factsRoom = createFactsRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameOfficeContent(true); },
    onClose: () => { ui.classList.remove('fr-open'); frameOfficeContent(false); },
  });
  /* أوضة يوسف: أفعاله اليومية (بلوك ACTS من اللعبة الحية، نصه بالحرف) */
  const yusufRoom = createFactsRoomUI(container, {
    data: (typeof window !== 'undefined' && Array.isArray(window.ACTS_LIST)) ? window.ACTS_LIST : [],
    title: 'أفعال يوسف',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('bedroom', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('bedroom', false); },
  });
  /* المطبخ: الأكل والآداب (أسئلة QUESTIONS.health بالنص) */
  const kitchenRoom = createFactsRoomUI(container, {
    qa: (typeof window !== 'undefined' && Array.isArray(window.KITCHEN_QA)) ? window.KITCHEN_QA : [],
    title: 'الأكل والآداب',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('kitchen', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('kitchen', false); },
  });
  /* أوضة ليان: حروفي (بلوك READING من اللعبة الحية، نصه بالحرف) */
  const lianRoom = createLianRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('play', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('play', false); },
  });
  /* أوضة أنس: مواقف (بلوك SITS من اللعبة الحية، نصه بالحرف) */
  const anasRoom = createAnasRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('guest', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('guest', false); },
  });
  /* الجنينة: أزواج (بلوك TASTE من اللعبة الحية، نصه بالحرف) */
  const gardenRoom = createGardenRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('garden', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('garden', false); },
  });
  /* الحمامين: كروت النضافة (بلوك FACTS من اللعبة الحية، نصه بالحرف) */
  const bathFacts = (ids) => ((typeof window !== 'undefined' && Array.isArray(window.FACTS))
    ? window.FACTS.filter((f) => ids.indexOf(f.id) !== -1) : []);
  /* السطح · البيسين · برّه البيت · السلّم: من بلوكات اللعبة الحية (FACTS / ENV_QA) بالمعنى */
  const envQs = (picks) => ((typeof window !== 'undefined' && Array.isArray(window.ENV_QA))
    ? picks.map((i) => window.ENV_QA[i]).filter(Boolean) : []);
  const roofRoom = createFactsRoomUI(container, {
    data: bathFacts(['inf_07', 'inf_03']), title: 'السما',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('roof', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('roof', false); },
  });
  const poolRoom = createFactsRoomUI(container, {
    data: bathFacts(['inf_01', 'inf_18']), title: 'المية',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('pool', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('pool', false); },
  });
  const outsideRoom = createFactsRoomUI(container, {
    data: bathFacts(['inf_20', 'inf_08', 'inf_09', 'inf_10']), title: 'برّه البيت',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('outside', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('outside', false); },
  });
  const terraceRoom = createFactsRoomUI(container, {
    data: bathFacts(['inf_06']), qa: envQs([6]), title: 'التراس',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('terrace', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('terrace', false); },
  });
  const gardenQ = createFactsRoomUI(container, {
    qa: envQs([0]), title: 'الجنينة',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('garden', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('garden', false); },
  });
  const stairsRoom = createFactsRoomUI(container, {
    qa: envQs([8, 5]), domain: 'env', title: 'في البيت',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('stairs', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('stairs', false); },
  });
  /* بلكونة ماما وبابا: نفس شيت «أزواج» (TASTE) اللي على بلكونة يوسف */
  const parentsBalconyRoom = createGardenRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('parentsBalcony', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('parentsBalcony', false); },
  });
  const bathRoom = createFactsRoomUI(container, {
    data: bathFacts(['inf_02', 'inf_05', 'inf_18']),
    title: 'النضافة',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('bath', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('bath', false); },
  });
  const bath2Room = createFactsRoomUI(container, {
    data: bathFacts(['inf_01', 'inf_05', 'inf_18']),
    title: 'النضافة',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('bath2', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('bath2', false); },
  });
  /* بلكونة يوسف: نفس شيت «أزواج» (TASTE) على أصيص صغير في الركن */
  const balconyRoom = createGardenRoomUI(container, {
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('balcony', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('balcony', false); },
  });
  /* السفرة: قيم (QUESTIONS.values بالنص) */
  const diningRoom = createFactsRoomUI(container, {
    qa: (typeof window !== 'undefined' && Array.isArray(window.VALUES_QA)) ? window.VALUES_QA : [],
    domain: 'values',
    title: 'قيم',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('dining', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('dining', false); },
  });
  /* أوضة ماما وبابا: ضمير (CONS_TEXT بالنص) */
  const parentsRoom = createFactsRoomUI(container, {
    data: (typeof window !== 'undefined' && window.CONS_TEXT)
      ? Object.keys(window.CONS_TEXT).map(k => ({ id: k, text: window.CONS_TEXT[k] })) : [],
    title: 'ضمير',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('parents', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('parents', false); },
  });
  /* أوضة الضيوف: بيئة (QUESTIONS.env بالنص) */
  const guestRoomUI = createFactsRoomUI(container, {
    qa: (typeof window !== 'undefined' && Array.isArray(window.ENV_QA)) ? window.ENV_QA : [],
    domain: 'env',
    title: 'بيئة',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('guestRoom', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('guestRoom', false); },
  });
  /* أوضة اللعب: ارسم إيه (DRAW_GUIDES بالنص) */
  const playRoomUI = createFactsRoomUI(container, {
    data: (typeof window !== 'undefined' && Array.isArray(window.DRAW_GUIDES))
      ? window.DRAW_GUIDES.map(g2 => ({ text: g2.name })) : [],
    title: 'ارسم إيه',
    onOpen: () => { ui.classList.add('fr-open'); frameRoomContent('playRoom', true); },
    onClose: () => { ui.classList.remove('fr-open'); frameRoomContent('playRoom', false); },
  });
  const storiesRoom = createStoriesRoomUI(container, {
    onOpen: () => { ui.classList.add('sr-open'); frameLivingContent(true); },
    onClose: () => { ui.classList.remove('sr-open'); frameLivingContent(false); },
  });
  roomUIs = [prayerRoom, storiesRoom, factsRoom, yusufRoom, kitchenRoom, lianRoom,
    anasRoom, gardenRoom, balconyRoom, parentsBalconyRoom, bathRoom, bath2Room,
    roofRoom, poolRoom, outsideRoom, terraceRoom, gardenQ, stairsRoom,
    diningRoom, parentsRoom, guestRoomUI, playRoomUI];
  for (const api2 of roomUIs) {
    const origOpen = api2.open.bind(api2);
    api2.open = (...args) => { closeAllSheets(api2); return origOpen(...args); };
  }
  // أول فتح: ما نفتحش شيت محتوى أوضة لوحده قبل ما الطفل يتحرك (كان بيحجب أول مشية)
  let bootQuiet = true;
  // الشيتات ما تفتحش لوحدها عند دخول الأوضة — بتفتح من زرار «المحتوى هنا»
  const canAutoOpen = () => false;
  setTimeout(() => { bootQuiet = false; }, 8000);
  const backBtn = ui.querySelector('[data-act="back"]');
  const paintBackBtn = () => {
    if (backBtn) backBtn.textContent = state.room === 'outside' ? '↩️ بيتي' : '↩️ برّه';
  };
  function goRoom(id, animate = true) {
    const room = ROOMS.find(r => r.id === id) || ROOMS[0];
    const prevRoomId = state.room;
    /* الأوضة تتبنى الأول، والكاميرا تروح بعدها. قبل كده كانت الكاميرا تسبق
       والطفل يشوف شاشة بيچ فاضية ٥-٩ ثواني لحد ما الأوضة تخلص. */
    try {
      if (window.__buildRoomNow) {
        const gg = groups[room.id];
        if (!gg || !gg.children || gg.children.length === 0) window.__buildRoomNow(room.id);
      }
    } catch (e) {}
    state.room = room.id;
    applyCulling(room.id);
    if (animate) markVisited(room.id);
    paintBackBtn();
    try { applyOutfit(); } catch (e) {}
    if (animate && prevRoomId !== room.id) { try { birdRoomSay(); } catch (e) {} try { ui3dRoomSay(room.id); } catch (e) {} }
    const inPrayerRoom = (room.id === 'prayer');
    const inLiving = (room.id === 'living');
    learnEl.style.display = inPrayerRoom ? 'flex' : 'none';
    if (!inPrayerRoom && prayerRoom.isOpen()) prayerRoom.close();
    if (!inLiving && storiesRoom.isOpen()) storiesRoom.close();
    // الولد دخل أوضة الصلاة بنفسه: المحتوى يبقى قدامه جوّه الأوضة
    if (inPrayerRoom && canAutoOpen()) prayerRoom.open('prayer');
    // ونفس الحكاية في أوضة القعدة: حكايات الأنبيا تفتح لوحدها
    if (inLiving && canAutoOpen()) storiesRoom.open('list');
    // المكتب: كروت المعلومات
    const inOffice = (room.id === 'office');
    if (!inOffice && factsRoom.isOpen()) factsRoom.close();
    if (inOffice && canAutoOpen()) factsRoom.open();
    const inYusuf = (room.id === 'bedroom');
    if (!inYusuf && yusufRoom.isOpen()) yusufRoom.close();
    if (inYusuf && canAutoOpen()) yusufRoom.open();
    const inKitchen = (room.id === 'kitchen');
    if (!inKitchen && kitchenRoom.isOpen()) kitchenRoom.close();
    if (inKitchen && canAutoOpen()) kitchenRoom.open();
    const inLian = (room.id === 'play');
    if (!inLian && lianRoom.isOpen()) lianRoom.close();
    if (inLian && canAutoOpen()) lianRoom.open('letters');
    const inAnas = (room.id === 'guest');
    if (!inAnas && anasRoom.isOpen()) anasRoom.close();
    if (inAnas && canAutoOpen()) anasRoom.open();
    const inGarden = (room.id === 'garden');
    if (!inGarden && gardenRoom.isOpen()) gardenRoom.close();
    if (inGarden && canAutoOpen()) gardenRoom.open();
    const inBalcony = (room.id === 'balcony');
    if (!inBalcony && balconyRoom.isOpen()) balconyRoom.close();
    if (inBalcony && canAutoOpen()) balconyRoom.open();
    for (const [rid, ui4] of [['dining', diningRoom], ['parents', parentsRoom], ['guestRoom', guestRoomUI], ['playRoom', playRoomUI],
      ['bath', bathRoom], ['bath2', bath2Room], ['parentsBalcony', parentsBalconyRoom],
      ['roof', roofRoom], ['pool', poolRoom], ['outside', outsideRoom], ['stairs', stairsRoom]]) {
      const inR = (room.id === rid);
      if (!inR && ui4.isOpen()) ui4.close();
      if (inR && canAutoOpen()) ui4.open();
    }
    /* الغسيل: «سلة الغسيل» · التراس: «اللي بعده إيه» — من كتالوج اللعبة الحية،
       بيفتحوا لوحدهم جوّه الأوضة وبيقفلوا أول ما الطفل يطلع */
    // شيت اللعبة ما يفتحش لوحده عند دخول الأوضة (كان بيقاطع) — بيتفتح من شيت الألعاب بس
    const ROOM_GAME = {};
    const wantGame = ROOM_GAME[room.id] || null;
    if (wantGame) {
      if (!gm || gm.id !== wantGame) { gmOpen(wantGame); gmEl.style.background = 'rgba(18,24,40,.30)'; }
    } else if (gm && (gm.id === 'sallat_alghaseel' || gm.id === 'elle_ba3doh_eh')) {
      gmEl.style.display = 'none'; gm = null;
    }
    /* أي شيت مسجّل عن طريق registry بيتفتح/يتقفل من هنا لوحده */
    for (const [rid, reg2] of SHEETS) {
      const inR = (room.id === rid);
      if (!inR && reg2.isOpen && reg2.isOpen()) { try { reg2.close(); } catch (e) {} }
      if (inR && !fp.on && reg2.open) { try { reg2.open(); } catch (e) {} }
    }
    refreshChips();
    const landNow = container.clientWidth > container.clientHeight * 1.15;
    kidTarget.set(...((landNow && room.kidLand) ? room.kidLand : room.kid));
    /* مكان وقوف يوسف في الأوضة لازم يبقى فاضي: كان واقف جوّه الطربيزة والغسّالة والمكتب
       وجوّه باب مقفول، يعني في وضع «عين يوسف» ما كانش يقدر يتحرك ولا خطوة. */
    { const fs1 = freeSpot(kidTarget.x, kidTarget.z, kidTarget.y); kidTarget.x = fs1.x; kidTarget.z = fs1.z; }
    try { footFix = measureFootFix(); footFixRoom = state.room; } catch (e) { footFix = 0; }
    try { setTimeout(() => { try { fixFamilyFeet(); } catch (e) {} }, 500); } catch (e) {}
    if (animate) {
      // لو يوسف واقف في مكان يدوي، يمشي الأول لأقرب نقطة تنقّل في نفس الدور
      let fromId = state.prevRoom || 'outside';
      const cur = kid.position;
      const home = NAV[fromId];
      const manual = Math.hypot(cur.x - home[0], cur.z - home[2]) > 1.6 || Math.abs(cur.y - home[1]) > 1.2;
      let prefix = [];
      if (manual) {
        let best = null, bestD = 1e9;
        for (const [id, p] of Object.entries(NAV)) {
          if (Math.abs(p[1] - cur.y) > 1.3) continue;
          const d = Math.hypot(p[0] - cur.x, p[2] - cur.z);
          if (d < bestD) { bestD = d; best = id; }
        }
        if (best) { fromId = best; prefix = [[cur.x, cur.y, cur.z]]; }
      }
      const path = [...prefix, ...routePath(fromId, room.id)];
      /* الوصول يخلص عند مكان الوقوف المتظبط للكاميرا، مش نقطة التنقل بس */
      { const lp = path[path.length - 1];
        if (!lp || Math.hypot(lp[0] - kidTarget.x, lp[2] - kidTarget.z) > .3)
          path.push([kidTarget.x, kidTarget.y, kidTarget.z]); }
      /* آخر نقطة في المسار كانت جوّه طربيزة/غسّالة/باب في أوض (القعدة/السفرة/الغسيل/المكتب)
         فيوسف كان بيوصل ويقف جوّه العفش ومش قادر يتحرك خالص في وضع «عين يوسف».
         بنزحزح آخر نقطة لأقرب مكان فاضي قبل ما يمشي. */
      if (path.length) {
        const last = path[path.length - 1];
        const fs0 = freeSpot(last[0], last[2], last[1]);
        last[0] = fs0.x; last[2] = fs0.z;
      }
      kidPath = path.map(p => new THREE.Vector3(...p));
      walkSpeed = walkSpeedFor(kidPath);
    } else kidPath = [];
    state.prevRoom = room.id;
    if (fp.on) { state.tween = null; return; }
    roomFov = 0;
    const from = { pos: camera.position.clone(), look: cam.target.clone() };
    const landTo = container.clientWidth > container.clientHeight * 1.15;
    const to = { pos: new THREE.Vector3(...((landTo && room.posLand) ? room.posLand : room.pos)),
                 look: new THREE.Vector3(...((landTo && room.lookLand) ? room.lookLand : room.look)) };
    if (!animate) { state.tween = null; syncCamFromPreset(room); applyCam(); kid.position.copy(kidTarget); kidPath = []; return; }
    // مسار سينمائي: يطلع لفوق شوية في النص وبعدين ينزل للأوضة
    const mid = from.pos.clone().add(to.pos).multiplyScalar(.5);
    /* الانتقال بين الأوض يطلع فوق السطح وينزل، بدل ما يعدّي من الحيطان والسقف */
    const crossHouse = EXTERIOR_ROOMS.indexOf(room.id) < 0 || EXTERIOR_ROOMS.indexOf(prevRoomId) < 0;
    mid.y = crossHouse
      ? Math.max(12.6, from.pos.y + 2.5, to.pos.y + 2.5)
      : Math.max(from.pos.y, to.pos.y) + Math.min(9, from.pos.distanceTo(to.pos) * .28);
    state.tween = { t: 0, dur: 2.1, from, mid, to, room, follow: kidPath.length > 2 };
  }
  // سحب للدوران + عجلة/قرص للتقريب
  const pointers = new Map(); let pinchDist = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if ((state.tween || camAnim) && !fp.on) syncCamFromCamera();
    state.tween = null; camAnim = null;
  });
  el.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1 && fp.on) { fp.yaw -= dx * .005; fp.pitch = THREE.MathUtils.clamp(fp.pitch - dy * .0035, -.42, .45); } // حدود نظر ما تدخلش أرضية ولا سقف
    else if (pointers.size === 1) { cam.theta -= dx * .006; cam.phi -= dy * .005; }
    else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) cam.radius *= pinchDist / d;
      pinchDist = d;
    }
    if (!fp.on) applyCam();
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId); pinchDist = 0;
    try { if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  el.addEventListener('pointerup', endPointer);
  el.addEventListener('pointercancel', endPointer);
  /* لو الـcapture ضاع أو الصفحة خرجت من التركيز، الخريطة كانت بتفضل محتفظة بأصابع
     مرفوعة للأبد — فالسحبة الجديدة تتحسب pinch وحركة الكاميرا تفضل شغالة. */
  el.addEventListener('lostpointercapture', (e) => { pointers.delete(e.pointerId); pinchDist = 0; });
  window.addEventListener('blur', () => { pointers.clear(); pinchDist = 0; });
  window.addEventListener('pagehide', () => { pointers.clear(); pinchDist = 0; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pointers.clear(); pinchDist = 0; } });
  el.addEventListener('wheel', (e) => {
    e.preventDefault(); state.tween = null;
    cam.radius *= e.deltaY > 0 ? 1.09 : .92; applyCam();
  }, { passive: false });
  /* ---- أصوات صغيرة مبهجة بالكود (من غير ملفات صوت) ---- */
  let audioCtx = null;
  let muted = false;   // زرار الصوت في الشريط السفلي
  /* استرجاع الكتم المحفوظ (adv.muted) — كان بيتنسى بعد الريفريش */
  try { if (localStorage.getItem('adv.muted') === '1') muted = true; } catch (e) {}
  if (muted) { try { document.querySelectorAll('audio').forEach(a => a.pause()); } catch (e) {} }
  try { const sb0 = ui.querySelector('[data-act="sound"]'); if (sb0) sb0.textContent = muted ? '🔇 مقفول' : '🔊 الصوت'; } catch (e) {}
  /* ---- أصوات أزرار الواجهة (باك ui3d_btn) ---- */
  const BTN_VOICE = {
    /* الليسنر بيشتغل بعد الزرار، فالحالة هنا هي الجديدة */
    night: () => (state.night ? 'ui3d_night_on' : 'ui3d_night_off'),
    eye: 'ui3d_eye', hub: 'ui3d_hub', gift: 'ui3d_gift', update: 'ui3d_update',
    sadaqahbar: 'ui3d_sadaqah', math: 'ui3d_math', coins: 'ui3d_coins',
    who: 'ui3d_pick',
  };
  ui.addEventListener('click', (ev) => {
    try {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!b) return;
      const v = BTN_VOICE[b.getAttribute('data-act')];
      if (!v) return;
      const key = typeof v === 'function' ? v() : v;
      if (typeof playVoice === 'function') playVoice(key);
    } catch (e) {}
  });
  try { warmPack('ui3d_btn'); } catch (e) {}
  function tone(freq, dur = .18, type = 'sine', vol = .16, when = 0) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      const t0 = audioCtx.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      gn.gain.setValueAtTime(vol, t0);
      gn.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      o.connect(gn).connect(audioCtx.destination);
      o.start(t0); o.stop(t0 + dur + .02);
    } catch (e) { /* الصوت اختياري */ }
  }
  function noiseSfx(dur = .5, vol = .12) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const len = audioCtx.sampleRate * dur;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = audioCtx.createBufferSource(); src.buffer = buf;
      const gn = audioCtx.createGain(); gn.gain.value = vol;
      const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 900;
      src.connect(flt).connect(gn).connect(audioCtx.destination); src.start();
    } catch (e) { /* الصوت اختياري */ }
  }
  const toastEl = ui.querySelector('[data-role="toast"]');

  const escHTML = (s2) => String(s2 == null ? '' : s2).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  try { getSave(); getLearn(); if (consumeTamperNotice()) setTimeout(() => toast('لاحظنا تعديل غريب في الحفظ، ظبطنا العملات والنجوم لحد معقول 🛡️'), 2500); } catch (e) {}
  let toastTimer = 0;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.style.opacity = '1';
    toastEl.style.transform = 'translateX(-50%) scale(1)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateX(-50%) scale(.9)';
    }, 1900);
  }
  /* ---- اسم كل حاجة في البيت: الطفل يدوس عليها تقول اسمها ----
     obj: مفتاح الصوت (obj_*) ولو الملف الصوتي مش موجود بننطقها بصوت الجهاز العربي.
     الاسم لازم يكون اسم الحاجة نفسها، مش اسم الفعل اللي بتعمله. */
  const OBJ_NAMES = {
    tv:        { key: 'obj_tv',         name: 'التليفزيون',  line: 'التليفزيون. يلا نتفرج على التليفزيون.' },
    lamp:      { key: 'obj_lamp',       name: 'اللمبة',      line: 'اللمبة. اللمبة بتنوّر.' },
    stove:     { key: 'obj_stove',      name: 'البوتاجاز',   line: 'البوتاجاز. البوتاجاز سخن، خلي بالك.' },
    fridge:    { key: 'obj_fridge',     name: 'التلاجة',     line: 'التلاجة. التلاجة فيها أكل.' },
    dishes:    { key: 'obj_kitchensink',name: 'حوض المطبخ',  line: 'حوض المطبخ. هنا بنغسل المواعين.' },
    sink:      { key: 'obj_sink',       name: 'الحوض',       line: 'الحوض. بنغسل إيدينا في الحوض.' },
    bathtub:   { key: 'obj_bathtub',    name: 'البانيو',     line: 'البانيو. البانيو فيه مية.' },
    toilet:    { key: 'obj_toilet',     name: 'التواليت',    line: 'التواليت.' },
    shower:    { key: 'obj_shower',     name: 'الدش',        line: 'الدش. بنستحمى تحت الدش.' },
    washer:    { key: 'obj_washer',     name: 'الغسالة',     line: 'الغسالة. الغسالة بتغسل الغسيل.' },
    dryer:     { key: 'obj_dryer',      name: 'المجفف',      line: 'المجفف.' },
    wardrobe:  { key: 'obj_wardrobe',   name: 'الدولاب',     line: 'الدولاب. الدولاب فيه هدومنا.' },
    bed:       { key: 'obj_bed',        name: 'السرير',      line: 'السرير. السرير بننام عليه.' },
    desk:      { key: 'obj_desk',       name: 'المكتب',      line: 'المكتب. المكتب للكتابة.' },
    table:     { key: 'obj_table',      name: 'الترابيزة',   line: 'الترابيزة. الترابيزة بنحط عليها الأكل.' },
    chair:     { key: 'obj_chair',      name: 'الكرسي',      line: 'الكرسي. الكرسي بنقعد عليه.' },
    sofa:      { key: 'obj_sofa',       name: 'الكنبة',      line: 'الكنبة. الكنبة بنقعد عليها.' },
    bookshelf: { key: 'obj_bookshelf',  name: 'رف الكتب',    line: 'رف الكتب.' },
    quranshelf:{ key: 'obj_quranshelf', name: 'رف المصاحف',  line: 'رف المصاحف.' },
    piano:     { key: 'obj_piano',      name: 'البيانو',     line: 'البيانو.' },
    fruitbowl: { key: 'obj_fruitbowl',  name: 'طبق الفاكهة', line: 'طبق الفاكهة.' },
    ball:      { key: 'obj_ball',       name: 'الكورة',      line: 'الكورة.' },
    tree:      { key: 'obj_tree',       name: 'الشجرة',      line: 'الشجرة.' },
    pot:       { key: 'obj_pot',        name: 'الأصيص',      line: 'الأصيص.' },
    fountain:  { key: 'obj_fountain',   name: 'النافورة',    line: 'النافورة.' },
    lounger:   { key: 'obj_lounger',    name: 'كرسي الاسترخاء', line: 'كرسي الاسترخاء.' },
    terrace:   { key: 'obj_terrace',    name: 'التراس',      line: 'التراس.' },
    wudubasin: { key: 'obj_wudubasin',  name: 'حوض الوضوء',  line: 'حوض الوضوء.' },
    door:      { key: 'obj_door',       name: 'الباب',       line: 'الباب.' },
  };
  /* الفعل → اسم الحاجة. الأنشطة اللي على نفس الحاجة بتاخد نفس الاسم. */
  const OBJ_BY_ACT = {
    tv: 'tv', lamp: 'lamp', stove: 'stove', fridge: 'fridge', dishes: 'dishes',
    toilet: 'toilet', shower: 'shower', washer: 'washer', wardrobe: 'wardrobe',
    yusuf: 'bed', parents: 'bed', lian: 'desk', kitchenqa: 'table', dining: 'table',
    guestroom: 'table', playroom: 'table', rest: 'sofa', stories: 'bookshelf',
    facts: 'bookshelf', anas: 'bookshelf', quran: 'quranshelf', piano: 'piano',
    eat: 'fruitbowl', tidy: 'ball', garden: 'tree', water: 'pot', balcony: 'pot',
    gardenq: 'fountain', pool: 'lounger', terrace: 'terrace', stairs: 'lamp',
    wudu: 'wudubasin',
  };
  /* اسم الحاجة: مقطع مسجّل لو موجود، وإلا صوت الجهاز */
  function sayObjectName(item) {
    let spec = null;
    const explicit = item.obj && OBJ_NAMES[item.obj];
    if (explicit) spec = explicit;
    else {
      const k = OBJ_BY_ACT[item.act];
      if (k) spec = OBJ_NAMES[k];
    }
    if (!spec) return null;
    /* صوت مسجّل بس. مفيش صوت جهاز آلي: لو الكليب مش موجود الحاجة بتفضل ساكتة. */
    /* نفس الحاجة مرتين ورا بعض: الاسم يتقال تاني، مش يسكت (playVoice بيعمل toggle لنفس المفتاح) */
    try { if (hasVoice(spec.key)) { stopVoice(); playVoice(spec.key); } } catch (e) {}
    return spec;
  }
  /* لمعة سريعة حوالين الحاجة اللي اتلمست: الطفل يشوف بعينه هو داس على إيه */
  function flashObject(g) {
    try {
      const bb = new THREE.Box3().setFromObject(g);
      if (!isFinite(bb.min.x) || !isFinite(bb.max.x)) return;
      const size = bb.getSize(new THREE.Vector3());
      const c = bb.getCenter(new THREE.Vector3());
      flash.position.copy(c);
      flash.scale.set(Math.max(.25, size.x * 1.06), Math.max(.25, size.y * 1.06), Math.max(.25, size.z * 1.06));
      flash.visible = true; flash.material.opacity = .30;
      flashUntil = performance.now() + 700;
    } catch (e) {}
  }
  const TAP_LINES = {
    tv: ['📺 برنامج حلو!', '📺 كرتون جديد', '📺 يلا نتفرج شوية بس'],
    lamp: ['💡 نور!', '💡 ضلمة هادية', '💡 نور دافي'],
    fridge: ['🧊 في عصير ساقع', '🍎 تفاح وفاكهة', '🥛 لبن فريش'],
    stove: ['🍳 الأكل بيستوي', '⚠️ البوتاجاز سخن، خلي بالك', '😋 ريحة حلوة'],
    piano: ['🎹 دو ري مي', '🎵 لحن جميل', '🎶 يلا نعزف تاني'],
    shower: ['🚿 مية منعشة', '🫧 صابون ورغوة', '✨ نضيف وفرحان'],
    washer: ['🧺 الغسيل بيلف', '🫧 رغوة كتير', '👕 هدوم نضيفة'],
    toilet: ['🚽 شدّينا السيفون', '💧 مية نضيفة', '✨ الحمام نضيف'],
  };
  function triggerInteractive(item) {
    item.on = !item.on;
    item.tapCount = (item.tapCount || 0) + 1;
    const g = item.group;
    flashObject(g);
    // نطّة صغيرة مبهجة لأي عنصر يتداس
    const baseScale = g.scale.x;
    tween(anim, .45, k => {
      const b = Math.sin(k * Math.PI);
      g.scale.set(baseScale * (1 + b * .05), baseScale * (1 - b * .07), baseScale * (1 + b * .05));
    }, () => g.scale.setScalar(baseScale));
    /* الطفل داس على حاجة: اسمها الأول، وبعدها الفعل بتاعها زي ما هو */
    const objSpec = (item.act !== 'family') ? sayObjectName(item) : null;
    if (objSpec) toast(objSpec.name);
    else if (item.label && item.act !== 'family') toast(item.label);
    switch (item.act) {
      case 'wardrobe': {
        openWardrobe();
        break;
      }
      case 'family': {
        const g2 = item.group;
        /* ---- حوار بين اتنين من العيلة قريبين من بعض ---- */
        try {
          const fthis = anim.family.find(x => x.g === g2);
          if (fthis && !(window.__famBusy)) {
            let partner = null, pd = 2.7;
            for (const o of anim.family) {
              if (!o || o === fthis || !o.g || !o.g.visible) continue;
              if (state.room && o.rooms && o.rooms.indexOf(state.room) < 0) continue;
              const dx = o.g.position.x - fthis.g.position.x, dz = o.g.position.z - fthis.g.position.z;
              const d = Math.hypot(dx, dz);
              if (d < pd) { pd = d; partner = o; }
            }
            if (partner) {
              const lines = FAM_TALK[fthis.id] || FAM_TALK[partner.id];
              if (lines) {
                window.__famBusy = true;
                /* يبصّوا لبعض */
                fthis.g.rotation.y = Math.atan2(partner.g.position.x - fthis.g.position.x, partner.g.position.z - fthis.g.position.z);
                partner.g.rotation.y = Math.atan2(fthis.g.position.x - partner.g.position.x, fthis.g.position.z - partner.g.position.z);
                const order = lines[0].who === fthis.id ? lines : lines.slice().reverse();
                order.forEach((ln, i) => setTimeout(() => {
                  toast(ln.who === 'boy' ? ln.text : ((FAM_NAME[ln.who] || '') + ': ' + ln.text));
                  try { const vk = FAM_VOICE[ln.who]; if (vk) playVoice(vk); } catch (e) {}
                }, i * 2100));
                setTimeout(() => { window.__famBusy = false; }, order.length * 2100 + 400);
                if (typeof window !== 'undefined') window.__famTalk = (window.__famTalk || 0) + 1;
                /* المكافأة ما تروحش في الحوار: نفس عملات السلام بالظبط، من غير توست تاني
                   (كان الحوار بيخرج قبل بلوك السلام فالعملات ما كانتش بتزيد لو حد واقف جنبه) */
                try {
                  const svD = getSave(); const dayD = cairoDayKey(new Date());
                  svD.famDay = svD.famDay || {};
                  if (fthis.id !== 'rabbit' && svD.famDay[fthis.id] !== dayD) {
                    svD.famDay[fthis.id] = dayD;
                    putSave(svD);
                    addCoins(2); addXP('values', 1); bumpMood(6); refreshChips();
                    const ALLD = ['mother', 'father', 'sister', 'grandpa', 'grandma'];
                    if (ALLD.every(k => svD.famDay[k] === dayD)) {
                      addCoins(5); addXP('values', 3); bumpMood(10);
                      putSave(svD); refreshChips();
                    }
                  }
                } catch (e) {}
                break;
              }
            }
          }
        } catch (e) {}
        const nm = (g2.userData && g2.userData.familyName) || 'العيلة';
        const fid = (g2.userData && g2.userData.familyId) || 'fam';
        const sv = getSave();
        const day = cairoDayKey(new Date());
        sv.famDay = sv.famDay || {};
        const already = sv.famDay[fid] === day;
        /* الأرنب مش من الناس: بيسلّم عليه بلطف بس مش بيدّي عملات
           (وكان بيدّي +٢ ويعتبره «فرد» في سجل اليوم) */
        const isPet = (fid === 'rabbit');
        const lines = {
          mother: ['ماما: تعالى ساعدني أرتّب السفرة 🍽️', 'ماما: إيدك في إيدي، إحنا فريق 🤝', 'ماما: بحبك يا حبيبي ❤️'],
          father: ['بابا: تعالى نصلّح حاجة في البيت 🛠️', 'بابا: إنت راجل البيت 🤍', 'بابا: خلّينا نتمشى في الجنينة 🌳'],
          sister: ['ليان: تعالى نلعب سوا 🎀', 'ليان: خُد اللعبة دي 💛'],
          grandpa: ['الجد: اقعد جنبي أحكيلك حكاية 📖'],
          grandma: ['الجدة: خُد حتة حلوى 🍬'],
        };
        const pool = lines[fid] || [nm + ': أهلاً بيك 👋'];
        /* سلام على ماما وبابا: يوسف يسلّم وهم يردّوا عليه */
        const canSalam = (fid === 'mother' || fid === 'father') && !already;
        if (canSalam) {
          toast('يوسف: السلام عليكم يا ' + (fid === 'mother' ? 'ماما' : 'بابا') + ' 🤍');
          setTimeout(() => {
            toast((fid === 'mother' ? 'ماما' : 'بابا') + ': وعليكم السلام يا حبيبي ❤️');
            try { playVoice('fam_salam'); } catch (e) {}
          }, 1500);
        } else {
          toast(pool[Math.floor(Math.random() * pool.length)]);
          try { const vk = FAM_VOICE[fid]; if (vk) playVoice(vk); } catch (e) {}
        }
        if (!already && !isPet) {
          sv.famDay[fid] = day;
          putSave(sv);
          addCoins(2);
          addXP('values', 1);
          bumpMood(6);
          refreshChips();
          setTimeout(() => toast('ساعدت ' + nm + ' 🤝 +٢ عملة'), 3500);
          /* لو سلّم على العيلة كلها في نفس اليوم: مكافأة التعاون */
          const ALL = ['mother', 'father', 'sister', 'grandpa', 'grandma'];
          if (ALL.every(k => sv.famDay[k] === day)) {
            addCoins(5);
            addXP('values', 3);
            bumpMood(10);
            putSave(sv);
            refreshChips();
            setTimeout(() => toast('سلّمت على العيلة كلها 🤍 +٥ عملات و+٣ قيم'), 3600);
          }
        }
        famRig({ g: g2 }, 'idle');
        break;
      }
      case 'fridge':
        if (!item.doors || !item.doors.length) {   // الموديل بيوصل بعد التسجيل — نجمع الأبواب دلوقتي
          const cands = [];
          (item.group || g).traverse(o => { if (/door(Left|Right)/.test(o.name || '')) cands.push(o); });
          const under = o => { let c = o.parent; while (c) { if (cands.indexOf(c) >= 0) return true; c = c.parent; } return false; };
          item.doors = cands.filter(o => !under(o))   // الأبواب العليا بس (مش الميش الابن) عشان ما تتلفش مرتين
            .map(o => ({ o, base: o.rotation.y, dir: o.name.includes('Left') ? -1 : 1 }));
        }
        tone(item.on ? 520 : 380, .2, 'triangle');
        for (const d of item.doors || []) {
          const from = d.o.rotation.y, to = d.base + (item.on ? d.dir * 1.9 : 0);
          tween(anim, .6, k => { d.o.rotation.y = from + (to - from) * k; });
        }
        break;
      case 'tv': if (item.screen) item.screen.visible = item.on; tone(item.on ? 880 : 440, .15, 'square', .06); break;
      case 'stove': (item.glows || []).forEach(x => x.visible = item.on);
        if (item.on) noiseSfx(.7, .05); tone(item.on ? 300 : 240, .2, 'triangle'); break;
      case 'lamp':
        if (item.glow) item.glow.visible = item.on;
        (item.mats || []).forEach(m => { if (m.emissive) m.emissiveIntensity = item.on ? .9 : 0; });
        tone(item.on ? 990 : 660, .12, 'sine', .1); break;
      case 'shower': if (item.rain) item.rain.visible = item.on;
        if (item.on) noiseSfx(1.2, .1); break;
      case 'toilet':
        if (item.swirl) { item.swirl.visible = true;
          tween(anim, 1.1, k => { item.swirl.rotation.y = k * 14; },
            () => { item.swirl.visible = false; }); }
        noiseSfx(.9, .13); break;
      case 'washer': {
        tone(200, .3, 'triangle', .12);
        const bx = item.baseX ?? g.position.x;
        tween(anim, 1.4, k => { g.position.x = bx + Math.sin(k * 40) * .02 * (1 - k); },
          () => { g.position.x = bx; });
        break; }
      case 'yusuf':
        item.on = false;
        if (typeof yusufRoom !== 'undefined' && yusufRoom) yusufRoom.open();
        break;
      case 'kitchenqa':
        item.on = false;
        if (typeof kitchenRoom !== 'undefined' && kitchenRoom) kitchenRoom.open();
        break;
      case 'lian':
        item.on = false;
        if (typeof lianRoom !== 'undefined' && lianRoom) lianRoom.open('letters');
        break;
      case 'anas':
        item.on = false;
        if (typeof anasRoom !== 'undefined' && anasRoom) anasRoom.open();
        break;
      case 'gardenq':
        item.on = false;
        if (typeof gardenQ !== 'undefined' && gardenQ) gardenQ.open();
        break;
      case 'garden':
        item.on = false;
        if (typeof gardenRoom !== 'undefined' && gardenRoom) gardenRoom.open();
        break;
      case 'balcony':
        item.on = false;
        if (typeof balconyRoom !== 'undefined' && balconyRoom) balconyRoom.open();
        break;
      case 'dining':
        item.on = false;
        if (typeof diningRoom !== 'undefined' && diningRoom) diningRoom.open();
        break;
      case 'parents':
        item.on = false;
        if (typeof parentsRoom !== 'undefined' && parentsRoom) parentsRoom.open();
        break;
      case 'pool':
        item.on = false;
        if (typeof poolRoom !== 'undefined' && poolRoom) poolRoom.open();
        break;
      case 'outside':
        item.on = false;
        if (typeof outsideRoom !== 'undefined' && outsideRoom) outsideRoom.open();
        break;
      case 'terrace':
        item.on = false;
        if (typeof terraceRoom !== 'undefined' && terraceRoom) terraceRoom.open();
        break;
      case 'stairs':
        item.on = false;
        if (typeof stairsRoom !== 'undefined' && stairsRoom) stairsRoom.open();
        break;
      case 'guestroom':
        item.on = false;
        if (typeof guestRoomUI !== 'undefined' && guestRoomUI) guestRoomUI.open();
        break;
      case 'playroom':
        item.on = false;
        if (typeof playRoomUI !== 'undefined' && playRoomUI) playRoomUI.open();
        break;
      case 'wash': case 'water': case 'tidy': case 'eat': case 'dishes': case 'rest':
        item.on = false;
        actOpen(item.act);
        break;
      case 'facts':
        item.on = false;
        if (typeof factsRoom !== 'undefined' && factsRoom) factsRoom.open();
        break;
      case 'stories':
        item.on = false;
        if (typeof storiesRoom !== 'undefined' && storiesRoom) storiesRoom.open('list');
        break;
      case 'piano': {
        const seqs = [[523, 659, 784, 1047], [784, 659, 587, 523], [440, 523, 659, 880], [1047, 880, 784, 659]];
        seqs[(item.tapCount - 1) % seqs.length].forEach((f, i) => tone(f, .5, 'triangle', .14, i * .16));
        break;
      }
      case 'quran':
        item.on = false;
        tone(659, .4, 'sine', .12); tone(880, .55, 'sine', .12, .18);
        if (typeof prayerRoom !== 'undefined' && prayerRoom) prayerRoom.open('quran');
        break;
      case 'wudu': {
        item.on = false;
        tone(600, .3, 'sine', .1);
        const w = anim.wuduStream;
        if (w) {
          w.stream.visible = true; if (w.splash) w.splash.visible = true;
          if (w.drops) w.drops.forEach(d => d.visible = true);
          clearTimeout(w.tid);
          w.tid = setTimeout(() => {
            w.stream.visible = false; if (w.splash) w.splash.visible = false;
            if (w.drops) w.drops.forEach(d => d.visible = false);
          }, 12000);
        }
        /* كاميرا قريبة على الحوض والصنبور: المية مش بتتشاف من بعيد */
        try {
          const wp = new THREE.Vector3(); item.group.getWorldPosition(wp);
          camTo([wp.x + 1.8, wp.y + 2.05, wp.z + .75], [wp.x, wp.y + 1.0, wp.z - .08], .45, 52);
        } catch (e) {}
        if (typeof prayerRoom !== 'undefined' && prayerRoom) prayerRoom.open('wudu');
        break;
      }
      default: tone(700, .15, 'triangle', .1);
    }
    if (TAP_LINES[item.act]) {
      const lines = TAP_LINES[item.act];
      setTimeout(() => toast(lines[(item.tapCount - 1) % lines.length]), 650);
    }
    // يوسف يفرح ويتنطط
    if (!fp.on) tween(anim, .5, k => {
      kid.position.y = kidTarget.y + Math.sin(k * Math.PI) * .32;
    });
  }
  /* ---- اللمس: دوس على الأوضة نفسها في المشهد ---- */
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  hitMat.visible = false; // صناديق اللمس ما تترسمش خالص (كانت overdraw على الفاضي)
  const hitBoxes = [];
  const addHit = (id, w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
    m.position.set(x, y, z); m.userData.room = id; scene.add(m); hitBoxes.push(m);
  };
  addHit('living', 9.6, 4.2, 13.4, -6.1, 2.3, 0);
  addHit('kitchen', 9.6, 4.2, 13.4, 3.6, 2.3, 0);
  addHit('stairs', 2.4, 4.6, 12.4, 9.85, 2.4, .2);
  addHit('dining', 4.6, 4.2, 9, 2.2, 2.3, .6);
  addHit('laundry', 2.0, 3.2, 7.4, 9.85, 1.8, -.5);
  addHit('bedroom', 3.5, 3.8, 13.4, -9.25, 6.3, 0);
  addHit('balcony', 3.3, 3.4, 2.1, -8.4, 6.1, 8.0);
  addHit('parents', 3.5, 3.8, 13.4, -5.75, 6.3, 0);
  addHit('parentsBalcony', 2.7, 3.4, 2.1, -4.75, 6.1, 8.0);
  addHit('bath', 4.4, 3.8, 13.4, -1.75, 6.3, 0);
  addHit('office', 4.6, 3.8, 13.4, 2.85, 6.3, 0);
  addHit('bath2', 4.4, 3.8, 4.0, -1.75, 6.3, 4.8);
  addHit('prayer', 4.6, 3.8, 4.5, 2.85, 6.3, 4.45);
  addHit('guest', 5.6, 3.8, 7.8, 8.1, 6.3, -2.9);
  addHit('play', 5.6, 3.8, 5.6, 8.1, 6.3, 3.9);
  addHit('roof', 3.4, 3.2, 3.2, 1.9, 6.9, 8.55);
  addHit('guestRoom', 9.6, 4.2, 3.8, -6.1, 2.3, 4.9);
  addHit('playRoom', 6.4, 4.2, 3.6, 2.0, 2.3, 4.95);
  addHit('terrace', 7.2, 3.2, 3.4, 0, 6.9, 8.55);
  addHit('pool', 11.5, 2.2, 8.5, 16.2, .8, 14.5);
  addHit('garden', 17, 3.5, 15, -10, 1, 17);
  for (const h of hitBoxes) {
    h.position.set(h.position.x * SX, h.position.y * SY, h.position.z * SZ);
    h.scale.set(SX, SY, SZ);
  }
  const flash = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: 0xffc23c, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  flash.visible = false; flash.renderOrder = 999;   // يبان فوق أي حاجة: الطفل لازم يشوف إيه اللي داس عليه
  scene.add(flash); let flashUntil = 0;
  const raycaster = new THREE.Raycaster();
  let tapStart = null;
  el.addEventListener('pointerdown', (e) => { tapStart = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  /* اللمسة الملغية (سحب/ pinch/ خروج من التطبيق) ما تسيبش دوسة معلقة */
  el.addEventListener('pointercancel', () => { tapStart = null; });
  window.addEventListener('blur', () => { tapStart = null; });
  el.addEventListener('pointerup', (e) => {
    if (!tapStart) return;
    const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
    const dtTap = performance.now() - tapStart.t; tapStart = null;
    if (moved > 9 || dtTap > 450) return; // دي سحبة مش دوسة
    const r = el.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    // الأول: عنصر تفاعلي؟ (تلاجة/تلفزيون/لمبة/دش...) من غير ما يعدي من حيطة
    const exterior = ['outside', 'garden', 'pool', 'balcony', 'parentsBalcony', 'terrace', 'roof'];
    // العناصر التفاعلية بقت تتلمس في الأوض الخارجية كمان (السطح/البيسين/برّه/الجنينة)،
    // ومداها أطول لأن كاميرا الأوض دي بتبعد عن العفش.
    {
      // في الأوض الخارجية: بس عناصر الأوضة نفسها هي اللي تتلمس،
      // عشان الدوس على جنينة أو شجرة في كادر «برّه البيت» ما يفتحش شيت مش بتاعها.
      const ROOM_ACT = { pool: ['pool'], outside: ['outside'], garden: ['garden', 'gardenq'], balcony: ['balcony'], parentsBalcony: ['water'], terrace: ['terrace'] };
      const extAct = exterior.includes(state.room) ? (ROOM_ACT[state.room] || null) : null;
      const targets = (anim.interactives || []).filter(it => {
        // العيلة بتتلمس في أي مكان (حتى برّه البيت والجنينة)
        if (it.act !== 'family' && exterior.includes(state.room) && (!extAct || extAct.indexOf(it.act) === -1)) return false;
        let o = it.group, vis = true;
        while (o) { if (!o.visible) { vis = false; break; } o = o.parent; }
        return vis;
      }).map(it => it.group);
      const ihit = raycaster.intersectObjects(targets, true)[0];
      if (ihit && ihit.distance < (exterior.includes(state.room) ? 80 : 20)) {
        let o = ihit.object;
        const item = (anim.interactives || []).find(it => {
          let c = o; while (c) { if (c === it.group) return true; c = c.parent; } return false;
        });
        /* العيلة: صندوق اللمس بتاعها بيتقاطع مع هيكل البيت (حيطة/سقف/أرضية)
           من ناحية الكاميرا، فشرط الحيطة كان بيرمي اللمسة. بنستثني العيلة منه. */
        const isFamily = !!(item && item.act === 'family');
        const wallHit = isFamily ? null : raycaster.intersectObject(groups.shell, true)[0];
        if (item && (!wallHit || ihit.distance <= wallHit.distance + .6)) { triggerInteractive(item); return; }
      }
    }
    const hit = raycaster.intersectObjects(hitBoxes, false)[0];
    // دوسة على أوضة إنت فيها أصلاً: ما تعملش goRoom تاني — كانت بتعيد فتح شيت الأوضة
    // لما الطفل يدوس على الفاضي بعد ما يقفل الشيت.
    if (hit && hit.object.userData.room === state.room) return;
    if (hit) {
      const id = hit.object.userData.room;
      flash.scale.copy(hit.object.geometry.parameters ? new THREE.Vector3(
        hit.object.geometry.parameters.width, hit.object.geometry.parameters.height,
        hit.object.geometry.parameters.depth) : new THREE.Vector3(1,1,1));
      flash.position.copy(hit.object.position);
      flash.visible = true; flash.material.opacity = .22; flashUntil = performance.now() + 850;
      goRoom(id, true);
    }
  });
  /* ---- خريطة الأوض الكبيرة ---- */
  const mapEl = ui.querySelector('[data-role="map"]');
  const mapGrid = ui.querySelector('[data-role="mapgrid"]');
  for (const room of ROOMS) {
    const b = document.createElement('button');
    const done = DONE_ROOMS.has(room.id);
    b.innerHTML = chipHTML(room, done);
    b.style.cssText = mapCellStyle(done, false);
    b.onclick = () => { mapEl.style.display = 'none'; goRoom(room.id, true); };
    mapGrid.appendChild(b); chips[room.id] = b;
  }
  const mapScrollHint = ui.querySelector('[data-role="mapscroll"]');
  const mapsheetEl = ui.querySelector('[data-role="mapsheet"]');
  const paintMapScroll = () => {
    if (!mapScrollHint || !mapsheetEl) return;
    const more = mapsheetEl.scrollHeight - mapsheetEl.scrollTop - mapsheetEl.clientHeight > 24;
    mapScrollHint.style.display = more ? 'flex' : 'none';
  };
  if (mapsheetEl) mapsheetEl.addEventListener('scroll', paintMapScroll, { passive: true });
  ui.querySelector('[data-act="map"]').onclick = () => {
    closeAllSheets(mapEl); refreshChips(); mapEl.style.display = 'flex';
    try { mapsheetEl.scrollTop = 0; paintMapScroll(); setTimeout(paintMapScroll, 60); } catch (e) {}
  };

  /* ---- مواقيت الصلاة والأذان: حساب محلي بدون إنترنت ---- */
  const ptEl = ui.querySelector('[data-role="prayer"]');
  const ptCityEl = ui.querySelector('[data-role="pt-city"]');
  const ptNextEl = ui.querySelector('[data-role="pt-next"]');
  const ptListEl = ui.querySelector('[data-role="pt-list"]');
  let ptTimer = null;
  const ptCityId = () => { const v = localStorage.getItem('bayti.city'); return PRAYER_CITIES.some(c => c.id === v) ? v : 'sohag'; };
  const ptCity = () => PRAYER_CITIES.find(c => c.id === ptCityId()) || PRAYER_CITIES[0];
  /* المواقيت بتوقيت مصر دايمًا مهما كان توقيت الجهاز */
  const cairoParts = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo',
      year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const o = {}; for (const p of parts) o[p.type] = +p.value;
    return o;
  };
  const cairoDayKey = (date) => { const p = cairoParts(date); return p.year + '-' + p.month + '-' + p.day; };
  const sdDayCairo = () => { const p = cairoParts(new Date()); return Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 86400000); };
  const timesCairo = (city, dayOffset = 0) => {
    const p = cairoParts(new Date());
    return timesFor(new Date(Date.UTC(p.year, p.month - 1, p.day + dayOffset, 12)), city);
  };
  const fmtCairo = (date) => {
    if (!date) return '—';
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo',
      hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(date);
    const o = {}; for (const p of parts) o[p.type] = p.value;
    const ap = /pm/i.test(o.dayPeriod || '') ? 'م' : 'ص';
    return arDigits(o.hour) + ':' + arDigits(o.minute) + ' ' + ap;
  };
  const untilCairo = (ms) => {
    const mins = Math.ceil(ms / 60000);
    if (mins < 1) return 'أقل من دقيقة';
    if (mins < 60) return 'بعد ' + arDigits(mins) + ' دقيقة';
    const h = Math.floor(mins / 60), m = mins % 60;
    return 'بعد ' + arDigits(h) + ' ساعة' + (m ? ' و' + arDigits(m) + ' دقيقة' : '');
  };
  const nextPrayerCairo = (city) => {
    const now = new Date();
    for (const off of [0, 1]) {
      const t = timesCairo(city, off);
      for (const p of PRAYER_LIST) {
        if (p.id === 'sunrise') continue;
        const at = t[p.id];
        if (at && at > now) return { id: p.id, name: p.name, icon: p.icon, at, today: off === 0 };
      }
    }
    return null;
  };

  /* ---- بوصلة القبلة: اتجاه الكعبة من مدينة اللاعب ---- */
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  const qiblaBearing = (lat, lng) => {
    const d = (KAABA.lng - lng) * Math.PI / 180;
    const p1 = lat * Math.PI / 180, p2 = KAABA.lat * Math.PI / 180;
    const y = Math.sin(d), x = Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(d);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };
  const DIR8 = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const dirName = (deg) => DIR8[Math.round(deg / 45) % 8];
  const renderQibla = (city) => {
    const el = ui.querySelector('[data-role="qibla"]'); if (!el) return;
    const deg = qiblaBearing(city.lat, city.lng);
    const R = 96, cx = 110, cy = 110;
    const marks = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
      const big = a % 90 === 0;
      const r1 = R - (big ? 16 : 9), r2 = R - 3;
      const x1 = cx + r1 * Math.sin(a * Math.PI / 180), y1 = cy - r1 * Math.cos(a * Math.PI / 180);
      const x2 = cx + r2 * Math.sin(a * Math.PI / 180), y2 = cy - r2 * Math.cos(a * Math.PI / 180);
      return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
        '" stroke="' + (big ? '#2e3a59' : '#b9c2d4') + '" stroke-width="' + (big ? 3 : 2) + '" stroke-linecap="round"/>';
    }).join('');
    const lbl = [['شمال', 0], ['شرق', 90], ['جنوب', 180], ['غرب', 270]].map(([t, a]) => {
      const rr = R - 30;
      const x = cx + rr * Math.sin(a * Math.PI / 180), y = cy - rr * Math.cos(a * Math.PI / 180) + 5;
      return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#6b7a99">' + t + '</text>';
    }).join('');
    el.innerHTML =
      '<svg width="220" height="220" viewBox="0 0 220 220" style="display:block">' +
        '<circle cx="110" cy="110" r="' + R + '" fill="#fffdf6" stroke="#e6dcc4" stroke-width="3"/>' + marks + lbl +
        '<g transform="rotate(' + deg.toFixed(1) + ' 110 110)">' +
          '<line x1="110" y1="110" x2="110" y2="34" stroke="#2e6f5e" stroke-width="6" stroke-linecap="round"/>' +
          '<polygon points="110,24 104,40 116,40" fill="#2e6f5e"/>' +
        '</g>' +
        '<circle cx="110" cy="110" r="7" fill="#2e3a59"/>' +
        '<text x="' + (cx + (R - 22) * Math.sin(deg * Math.PI / 180)).toFixed(1) + '" y="' +
          (cy - (R - 22) * Math.cos(deg * Math.PI / 180) + 6).toFixed(1) + '" text-anchor="middle" font-size="18">🕋</text>' +
      '</svg>' +
      '<div style="font-weight:700;color:#1f5136;font-size:15px;margin-top:4px">القبلة ' +
        '<span dir="ltr" style="unicode-bidi:isolate">' + arDigits(Math.round(deg)) + '°</span>' +
        ' — ' + dirName(deg) + '</div>' +
      '<div style="font-weight:700;color:#6b7a99;font-size:12px;margin-top:2px">من ' + city.name + ' · الشمال فوق في الدايرة</div>';
  };

  const ptCitySelect = ui.querySelector('[data-role="pt-city-select"]');
  if (ptCitySelect) {
    ptCitySelect.innerHTML = PRAYER_CITIES.map(c =>
      '<option value="' + c.id + '">' + c.name + '</option>').join('');
    ptCitySelect.onchange = () => {
      try { localStorage.setItem('bayti.city', ptCitySelect.value); } catch (e) {}
      renderTimes();
    };
  }
  const renderTimes = () => {
    const city = ptCity();
    if (ptCitySelect) ptCitySelect.value = city.id;
    renderQibla(city);
    const now = new Date();
    const t = timesCairo(city);
    const nx = nextPrayerCairo(city);
    ptCityEl.innerHTML = '📍 ' + city.name + ' · الهيئة المصرية العامة للمساحة';
    /* لو الصلاة الجاية في يوم تاني: نقول «بكرة» عشان ما تبانش غلطة جانب مواقيت النهاردة */
    const nxSameDay = !!(nx && nx.today);
    ptNextEl.innerHTML = 'الصلاة الجاية: ' + nx.icon + ' ' + nx.name + (nxSameDay ? '' : ' بكرة') + ' — ' + fmtCairo(nx.at) +
      '<div style="font-size:13px;font-weight:700;color:#3d6b52;margin-top:3px">' + untilCairo(nx.at - now) + '</div>';
    ptListEl.innerHTML = PRAYER_LIST.map(p => {
      const at = t[p.id];
      const isNext = nx.id === p.id && nx.today;
      return '<div style="display:flex;align-items:center;gap:9px;border-radius:16px;padding:10px 12px;' +
        'background:' + (isNext ? '#fff6df' : '#fff') + ';border:2px solid ' + (isNext ? '#ffc23c' : '#eadfc6') + '">' +
        '<span style="font-size:17px">' + p.icon + '</span>' +
        '<span style="flex:1;font-weight:700;color:#2e3a59;font-size:15px">' + p.name + '</span>' +
        (isNext ? '<span style="background:#ffc23c;color:#2e3a59;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700">الجاية</span>' : '') +
        '<span style="font-weight:700;color:#1f5136;font-size:15px">' + fmtCairo(at) + '</span>' +
        '</div>';
    }).join('');
  };

  const openTimes = () => { closeAllSheets(ptEl); ptEl.style.display = 'flex'; renderTimes(); if (!ptTimer) ptTimer = setInterval(renderTimes, 20000); };
  const closeTimes = () => { ptEl.style.display = 'none'; if (ptTimer) { clearInterval(ptTimer); ptTimer = null; } };

  /* ---- تنبيه وقت الصلاة: إشارة + اختيار (توضّى الأول / ادخل صلّي) ---- */
  const prayPrompt = document.createElement('div');
  prayPrompt.setAttribute('data-role', 'prayprompt');
  prayPrompt.style.cssText = 'position:absolute;left:10px;right:10px;bottom:84px;z-index:65;display:none;' +
    'flex-direction:column;gap:8px;background:#fff;border-radius:22px;padding:12px;direction:rtl;' +
    'box-shadow:0 12px 34px rgba(0,0,0,.32);border:3px solid #ffc23c';
  prayPrompt.innerHTML = '<div data-role="pptext" style="font-weight:700;color:#2e3a59;font-size:15px;line-height:1.5;text-align:center"></div>' +
    '<div style="display:flex;gap:7px">' +
    '<button data-act="pp-wudu" style="flex:1;border:0;border-radius:16px;padding:11px 6px;font-weight:700;background:#9fd0e8;color:#12303f;min-height:46px;font-family:inherit">💧 توضّى الأول</button>' +
    '<button data-act="pp-pray" style="flex:1;border:0;border-radius:16px;padding:11px 6px;font-weight:700;background:#ffc23c;color:#2e3a59;min-height:46px;font-family:inherit">🕌 ادخل صلّي</button>' +
    '<button data-act="pp-later" style="border:0;border-radius:16px;padding:11px 8px;font-weight:700;background:#eef2f6;color:#2e3a59;min-height:46px;font-family:inherit">بعدين</button>' +
    '</div>';
  ui.appendChild(prayPrompt);
  /* التنبيه ميغطّيش لوحة مفتوحة: نقفل أي شيت/أوفرلاي مفتوح قبل ما يظهر */
  const closeOpenOverlays = () => { closeAllSheets(null);
    try {
      for (const [, reg2] of SHEETS) {
        try { if (reg2.isOpen && reg2.isOpen()) reg2.close(); } catch (e) {}
      }
    } catch (e) {}
    try {
      ui.querySelectorAll('[data-role]').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        if (cs.position !== 'absolute' && cs.position !== 'fixed') return;
        const st = el.getAttribute('style') || '';
        if (!/inset:\s*0/.test(st) && !/inset: 0/.test(st)) return;
        if (el.getAttribute('data-role') === 'prayprompt') return;
        const btn = el.querySelector('[data-act$="-close"], [data-wd-close]');
        if (btn) { try { btn.click(); } catch (e) {} }
      });
    } catch (e) {}
  };
  const showPrayPrompt = (p, at) => {
    closeOpenOverlays();
    const el = prayPrompt.querySelector('[data-role="pptext"]');
    if (el) el.textContent = '🕌 وقت ' + p.name + ' دلوقتي (' + fmtCairo(at) + '). توضّى الأول ولا ادخل صلّي؟';
    prayPrompt.style.display = 'flex';
    /* كارت الصلاة كان بيغطى دايرة الحركة: نرفع الدايرة فوقه ونرجعها مكانها لما يقفل */
    try { if (fpPad) fpPad.style.bottom = (84 + Math.round(prayPrompt.offsetHeight) + 12) + 'px'; } catch (_) {}
    try { tone(880, .22, 'sine', .12); tone(1174, .3, 'sine', .1, .18); } catch (e) {}
    if (p && p.id && p.id !== 'sunrise') {
      try { stopVoice(); } catch (e) {}
      setTimeout(() => { try { playVoice('salat_' + p.id); } catch (e) {} }, 500);
    }
  };
  if (typeof window !== 'undefined') window.__prayPrompt = showPrayPrompt;
  /* أي لوحة بتتفتح: الشريط العلوي يختفي، ولما تتقفل يرجع */
  let _sheetCands = null, _sheetCandsAt = 0, _sheetTimer = 0;
  const sheetWatcher = () => {
    try {
      const nowMs = Date.now();
      if (!_sheetCands || nowMs - _sheetCandsAt > 2000) {
        _sheetCandsAt = nowMs;
        _sheetCands = [...ui.querySelectorAll('[data-role]')].filter(el => {
          const role = el.getAttribute('data-role');
          if (role === 'hint' || role === 'toast' || role === 'prayprompt' ||
              role === 'roomfade' || role === 'celebrate') return false;
          const st = el.getAttribute('style') || '';
          return /inset:\s*0/.test(st);
        });
      }
      let open = false;
      for (const el of _sheetCands) {
        if (el.style.display && el.style.display !== 'none') { open = true; break; }
      }
      const roomOpen = /(^|\s)(pr|fr|sr)-open(\s|$)/.test(ui.className || '');
      ui.classList.toggle('sheet-open', open || roomOpen);
    } catch (e) {}
  };
  const sheetWatcherSoon = () => {
    if (_sheetTimer) return;
    _sheetTimer = setTimeout(() => { _sheetTimer = 0; sheetWatcher(); }, 90);
  };
  try {
    new MutationObserver(sheetWatcherSoon).observe(ui, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
    setInterval(sheetWatcher, 900);
  } catch (e) {}
  const checkPray = () => {
    try {
      const sv = getSave(); sv.praySeen = sv.praySeen || {};
      const city = ptCity(); const now = new Date(); const t = timesCairo(city); const day = cairoDayKey(now);
      for (const p of PRAYER_LIST) {
        if (p.id === 'sunrise') continue; /* الشروق مش صلاة، ومفيش كارت ليه */
        const at = t[p.id]; if (!at) continue;
        const diff = now - at;
        if (diff < 0 || diff > 20 * 60000) continue;
        if (sv.praySeen[p.id] === day) continue;
        sv.praySeen[p.id] = day; putSave(sv);
        showPrayPrompt(p, at);
        return;
      }
    } catch (e) {}
  };
  setInterval(checkPray, 45000);
  setTimeout(checkPray, 7000);
  const hidePrayPrompt = () => { prayPrompt.style.display = 'none'; try { if (fpPad) fpPad.style.bottom = '92px'; } catch (_) {} };
  prayPrompt.querySelector('[data-act="pp-wudu"]').onclick = () => { hidePrayPrompt(); try { prayerRoom.open('wudu'); } catch (e) {} };
  prayPrompt.querySelector('[data-act="pp-pray"]').onclick = () => { hidePrayPrompt(); goRoom('prayer', true); setTimeout(() => { try { prayerRoom.open('prayer'); } catch (e) {} }, 500); };
  prayPrompt.querySelector('[data-act="pp-later"]').onclick = hidePrayPrompt;
  ui.querySelector('[data-act="prayertimes"]').onclick = openTimes;
  ui.querySelector('[data-act="closeprayer"]').onclick = closeTimes;
  ui.querySelector('[data-act="adhan"]').onclick = () => { playVoice('adhan'); };
  ui.querySelector('[data-act="closemap"]').onclick = () => { mapEl.style.display = 'none'; };
  mapEl.addEventListener('pointerdown', (e) => { if (e.target === mapEl) mapEl.style.display = 'none'; });
  /* ---- من عين الطفل (منظور الشخص الأول) ---- */
  const eyeBtn = ui.querySelector('[data-act="eye"]');
  const fpPad = ui.querySelector('[data-role="joy"]');
  const hintEl = ui.querySelector('[data-role="hint"]');
  function setFP(on) {
    fp.on = !!on;
    eyeBtn.textContent = fp.on ? '🏰 البيت' : '👁️ العين';
    fpPad.style.display = fp.on ? 'block' : 'none';
    /* لوحة الباب كانت بتقعد فوق الدايرة بالظبط (نص اسم الباب بيوسّعها لليسار)
       فبتاكل اللمسة وزرار «لقدام» ما يشتغلش. في وضع عين يوسف نرفعها فوق. */
    try {
      fpPad.style.zIndex = fp.on ? '95' : '8';   // الدايرة فوق أي لوحة واجهة في وضع عين يوسف
      ui.classList.toggle('fp-on', fp.on); /* لوحة الباب صغيرة تحت، من غير ما تتمدد على الشاشة */
    } catch (e) {}
    camera.fov = baseFov(); camera.near = .05; camera.updateProjectionMatrix(); // من غير تمديد عدسة في عين الطفل
    kid.visible = !fp.on;
    hintEl.textContent = fp.on
      ? 'إنت يوسف · امشِ بالدايرة ودوس على الحاجات حواليك'
      : 'بليّة: بيتي · دوس على أوضة… أو على أي حاجة جوّه ✨';
    try { hintEl.style.display = ''; } catch (e) {}
    if (fp.on) {
      state.tween = null;
      /* رجل يوسف على الأرض الحقيقية للأوضة من أول لحظة (كان بيدخل بعُلو غلط فينزل/يطلع) */
      try {
        const _g = groundY(kid.position.x, kid.position.z, kid.position.y) + modelFootOff;
        /* بس لو الأرضية معقولة وقريبة: كانت بترجع -0.69 لما groundY تقرا الأرض اللى برّه البيت */
        if (isFinite(_g) && _g > 0 && Math.abs(_g - kid.position.y) < .3) kid.position.y = _g;
      } catch (e) {}
      const _r = ROOMS.find(r => r.id === state.room) || ROOMS[0];
      const look = new THREE.Vector3(...(_r.fpLook || _r.look));
      fp.yaw = Math.atan2(look.x - kid.position.x, look.z - kid.position.z) + Math.PI;
      if (_r.fpYaw !== undefined) fp.yaw = _r.fpYaw;   // زاوية دخول مخصوصة للأوضة (المطبخ: بوشّه على الأرض الفاضية)
      fp.pitch = THREE.MathUtils.clamp(_r.fpPitch !== undefined ? _r.fpPitch : -.06, -.38, .30); // الميل المصمم لتحت يفضل زي ما هو
      /* العين على مكانها من أول فريم: مفيش قفزة كاميرا من بعيد */
      const _floor0 = groundY(kid.position.x, kid.position.z, kid.position.y);
      fp.eyeY = Math.max(kid.position.y + 1.32, (isFinite(_floor0) ? _floor0 : kid.position.y) + 1.68);
      fp.doorSuppressUntil = performance.now() + 900;
      camera.position.set(kid.position.x, fp.eyeY, kid.position.z);
      camera.lookAt(kid.position.x - Math.sin(fp.yaw) * Math.cos(fp.pitch),
        fp.eyeY + Math.sin(fp.pitch),
        kid.position.z - Math.cos(fp.yaw) * Math.cos(fp.pitch));
      /* لو يوسف مش قادر يتحرك في أى اتجاه (محصور بين عفش/باب)، ندوّر له على أول اتجاه فاضي.
         لو فيه أى اتجاه متاح، بنسيب زاوية الكاميرا اللى متصممة للأوضة زى ما هى. */
      try {
        const canGo = (x, z) => {
          for (let a = 0; a < 8; a++) {
            const th = a * Math.PI / 4;
            if (!blockedAt(x + Math.cos(th) * .5, z + Math.sin(th) * .5, kid.position.y)) return true;
          }
          return false;
        };
        if (!canGo(kid.position.x, kid.position.z)) {
          const yawFor = (th) => Math.atan2(-Math.cos(th), -Math.sin(th));
          let ok = false;
          for (let r = .3; r <= 3.0 && !ok; r += .3) {
            for (let a = 0; a < 12 && !ok; a++) {
              const th = a * Math.PI / 6;
              const nx = kid.position.x + Math.cos(th) * r, nz = kid.position.z + Math.sin(th) * r;
              if (blockedAt(nx, nz, kid.position.y)) continue;
              kid.position.x = nx; kid.position.z = nz; fp.yaw = yawFor(th); ok = true;
            }
          }
        }
      } catch (e) {}
    } else {
      if (typeof joyReset === 'function') joyReset();   // الدايرة ترجع للنص لما نخرج من عين يوسف
      goRoom(state.room, true);
    }
  }
  eyeBtn.onclick = () => setFP(!fp.on);
  // دايرة التحكم (Joystick): اسحبها لقدام/ورا/يمين/شمال، والسرعة حسب قوة السحب
  const joyKnob = fpPad.querySelector('[data-role="joyknob"]');
  let joyPointer = null;
  function joySet(e) {
    const r = fpPad.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 16;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    const dead = 7, mag = Math.min(1, len / max);
    const curved = mag < dead / max ? 0 : Math.pow((mag - dead / max) / (1 - dead / max), 1.35);
    fp.joyT.x = len ? dx / len * curved : 0;
    fp.joyT.y = len ? -dy / len * curved : 0; // لفوق = لقدام، وحساسية ناعمة في الأول
    joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  function joyReset() {
    joyPointer = null; fp.joyT.x = 0; fp.joyT.y = 0;
    /* تصفير فوري كمان: التنعيم كان بيخلي يوسف يكمل مشي لحد نص ثانية بعد رفع الصباع */
    fp.joy.x = 0; fp.joy.y = 0;
    joyKnob.style.transform = 'translate(0px,0px)';
  }
  fpPad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    if (joyPointer !== null) return; /* صباع تاني ما يخطفش التحكم */
    joyPointer = e.pointerId;
    try { fpPad.setPointerCapture(e.pointerId); } catch (_) {}
    kidPath = []; joySet(e);
  });
  fpPad.addEventListener('pointermove', (e) => {
    if (joyPointer === e.pointerId) { e.preventDefault(); joySet(e); }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    fpPad.addEventListener(ev, (e) => { if (joyPointer === e.pointerId) joyReset(); });
  /* شبكة أمان للدايرة: لو اللمسة خلصت برّه الدايرة (أو الـcapture ضاع على موبايل)،
     الدايرة لازم ترجع للنص والحركة تقف — مفيش مشي بيكمل بعد ما الصباع يتشال. */
  for (const ev of ['pointerup', 'pointercancel'])
    window.addEventListener(ev, (e) => { if (joyPointer === e.pointerId) joyReset(); }, true);
  /* أمان: لو الصفحة فقدت التركيز أو اتخفت والصباع لسه ماسك، الدايرة ترجع للنص
     والولد يقف — بدل ما يفضل ماشي لوحده بعد ما الطفل يشيل إيده. */
  const joyReleaseAll = () => { if (joyPointer !== null || fp.joyT.x || fp.joyT.y) joyReset(); };
  /* قاعدة الستائر: أى شيت مفتوح (ui.sheet-open) = الدايرة تختفى،
     كارت صغير من تحت (كارت الصلاة) = الدايرة تطلع فوقه. */
  const syncPadOverlay = () => {
    try {
      if (!fpPad) return;
      if (!fp.on) { fpPad.style.visibility=''; fpPad.style.opacity=''; fpPad.style.pointerEvents=''; return; }
      /* بنشوف الشيتات بنفسها (مش كلاس ui) — الكلاس بيفضل ملزوق بعد ما الشيت يقفل */
      const SHEET_ROLES = ['shop','family','math','games','album','act','sadaqah','prayer','map','hub','whoplay','more','placeact'];
      let bigOpen = false;
      for (const rl of SHEET_ROLES) {
        const el = ui.querySelector('[data-role="' + rl + '"]');
        if (!el) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const rr = el.getBoundingClientRect();
        if (rr.height > 40 && rr.width > 40) { bigOpen = true; break; }
      }
      if (bigOpen) {
        fpPad.style.visibility = 'hidden'; fpPad.style.opacity = '0'; fpPad.style.pointerEvents = 'none'; joyReset(); return;
      }
      const Hh = window.innerHeight || 1;
      let lift = 92;
      const pp = ui.querySelector('[data-role="prayprompt"]');
      if (pp && getComputedStyle(pp).display !== 'none') {
        const r = pp.getBoundingClientRect();
        if (r.height > 40) lift = Math.max(lift, Math.round(Hh - r.top + 12));
      }
      fpPad.style.visibility = ''; fpPad.style.opacity = ''; fpPad.style.pointerEvents = '';
      fpPad.style.bottom = lift + 'px';
    } catch (_) {}
  };
  setInterval(syncPadOverlay, 350);
  window.addEventListener('blur', joyReleaseAll);
  window.addEventListener('pagehide', joyReleaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) joyReleaseAll(); });
  window.addEventListener('keydown', (e) => {
    const map = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', w: 'f', s: 'b', a: 'l', d: 'r' };
    if (map[e.key]) { fp.keys[map[e.key]] = true; kidPath = []; }
  });
  window.addEventListener('keyup', (e) => {
    const map = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', w: 'f', s: 'b', a: 'l', d: 'r' };
    if (map[e.key]) fp.keys[map[e.key]] = false;
  });
  /* لو النافذة فقدت التركيز والأسهم مضغوطة، بتفضل مضغوطة للأبد — نصفّرها */
  const clearKeys = () => { fp.keys = {}; };
  window.addEventListener('blur', clearKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearKeys(); });
  function groundYRaw(x, z, curY) {
    if (curY > 3 && z > 6.9 && z < 8.95 &&
        ((x > -10.05 && x < -6.75) || (x > -6.1 && x < -3.4) || (x > 6.75 && x < 10.05)))
      return 4.48;                                                // بلكونات الأوض
    if (curY < .9 && x > 8.55 && x < 10.9 && z > -4.3 && z < 3.3) return .24; // غسيل تحت السلّم (ما يخطفش النازل من السلّم)
    if (x > 9.05 && x < 10.85 && z > -5.7 && z < 6.1) {        // السلّم الداخلي (مش من باب الغسيل)
      const slope = .2 + THREE.MathUtils.clamp((5.6 - z) / 11.0, 0, 1) * 4.22;
      /* اللي واقف على أرضية العلوي (أوض أنس/ليان فوق السلّم) ما يقعش في بير السلّم،
         واللي على السلّم نفسه يكمل على المنحدر طالع/نازل */
      if (curY > 3.4 && Math.abs(curY - slope) > .8) return 4.42;
      return slope;
    }
    if (curY > 3.5 && x > 2.1 && x < 3.6 && z >= 6.7 && z < 6.95) // عتبة باب الصلاة للتراس
      return 4.42 + THREE.MathUtils.clamp((z - 6.7) / .25, 0, 1) * .96;
    if (curY > 4.2 && Math.abs(x) < 3.55 && z >= 6.9 && z < 10.25) return 5.38; // تراس الدور الأول (خشب ٥٫٣٨) — من الباب (٦٫٩٥) لحد الدرابزين (١٠٫١)
    /* ملاحظة: قاعدة المنحدر القديمة (٤٫٤٢→٥٫٣٨ على z ٦٫٨٥–٨٫٧) كانت بتسيب يوسف متر تحت أرضية
       التراس الخشبية الحقيقية، وأى وقوف على z ٨٫١٥ كان بيوقعّه لـ٠٫٣. اتشالت — الأرضية مستوية ٥٫٣٨. */
    if (Math.abs(x) < 10.95 && Math.abs(z) < 6.95) return curY > 3 ? 4.42 : .2;
    if (Math.abs(x) < 2.3 && z >= 6.95 && z < 11.2)             // درج المدخل (منحدر)
      return .25 - THREE.MathUtils.clamp((z - 8.4) / 2.6, 0, 1) * .95;
    if (Math.abs(x) < 3.4 && z >= 6.95 && z < 9.9) return .25;  // رواق المدخل
    if (x > 9.45 && x < 22.95 && z > 9.05 && z < 19.95) return -.3; // سطح حمام السباحة
    return -.7;
  }
  const DEV_CENTERS = [[72,0],[72,48],[118,0],[118,48],[164,0],[164,48],[210,0],[210,48]];
  const devCenterOf = (x, z) => x > 40 ? DEV_CENTERS.reduce((a,c)=>((x-c[0])**2+(z-c[1])**2 < (x-a[0])**2+(z-a[1])**2 ? c : a)) : null;
  const groundY = (x, z, curY) => devCenterOf(x, z) ? .1 : groundYRaw(x / SX, z / SZ, curY / SY) * SY;
  /* ---- التصادم الحقيقي: حيطان وأثاث ودرابزين (انزلاق ناعم، مش عَدّي من جوّه) ---- */
  const COLLIDERS = [];
  const C = (x1, z1, x2, z2, y0 = 0, y1 = 1.7) => COLLIDERS.push({ x1, z1, x2, z2, y0, y1 });
  // الحيطان الخارجية (باب المدخل مفتوح في النص بس)
  C(-11.3, 6.72, -1.08, 7.28, 0, 4.4); C(1.08, 6.72, 11.3, 7.28, 0, 4.4);
  C(-11.3, 6.72, -9.15, 7.28, 4.4, 8.4); C(-7.65, 6.72, -5.35, 7.28, 4.4, 8.4);
  C(-4.15, 6.72, 2.15, 7.28, 4.4, 8.4); C(3.55, 6.72, 7.65, 7.28, 4.4, 8.4); // واجهة العلوي مع فتحة باب التراس
  C(9.15, 6.72, 11.3, 7.28, 4.4, 8.4);
  C(-11.3, -7.28, 11.3, -6.72, 0, 8.4);                       // الضهر
  C(-11.28, -7.3, -10.72, 7.3, 0, 8.4); C(10.72, -7.3, 11.28, 7.3, 0, 8.4); // الجوانب
  // حيطان داخلية علوية مع فتحات أبواب عند z=4 (و z=-4 بين الحمام والمكتب)
  const part = (x, gaps) => {
    let segs = [[-6.75, 6.75]];
    for (const [a, b] of gaps) {
      const out = [];
      for (const [s0, s1] of segs) {
        if (a > s0) out.push([s0, a]);
        if (b < s1) out.push([b, s1]);
      }
      segs = out;
    }
    for (const [a, b] of segs) if (b - a > .05) C(x - .17, a, x + .17, b, 4.4, 8.4);
  };
  part(-4, [[3.35, 4.65]]); part(.5, [[-4.65, -3.35], [3.35, 4.65]]); part(5.2, [[3.35, 4.65]]);
  part(-7.5, [[3.35, 4.65]]);
  // حيطان أفقية: ضيوف/لعب وحمام/حمام تاني مع فتحات أبواب
  C(5.2, .83, 6.05, 1.17, 4.4, 8.4); C(7.35, .83, 10.85, 1.17, 4.4, 8.4);
  C(-4.15, 2.63, -1.65, 2.97, 4.4, 8.4); C(-.35, 2.63, .65, 2.97, 4.4, 8.4);
  C(.35, 2.03, 2.2, 2.37, 4.4, 8.4); C(3.5, 2.03, 5.35, 2.37, 4.4, 8.4); // حيطة أوضة الصلاة
  C(4.62, 4.55, 5.28, 6.75, 4.4, 7.2); C(.5, 5.35, 1.35, 6.55, 4.4, 6.2); C(1.9, 6.25, 3.8, 6.78, 4.4, 7.4);
  // حيطة الغسيل تحت السلّم مع باب
  C(8.83, -4.35, 9.17, -1.25, 0, 3.4); C(8.83, 1.25, 9.17, 3.35, 0, 3.4);
  // درابزين البلكونات (واجهة وجوانب) — يقدر يمشي فيها ومايقعش
  for (const [bx, bw] of [[-8.4, 3.2], [-4.75, 2.55], [8.4, 3.2]]) {
    C(bx - bw / 2, 8.68, bx + bw / 2, 8.95, 4.4, 5.75);
    C(bx - bw / 2 - .12, 7.0, bx - bw / 2 + .16, 8.9, 4.4, 5.75);
    C(bx + bw / 2 - .16, 7.0, bx + bw / 2 + .12, 8.9, 4.4, 5.75);
    C(bx - bw / 2 + .3, 8.0, bx - bw / 2 + 1.15, 8.7, 4.4, 5.55); // كرسي البلكونة (على قد الكرسي)
  }
  C(8.85, -6.05, 10.85, -5.72, 4.4, 8.4);                    // حاجز آخر السلّم: مفيش مشي لفراغ أخضر
  // أعمدة الفاصل الأرضي + درابزين السلّم الداخلي (الدخول من تحت، الخروج من فوق)
  C(-1.52, -3.72, -.88, -3.08, 0, 4.2); C(-1.52, 3.08, -.88, 3.72, 0, 4.2);
  C(8.7, -4.75, 9.0, -.15, 0, 8.4); C(8.7, 1.35, 9.0, 5.95, 0, 8.4); // درابزين السلّم مع فتحة باب الغسيل
  // أثاث الأرضي
  C(-11.1, -.75, -9.95, 1.55);                                // مدفأة
  C(-6.28, -1.58, -4.92, 2.38);                               // كنبة القعدة
  C(-9.65, .35, -8.15, 1.85); C(-8.35, -3.05, -6.85, -1.55);  // كراسي
  C(-8.08, -.62, -6.92, 1.42, 0, 1.0);                        // ترابيزة قهوة
  C(-10.7, .6, -8.3, 3.1);                                    // بيانو
  C(-10.45, -6.78, -3.35, -5.92, 0, 3.7);                     // مكتبات القعدة
  C(-1.07, -3.38, 3.07, -.62);                                // سفرة وكراسيها (بعد النقلة)
  C(.85, -6.75, 3.55, -5.65);                                 // وحدة تلفزيون
  C(3.95, -6.78, 10.8, -5.72, 0, 3.9);                        // دواليب المطبخ
  C(9.4, -5.25, 10.9, -3.85, 0, 2.8);                         // تلاجة
  C(5.12, -4.12, 8.88, -2.68, 0, 1.5);                        // جزيرة المطبخ
  for (const lx of [5.9, 7.0, 8.1]) C(lx - .34, -2.59, lx + .34, -1.91, 0, 1.1); // كراسي الجزيرة
  for (const [lx, lz] of [[-4.35, 2.1], [-4.35, -1.5]]) C(lx - .3, lz - .3, lx + .3, lz + .3, 0, 2.1); // لمبات أرضية
  // أثاث العلوي (y من 4.4)
  const U = (x1, z1, x2, z2, y1 = 6.2) => C(x1, z1, x2, z2, 4.4, y1);
  U(-10.35, -2.15, -7.95, .95);                               // سرير يوسف
  U(-10.72, 1.22, -9.98, 1.88); U(-10.72, -3.08, -9.98, -2.42);
  U(-7.88, -6.78, -4.52, -5.78, 7.7);                         // دولاب يوسف
  U(-7.5, 5.3, -5.7, 6.35);                                   // مكتب يوسف (بعيد عن الباب)
  U(-10.78, 3.6, -10.12, 6.2, 7.3);                           // مكتبة يوسف
  U(-10.6, 2.3, -9.1, 4.0);                                   // خيمة لعب (بعيد عن باب البلكونة)
  U(-6.05, -5.65, -4.55, -4.15);                              // كرسي يوسف
  U(-4.18, -5.35, -1.02, -3.45);                              // بانيو
  U(-3.42, -6.78, -.08, -5.72);                               // أحواض الحمام
  U(-3.98, 4.85, -2.12, 6.42, 7.2);                           // دش زجاجي
  U(-3.88, .22, -3.02, 1.18);                                 // تواليت
  U(.52, -6.78, 4.58, -5.92, 7.9);                            // مكتبات المكتب
  U(4.62, -5.28, 5.28, -1.52, 7.9);
  U(1.95, -.15, 3.75, 1.25);                                  // مكتب
  U(2.4, 5.4, 3.3, 6.0, 5.6);                                 // كرسي المصحف في أوضة الصلاة
  U(5.72, -5.88, 7.68, -2.72);                                // سرير الضيوف
  U(5.2, -5.82, 5.92, -5.18); U(7.2, -5.82, 7.9, -5.18);
  U(5.3, -4.68, 6.26, -1.92, 7.5);                            // دولاب الضيوف
  U(5.32, -1.72, 6.58, .30);                                  // كنبة الضيوف
  U(6.48, -1.42, 7.62, .28, 5.5);                             // ترابيزة الضيوف
  U(5.42, 5.02, 6.78, 6.38);                                  // كرسي الضيوف
  U(9.05, 5.25, 10.05, 6.85);                                 // تلفزيون الضيوف
  U(5.22, -3.0, 6.55, -2.15, 5.6);                            // صندوق لعب
  U(-6.85, -5.05, -4.65, -2.05);                              // سرير ماما وبابا
  U(-5.45, -1.45, -3.65, -.75, 5.6);                          // تسريحة
  U(5.55, 2.95, 7.15, 4.15, 5.6);                             // ترابيزة لعب وكراسيها
  U(8.0, 4.55, 9.85, 6.15, 5.6);                              // مكعبات اللعب
  U(-.95, 5.75, .65, 6.75);                                   // حوض الحمام التاني
  U(-3.9, 3.2, -3.0, 3.85);                                    // تواليت الحمام التاني
  C(9.35, -3.2, 10.75, -.65, 0, 1.7);                         // غسالة ومجفف
  C(-11.15, 2.73, -3.65, 3.07, 0, 4.4); C(-2.35, 2.73, -1.05, 3.07, 0, 4.4);
  C(-1.35, 2.93, 1.55, 3.27, 0, 4.4); C(2.85, 2.93, 5.35, 3.27, 0, 4.4);
  C(-7.5, 3.9, -4.7, 6.0); C(-4.7, 4.75, -1.7, 6.35); C(-3.15, 5.35, -.95, 6.45);
  C(-.15, 4.0, 2.15, 5.8); C(3.0, 4.85, 4.85, 6.15); C(3.8, 5.75, 5.7, 6.75);
  C(9.95, 2.1, 10.7, 3.0, 0, 1.2);                           // سلة غسيل (بعيد عن الباب)
  C(9.9, 1.05, 10.65, 2.05, 0, 1.2);                         // ترابيزة جانبية
  // التراس: درابزينات مقفولة من كل الجهات (الدخول من باب الصلاة بس)
  C(-3.58, 9.98, 3.58, 10.28, 5.3, 6.6);
  C(-3.58, 6.95, -3.28, 10.2, 5.3, 6.6);
  C(3.28, 6.95, 3.58, 10.2, 5.3, 6.6);
  // أثاث التراس
  C(-3.25, 8.48, -.55, 9.72, 5.3, 6.6); C(-2.88, 7.45, -.92, 8.52, 5.3, 6.1);
  C(-.05, 8.5, 1.25, 9.8, 5.3, 6.6);
  // حمام السباحة: المياه نفسها والكراسي والشمسية والحاجز الزجاجي
  C(11.6, 11.4, 20.8, 17.6, -1.2, .7); // المية بس: مفيش مشي جوّه حمام السباحة — والحرف الحجرى حوالين المية بيتنمشى عليه
  C(12.35, 9.28, 18.75, 10.62, -.4, 1.0);
  C(15.95, 9.28, 16.75, 10.05, -.4, 2.4);
  C(9.85, 9.02, 22.55, 9.32, -.4, 1.1);
  // الجنينة: سور وبوابة (فتحة في النص) ونافورة ومرجيحة وبرجولة وشجر ولمبات وأحواض ورد
  C(-19.2, 25.75, -2.15, 26.25, -.7, 1.6); C(2.15, 25.75, 19.2, 26.25, -.7, 1.6);
  C(-19.25, -12.2, -18.75, 26.2, -.7, 1.6);
  C(18.75, -12.2, 19.25, 4.2, -.7, 1.6);
  C(-19.2, -12.25, 19.2, -11.75, -.7, 1.6);
  C(18.95, 5.4, 19.45, 24.6, -.7, .35);                       // حد حمام السباحة الحجري
  C(-11.55, 15.45, -7.45, 19.55, -.7, 1.2);                   // نافورة
  C(-15.45, 18.9, -11.55, 22.1, -.7, 1.6);                    // مرجيحة
  C(-17.0, -.6, -12.0, 3.6, -.7, 1.6);                        // برجولة الجنينة
  for (const [tx, tz] of [[-15,18],[-16.5,6],[-14.5,-6],[-8,-11],[7,-11],[15,-7],[18.4,7.5],
      [-16,24],[13.5,-11],[-13,11],[-12.6,14.5],[11.2,1.2]])
    C(tx - .42, tz - .42, tx + .42, tz + .42, -.7, 3.2);
  for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) {
    const lx = sd * 2.1, lz = 12.5 + i * 3.4;
    C(lx - .3, lz - .3, lx + .3, lz + .3, -.7, 1.4);          // لمبات الممر
  }
  for (const fx of [-9.5, -6.5, -3.6, 3.6, 6.5, 9.5])
    C(fx - 1.3, 7.88, fx + 1.3, 8.82, -.7, .75);              // أحواض ورد الواجهة
  C(-3.05, 9.25, -2.35, 9.95, -.7, 4.6); C(2.35, 9.25, 3.05, 9.95, -.7, 4.6); // أعمدة الرواق

  for (const b of COLLIDERS) { b.x1 *= SX; b.x2 *= SX; b.z1 *= SZ; b.z2 *= SZ; b.y0 *= SY; b.y1 *= SY; }
  const doors = anim.doors || [];
  if (typeof clearDoorways === 'function') { try { clearDoorways(); } catch (e) { (window.__baytiDebug ? console.warn : function(){})('doorways', e && e.message); } }
  let nearDoor = null;
  const doorPrompt = ui.querySelector('[data-role="doorprompt"]');
  const doorLabel = ui.querySelector('[data-role="doorlabel"]');
  const setDoor = (door, open) => { if (door) door.open = !!open; };
  ui.querySelector('[data-act="dooropen"]').onclick = () => setDoor(nearDoor, true);
  ui.querySelector('[data-act="doorclose"]').onclick = () => setDoor(nearDoor, false);
  const PLAYER_R = .42; // مسافة أمان من الحيطان والدرابزين (جولة 14)
  // صناديق تصادم الكاميرا: الحياطين + الموبيليا (تتبني مرة واحدة بعد تحميل الموديلات)
  let camBoxes = null;
  function buildCamBoxes() {
    const out = [];
    for (const b of COLLIDERS) out.push([b.x1, b.y0, b.z1, b.x2, b.y1, b.z2]);
    for (const d of doors) if (d.box) out.push([d.box[0], d.box[4], d.box[1], d.box[2], d.box[5], d.box[3]]);
    world.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (bb.max.y - bb.min.y < .45) return;              // سجاد وأرضيات مش عوائق
      // القطع المدمجة (أوضة كاملة) كبيرة جدًا ومغطّاة بحوائط COLLIDERS — ما نضيفهاش
      if (bb.max.x - bb.min.x > 3.5 || bb.max.z - bb.min.z > 3.5) return;
      out.push([bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z]);
    });
    camBoxes = out;
    return out.length;
  }
  // ارتفاع بطن السلّم فوق أي نقطة (السلّم نفسه بيغطي الغسيل تحته)
  const stairSoffitY = z => (z < 5.65 && z > -4.55) ? .2 + ((5.6 - z) / .72 + 1) * .28 : Infinity;
  /* أي حيطة بتعدّي على باب بنشيل منها قد الباب بالظبط، عشان الطفل يقدر يطلع
     وينزل من الأوض. الباب نفسه هو اللي بيمنع لما يبقى مقفول. */
  function clearDoorways() {
    let fixed = 0;
    for (const d of (anim.doors || doors)) {   // anim.doors بيكبر بعد البناء المؤجّل
      if (!d.box) continue;
      const PAD = .22;   // الباب نفسه ضيّق، فبنوسّع الفتحة شوية عشان الطفل يعدّي
      let [x1, z1, x2, z2, y0, y1] = d.box;
      x1 -= PAD; x2 += PAD; z1 -= PAD; z2 += PAD;
      const keep = [];
      for (const b of COLLIDERS) {
        const ox = Math.min(b.x2, x2) - Math.max(b.x1, x1);
        const oz = Math.min(b.z2, z2) - Math.max(b.z1, z1);
        const oy = Math.min(b.y1, y1) - Math.max(b.y0, y0);
        if (ox <= 0 || oz <= 0 || oy <= 0) { keep.push(b); continue; }
        fixed++;
        if ((b.x2 - b.x1) >= (b.z2 - b.z1)) {
          if (b.x1 < x1 - .01) keep.push({ ...b, x2: x1 });
          if (b.x2 > x2 + .01) keep.push({ ...b, x1: x2 });
        } else {
          if (b.z1 < z1 - .01) keep.push({ ...b, z2: z1 });
          if (b.z2 > z2 + .01) keep.push({ ...b, z1: z2 });
        }
      }
      COLLIDERS.length = 0; COLLIDERS.push(...keep);
    }
    /* ممر قدام كل باب: عفش واقف فى طريق الدخول (تسريحة/سرير لازق فى الباب)
       كان بيقفل العبور المستقيم. بنقصّ من كولايدر العفش بس قد ممر
       عرضه ١٫١ وطوله ٢٫٤ على الناحيتين — الحيطة (عالية) ما بتتلمسش. */
    for (const d of (anim.doors || doors)) {
      if (!d.box || !d.pos) continue;
      const [bx1, bz1, bx2, bz2] = d.box;
      const crossX = (bx2 - bx1) < (bz2 - bz1); /* المحور الرفيع هو محور العبور */
      const cx = d.pos[0], cz = d.pos[2], cy = d.pos[1];
      const rx1 = crossX ? cx - 2.4 : cx - .55, rx2 = crossX ? cx + 2.4 : cx + .55;
      const rz1 = crossX ? cz - .55 : cz - 2.4, rz2 = crossX ? cz + .55 : cz + 2.4;
      const keep = [];
      for (const b of COLLIDERS) {
        const hit = b.x2 > rx1 && b.x1 < rx2 && b.z2 > rz1 && b.z1 < rz2 &&
          (b.y1 - b.y0) < 3.2 && b.y1 > cy + .3 && b.y0 < cy + 1.6;
        if (!hit) { keep.push(b); continue; }
        if (b.x1 < rx1 - .01) keep.push({ ...b, x2: rx1 });
        if (b.x2 > rx2 + .01) keep.push({ ...b, x1: rx2 });
        const mx1 = Math.max(b.x1, rx1), mx2 = Math.min(b.x2, rx2);
        if (b.z1 < rz1 - .01) keep.push({ ...b, x1: mx1, x2: mx2, z2: rz1 });
        if (b.z2 > rz2 + .01) keep.push({ ...b, x1: mx1, x2: mx2, z1: rz2 });
      }
      COLLIDERS.length = 0; COLLIDERS.push(...keep);
    }
    if (typeof window !== 'undefined') window.__doorwaysFixed = fixed;
  }
  function collides(x, z, feetY) {
    const headY = feetY + 1.32;
    // ممنوع الدخول تحت السلّم لو السقف أوطى من طول الطفل (كانت الكاميرا بتخش في درجات السلّم)
    // الطفل على الأرض (مش طالع السلّم) وسقف السلّم أوطى من طوله = ممنوع
    if (x > 8.85 * SX && x < 10.82 * SX && feetY < .6 * SY) {
      const clr = stairSoffitY(z / SZ) * SY - feetY;
      if (clr > .45 && clr < 1.75) return true;
    }
    for (const b of COLLIDERS) {
      if (b.y1 <= feetY + .28 || b.y0 >= headY - .08) continue;
      const cx = Math.max(b.x1, Math.min(x, b.x2));
      const cz = Math.max(b.z1, Math.min(z, b.z2));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < PLAYER_R * PLAYER_R) return true;
    }
    for (const d of doors) { // الباب المقفول يمنع، المفتوح يعدي
      if (d.open || !d.box) continue;
      const [x1, z1, x2, z2, y0, y1] = d.box;
      if (y1 <= feetY + .28 || y0 >= headY - .08) continue;
      const cx = Math.max(x1, Math.min(x, x2)), cz = Math.max(z1, Math.min(z, z2));
      if ((x - cx) ** 2 + (z - cz) ** 2 < PLAYER_R * PLAYER_R) return true;
    }
    return false;
  }
  /* نفس شرط moveWithCollision بالظبط — عشان أي فحص «فاضي ولا لأ» يتفق مع الحركة الحقيقية */
  function blockedAt(x, z, y) {
    const gy = groundY(x, z, y);
    if (gy - y > .62) return true;
    return collides(x, z, Math.max(gy, y - .4));
  }
  // حركة بمحورين منفصلين + خطوات صغيرة = انزلاق ناعم على الحيطة من غير اختراق
  function moveWithCollision(dx, dz) {
    const dist = Math.hypot(dx, dz);
    if (!dist) return;
    const steps = Math.max(1, Math.ceil(dist / .07));
    const sx = dx / steps, sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      for (const [mx, mz] of [[sx, 0], [0, sz]]) {
        if (!mx && !mz) continue;
        const dc = devCenterOf(kid.position.x, kid.position.z);
        const nx = dc ? THREE.MathUtils.clamp(kid.position.x + mx, dc[0] - 15, dc[0] + 15)
                      : THREE.MathUtils.clamp(kid.position.x + mx, -18.6 * SX, 22.7 * SX);
        const nz = dc ? THREE.MathUtils.clamp(kid.position.z + mz, dc[1] - 13, dc[1] + 14)
                      : THREE.MathUtils.clamp(kid.position.z + mz, -11.5 * SZ, 27.6 * SZ);
        const gy = groundY(nx, nz, kid.position.y);
        if (gy - kid.position.y > .62) continue;              // ما يطلعش حيطة/سطح فجأة
        if (gy < -.1 && kid.position.y > .3) continue;        // ما يخرجش من أرضية الأوضة وينزل تحت الأرض
        if (collides(nx, nz, Math.max(gy, kid.position.y - .4))) continue;
        kid.position.x = nx; kid.position.z = nz;
      }
      // الأرض تحت رجليه: يطلع السلالم بنعومة وينزل من غير ما يقع فجأة
      // قناة السلّم (جولة 14): فوق أرضية الغسيل، يوسف يفضل في نص السلّم
      // بعيد عن الدرابزين والحيطة الشرقية فالكاميرا ما تدخلش فيهم
      if (kid.position.y > .9 * SY && kid.position.x > 8.85 * SX &&
          kid.position.x < 10.85 * SX && kid.position.z > -5.7 * SZ && kid.position.z < 6.1 * SZ)
        kid.position.x = THREE.MathUtils.clamp(kid.position.x, 9.32 * SX, 10.38 * SX);
      if (footFixRoom !== state.room) { footFix = measureFootFix(); footFixRoom = state.room; }
      /* على السلالم السطح بيتغيّر مع كل درجة، فبنستخدم أرضية groundY نفسها
         (هي اللي بتحسب المنحدر) + فرق رجل الموديل، مش تصحيح الأوضة. */
      const onStairs = kid.position.x > 8.85 * SX && kid.position.x < 10.85 * SX &&
                       kid.position.z > -5.7 * SZ && kid.position.z < 6.1 * SZ && kid.position.y < 5.3 * SY;
      const gRaw = groundY(kid.position.x, kid.position.z, kid.position.y);
      let gy = gRaw + (onStairs ? modelFootOff : footFix);
      if (gy < gRaw - .45) gy = gRaw;   // شبكة أمان: مفيش نزول تحت الأرض
      /* لو هو واقف فوق أرضية دور، ممنوع ينزل تحت الصفر (كان بيغرق فى المطبخ) */
      if (kid.position.y > .3 && gy < .1) gy = kid.position.y;
      kid.position.y += (gy - kid.position.y) * .55;
      if (Math.abs(gy - kid.position.y) < .015) kid.position.y = gy;
    }
  }
  /* ---- ما يعلقش جوّه عفش ----
     يوسف كان بيوقف جوّه الطربيزة والغسّالة والمكتب وجوّه باب مقفول في أوض معينة،
     وساعتها moveWithCollision بترفض أي حركة (لأن كل مكان حواليه متصادم) فيقف مكانه
     ومايقدرش يتحرك ولا خطوة في وضع «عين يوسف». */
  function freeSpot(x, z, y, maxR = 2.4) {
    if (!collides(x, z, y)) return { x, z };
    /* لازم المكان الجديد ما يبقاش ملزوق في حاجة: نتأكد إن فيه على الأقل اتجاهين فاضيين حواليه */
    const roomy = (cx, cz) => {
      let n = 0;
      for (let a = 0; a < 4; a++) {
        const th = a * Math.PI / 2;
        if (!collides(cx + Math.cos(th) * .55, cz + Math.sin(th) * .55, y)) n++;
      }
      return n;
    };
    for (let r = .18; r <= maxR; r += .18) {
      for (let a = 0; a < 16; a++) {
        const th = a * Math.PI / 8;
        const nx = x + Math.cos(th) * r, nz = z + Math.sin(th) * r;
        if (collides(nx, nz, y)) continue;
        if (Math.abs(groundY(nx, nz, y) - y) > .75) continue;   // ما ننقلهوش دور تاني
        if (roomy(nx, nz) < 2) continue;
        return { x: nx, z: nz };
      }
    }
    return { x, z };
  }
  function unstickKid() {
    if (!collides(kid.position.x, kid.position.z, kid.position.y)) return false;
    const p = freeSpot(kid.position.x, kid.position.z, kid.position.y);
    if (p.x === kid.position.x && p.z === kid.position.z) return false;
    kid.position.x = p.x; kid.position.z = p.z;
    return true;
  }
  /* المشي الموجّه: المسار للدور التاني كان ٢٦ نقطة وياخد ٢٥ ثانية والكاميرا بتوصل
     قبل يوسف بكتير — فبنخلي المشي يخلص في حدود ٧ ثواني مهما طال المسار. */
  function walkSpeedFor(path) {
    let len = 0;
    for (let i = 1; i < path.length; i++) len += path[i].distanceTo(path[i - 1]);
    return THREE.MathUtils.clamp(len / 3.5, 6.5, 18);
  }
  /* ---- نهار / ليل ---- */
  let nightMix = 0; // 0 نهار .. 1 ليل (بيتحرك بنعومة)
  let dayNightDirty = true;
  let qualityLevel = qualityMode === 'fast' ? 2 : 0; // سريع: تأثيرات واقفة من الأول
  function markDayNightDirty() { dayNightDirty = true; }
  function setNight(on, animate = true) {
    state.night = !!on;
    nightBtn.textContent = state.night ? '☀️ نهار' : '🌙 ليل';
    if (!animate) nightMix = state.night ? 1 : 0;
  }
  const cDay = new THREE.Color(CONFIG.skyDay), cNight = new THREE.Color(CONFIG.skyNight);
  const cSunDay = new THREE.Color(CONFIG.sunDay), cSunNight = new THREE.Color(0x8fb0e0);
  function applyDayNight() {
    const n = nightMix;
    scene.background.copy(cDay).lerp(cNight, n);
    scene.fog.color.copy(scene.background);
    sun.intensity = 3.2 * (1 - n) + .12;
    sun.color.copy(cSunDay).lerp(cSunNight, n);
    hemi.intensity = 1.18 - n * .68; // جولة 14: ممرات وسلّم أفتح
    fill.intensity = .5 - n * .35;
    moonLight.intensity = n * .85; moonLight.visible = n > .05;
    poolLight.intensity = n * 42;
    M.water.emissiveIntensity = .16 + n * .55;
    if (M.poolWater) M.poolWater.emissiveIntensity = .2 + n * .8;
    if (anim.poolGlow) anim.poolGlow.material.emissiveIntensity = .25 + n * 2.6;
    M.lampGlow.emissiveIntensity = .55 + n * 2.4;
    // ميزانية إضاءة: على الموبايل بالنهار مفيش إضاءات نقطية (الشمس والسماء
    // بيكفّوا)، وبالليل واحدة بس في الأوضة الحالية — دي كانت تكلفة كبيرة.
    let lit = false;
    const wantPoint = !isMobile || n > .08 || state.room === 'stairs'; // بئر السلّم منوّر دايمًا
    roomLights.forEach(l => {
      const mine = wantPoint && !lit && qualityLevel < 3 &&
        l.userData.rooms.includes(state.room);
      l.visible = mine;
      if (mine) { lit = true; l.intensity = (l.userData.base || 30) * (.55 + n * .9); }
    });
    poolLight.visible = n > .08 &&
      ['outside', 'garden', 'pool', 'terrace', 'roof', 'balcony', 'parentsBalcony'].includes(state.room);
    (anim.fireLights || []).forEach(l => {
      l.visible = state.room === 'living' && (!isMobile || n > .08); });
    if (anim.stars) anim.stars.material.opacity = n * .95;
    if (anim.sunBall) anim.sunBall.visible = n < .6;
    if (anim.moonBall) anim.moonBall.visible = n > .35;
    renderer.toneMappingExposure = 1.32 - n * .32;
  }
  /* ---- المقاس والأداء التكيفي ---- */
  let lastW = 0, lastH = 0;
  function baseFov() {
    if (roomFov) return roomFov;   // عدسة الأوضة المفتوحة (تأطير بس)
    const a = camera.aspect || .5;
    return a < .55 ? 78 : a < .85 ? 70 : 62; // بورتريه الموبايل محتاج زاوية أوسع
  }
  function resize(force = false) {
    const w = Math.max(50, container.clientWidth || window.innerWidth || 360);
    const h = Math.max(50, container.clientHeight || window.innerHeight || 640);
    if (!force && w === lastW && h === lastH) return; // ما نعيدش التهيئة على الفاضي
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = THREE.MathUtils.clamp(w / h, .3, 3.2);
    camera.fov = baseFov();
    camera.updateProjectionMatrix();
    /* لو المقاس اتغيّر (تدوير الموبايل): نعيد تأطير «البيت من برّه» على المقاس الجديد */
    try {
      if (state.room === 'outside' && !fp.on && !state.tween && !camAnim) {
        const r0 = ROOMS.find(r => r.id === 'outside');
        if (r0) { syncCamFromPreset(r0); applyCam(); }
      }
    } catch (e) {}
    try { const cr = ROOMS.find(r => r.id === state.room);
      if (cr && cr.kidLand && !fp.on) { const pp = (w > h * 1.15) ? cr.kidLand : cr.kid;
        kidTarget.set(pp[0], pp[1], pp[2]); } } catch (e) {}
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(container);
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 60));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  /* ================= مستويات الجودة التلقائية =================
     الهدف مش رقم مكتوب في الكود: اللعبة بتقرا معدل تحديث الشاشة نفسها
     (٦٠ على شاشة ٦٠، ١٢٠ على شاشة ١٢٠ — السقف ١٢٠) وتستهدفه.
     المستوى 0 = شكل الوضع الحالي بالظبط (الأجهزة القوية ما تشوفش أي فرق).
     المستويات 1..4 بينزلوا بالدقة والظلال والتفاصيل ومدى الرؤية لو الجهاز
     ما لحقش، والرجوع لفوق بطيء وبعد استقرار طويل عشان ما يرفرفش.
     أضعف جهاز: لو حتى آخر مستوى مش قادر، بنقفل على أنسب معدل ثابت
     (٣٠ على شاشة ٦٠، ٦٠ على شاشة ١٢٠) بدل ما الصورة تتقطع. */
  const TIER_PR_MUL = [1, .92, .82, .74, .64];
  const TIER_FX = [0, 0, 1, 2, 3];
  const TIER_SHADOW = [2, 2, 1, 0, 0];
  const TIER_FAR = [190, 175, 155, 135, 118];
  const TIER_FOG = [[85, 175], [80, 160], [70, 142], [62, 124], [54, 108]];
  const presetFx = () => (qualityMode === 'fast' ? 2 : 0);
  let tier = 0, shadowsReady = false;
  const displayTarget = () => Math.min(displayHz, 120);
  let targetFps = fpsParam > 0 ? fpsParam : displayTarget();
  let locked = false, lockUntil = 0, lockBackoff = 1, probeUntil = 0;
  /* متابعة معدل الشاشة أول ٤ ثواني: لو ظهر فريم أسرع من القياس الأول،
     يبقى الشاشة أعلى. بنرفع الهدف بس — ما ننزّلوش. */
  const hzSamples = []; let hzDone = false, lastHzCheck = 0;
  let fpsAcc = 0, fpsN = 0, fpsTime = 0, goodWindows = 0, badWindows = 0, adaptWarmup = 1.2;
  function setPixelRatio2(v) {
    pixelRatio = THREE.MathUtils.clamp(v, PR_HARD, maxPixelRatio);
    renderer.setPixelRatio(pixelRatio); resize(true);
  }
  function storedTier() {
    let t = 0;
    try { t = parseInt(localStorage.getItem('bayty-tier') || '0', 10) || 0; } catch (e) {}
    return THREE.MathUtils.clamp(t, 0, 4);
  }
  function applyTier(t, save) {
    tier = THREE.MathUtils.clamp(Math.round(t) || 0, 0, 4);
    if (save) { try { localStorage.setItem('bayty-tier', String(tier)); } catch (e) {} }
    qualityLevel = Math.max(presetFx(), TIER_FX[tier]);
    setPixelRatio2(PR_BY_MODE[qualityMode].start * TIER_PR_MUL[tier]);
    const sh = shadowsReady ? TIER_SHADOW[tier] : 0;
    const allow = shadowsOn && sh > 0;
    if (sun.castShadow !== allow) sun.castShadow = allow;
    renderer.shadowMap.enabled = allow;
    if (allow) {
      const size = sh === 2 ? (qualityMode === 'high' ? 1024 : 512) : 512;
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      }
      renderer.shadowMap.needsUpdate = true;
    }
    const far = TIER_FAR[tier];
    if (Math.abs(camera.far - far) > .5) { camera.far = far; camera.updateProjectionMatrix(); }
    if (scene.fog) { scene.fog.near = TIER_FOG[tier][0]; scene.fog.far = TIER_FOG[tier][1]; }
    markDayNightDirty();
    if (typeof window !== 'undefined') { window.__tier = tier; window.__qualityLevel = qualityLevel; }
  }
  function applyQualityMode(mode) {
    qualityMode = mode;
    try { localStorage.setItem('bayty-quality', mode); } catch (e) {}
    try { localStorage.removeItem('bayty-tier'); } catch (e) {}
    maxPixelRatio = Math.min(window.devicePixelRatio || 1, PR_BY_MODE[mode].cap);
    renderer.toneMapping = mode === 'fast' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    scene.traverse(o => { if (o.isMesh && o.material) o.material.needsUpdate = true; });
    qualityBtn.textContent = QLABEL[mode];
    applyTier(0, false);
    toast(mode === 'fast' ? '⚡ وضع سريع' : mode === 'balanced' ? '⚖️ وضع متوازن' : '✨ وضع عالي');
  }
  /* أقرب معدل ثابت ممكن: قواسم معدل الشاشة (١٢٠ → ٦٠ → ٤٠ → ٣٠) */
  function stableRate(avg) {
    const d = displayTarget();
    const cands = [d];
    for (const k of [2, 3, 4]) { const v = Math.round(d / k); if (v >= 24 && cands.indexOf(v) < 0) cands.push(v); }
    cands.push(30);
    const ok = cands.filter(v => v >= 24 && v <= avg * .92 && v < targetFps + 1).sort((a, b) => b - a);
    return ok[0] || 0;
  }
  function lockTo(r) {
    if (!r) return;
    targetFps = r; locked = true;
    lockUntil = elapsed + 20 * lockBackoff;
    lockBackoff = Math.min(lockBackoff * 1.5, 6);
    if (typeof window !== 'undefined') { window.__lockRate = r; window.__lockCount = (window.__lockCount || 0) + 1; }
  }
  function adaptQuality(dt) {
    if (adaptWarmup > 0) { adaptWarmup -= dt; return; }
    fpsAcc += dt; fpsN++; fpsTime += dt;
    if (fpsTime < 1) return;                       // نافذة قياس: ثانية
    const avg = fpsN / Math.max(fpsAcc, .001);
    fpsAcc = 0; fpsN = 0; fpsTime = 0;
    const tgt = targetFps || displayTarget();
    if (locked) {
      if (elapsed >= lockUntil) {                  // نجرب نفك القفل ونشوف
        locked = false; targetFps = displayTarget(); probeUntil = elapsed + 3;
        if (typeof window !== 'undefined') window.__unlockCount = (window.__unlockCount || 0) + 1;
        return;
      }
      if (avg >= tgt * .95) { if (++goodWindows >= 10 && tier > 0) { goodWindows = 0; applyTier(tier - 1, true); } }
      else goodWindows = 0;
      return;
    }
    if (elapsed < probeUntil) {                    // لسه بنجرب بعد فك القفل
      if (avg < tgt * .7) lockTo(stableRate(avg));
      return;
    }
    if (avg < tgt * .88) {
      goodWindows = 0; badWindows++;
      if (badWindows >= 2) {
        badWindows = 0;
        if (tier < 4) applyTier(tier + (avg < tgt * .6 ? 2 : 1), true);
        else if (avg < tgt * .75) lockTo(stableRate(avg));
      }
    } else if (avg > tgt * .97) {
      badWindows = 0;
      if (++goodWindows >= 8) { goodWindows = 0; if (tier > 0) applyTier(tier - 1, true); }
    } else { goodWindows = 0; }
  }
  applyTier(storedTier(), false);
  /* ---- حلقة الرسم والحركة ---- */
  const clock = new THREE.Clock();
  const roomFadeEl = ui.querySelector('[data-role="roomfade"]');
  let elapsed = 0, frameNo = 0, lastRenderAt = 0, fpsEma = 0, shownDoor = null;
  /* متجهات جاهزة بتتكرر كل فريم — بدل ما نعمل كائنات جديدة ترميها الذاكرة */
  const _tv1 = new THREE.Vector3(), _tv2 = new THREE.Vector3(),
        _tv3 = new THREE.Vector3(), _tv4 = new THREE.Vector3(),
        _tvF = new THREE.Vector3(), _tvS = new THREE.Vector3(), _tvP = new THREE.Vector3();
  let _fadeShown = -1, _rigDt = 0;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { try { clock.getDelta(); } catch (e) {} } // رجوع من الخلفية من غير قفزة
  });
  /* أول إطارين بيترسموا بالبدائل الإجرائية، وبعدهم نبدأ تحميل الموديلات
     في الخلفية — البيت بيبقى قابل للعب قبلها. */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (typeof window !== 'undefined') { window.__housePlayable = true; MK('playable'); }
    /* [أداء] القص من أول فريم: قبل كده كان بيتطبّق بعد ما كل الأوض تتبنى،
       فالمشهد برّه كان بيرسم أوض البيت كلها (المقيس: ١٣٣٥ رسمة). */
    try { applyCulling(state.room || 'outside'); } catch (e) {}
    /* لبس يوسف المحفوظ */
    try { applyOutfit(); } catch (e) {}
    /* الصورة الثابتة بتفضل ظاهرة لحد أول إطار حقيقي، وبعدها البيت بيدخل مكانها بهدوء */
    try {
      container.style.opacity = '1';
      const stillEl = document.getElementById('still');
      if (stillEl) setTimeout(() => { stillEl.style.transition = 'opacity .35s ease'; stillEl.style.opacity = '0';
        setTimeout(() => { stillEl.style.display = 'none'; }, 420); }, 120);
    } catch (e) {}
    /* كليبات العيلة الأول، وبعدها الموديلات — عشان الشخصيات تتركّب بعظامها صح */
    /* ماما وأهل البيت يبدأوا ينزلوا فورًا بالتوازي مع كليبات الحركة
       (قبل كده كانوا مستنيين ~1.9 ميجا كليبات، وده اللي كان بيخلي البيت
       يبان من غير عيلة دقيقة كاملة على 4G بطيء). */
    try { startDeferredLoads(); } catch (e) {}
    loadRigData()
      .catch(() => false)
      .then((ok) => { if (typeof window !== 'undefined') window.__famRig = !!ok; })
      .then(() => { try { attachPendingRigs(); } catch (e) {} });
    try { mergeStatic(world, anim, kid, groups); } catch (e) {}
    /* الأوض بتتبني في وقت الفراغ، والأوضة اللي الطفل فيها بتبنى الأول.
       قبل كده كانت أوضة كل فريم، فالفريمات كانت بتقع ~٤٦ ثانية على موبايل
       بطيء — ده كان التهنيج اللي محمود شافه. */
    const roomQueue = DEFERRED.slice();
    const finishRooms = () => {
      try { clearDoorways(); } catch (e) {}
      try { settleFurniture(world); } catch (e) {}
      try { mergeStatic(world, anim, kid, groups); } catch (e) {}
      try { applyCulling(state.room || 'outside'); } catch (e) {}
      if (typeof window !== 'undefined') { window.__roomsBuilt = true; MK('roomsBuilt'); }
    };
    const buildRoomNow = (nm) => {
      const i = roomQueue.findIndex(([n]) => n === nm);
      if (i < 0) return false;
      const [, fn] = roomQueue.splice(i, 1)[0];
      try { const g = fn(); if (g) { if (groups[nm]) world.remove(groups[nm]); groups[nm] = g; } } catch (e) {}
      /* [أداء] الأوضة اللى اتبنت حالاً تتقص على طول لو مش فى الكادر */
      try { applyCulling(state.room || 'outside'); } catch (e) {}
      /* كومبايل الشيدرز وقت الفراغ بدل لحظة دخول الأوضة — ده اللي كان بيخلي
         الطفل يشوف شاشة بيچ فاضية أول ما يدخل أوضة جديدة على الموبايل. */
      /* [أداء] الأوضة اللى اتبنت حالاً بس، مش المشهد كله: كومبايل المشهد كله
         لكل أوضة كان بيعمل نفس الشغل ٢٢ مرة (المقيس: ٧٠٠ مللى–١ ث لكل أوضة
         على معالج بطىء) — ودى من أسباب إن دخول play/guestRoom ياخد ٣.٥–٤.٥ ث. */
      try { renderer.compile(groups[nm] || scene, camera); } catch (e) {}
      return true;
    };
    if (typeof window !== 'undefined') window.__buildRoomNow = buildRoomNow;
    const idleStep = (deadline) => {
      if (!roomQueue.length) { finishRooms(); return; }
      if (state.room && state.room !== 'outside') buildRoomNow(state.room);
      else buildRoomNow('garden');
      if (roomQueue.length) buildRoomNow(roomQueue[0][0]);
      if (!roomQueue.length) { finishRooms(); return; }
      if (window.requestIdleCallback) window.requestIdleCallback(idleStep, { timeout: 700 });
      else setTimeout(idleStep, 90);
    };
    if (window.requestIdleCallback) window.requestIdleCallback(idleStep, { timeout: 700 });
    else setTimeout(idleStep, 90);
  }));
  // سقف الرسم = معدل تحديث الشاشة (مقروء من الـrAF، سقفه ١٢٠)
  function tick() {
    if (!state.running) return;
    requestAnimationFrame(tick);
    const nowMs = performance.now();
    const fpsCap = hzDone ? ((ui.classList.contains('sheet-open') && targetFps > 30) ? 30 : targetFps) : 0;
    if (fpsCap && nowMs - lastRenderAt < 1000 / fpsCap - 1) return;
    lastRenderAt = nowMs;
    const dtRaw = Math.min(clock.getDelta(), .25);
    if (!hzDone) {
      if (dtRaw > .002 && dtRaw < .2) hzSamples.push(dtRaw * 1000);
      if (hzSamples.length > 240) hzSamples.shift();
      if (elapsed > 4.5) hzDone = true;
      else if (hzSamples.length >= 16 && elapsed - lastHzCheck > .7) {
        lastHzCheck = elapsed;
        const h = hzFromSamples(hzSamples);
        if (h > displayHz) {
          displayHz = h;
          if (!fpsParam && !locked) targetFps = displayTarget();
          if (typeof window !== 'undefined') window.__displayHz = displayHz;
        }
      }
    }
    const dt = Math.min(dtRaw, .05);
    try { tickFamily(dtRaw); } catch (e) {}
    /* عظام العيلة: لو محدش منهم باين في الأوضة دي، نحدّث كل ٤ فريمات
       بزمن مضاعف — نفس الحركة لما يظهروا، وشغل أقل بكتير وهم مستخبيين */
    _rigDt += dtRaw;
    if (anim.family.some(f => f.g && f.g.visible) || (frameNo % 4) === 0) {
      try { tickRigs(_rigDt); } catch (e) {}
      _rigDt = 0;
    }
    elapsed += dt;
    if (dtRaw > 0) fpsEma = fpsEma ? fpsEma * .95 + (1 / dtRaw) * .05 : 1 / dtRaw;
    adaptQuality(dtRaw); // FPS فعلي من غير سقف
    // انتقال الكاميرا السينمائي (منحنى بيزيه)
    if (roomFadeEl) { // كتابة DOM عند التغيير بس، مش كل فريم
      const fo = state.tween ? Math.round(Math.sin(Math.min(1, state.tween.t) * Math.PI) * 92) : 0;
      if (fo !== _fadeShown) { _fadeShown = fo; roomFadeEl.style.opacity = String(fo / 100); }
    }
    if (state.tween && state.tween.follow && kidPath.length > 2) {
      /* الكاميرا تمشي مع يوسف لحد ما يقرب يوصل، بعدين تروح لمكان الأوضة —
         مش توصل قبله وتوري أوضة فاضية وهو لسه على السلّم */
      const off = _tv1.copy(camera.position).sub(kid.position);
      off.y = Math.max(off.y, 3.2);
      const want = _tv2.copy(kid.position).add(off.setLength(10.5));
      camera.position.lerp(want, Math.min(1, dtRaw * 2.2));
      cam.target.lerp(_tv3.copy(kid.position).add(_tv4.set(0, 1.1, 0)), Math.min(1, dtRaw * 3));
      camera.lookAt(cam.target);
      state.tween.from.pos.copy(camera.position);
      state.tween.from.look.copy(cam.target);
      const m2 = state.tween.from.pos.clone().add(state.tween.to.pos).multiplyScalar(.5);
      m2.y = Math.max(state.tween.mid.y, m2.y);
      state.tween.mid.copy(m2);
    } else if (state.tween) {
      const tw = state.tween;
      tw.t += dtRaw / tw.dur;
      const t = Math.min(1, tw.t);
      const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const a = _tv1.copy(tw.from.pos).lerp(tw.mid, e);
      const b = _tv2.copy(tw.mid).lerp(tw.to.pos, e);
      camera.position.copy(a.lerp(b, e));
      cam.target.copy(_tv3.copy(tw.from.look).lerp(tw.to.look, e));
      camera.lookAt(cam.target);
      if (t >= 1) { syncCamFromPreset(tw.room); state.tween = null; }
      camAnim = null;
    } else if (camAnim) {
      camAnim.t += dtRaw / camAnim.dur;
      const t = Math.min(1, camAnim.t);
      const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      camera.position.lerpVectors(camAnim.from, camAnim.to, e);
      cam.target.lerpVectors(camAnim.fromLook, camAnim.toLook, e);
      if (camAnim.fovTo && Math.abs(camera.fov - camAnim.fovTo) > .01) {
        camera.fov = camAnim.fovFrom + (camAnim.fovTo - camAnim.fovFrom) * e;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(cam.target);
      if (t >= 1) {
        const off = camAnim.to.clone().sub(camAnim.toLook);
        cam.target.copy(camAnim.toLook);
        cam.radius = off.length();
        cam.theta = Math.atan2(off.x, off.z);
        cam.phi = Math.acos(THREE.MathUtils.clamp(off.y / cam.radius, -1, 1));
        camHome.theta = cam.theta; camHome.phi = cam.phi; camHome.radius = cam.radius;
        camAnim = null;
      }
    }
    // نهار/ليل بنعومة
    const nightGoal = state.night ? 1 : 0;
    if (Math.abs(nightMix - nightGoal) > .001) {
      nightMix += Math.sign(nightGoal - nightMix) * dtRaw * .55;
      nightMix = THREE.MathUtils.clamp(nightMix, 0, 1);
    }
    if (dayNightDirty || Math.abs(nightMix - nightGoal) > .001) {
      applyDayNight(); dayNightDirty = false;
    }
    // مياه حمام السباحة بتتحرك (بس لو الجنينة باينة)
    if (anim.poolWater && groups.garden.visible && qualityLevel < 2 && (frameNo % 3 === 0)) {
      const pos = anim.poolWater.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        pos.setZ(i, Math.sin(x * 1.6 + elapsed * 2.2) * .035 + Math.cos(y * 2.1 + elapsed * 1.7) * .03);
      }
      pos.needsUpdate = true;
      if (M.poolWater && M.poolWater.map) M.poolWater.map.offset.set(elapsed * .012, elapsed * .008);
      if (anim.poolRing) { anim.poolRing.position.y = .1 + Math.sin(elapsed * 1.8) * .045; anim.poolRing.rotation.z = Math.sin(elapsed * 1.3) * .06; }
    }
    // نار المدفأة (بس لو القعدة باينة)
    if (groups.living.visible && (frameNo % 2) === 0) anim.flames.forEach((f, i) => {
      f.scale.y = 1 + Math.sin(elapsed * 9 + i * 1.7) * .28;
      f.scale.x = f.scale.z = 1 + Math.cos(elapsed * 7 + i) * .14;
    });
    if (groups.living.visible && (frameNo % 2) === 0) anim.fireLights.forEach(l => { if (l.visible) l.intensity = 13 + Math.sin(elapsed * 8.3) * 3.5 + nightMix * 8; });
    // دخان المدخنة وسحاب ومرجيحة ونافورة
    if (groups.sky.visible && qualityLevel < 2) anim.smoke.forEach((p, i) => {
      p.position.y += dt * .35; p.position.x += dt * .22;
      if (p.position.y > 17.5) { p.position.y = 13.6; p.position.x = -8.6; }
      p.material.opacity = .22 - i * .03;
    });
    if (groups.sky.visible && qualityLevel < 2) anim.clouds.forEach((c, i) => {
      c.position.x += dt * (0.35 + i * .05);
      if (c.position.x > 52) c.position.x = -52;
    });
    if (groups.garden.visible && anim.swing) anim.swing.rotation.x = Math.sin(elapsed * 1.5) * .34;
    if (groups.garden.visible && anim.swing2) anim.swing2.rotation.x = Math.sin(elapsed * 1.5 + 1.4) * .3;
    if (groups.garden.visible && anim.fountainJets) anim.fountainJets.forEach((j, i) => {
      j.scale.y = 1 + Math.sin(elapsed * 6 + i) * .12;
    });
    // يوسف بيمشي على مسار حقيقي: أرض وسلالم وبسطة
    if (flash.visible && performance.now() > flashUntil) {
      flash.material.opacity = Math.max(0, flash.material.opacity - dt * .5);
      if (flash.material.opacity <= 0) flash.visible = false;
    }
    // مشي يدوي في وضع عين الطفل: دايرة التحكم أو الأسهم، وكل خطوة بتصادم حقيقي
    // تنعيم دايرة التحكم: تسارع ووقوف ناعم بدل قفزات مفاجئة
    const joyEase = Math.min(1, dtRaw * 11);
    fp.joy.x += (fp.joyT.x - fp.joy.x) * joyEase;
    fp.joy.y += (fp.joyT.y - fp.joy.y) * joyEase;
    if (Math.hypot(fp.joy.x, fp.joy.y) < .012 && !joyPointer) { fp.joy.x = 0; fp.joy.y = 0; }
    const joyMag = Math.hypot(fp.joy.x, fp.joy.y);
    /* شبكة أمان: لو يوسف لقى نفسه جوّه عفش/باب، يطلع منه بدل ما يتجمّد مكانه */
    if (fp.on && (frameNo % 6) === 0) unstickKid();
    const keyF = (fp.keys.f ? 1 : 0) - (fp.keys.b ? 1 : 0);
    const keyS = (fp.keys.r ? 1 : 0) - (fp.keys.l ? 1 : 0);
    if (fp.on && (joyMag > .04 || keyF || keyS)) {
      bootQuiet = false;
      const fwdAmt = joyMag > .04 ? fp.joy.y : keyF;
      const sideAmt = joyMag > .04 ? fp.joy.x : keyS;
      const mag = Math.min(1, Math.hypot(fwdAmt, sideAmt));
      const sp = 6.0 * mag * Math.min(dtRaw, .1); // السرعة حسب قوة سحب الدايرة
      const fwd = _tvF.set(-Math.sin(fp.yaw), 0, -Math.cos(fp.yaw));
      const side = _tvS.set(-fwd.z, 0, fwd.x);
      const mv = fwd.multiplyScalar(fwdAmt).add(side.multiplyScalar(sideAmt));
      if (mv.lengthSq() > 0) {
        mv.normalize().multiplyScalar(sp);
        moveWithCollision(mv.x, mv.z);
      }
      kid.rotation.y = fp.yaw + Math.PI;
      /* حافة حمام السباحة: تنبيه لطيف بدل المشي جوّه المية */
      if (kid.position.x > 10.2 * SX && kid.position.x < 21.2 * SX &&
          kid.position.z > 10.4 * SZ && kid.position.z < 18.4 * SZ &&
          performance.now() > (fp.poolWarnAt || 0)) {
        fp.poolWarnAt = performance.now() + 7000;
        try { toast('المية للعوم مع حد كبير 🏊 امشِ على الحافة'); } catch (e) {}
      }
      kid.userData.armL.rotation.x = Math.sin(elapsed * 9) * .7 * mag;
      kid.userData.armR.rotation.x = -Math.sin(elapsed * 9) * .7 * mag;
    } else if (kidPath.length) {
      const target = kidPath[0];
      const toKid = _tvP.copy(target).sub(kid.position);
      const dist = toKid.length();
      if (dist < .12) { kidPath.shift(); kidStuckT = 0; kidDetour = 0; }
      else {
        const step = Math.min(dist, dtRaw * walkSpeed);
        const dirV = toKid.normalize().multiplyScalar(step);
        /* انزلاق على العفش والحيطان بدل العبور من جوّاهم */
        const tryMove = (mx, mz) => {
          if (Math.abs(mx) + Math.abs(mz) < .0001) return false;
          const nx = kid.position.x + mx, nz = kid.position.z + mz;
          const feet = Math.min(kid.position.y, target.y);
          if (collides(nx, nz, feet) && Math.abs(target.y - kid.position.y) < 1.2) return false;
          kid.position.x = nx; kid.position.z = nz;
          return true;
        };
        let moved = tryMove(dirV.x, dirV.z) || tryMove(dirV.x, 0) || tryMove(0, dirV.z);
        /* التفاف حوالين الركن بدل العبور من جوّاه: خطوة عمودية أكبر،
           ونفس الاتجاه يفضل ثابت لحد ما نوصل للنقطة عشان ما يرقصش */
        if ((!moved || (kidStuckT > .35 && dist > 1.0)) && !kidPass && Math.abs(target.y - kid.position.y) < 1.2) {
          const dl = Math.hypot(dirV.x, dirV.z) || 1;
          const px = -dirV.z / dl, pz = dirV.x / dl;   /* عمودي موحّد: خطوة الالتفاف صغيرة ثابتة مهما كانت سرعة الفريم */
          const ds = Math.max(.05, Math.min(.22, step * .9));
          const sides = kidDetour ? [kidDetour, -kidDetour] : [1, -1];
          for (const sd of sides) {
            if (tryMove(dirV.x + px * ds * sd, dirV.z + pz * ds * sd) ||
                tryMove(px * ds * sd, pz * ds * sd)) { moved = true; kidDetour = sd; break; }
          }
        }
        if (!moved && kidPass) { kid.position.x += dirV.x; kid.position.z += dirV.z; moved = true; }
        if (moved) kid.position.y += dirV.y;
        /* كشف الحشرة بالتقدم الفعلي — الانزلاق الميكروي ما يخدعناش */
        if (dist < kidBestDist - .05) { kidBestDist = dist; kidStuckT = 0; }
        else {
          kidStuckT += dtRaw;
          if (kidStuckT > 1.8 && !kidPass) { kidPass = true; kidStuckT = 0; }
        }
        if (dist < .12) { kidPass = false; kidBestDist = 1e9; kidDetour = 0; }
        // (النطّة البصرية في ارتفاع العين بس — ما بنزودهاش على مكان يوسف عشان ما يعومش)
        if (Math.abs(toKid.x) + Math.abs(toKid.z) > .01)
          kid.rotation.y = Math.atan2(toKid.x, toKid.z);
        kid.userData.armL.rotation.x = Math.sin(elapsed * 9) * .7;
        kid.userData.armR.rotation.x = -Math.sin(elapsed * 9) * .7;
      }
    } else if (!fp.on) {
      if (footFixRoom !== state.room) { footFix = measureFootFix(); footFixRoom = state.room; }
      /* على السلالم مفيش أرضية أوضة ثابتة: سطح الدرجة اللي تحته بيتقاس دلوقتي */
      const stX = kid.position.x, stZ = kid.position.z;
      const onStairNow = stX > 8.85 * SX && stX < 10.85 * SX &&
                         stZ > -5.7 * SZ && stZ < 6.1 * SZ && kid.position.y < 5.3 * SY;
      const standY = onStairNow ? (groundY(stX, stZ, kid.position.y) + modelFootOff)
        : (isFinite(floorAbs) ? (floorAbs + modelFootOff) : (kidTarget.y + footFix));
      kid.position.y = standY + Math.sin(elapsed * 2.1) * .010;   /* تمايل خفيف: ما يعوّمش الرجل */
      kid.userData.armL.rotation.x = Math.sin(elapsed * 2.1) * .12;
      kid.userData.armR.rotation.x = -2.5 + Math.sin(elapsed * 5.2) * .45; // بيلوّح
      const faceCam = Math.atan2(camera.position.x - kid.position.x, camera.position.z - kid.position.z);
      let dAng = faceCam - kid.rotation.y;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      kid.rotation.y += dAng * Math.min(1, dt * 3);
    }
    /* شبكة أمان أخيرة: مهما حصل، يوسف ما ينزلش تحت أرضية الأوضة بأكتر من نص متر.
       (كان بينزل متر تحت الأرض في المطبخ ويعلق.) */
    {
      const _gSafe = groundY(kid.position.x, kid.position.z, kid.position.y);
      if (isFinite(_gSafe) && _gSafe > 0 && kid.position.y < _gSafe - .5) kid.position.y = _gSafe;
    }
    // الأبواب: اختيار افتح/اقفل لما يقف قدام باب، وحركة ناعمة، وفتح تلقائي في المشي الموجّه
    nearDoor = null; let nearDist = 1.35;
    for (const d of doors) {
      const dist = Math.hypot(kid.position.x - d.pos[0], kid.position.z - d.pos[2]);
      if (dist < nearDist && Math.abs(kid.position.y - d.pos[1]) < 2.1) { nearDoor = d; nearDist = dist; }
      if (kidPath.length && dist < 3.4 && Math.abs(kid.position.y - d.pos[1]) < 2.1) d.open = true;
      /* قرار محمود: الباب ما بيمنعش ولا بيعطّل — مجرد حركة خفيفة + صوت هادى
         أول ما يوسف يعدّى من قدامه. مفيش أى تصادم ولا تغيير فى الحركة. */
      const nearDoorNow = dist < 1.9 && Math.abs(kid.position.y - d.pos[1]) < 2.1;
      if (nearDoorNow && !d.near) {
        d.passT = 0.55;
        try { if (!muted) tone(340, 0.07, 'triangle', 0.05); } catch (e) {}
      }
      d.near = nearDoorNow;
      if (d.passT > 0) d.passT = Math.max(0, d.passT - dtRaw);
      for (const { pv, open, closed } of d.pivots) {
        const target = d.open ? open : closed;
        /* اتجاه الاهتزازة مع اتجاه الفتح: الباب المفتوح بيتزحزح لبره مش لجوه
           (كان +0.18 ثابت فالباب المفتوح كان بيتقفل شوية كل مرة يوسف يعدّى). */
        const swingDir = open ? Math.sign(open) : 1;
        const swing = (d.passT > 0) ? Math.sin((1 - d.passT / 0.55) * Math.PI) * 0.18 * swingDir : 0;
        const goal = target + swing;
        if (Math.abs(goal - pv.rotation.y) > .001)
          pv.rotation.y += (goal - pv.rotation.y) * Math.min(1, dtRaw * 6);
      }
    }
    if (ui.classList.contains('sheet-open')) nearDoor = null;
    if (performance.now() < (fp.doorSuppressUntil || 0)) nearDoor = null;
    ui.classList.toggle('door-prompt-on', !!nearDoor);
    if (nearDoor !== shownDoor) { // تحديث DOM عند التغيير بس (كان كل فريم وبيهنّج)
      shownDoor = nearDoor;
      if (nearDoor) {
        doorLabel.textContent = '🚪 ' + nearDoor.label;
        doorPrompt.style.display = 'flex';
      } else doorPrompt.style.display = 'none';
    }
    // كاميرا عين الطفل: على مستوى نظر يوسف وبتمشي معاه
    if (fp.on) {
      // ارتفاع عين يوسف الحقيقي (عينه عند 1.69 فوق رجليه) — كانت 1.3 قريبة من الأرض
      // وتنعيم يتبع الدرجات بسلاسة (جولة 14) من غير قفزات فوق السلّم
      /* ارتفاع عين الطفل فوق أرضية الأوضة اللي هو واقف فيها (مش فوق مكانه هو،
         لأنه ساعات بينزل نص درجة تحت الأرض فيبان قصير) */
      const floorY = (typeof groundY === 'function' ? groundY(kid.position.x, kid.position.z, kid.position.y) : kid.position.y);
      const eyeTarget = Math.max(kid.position.y + 1.32, (isFinite(floorY) ? floorY : kid.position.y) + 1.68) +
        (kidPath.length ? Math.abs(Math.sin(elapsed * 9)) * .025 : 0);
      if (!fp.eyeY || Math.abs(eyeTarget - fp.eyeY) > 1.1) fp.eyeY = eyeTarget;
      fp.eyeY += (eyeTarget - fp.eyeY) * Math.min(1, dtRaw * 10);
      /* الكاميرا في عين يوسف نفسه (مش ورا ظهره) — عشان ما تدخلش جوه حيطة ولا باب */
      let back = 0;
      const bx = kid.position.x + Math.sin(fp.yaw) * back;
      const bz = kid.position.z + Math.cos(fp.yaw) * back;
      if (collides(bx, bz, kid.position.y)) back = 0; // ما نرجعش جوّه حيطة وراه
      // الكاميرا ما تدخلش في بطن السلّم: قصّ العين تحت السقف المحلي
      let eyeY = fp.eyeY;
      if (kid.position.x > 8.85 * SX && kid.position.x < 10.82 * SX) {
        const cl = stairSoffitY(kid.position.z / SZ) * SY - .12;
        if (cl > kid.position.y + .55 && eyeY > cl) eyeY = cl;
      }
      let cx = kid.position.x + Math.sin(fp.yaw) * back;
      let cz = kid.position.z + Math.cos(fp.yaw) * back;
      // تصادم الكاميرا: ما تعديش جوه حيطة ولا موبيليا ولا عمود نور
      if (!camBoxes && loadedModels.size) buildCamBoxes();
      if (!camBoxes) { try { buildCamBoxes(); } catch (e) {} }
      if (camBoxes) {
        const pad = .18, hy = eyeY;
        for (let it = 0; it < 6; it++) {
          let moved = false;
          for (const b of camBoxes) {
            if (!(cx > b[0] - pad && cx < b[3] + pad && cz > b[2] - pad && cz < b[5] + pad &&
                  hy > b[1] - pad && hy < b[4] + pad)) continue;
            /* اطلع من أقرب وش للصندوق بس — قبل كده كانت الكاميرا بتتنقل
               لنص طول الحيطة الطويلة فتعدّي الناحية التانية */
            const dl = cx - (b[0] - pad), dr = (b[3] + pad) - cx;
            const dn = cz - (b[2] - pad), df = (b[5] + pad) - cz;
            const m = Math.min(dl, dr, dn, df);
            if (m === dl) cx = b[0] - pad - .01;
            else if (m === dr) cx = b[3] + pad + .01;
            else if (m === dn) cz = b[2] - pad - .01;
            else cz = b[5] + pad + .01;
            moved = true;
          }
          if (!moved) break;
        }
      }
      // حد أدنى للارتفاع: الكاميرا ما تنزلش للأرض أبدًا
      if (eyeY < kid.position.y + 1.25) eyeY = kid.position.y + 1.25;
      camera.position.set(cx, eyeY, cz);
      const dir = _tv3.set(-Math.sin(fp.yaw) * Math.cos(fp.pitch),
        Math.sin(fp.pitch), -Math.cos(fp.yaw) * Math.cos(fp.pitch));
      camera.lookAt(_tv4.copy(camera.position).add(dir));
      if (kidPath.length) { // بص ناحية المشي
        const t = kidPath[0];
        const want = Math.atan2(-(t.x - kid.position.x), -(t.z - kid.position.z));
        let d = want - fp.yaw;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        fp.yaw += d * Math.min(1, dt * 2.2);
      }
    }
    kid.userData.bird.position.y = 1.62 + Math.sin(elapsed * 3.4) * .045;
    kid.userData.bird.rotation.y = Math.sin(elapsed * 1.3) * .5;
    // حركات التفاعلات (باب تلاجة، نطّة عنصر، اهتزاز غسالة...)
    if (anim.tweens && anim.tweens.length) {
      for (let i = anim.tweens.length - 1; i >= 0; i--) {
        const tw = anim.tweens[i];
        tw.t += dtRaw / tw.dur;
        const k = Math.min(1, tw.t);
        tw.fn(k * k * (3 - 2 * k));
        if (k >= 1) { anim.tweens.splice(i, 1); if (tw.done) tw.done(); }
      }
    }
    // تلفزيون شغال: ألوان بتتغير، ودش شغال: مياه نازلة
    if ((frameNo % 6) === 0) for (const it of anim.tvScreens || [])
      if (it.on && it.screen) it.screen.material.emissive.setHSL((elapsed * .12) % 1, .75, .55);
    for (const it of anim.showerRain || []) {
      if (!it.on || !it.rain) continue;
      const pos = it.rain.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dtRaw * 3.4;
        if (y < 0) y = 2.1;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
    // العيلة حية: تمايل خفيف وترميش وتلويح
    for (const f of anim.family) {
      if (!f.g.visible) continue;
      f.g.position.y = f.baseY + Math.sin(elapsed * 2 + f.phase) * .02;
      if (f.g.userData.isModel) continue;   // الموديلات الحقيقية: مفيش تلويح ولا ترميش
      f.g.rotation.z = Math.sin(elapsed * 1.6 + f.phase) * .035;
      f.g.userData.armR.rotation.x = -2.4 + Math.sin(elapsed * 4 + f.phase) * .4;
      const blink = (elapsed + f.phase) % 3.4 < .12 ? .12 : 1;
      (f.g.userData.eyes || []).forEach(e => e.scale.y = blink);
    }
    if (!kid.userData.isModel) {
      const kidBlink = elapsed % 3.1 < .12 ? .12 : 1;
      (kid.userData.eyes || []).forEach(e => e.scale.y = kidBlink);
    }
    // فراشات الجنينة (بس لو الجنينة باينة والجودة تسمح)
    for (const b of (groups.garden.visible ? (anim.butterflies || []) : [])) {
      const t = elapsed * .45 + b.phase;
      b.g.position.set(b.cx + Math.sin(t) * 2.6, 1.5 + Math.sin(elapsed * 2.2 + b.phase) * .45,
        b.cz + Math.cos(t * .8) * 2.2);
      b.g.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * .8) * .8);
      const flap = Math.sin(elapsed * 18 + b.phase) * .85;
      b.wl.rotation.z = flap; b.wr.rotation.z = -flap;
    }
    // في وضع عين الطفل: إخفاء الأوض البعيدة حسب أقرب أوضة ليوسف
    if (fp.on && (frameNo % 30) === 0) {
      let best = state.room, bestD = 1e9;
      for (const r of ROOMS) {
        const d = Math.hypot(r.kid[0] - kid.position.x, r.kid[2] - kid.position.z) +
          Math.abs(r.kid[1] - kid.position.y) * 2;
        if (d < bestD) { bestD = d; best = r.id; }
      }
      if (best !== state.room) {
        state.room = best; applyCulling(best);
        markVisited(best); paintBackBtn();
        try { birdRoomSay(); } catch (e) {}
      }
    }
    if (frameNo === 0) MK('frame0');
    if ((frameNo++ % 120) === 0 && sun.castShadow && qualityLevel < 2) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  // بداية: من برّه، أو حسب باراميترات الرابط (?room=kitchen&night=1) للمعاينة
  const params = new URLSearchParams(location.search);
  const startRoom = params.get('room') || opts.room || 'outside';
  goRoom(startRoom, false);
  /* أوضة البداية ماتتسجلش زيارة: الأوضة تتحسب لما الطفل يدخلها بنفسه بس (٢٥-١٢) */
  if (params.get('open') === 'prayer') prayerRoom.open('prayer');
  if (params.get('night') === '1' || opts.night) setNight(true, false);
  if (params.get('fp') === '1' || opts.fp) setFP(true);
  applyDayNight(); applyCam();
  /* شيدرز البركة: أول دخول كان بيعمل long task ~١٦١٠ مللى (getProgramInfoLog ١١٥١ مللى).
     بنسخّنها وقت الخمول بعد ما المشهد يستقر، مش لحظة ما الطفل يدخل. */
  const warmPoolShaders = () => { try { renderer.compile(groups.pool || scene, camera); } catch (e) {} };
  /* وبعدها كل الأوض واحدة واحدة وقت الخمول — عشان كومبايل الشيدرز ما يقعش لحظة دخول
     الطفل لأوضة (play كان ١٧٦٠ مللى paint على اللايف). */
  try {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => { warmPoolShaders(); }, { timeout: 8000 });
    } else setTimeout(() => { warmPoolShaders(); }, 3000);
  } catch (e) {}
  /* كومبايل باقى الأوض — مجزّأ: جروب واحد كل مرة، بفاصل ثانيتين على الأقل،
     وبس لو requestIdleCallback ساب ٥٠ مللى فاضية على الأقل، ومش بيتنفّذ والصفحة مخفية،
     وبيبدأ بعد ١٠ ثوانى من استقرار الطفل — عشان ما يقعش كتلة واحدة وسط اللعب. */
  let warmQueue = [], warmLastAt = 0;
  const warmStep = (dl) => {
    try {
      if (document.hidden) { setTimeout(warmNext, 1500); return; }
      if (!warmQueue.length) return;
      const now = performance.now();
      if (now - warmLastAt < 2000) { setTimeout(warmNext, Math.ceil(2000 - (now - warmLastAt))); return; }
      /* الأصل: ما نكومبايلش إلا لو فيه ٥٠ مللى فاضية. لكن أجهزة/مواقف كتير ما بتديش
         أكتر من ١٠ مللى خمول، فبعد ٣ ثوانى انتظار نرضى بـ٥ مللى عشان الطابور ما يقفش
         خالص — الفاصل ثانيتين بين كل جروب هو الضمان الحقيقى إن الشغل ما يقعش كتلة. */
      const need = (now - warmLastAt > 3000) ? 5 : 50;
      if (dl && typeof dl.timeRemaining === 'function' && dl.timeRemaining() < need) { setTimeout(warmNext, 400); return; }
      const nm = warmQueue.shift();
      try { if (groups[nm]) renderer.compile(groups[nm], camera); } catch (e) {}
      warmLastAt = performance.now();
      warmNext();
    } catch (e) {}
  };
  const warmNext = () => {
    try {
      if (typeof requestIdleCallback === 'function') requestIdleCallback(warmStep, { timeout: 4000 });
      else setTimeout(() => warmStep(null), 2000);
    } catch (e) { try { setTimeout(() => warmStep(null), 2000); } catch (e2) {} }
  };
  try {
    warmQueue = Object.keys(groups).filter((n) => n !== 'pool');
    warmLastAt = performance.now();
    setTimeout(() => { warmLastAt = performance.now(); warmNext(); }, 10000);
  } catch (e) {}
  tick(); 
  if (shadowsOn) setTimeout(() => {
    shadowsReady = true;
    applyTier(tier, false);
  }, 2600);

  /* =====================================================================
     التطويرات السبعة — كل حاجة جديدة بالعملة 🪙
     ١ مهام ومستويات وستيكرات · ٢ حاجات تتسحب وتتستعمل · ٣ عيلة معبّرة
     ٤ تخصيص الشكل · ٥ ديكور الأوض · ٦ أصوات لكل مكان · ٧ أماكن برّه البيت
     كله إجرائي خفيف من غير ملفات خارجية، والحفظ لكل طفل لوحده.
     ===================================================================== */
  const devSave = () => {
    const sv = getSave();
    sv.dev = sv.dev || {};
    const d = sv.dev;
    d.owned = Array.isArray(d.owned) ? d.owned : [];
    d.stats = d.stats || {};
    d.decor = d.decor || {};
    d.famAcc = d.famAcc || {};
    d.placeDay = d.placeDay || {};
    d.claimed = d.claimed || {};
    return { sv, d };
  };
  const devPut = (sv) => { putSave(sv); };
  /* سجل جوايز «رحلتي» المدفوعة — مفتاح مستقل عن الحفظ:
     لو الحفظ اترجع من .bak أو علامة المحطة اتشالت، الجايزة المدفوعة ما بترجعش تتاخد تانى. */
  const journeyLogKey = () => 'bayti.journeyPaid.' + (activeChild() || 'yusuf');
  const journeyLog = () => {
    try {
      const o = JSON.parse(localStorage.getItem(journeyLogKey()) || 'null');
      if (o && typeof o === 'object' && o.claimed && typeof o.claimed === 'object') return o;
    } catch (e) {}
    return { v: 1, claimed: {} };
  };
  const journeyLogPut = (o) => { try { localStorage.setItem(journeyLogKey(), JSON.stringify(o)); } catch (e) {} };
  /* دمج: السجل المدفوع + علامات الحفظ. أى محطة فى أى منهم = اتاخدت،
     وأى علامة قديمة فى الحفظ بتتنقل للسجل مرة واحدة عشان ما تضيعش بعد كده. */
  const journeyClaimedAll = (d) => {
    const log = journeyLog(), out = Object.assign({}, log.claimed);
    const fromSave = (d && d.journeyClaimed && typeof d.journeyClaimed === 'object') ? d.journeyClaimed : {};
    let moved = 0;
    for (const k of Object.keys(fromSave)) if (!out[k] && fromSave[k]) { out[k] = fromSave[k]; moved++; }
    if (moved) { log.claimed = Object.assign({}, out); journeyLogPut(log); }
    return out;
  };
  const devOwned = (id) => devSave().d.owned.indexOf(id) >= 0;
  const devStat = (k, n) => {
    /* لقطة مهام اليوم/الأسبوع قبل أول تقدّم، عشان اللي اتعمل قبل فتح «حاجاتي» يتحسب */
    try { devMissions('day'); devMissions('week'); } catch (e) {}
    const { sv, d } = devSave();
    d.stats[k] = (d.stats[k] || 0) + (n || 1);
    devPut(sv);
  };
  const devNeedCoins = (price) => {
    toast('محتاج ' + price + ' عملة 🪙 معاك ' + coins() + ' بس');
    setTimeout(() => toast('العب واعمل المهام واجمع عملة 💪'), 1600);
    tone(220, .2, 'triangle', .12);
  };
  /* شراء: الحفظ قبل خصم العملات، واللي اشتراه قبل كده يرجع له ببلاش */
  const devBuy = (id, price, label, apply) => {
    if (devOwned(id)) { if (apply) apply(); return true; }
    if (coins() < price) { devNeedCoins(price); return false; }
    const { sv, d } = devSave();
    d.owned.push(id);
    devPut(sv);                       // يتحفظ الأول
    addCoins(-price);                 // وبعدين الخصم
    devStat('buy');
    toast('اشتريت ' + label + ' 🎉');
    tone(880, .14, 'sine', .14); tone(1174, .18, 'sine', .14, .12);
    if (apply) apply();
    return true;
  };
  /* اليوم والأسبوع بتوقيت القاهرة — مش UTC ولا توقيت الجهاز */
  const devDayKey = () => { try { return cairoDayKey(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const devWeekKey = () => {
    try {
      const p = cairoParts(new Date());
      const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
      const one = new Date(Date.UTC(+p.year, 0, 1));
      return p.year + '-w' + Math.ceil((((d - one) / 86400000) + one.getUTCDay() + 1) / 7);
    } catch (e) { return 'w0'; }
  };

  /* ---------- واجهة «حاجاتي» ---------- */
  const hubBtn = document.createElement('button');
  hubBtn.setAttribute('data-act', 'hub');
  /* أيقونة شنطة SVG مرسومة جوه اللعبة - الإيموجى 🎒 كان بيترسم أحادى اللون وشبه القفل على أجهزة كتير */
  hubBtn.innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false" ' +
    'style="display:block;pointer-events:none">' +
    /* شنطة مدرسية: جسم مستدير + قلاب فوق بقوس + حزامين على الجنب + إبزيم صغير (من غير مقبض) */
    '<rect x="7.1" y="13.4" width="2.7" height="10.2" rx="1.35" style="fill:#f6b23f;stroke:#2e3a59;stroke-width:1.7"/>' +
    '<rect x="22.2" y="13.4" width="2.7" height="10.2" rx="1.35" style="fill:#f6b23f;stroke:#2e3a59;stroke-width:1.7"/>' +
    '<rect x="9.2" y="12.9" width="13.6" height="14.9" rx="3.8" style="fill:#f6b23f;stroke:#2e3a59;stroke-width:2.1"/>' +
    '<path d="M9.2 16.7a6.8 3.8 0 0 1 13.6 0z" style="fill:#f6b23f;stroke:#2e3a59;stroke-width:2.1;stroke-linejoin:round"/>' +
    '<path d="M13.4 19.6h5.2" style="fill:none;stroke:#2e3a59;stroke-width:1.5;stroke-linecap:round;opacity:.5"/>' +
    '<rect x="14.2" y="21.6" width="3.6" height="2.6" rx="1" style="fill:#fffdf3;stroke:#2e3a59;stroke-width:1.3"/>' +
    '</svg>';
  hubBtn.title = 'حاجاتي ومهامي';
  hubBtn.style.cssText = 'position:absolute;left:10px;top:148px;z-index:12;width:54px;height:54px;' +
    'border-radius:50%;border:3px solid #ffd23f;background:#fffdf3;font-size:26px;line-height:1;' +
    'box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;display:flex;align-items:center;justify-content:center';
  ui.appendChild(hubBtn);
  const hubEl = document.createElement('div');
  hubEl.setAttribute('data-role', 'hub');
  hubEl.style.cssText = 'position:absolute;inset:0;z-index:48;display:none;align-items:center;' +
    'justify-content:center;background:rgba(18,24,40,.55);backdrop-filter:blur(3px);' +
    'padding:150px 10px 86px;box-sizing:border-box';
  hubEl.innerHTML =
    '<div style="background:rgba(255,251,242,.98);border-radius:24px;padding:14px;width:min(94vw,440px);' +
    'box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:100%;overflow-y:auto;box-sizing:border-box">' +
    '<div style="display:flex;align-items:center;gap:8px">' +
    '<div data-role="hub-title" style="flex:1;font-size:19px;font-weight:700;color:#2e3a59;text-align:center">حاجاتي ومهامي · بليّة: بيتي</div>' +
    '<button data-act="hub-close" style="border:0;background:#eef2f7;border-radius:10px;padding:9px 13px;' +
    'font-weight:700;color:#2e3a59;font-size:14px;cursor:pointer;min-height:44px">اقفل</button></div>' +
    '<div data-role="hub-coins" style="text-align:center;font-weight:700;color:#9a6a12;font-size:14px;margin:4px 0 8px"></div>' +
    '<div data-role="hub-tabs" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px"></div>' +
    '<div data-role="hub-body"></div></div>';
  ui.appendChild(hubEl);
  const hubBody = hubEl.querySelector('[data-role="hub-body"]');
  const hubTabsEl = hubEl.querySelector('[data-role="hub-tabs"]');
  const HUB_TABS = [
    ['missions', '🎯 مهامي'], ['items', '🧸 حاجاتي'], ['family', '😊 العيلة'],
    ['look', '👕 شكلي'], ['decor', '🎨 أوضتي'], ['sound', '🎵 الأصوات'], ['places', '🗺️ أماكن'],
    ['pet', '🐾 حيواني'], ['treasure', '💎 الكنوز'], ['prof', '👷 المهن'], ['carry', '👜 الشنطة'],
    ['kitchen2', '👨‍🍳 المطبخ'], ['season', '🎉 المناسبات'], ['photo', '📸 صوري'], ['nights', '🌙 ليالي بليّة'], ['qgarden', '🌸 حديقة التحفيظ'], ['journey', '🧭 رحلتي'],
  ];
  let hubTab = 'missions';
  const btnStyle = (bg, col) => 'border:2px solid #e8dcc2;border-radius:16px;padding:10px 8px;min-height:52px;' +
    'background:' + (bg || '#fff') + ';color:' + (col || '#2e3a59') + ';cursor:pointer;font-family:inherit;' +
    'font-weight:700;font-size:13.5px;line-height:1.35;text-align:center;width:100%;box-sizing:border-box';
  const grid2 = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
  const priceTag = (id, price) => devOwned(id)
    ? '<span style="display:block;font-size:11.5px;color:#1d7a4d">✅ عندي</span>'
    : '<span style="display:block;font-size:12px;color:#9a6a12">🪙 ' + arCoins(price) + '</span>';
  const renderHubTabs = () => {
    hubTabsEl.innerHTML = HUB_TABS.map(([id, label]) =>
      '<button data-tab="' + id + '" style="border:2px solid ' + (hubTab === id ? '#ffc23c' : '#e8dcc2') +
      ';border-radius:999px;padding:8px 11px;min-height:44px;background:' + (hubTab === id ? '#fff5dc' : '#fff') +
      ';color:#2e3a59;cursor:pointer;font-family:inherit;font-weight:700;font-size:13px">' + label + '</button>').join('');
    hubTabsEl.querySelectorAll('[data-tab]').forEach(b => {
      b.onclick = () => { hubTab = b.getAttribute('data-tab'); renderHub(); };
    });
    hubEl.querySelector('[data-role="hub-coins"]').textContent =
      '🪙 معاك ' + arCoins(coins()) + ' · ⭐ ' + arStars(getSave().stars || 0);
  };
  const openHub = (tab) => {
    try { devAmbientStart(); } catch (e) {}
    if (tab) hubTab = tab;
    closeAllSheets(hubEl);
    renderHub();
    hubEl.style.display = 'flex';
  };
  hubBtn.onclick = () => openHub('missions');
  hubEl.querySelector('[data-act="hub-close"]').onclick = () => { hubEl.style.display = 'none'; };

  /* ---------- ١) مهام ومستويات وستيكرات ---------- */
  const devLevel = () => {
    const xp = totalXP();
    const lv = Math.floor(Math.sqrt(xp / 10)) + 1;
    const cur = Math.pow(lv - 1, 2) * 10, nxt = Math.pow(lv, 2) * 10;
    return { xp, lv, pct: Math.min(100, Math.round((xp - cur) / Math.max(1, nxt - cur) * 100)), toNext: nxt - xp };
  };
  const DEV_DAILY = [
    { id: 'drag3', label: 'اسحب ٣ حاجات واستعملها 🧸', stat: 'drag', need: 3, coins: 6 },
    { id: 'talk2', label: 'كلّم العيلة مرتين 😊', stat: 'talk', need: 2, coins: 5 },
    { id: 'visit3', label: 'زور ٣ أماكن جديدة 🗺️', stat: 'visit', need: 3, coins: 6 },
    { id: 'place1', label: 'العب نشاط برّه البيت 🌳', stat: 'place', need: 1, coins: 8 },
    { id: 'decor1', label: 'زيّن أوضة واحدة 🎨', stat: 'decor', need: 1, coins: 5 },
    { id: 'buy1', label: 'اشتري حاجة جديدة بالعملة 🛍️', stat: 'buy', need: 1, coins: 4 },
  ];
  const DEV_WEEKLY = [
    { id: 'wdrag12', label: 'اسحب واستعمل ١٢ حاجة 🧸', stat: 'drag', need: 12, coins: 25 },
    { id: 'wtalk8', label: 'كلّم العيلة ٨ مرات 😊', stat: 'talk', need: 8, coins: 20 },
    { id: 'wplace4', label: 'العب ٤ أنشطة برّه البيت 🌳', stat: 'place', need: 4, coins: 30 },
    { id: 'wvisit8', label: 'زور ٨ أماكن 🗺️', stat: 'visit', need: 8, coins: 25 },
  ];
  const devMissions = (kind) => {
    const { sv, d } = devSave();
    const key = kind === 'day' ? devDayKey() : devWeekKey();
    const pool = kind === 'day' ? DEV_DAILY : DEV_WEEKLY;
    const slot = kind === 'day' ? 'daily' : 'weekly';
    if (!d[slot] || d[slot].key !== key) {
      const seed = key.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      const picked = [];
      for (let i = 0; i < 3; i++) picked.push(pool[(seed + i * 2) % pool.length].id);
      const base = {};
      for (const m of pool) base[m.stat] = (d.stats[m.stat] || 0);
      d[slot] = { key, ids: [...new Set(picked)], base };
      devPut(sv);
    }
    const cur = devSave().d;
    return cur[slot].ids.map(id => {
      const m = pool.find(x => x.id === id);
      const got = Math.min(m.need, Math.max(0, (cur.stats[m.stat] || 0) - (cur[slot].base[m.stat] || 0)));
      const claimKey = slot + ':' + key + ':' + id;
      return { ...m, got, done: got >= m.need, claimed: !!cur.claimed[claimKey], claimKey };
    });
  };
  try { devMissions('day'); devMissions('week'); } catch (e) {} /* لقطة من أول اليوم */
  const devClaim = (m) => {
    const { sv, d } = devSave();
    if (d.claimed[m.claimKey]) return false;
    d.claimed[m.claimKey] = 1;
    sv.stars = (sv.stars || 0) + 1;
    devPut(sv);
    addCoins(m.coins);
    addSticker();
    celebrate('خلصت المهمة! 🎯', '+' + arCoins(m.coins) + ' ونجمة وستيكر', '🏆');
    tone(784, .15, 'sine', .14); tone(1046, .2, 'sine', .14, .13);
    renderHub();
    return true;
  };
  const STICKER_UNLOCKS = [
    { id: 'item_balloon', need: 3, label: 'بالونة 🎈', price: 25 },
    { id: 'track_nature', need: 6, label: 'موسيقى الطبيعة 🌿', price: 20 },
    { id: 'look_badge', need: 10, label: 'شارة النجمة ⭐', price: 20 },
  ];
  const renderMissions = () => {
    const L = devLevel();
    const stCount = stickerList().length;
    const row = (m) =>
      '<div style="display:flex;align-items:center;gap:8px;border:2px solid #e8dcc2;border-radius:16px;' +
      'padding:9px 11px;margin-bottom:7px;background:' + (m.done ? '#eefaf0' : '#fff') + '">' +
      '<div style="flex:1;font-weight:700;color:#2e3a59;font-size:14px;line-height:1.45">' + m.label +
      '<span style="display:block;font-size:12px;color:#6b7a99">عملت ' + arDigits(m.got) + ' من ' + arDigits(m.need) +
      ' · الجايزة: ' + arCoins(m.coins) + ' + نجمة + ستيكر</span></div>' +
      (m.claimed ? '<span style="font-weight:700;color:#1d7a4d">✅ اتاخدت</span>'
        : m.done ? '<button data-claim="' + m.claimKey + '" style="border:0;border-radius:999px;padding:10px 14px;min-height:44px;' +
          'background:#2e6f5e;color:#fff;font-weight:700;cursor:pointer;font-family:inherit">خد الجايزة 🎁</button>'
        : '<span style="font-weight:700;color:#9a8a6a">⏳</span>') + '</div>';
    hubBody.innerHTML =
      '<div style="background:#fff5dc;border:2px solid #ffc23c;border-radius:18px;padding:11px 13px;margin-bottom:10px">' +
      '<div style="font-weight:700;color:#2e3a59;font-size:16px">⭐ مستواك ' + arDigits(L.lv) + '</div>' +
      '<div style="height:14px;background:#fff;border-radius:999px;margin:7px 0 4px;overflow:hidden;border:2px solid #eadfc6">' +
      '<div style="height:100%;width:' + Math.max(3, L.pct) + '%;background:linear-gradient(90deg,#ffc23c,#ff9d3c);border-radius:999px"></div></div>' +
      '<div style="font-size:12.5px;font-weight:700;color:#6b7a99">' + (L.pct === 0 ? 'لسه في الأول · ' : '') + 'فاضل ' + arDigits(L.toNext) + ' نقطة على المستوى اللي بعده</div>' +
      '<div style="font-size:12.5px;font-weight:700;color:#6b7a99;margin-top:2px">🎒 ستيكراتك: ' + arDigits(stCount) + '</div></div>' +
      '<div style="font-weight:700;color:#2e3a59;margin:4px 0 7px">🎯 مهام النهاردة</div>' +
      devMissions('day').map(row).join('') +
      '<div style="font-weight:700;color:#2e3a59;margin:12px 0 7px">📅 مهام الأسبوع</div>' +
      devMissions('week').map(row).join('') +
      '<div style="font-weight:700;color:#2e3a59;margin:12px 0 7px">🎒 الستيكرات بتفتح حاجات</div>' +
      STICKER_UNLOCKS.map(u =>
        '<div style="display:flex;align-items:center;gap:8px;border:2px dashed #e8dcc2;border-radius:16px;padding:9px 11px;margin-bottom:7px;background:#fff">' +
        '<div style="flex:1;font-weight:700;color:#2e3a59;font-size:14px">' + u.label +
        '<span style="display:block;font-size:12px;color:#6b7a99">محتاجة ' + arDigits(u.need) + ' ستيكر · معاك ' + arDigits(stCount) + '</span></div>' +
        (devOwned(u.id) ? '<span style="font-weight:700;color:#1d7a4d">✅ عندي</span>'
          : stCount >= u.need
            ? '<button data-unlock="' + u.id + '" style="border:0;border-radius:999px;padding:10px 14px;min-height:44px;background:#ffc23c;color:#2e3a59;font-weight:700;cursor:pointer;font-family:inherit">افتحها 🎁</button>'
            : '<span style="font-weight:700;color:#9a8a6a">🔒</span>') + '</div>').join('') +
      '<div style="font-size:12.5px;font-weight:700;color:#6b7a99;text-align:center;margin-top:6px">' +
      'اكسب عملة من الألعاب والمهام ومواقف القيم، واشتري بيها كل حاجة جديدة 🪙</div>';
    const all = [...devMissions('day'), ...devMissions('week')];
    hubBody.querySelectorAll('[data-claim]').forEach(b => {
      b.onclick = () => { const m = all.find(x => x.claimKey === b.getAttribute('data-claim')); if (m) devClaim(m); };
    });
    hubBody.querySelectorAll('[data-unlock]').forEach(b => {
      b.onclick = () => {
        const u = STICKER_UNLOCKS.find(x => x.id === b.getAttribute('data-unlock'));
        const { sv, d } = devSave();
        if (!d.owned.includes(u.id)) d.owned.push(u.id);
        devPut(sv);
        toast('فتحت ' + u.label + ' 🎉');
        renderHub();
      };
    });
  };

  /* ---------- ٢) حاجات تتسحب وتتستعمل ---------- */
  const DEV_ITEMS = [
    { id: 'item_apple', name: 'تفاحة', icon: '🍎', price: 5, kind: 'food', color: 0xd63c2e, line: 'تفاحة حمرا لذيذة 🍎' },
    { id: 'item_banana', name: 'موزة', icon: '🍌', price: 5, kind: 'food', color: 0xf2c14e, line: 'موزة صفرا 🍌' },
    { id: 'item_ball', name: 'كورة', icon: '⚽', price: 8, kind: 'ball', color: 0xffffff, line: 'كورة بتنط ⚽' },
    { id: 'item_book', name: 'كتاب حكايات', icon: '📖', price: 10, kind: 'book', color: 0x3f6fb5, line: 'كان يا ما كان… 📖' },
    { id: 'item_water', name: 'رشاشة مية', icon: '💧', price: 12, kind: 'water', color: 0x49b6d6, line: 'اسقي الزرع 💧' },
    { id: 'item_car', name: 'عربية لعبة', icon: '🚗', price: 15, kind: 'car', color: 0xe4572e, line: 'عربية بتجري 🚗' },
    { id: 'item_kite', name: 'طيارة ورق', icon: '🪁', price: 20, kind: 'kite', color: 0x7a4fb5, line: 'طيارة بتطير 🪁' },
    { id: 'item_balloon', name: 'بالونة', icon: '🎈', price: 25, kind: 'balloon', color: 0xe56aa0, line: 'بالونة وردي 🎈' },
    { id: 'item_drum', name: 'طبلة', icon: '🥁', price: 30, kind: 'drum', color: 0xc0392b, line: 'دوم دوم 🥁' },
  ];
  const devItemGroups = {};   // id -> THREE.Group
  const devMat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const buildDevItem = (it) => {
    const g = new THREE.Group();
    const m = devMat(it.color);
    const add = (geo, mat, x, y, z) => {
      const mesh = new THREE.Mesh(geo, mat || m);
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = false;
      g.add(mesh); return mesh;
    };
    if (it.kind === 'food' && it.id === 'item_apple') {
      add(new THREE.SphereGeometry(.34, 18, 14), m, 0, .34, 0);
      add(new THREE.CylinderGeometry(.035, .035, .22, 8), devMat(0x6e4725), 0, .74, 0);
      const leaf = add(new THREE.SphereGeometry(.14, 10, 8), devMat(0x3f9b5e), .14, .78, 0);
      leaf.scale.set(1.4, .45, .7);
    } else if (it.kind === 'food') {
      const b = add(new THREE.TorusGeometry(.34, .13, 10, 18, Math.PI * 1.15), m, 0, .42, 0);
      b.rotation.z = Math.PI * .92;
    } else if (it.kind === 'ball') {
      add(new THREE.SphereGeometry(.4, 20, 16), m, 0, .4, 0);
      add(new THREE.SphereGeometry(.16, 10, 8), devMat(0x2e3a59), .22, .62, .24);
      add(new THREE.SphereGeometry(.14, 10, 8), devMat(0x2e3a59), -.3, .3, .18);
    } else if (it.kind === 'book') {
      add(new THREE.BoxGeometry(.72, .12, .52), m, 0, .1, 0);
      add(new THREE.BoxGeometry(.64, .05, .44), devMat(0xfff6dd), 0, .18, 0);
    } else if (it.kind === 'water') {
      add(new THREE.CylinderGeometry(.3, .36, .55, 14), m, 0, .3, 0);
      const sp = add(new THREE.CylinderGeometry(.06, .09, .55, 8), m, .42, .42, 0);
      sp.rotation.z = -1.0;
      add(new THREE.TorusGeometry(.24, .045, 8, 16, Math.PI), m, 0, .58, 0);
    } else if (it.kind === 'car') {
      add(new THREE.BoxGeometry(.95, .3, .5), m, 0, .3, 0);
      add(new THREE.BoxGeometry(.5, .28, .44), devMat(0xbfe3f2), -.05, .56, 0);
      for (const [x, z] of [[-.32, .27], [.32, .27], [-.32, -.27], [.32, -.27]]) {
        const w = add(new THREE.CylinderGeometry(.15, .15, .1, 14), devMat(0x2e3a59), x, .15, z);
        w.rotation.x = Math.PI / 2;
      }
    } else if (it.kind === 'kite') {
      const k = add(new THREE.ConeGeometry(.48, .95, 4), m, 0, .75, 0);
      k.rotation.y = Math.PI / 4; k.scale.z = .18;
      add(new THREE.CylinderGeometry(.02, .02, .8, 6), devMat(0xffffff), 0, .05, 0);
    } else if (it.kind === 'balloon') {
      const b = add(new THREE.SphereGeometry(.42, 18, 14), m, 0, 1.05, 0);
      b.scale.y = 1.18;
      add(new THREE.CylinderGeometry(.015, .015, .75, 6), devMat(0x888888), 0, .35, 0);
    } else if (it.kind === 'drum') {
      add(new THREE.CylinderGeometry(.44, .44, .42, 18), m, 0, .24, 0);
      add(new THREE.CylinderGeometry(.45, .45, .06, 18), devMat(0xfff6dd), 0, .47, 0);
    }
    g.userData.devItem = it.id;
    g.traverse(o => { o.userData.devItem = it.id; });
    return g;
  };
  const spawnDevItem = (it) => {
    let g = devItemGroups[it.id];
    if (!g) {
      g = buildDevItem(it);
      devItemGroups[it.id] = g;
      scene.add(g);
    }
    const ang = Math.random() * Math.PI * 2;
    g.position.set(kid.position.x + Math.sin(ang) * 1.7, kid.position.y + .05,
      kid.position.z + Math.cos(ang) * 1.7);
    g.visible = true;
    g.scale.setScalar(1);
    return g;
  };
  let devUseDay = {};
  const useDevItem = (it, g) => {
    devStat('drag');
    toast(it.line);
    const day = devDayKey();
    devUseDay[day] = devUseDay[day] || 0;
    if (devUseDay[day] < 6) { devUseDay[day]++; addCoins(1); }
    addXP(it.kind === 'book' ? 'arabic' : it.kind === 'water' ? 'env' : 'health', 1);
    const y0 = g.position.y;
    if (it.kind === 'food') {
      tone(520, .12, 'sine', .13); tone(660, .12, 'sine', .13, .14);
      tween(anim, .7, k => {
        g.scale.setScalar(Math.max(.01, 1 - k));
        g.position.y = y0 + Math.sin(k * Math.PI) * .5;
      }, () => { g.visible = false; setTimeout(() => { if (devOwned(it.id)) spawnDevItem(it); }, 2500); });
      toast('بالهنا والشفا 😋 +١ عملة');
    } else if (it.kind === 'ball') {
      tone(300, .15, 'triangle', .14);
      tween(anim, .8, k => { g.position.y = y0 + Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 1.1; },
        () => { g.position.y = y0; });
    } else if (it.kind === 'car') {
      tone(180, .3, 'sawtooth', .05);
      const x0 = g.position.x, z0 = g.position.z;
      tween(anim, .9, k => {
        g.position.x = x0 + Math.sin(k * Math.PI) * 1.6;
        g.position.z = z0 + Math.cos(k * Math.PI * 2) * .5;
        g.rotation.y = k * Math.PI * 2;
      });
    } else if (it.kind === 'kite' || it.kind === 'balloon') {
      tone(740, .2, 'sine', .1);
      tween(anim, 1.4, k => {
        g.position.y = y0 + Math.sin(k * Math.PI) * 2.2;
        g.rotation.z = Math.sin(k * Math.PI * 4) * .25;
      }, () => { g.position.y = y0; g.rotation.z = 0; });
    } else if (it.kind === 'drum') {
      tone(140, .18, 'sine', .22); tone(140, .18, 'sine', .22, .22); tone(190, .22, 'sine', .22, .44);
      tween(anim, .6, k => { g.scale.setScalar(1 + Math.sin(k * Math.PI * 3) * .12); },
        () => g.scale.setScalar(1));
    } else if (it.kind === 'water') {
      noiseSfx(.7, .1);
      tween(anim, .8, k => { g.rotation.z = -Math.sin(k * Math.PI) * .7; },
        () => { g.rotation.z = 0; });
      toast('الزرع بيقول شكرًا 🌱');
    } else {
      tone(880, .15, 'sine', .12);
      tween(anim, .6, k => { g.position.y = y0 + Math.sin(k * Math.PI) * .6; g.rotation.y = k * Math.PI * 2; },
        () => { g.position.y = y0; });
    }
    if (!fp.on) tween(anim, .5, k => { kid.position.y = kidTarget.y + Math.sin(k * Math.PI) * .3; });
  };
  /* السحب: دوس على الحاجة واسحبها — الكاميرا ما تتحركش وهي بتتسحب */
  const devRay = new THREE.Raycaster();
  let devDrag = null;
  const devPointerNDC = (e) => {
    const r = el.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const devDragTargets = () => {
    const out = [];
    for (const id in devItemGroups) if (devItemGroups[id].visible) out.push(devItemGroups[id]);
    for (const id in devDecorGroups) if (devDecorGroups[id].visible) out.push(devDecorGroups[id]);
    return out;
  };
  el.addEventListener('pointerdown', (e) => {
    if (hubEl.style.display !== 'none') return;
    devRay.setFromCamera(devPointerNDC(e), camera);
    const hit = devRay.intersectObjects(devDragTargets(), true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && !o.userData.devItem && !o.userData.devDecor) o = o.parent;
    if (!o) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    devDrag = { g: o, id: o.userData.devItem || o.userData.devDecor,
      decor: !!o.userData.devDecor, moved: 0, x: e.clientX, y: e.clientY,
      planeY: o.position.y };
    tone(600, .08, 'sine', .08);
  }, true);
  el.addEventListener('pointermove', (e) => {
    if (!devDrag) return;
    e.stopImmediatePropagation();
    devDrag.moved += Math.abs(e.clientX - devDrag.x) + Math.abs(e.clientY - devDrag.y);
    devDrag.x = e.clientX; devDrag.y = e.clientY;
    devRay.setFromCamera(devPointerNDC(e), camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -devDrag.planeY);
    const pt = new THREE.Vector3();
    if (devRay.ray.intersectPlane(plane, pt)) {
      devDrag.g.position.x = THREE.MathUtils.clamp(pt.x, kid.position.x - 7, kid.position.x + 7);
      devDrag.g.position.z = THREE.MathUtils.clamp(pt.z, kid.position.z - 7, kid.position.z + 7);
      devDrag.g.position.y = devDrag.planeY + .35;
    }
  }, true);
  const devEndDrag = (e) => {
    if (!devDrag) return;
    e.stopImmediatePropagation();
    const { g, id, decor, moved, planeY } = devDrag;
    devDrag = null;
    g.position.y = planeY;
    if (decor) {
      saveDecorPos(id, g.position);
      devStat('decor');
      toast('مكان جديد حلو 🎨');
      tone(700, .12, 'sine', .1);
      return;
    }
    const it = DEV_ITEMS.find(x => x.id === id);
    if (!it) return;
    const nearKid = Math.hypot(g.position.x - kid.position.x, g.position.z - kid.position.z) < 2.4;
    if (nearKid || moved < 12) useDevItem(it, g);
    else { devStat('drag'); toast('حطيتها هنا 👍 اسحبها ليوسف عشان يستعملها'); }
  };
  el.addEventListener('pointerup', devEndDrag, true);
  el.addEventListener('pointercancel', devEndDrag, true);
  window.addEventListener('blur', () => { if (devDrag) devDrag = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && devDrag) devDrag = null; });
  const renderItems = () => {
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px">' +
      'اشتري بالعملة، وبعدين اسحب الحاجة ليوسف عشان يستعملها 🧸</div>' +
      '<div style="' + grid2 + '">' +
      DEV_ITEMS.map(it =>
        '<button data-item="' + it.id + '" style="' + btnStyle(devOwned(it.id) ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:26px;display:block">' + it.icon + '</span>' + it.name +
        priceTag(it.id, it.price) +
        (devOwned(it.id) ? '<span style="display:block;font-size:11px;color:#6b7a99">دوس عشان تظهر جنب يوسف</span>' : '') +
        '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-item]').forEach(b => {
      b.onclick = () => {
        const it = DEV_ITEMS.find(x => x.id === b.getAttribute('data-item'));
        if (devBuy(it.id, it.price, it.name, () => spawnDevItem(it))) {
          hubEl.style.display = 'none';
          toast('اسحب ' + it.icon + ' ليوسف');
        }
        renderHubTabs();
      };
    });
  };

  /* ---------- ٣) عيلة معبّرة وبتتكلم ---------- */
  const DEV_FAMILY = [
    { id: 'mother', name: 'ماما', icon: '👩' }, { id: 'father', name: 'بابا', icon: '👨' },
    { id: 'sister', name: 'ليان', icon: '👧' }, { id: 'anas', name: 'أنس', icon: '🧒' }, { id: 'grandpa', name: 'الجد', icon: '👴' },
    { id: 'grandma', name: 'الجدة', icon: '👵' },
  ];
  const DEV_EMOTIONS = [
    { id: 'joy', icon: '😊', label: 'فرحان', notes: [660, 880], lines: {
      mother: 'أنا فرحانة بيك يا حبيبي 💛', father: 'يوم جميل، الحمد لله 🌞',
      sister: 'هيييه! نلعب سوا؟ 🎈', grandpa: 'الفرحة بتزيد لما نتشاركها 😊',
      grandma: 'ضحكتك بتنوّر البيت يا يوسف 🌸' } },
    { id: 'laugh', icon: '😂', label: 'بيضحك', notes: [880, 990, 880], lines: {
      mother: 'ههههه، إنت مضحك أوي 😂', father: 'ضحكتني يا بطل 😄',
      sister: 'ههههه مش قادرة أبطل ضحك 😂', grandpa: 'الضحك الحلو دوا للقلب 😄',
      grandma: 'ههههه يا حبيبي 😂' } },
    { id: 'wow', icon: '😮', label: 'مندهش', notes: [520, 780], lines: {
      mother: 'يا سلام! إيه الجمال ده؟ 😮', father: 'واو! ما شاء الله 😮',
      sister: 'واااو! شفت ده؟ 😮', grandpa: 'سبحان الله، الدنيا مليانة عجايب 😮',
      grandma: 'يا خبر! حاجة تفرّح 😮' } },
    { id: 'sad', icon: '😢', label: 'زعلان', notes: [440, 349], lines: {
      mother: 'أنا زعلانة شوية… حضنك يفرّحني 💛', father: 'تعبان النهاردة، كلمة حلوة منك تكفيني',
      sister: 'أنا زعلانة… تلعب معايا؟ 🥺', grandpa: 'الزعل بيعدّي، والصبر حلو يا يوسف',
      grandma: 'قرب مني يا حبيبي، الزعل بيروح بالحب 💛' } },
    { id: 'love', icon: '❤️', label: 'بيحبك', notes: [659, 784, 1046], lines: {
      mother: 'بحبك قد الدنيا ❤️', father: 'إنت فخري يا يوسف ❤️',
      sister: 'إنت أحلى أخ في الدنيا ❤️', grandpa: 'ربنا يخليك لينا يا يوسف ❤️',
      grandma: 'قلبي بيحبك أوي ❤️' } },
  ];
  const DEV_FAM_ACC = [
    { id: 'acc_flower', name: 'وردة', icon: '🌸', price: 10 },
    { id: 'acc_bow', name: 'فيونكة', icon: '🎀', price: 15 },
    { id: 'acc_glasses', name: 'نضارة شمس', icon: '🕶️', price: 20 },
    { id: 'acc_hat', name: 'برنيطة', icon: '🎩', price: 30 },
    { id: 'acc_crown', name: 'تاج', icon: '👑', price: 40 },
  ];
  const devBubble = document.createElement('div');
  devBubble.setAttribute('data-role', 'devbubble');
  devBubble.style.cssText = 'position:absolute;left:50%;bottom:170px;transform:translateX(-50%) scale(.95);' +
    'z-index:65;max-width:min(88vw,360px);background:rgba(255,253,243,.97);border:3px solid #ffc23c;' +
    'color:#2e3a59;font-weight:700;font-size:16px;line-height:1.55;border-radius:20px;padding:11px 16px;' +
    'box-shadow:0 10px 28px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;text-align:center';
  ui.appendChild(devBubble);
  let devBubbleT = 0;
  const devSay = (text) => {
    devBubble.textContent = text;
    devBubble.style.opacity = '1';
    devBubble.style.transform = 'translateX(-50%) scale(1)';
    clearTimeout(devBubbleT);
    devBubbleT = setTimeout(() => {
      devBubble.style.opacity = '0';
      devBubble.style.transform = 'translateX(-50%) scale(.95)';
    }, 3600);
  };
  const devFamMember = (id) => (anim.family || []).find(f => f.id === id);
  const devEmote = (memberId, emotionId) => {
    const em = DEV_EMOTIONS.find(x => x.id === emotionId) || DEV_EMOTIONS[0];
    const mem = DEV_FAMILY.find(x => x.id === memberId) || DEV_FAMILY[0];
    devStat('talk');
    devSay(mem.icon + ' ' + mem.name + ' ' + em.icon + ' ' + (em.lines[memberId] || ''));
    em.notes.forEach((n, i) => tone(n, .16, 'sine', .11, i * .15));
    try { const vk = FAM_VOICE[memberId]; if (vk) playVoice(vk); } catch (e) {}
    const f = devFamMember(memberId);
    if (f && f.g) {
      try { famRig(f, emotionId === 'sad' ? 'idle' : 'wave'); } catch (e) {}
      const y0 = f.baseY;
      tween(anim, .7, k => {
        f.g.position.y = y0 + Math.abs(Math.sin(k * Math.PI * 2)) * (emotionId === 'sad' ? .05 : .22);
        f.g.rotation.z = Math.sin(k * Math.PI * 4) * (emotionId === 'laugh' ? .09 : .04);
      }, () => { f.g.position.y = y0; f.g.rotation.z = 0; });
    }
    addXP('values', 1);
  };
  const devSprite = (emoji, scale) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.font = '96px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(emoji, 64, 70);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.setScalar(scale || 1);
    sp.renderOrder = 50;
    return sp;
  };
  const applyFamAcc = () => {
    const { d } = devSave();
    for (const mem of DEV_FAMILY) {
      const f = devFamMember(mem.id);
      if (!f || !f.g) continue;
      const old = f.g.getObjectByName('devAcc');
      if (old) f.g.remove(old);
      const accId = d.famAcc[mem.id];
      const acc = DEV_FAM_ACC.find(a => a.id === accId);
      if (acc && devOwned(acc.id)) {
        const sp = devSprite(acc.icon, 1.15);
        sp.name = 'devAcc';
        sp.position.set(0, (f.g.userData.modelH || 3) * 1.06 + .4, 0);
        f.g.add(sp);
      }
    }
  };
  let devFamSel = 'mother';
  const renderFamily = () => {
    const { d } = devSave();
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px">' +
      'اختار حد من العيلة وخلّيه يعبّر ويتكلم 😊 التعبيرات ببلاش، والإكسسوارات بالعملة</div>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">' +
      DEV_FAMILY.map(m =>
        '<button data-fam="' + m.id + '" style="border:2px solid ' + (devFamSel === m.id ? '#ffc23c' : '#e8dcc2') +
        ';border-radius:16px;padding:8px 10px;min-height:52px;background:' + (devFamSel === m.id ? '#fff5dc' : '#fff') +
        ';color:#2e3a59;cursor:pointer;font-family:inherit;font-weight:700;font-size:13px">' +
        '<span style="font-size:22px;display:block">' + m.icon + '</span>' + m.name + '</button>').join('') + '</div>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:12px">' +
      DEV_EMOTIONS.map(e =>
        '<button data-emo="' + e.id + '" style="border:2px solid #e8dcc2;border-radius:16px;padding:8px 10px;min-height:52px;' +
        'background:#fff;color:#2e3a59;cursor:pointer;font-family:inherit;font-weight:700;font-size:13px">' +
        '<span style="font-size:24px;display:block">' + e.icon + '</span>' + e.label + '</button>').join('') + '</div>' +
      '<div style="font-weight:700;color:#2e3a59;margin-bottom:7px">🎀 إكسسوارات ' +
      (DEV_FAMILY.find(m => m.id === devFamSel) || {}).name + '</div>' +
      '<div style="' + grid2 + '">' +
      DEV_FAM_ACC.map(a =>
        '<button data-acc="' + a.id + '" style="' + btnStyle(d.famAcc[devFamSel] === a.id ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:26px;display:block">' + a.icon + '</span>' + a.name + priceTag(a.id, a.price) +
        '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-fam]').forEach(b => {
      b.onclick = () => { devFamSel = b.getAttribute('data-fam'); renderHub(); };
    });
    hubBody.querySelectorAll('[data-emo]').forEach(b => {
      b.onclick = () => { devEmote(devFamSel, b.getAttribute('data-emo')); hubEl.style.display = 'none'; };
    });
    hubBody.querySelectorAll('[data-acc]').forEach(b => {
      b.onclick = () => {
        const a = DEV_FAM_ACC.find(x => x.id === b.getAttribute('data-acc'));
        const put = () => {
          const { sv, d: d2 } = devSave();
          d2.famAcc[devFamSel] = a.id;
          devPut(sv);
          applyFamAcc();
        };
        if (devBuy(a.id, a.price, a.name, put)) renderHub();
      };
    });
  };

  /* ---------- ٤) تخصيص الشكل ---------- */
  const DEV_LOOK = [
    { id: 'hair_black', group: 'hairColor', name: 'شعر أسود', icon: '🖤', price: 5, color: '#2b2118' },
    { id: 'hair_brown', group: 'hairColor', name: 'شعر بني', icon: '🤎', price: 5, color: '#6e4725' },
    { id: 'hair_blond', group: 'hairColor', name: 'شعر أشقر', icon: '🟡', price: 10, color: '#e2b33c' },
    { id: 'hair_blue', group: 'hairColor', name: 'شعر أزرق', icon: '💙', price: 15, color: '#3f6fb5' },
    { id: 'hair_spiky', group: 'hairStyle', name: 'شعر واقف', icon: '🦔', price: 10 },
    { id: 'hair_curly', group: 'hairStyle', name: 'شعر كيرلي', icon: '🌀', price: 15 },
    { id: 'hair_bun', group: 'hairStyle', name: 'كحكة', icon: '💇', price: 12 },
    { id: 'hair_mohawk', group: 'hairStyle', name: 'موهوك', icon: '🦔', price: 20 },
    { id: 'pants_green', group: 'pants', name: 'بنطلون أخضر', icon: '👖', price: 8, color: '#3f8f6b' },
    { id: 'pants_red', group: 'pants', name: 'بنطلون أحمر', icon: '👖', price: 8, color: '#c0392b' },
    { id: 'pants_purple', group: 'pants', name: 'بنطلون موف', icon: '👖', price: 12, color: '#7a4fb5' },
    { id: 'look_glasses', group: 'glasses', name: 'نضارة', icon: '👓', price: 15 },
    { id: 'look_badge', group: 'badge', name: 'شارة النجمة', icon: '⭐', price: 20 },
    { id: 'shirt_rainbow', group: 'shirt', name: 'قميص قوس قزح', icon: '🌈', price: 30, color: '#e56aa0' },
    { id: 'shirt_gold', group: 'shirt', name: 'قميص دهبي', icon: '✨', price: 50, color: '#d9a51f' },
  ];
  let devLookMeshes = [];
  const applyDevLook = () => {
    for (const m of devLookMeshes) { try { if (m.parent) m.parent.remove(m); } catch (e) {} }
    devLookMeshes = [];
    const o = outfitOf();
    const look = o.devLook || {};
    if (!look.hairStyle && !look.hairColor && !look.glasses && !look.badge && !look.pants) return;
    try {
      const box = new THREE.Box3().setFromObject(kid);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const local = kid.worldToLocal(center.clone());
      const H = Math.max(.5, size.y / Math.max(.01, kid.scale.y));
      const hairColor = (DEV_LOOK.find(x => x.id === look.hairColor) || {}).color || '#2b2118';
      const hm = devMat(new THREE.Color(hairColor).getHex());
      const headY = local.y + H * .545; // مركز راس الموديل الحقيقي (اتقاس بالصورة)
      const headR = H * .07;
      const addToKid = (mesh) => { kid.add(mesh); devLookMeshes.push(mesh); return mesh; };
      if (look.hairStyle || look.hairColor) {
        const style = look.hairStyle || 'hair_spiky';
        if (style === 'hair_curly') {
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * Math.PI * 2;
            const s = addToKid(new THREE.Mesh(new THREE.SphereGeometry(headR * .52, 10, 8), hm));
            s.position.set(local.x + Math.sin(a) * headR * .75, headY + headR * .55, local.z + Math.cos(a) * headR * .75);
          }
          const top = addToKid(new THREE.Mesh(new THREE.SphereGeometry(headR * .8, 12, 10), hm));
          top.position.set(local.x, headY + headR * .85, local.z);
        } else if (style === 'hair_bun') {
          const cap = addToKid(new THREE.Mesh(
            new THREE.SphereGeometry(headR * 1.06, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), hm));
          cap.position.set(local.x, headY + headR * .25, local.z);
          const bun = addToKid(new THREE.Mesh(new THREE.SphereGeometry(headR * .55, 12, 10), hm));
          bun.position.set(local.x, headY + headR * 1.25, local.z - headR * .5);
        } else if (style === 'hair_mohawk') {
          for (let i = 0; i < 5; i++) {
            const cone = addToKid(new THREE.Mesh(new THREE.ConeGeometry(headR * .34, headR * 1.1, 8),
              devMat([0xe4572e, 0xf2c14e, 0x3f9b5e, 0x3f6fb5, 0x7a4fb5][i])));
            cone.position.set(local.x, headY + headR * 2.3, local.z + (i - 2) * headR * .42);
          }
        } else {
          const cap = addToKid(new THREE.Mesh(
            new THREE.SphereGeometry(headR * 1.08, 16, 10, 0, Math.PI * 2, 0, Math.PI * .52), hm));
          cap.position.set(local.x, headY + headR * .3, local.z);
          for (let i = 0; i < 5; i++) {
            const spike = addToKid(new THREE.Mesh(new THREE.ConeGeometry(headR * .3, headR * .85, 8), hm));
            spike.position.set(local.x + (i - 2) * headR * .38, headY + headR * 1.25, local.z);
            spike.rotation.z = (i - 2) * -.18;
          }
        }
      }
      if (look.glasses) {
        const gm2 = devMat(0x2e3a59);
        for (const dx of [-headR * .45, headR * .45]) {
          const ring = addToKid(new THREE.Mesh(new THREE.TorusGeometry(headR * .42, headR * .07, 8, 20), gm2));
          ring.position.set(local.x + dx, headY + headR * .15, local.z + headR * 1.55);
        }
        const bridge = addToKid(new THREE.Mesh(new THREE.BoxGeometry(headR * .5, headR * .09, headR * .09), gm2));
        bridge.position.set(local.x, headY + headR * .2, local.z + headR * 1.55);
      }
      if (look.badge) {
        const sp = devSprite('⭐', H * .22);
        sp.position.set(local.x + H * .13, local.y + H * .08, local.z + H * .17);
        addToKid(sp);
      }
      if (look.pants) {
        const pcol = (DEV_LOOK.find(x => x.id === look.pants) || {}).color;
        if (pcol) {
          kid.traverse(m => {
            if (!m.isMesh || !m.geometry || m.geometry.type !== 'CylinderGeometry') return;
            const wp = new THREE.Vector3();
            m.getWorldPosition(wp);
            const rel = (wp.y - box.min.y) / Math.max(.01, size.y);
            if (rel > .12 && rel < .42 && m.material && m.material.color) {
              if (!m.userData.__pantsMat) m.userData.__pantsMat = m.material;
              m.material = devMat(new THREE.Color(pcol).getHex());
              devLookMeshes.push({ parent: null });
            }
          });
        }
      }
    } catch (e) { /* الشكل اختياري، اللعبة تكمل */ }
  };
  const renderLook = () => {
    const o = outfitOf();
    const look = o.devLook || {};
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px">' +
      'غيّر شعرك وهدومك بالعملة، واللي اشتريته تلبسه تاني ببلاش 👕</div>' +
      '<div style="' + grid2 + '">' +
      DEV_LOOK.map(it => {
        const active = look[it.group] === it.id || (it.group === 'shirt' && o.shirt === it.color);
        return '<button data-look="' + it.id + '" style="' + btnStyle(active ? '#eefaf0' : '#fff') + '">' +
          '<span style="font-size:26px;display:block">' + it.icon + '</span>' + it.name +
          priceTag(it.id, it.price) + (active ? '<span style="display:block;font-size:11px;color:#1d7a4d">لابسه دلوقتي ✅</span>' : '') +
          '</button>';
      }).join('') + '</div>';
    hubBody.querySelectorAll('[data-look]').forEach(b => {
      b.onclick = () => {
        const it = DEV_LOOK.find(x => x.id === b.getAttribute('data-look'));
        const put = () => {
          const cur = outfitOf();
          const devLook = Object.assign({}, cur.devLook || {});
          if (it.group === 'shirt') {
            saveOutfit({ shirt: it.color, devLook });
            try { applyOutfit(); } catch (e) {}
          } else {
            devLook[it.group] = it.id;
            saveOutfit({ devLook });
          }
          devStat('custom');
          applyDevLook();
          toast('شكل جديد حلو ✨');
        };
        if (devBuy(it.id, it.price, it.name, put)) renderHub();
      };
    });
  };

  /* ---------- ٥) ديكور الأوض بحرية ---------- */
  const DEV_WALLS = [
    { id: 'wall_pink', name: 'حيطة وردي', icon: '🌸', price: 10, color: '#f6c9d8' },
    { id: 'wall_sky', name: 'حيطة سماوي', icon: '☁️', price: 10, color: '#bfe3f2' },
    { id: 'wall_mint', name: 'حيطة نعناعي', icon: '🌿', price: 15, color: '#c4ecd4' },
    { id: 'wall_sun', name: 'حيطة شمسية', icon: '🌞', price: 20, color: '#ffe3a3' },
    { id: 'wall_lilac', name: 'حيطة ليلكي', icon: '💜', price: 30, color: '#ddd0f2' },
  ];
  const DEV_RUGS = [
    { id: 'rug_red', name: 'سجادة حمرا', icon: '🟥', price: 10, color: '#c0392b' },
    { id: 'rug_blue', name: 'سجادة زرقا', icon: '🟦', price: 10, color: '#3f6fb5' },
    { id: 'rug_green', name: 'سجادة خضرا', icon: '🟩', price: 15, color: '#3f9b5e' },
    { id: 'rug_rainbow', name: 'سجادة قوس قزح', icon: '🌈', price: 25, color: '#e56aa0' },
  ];
  const DEV_PIECES = [
    { id: 'piece_plant', name: 'زرعة', icon: '🪴', price: 10, kind: 'plant' },
    { id: 'piece_lamp', name: 'أباجورة', icon: '💡', price: 15, kind: 'lamp' },
    { id: 'piece_chair', name: 'كرسي ملون', icon: '🪑', price: 20, kind: 'chair' },
    { id: 'piece_toybox', name: 'صندوق لعب', icon: '🧸', price: 25, kind: 'toybox' },
    { id: 'piece_shelf', name: 'مكتبة صغيرة', icon: '📚', price: 35, kind: 'shelf' },
    { id: 'piece_easel', name: 'لوحة رسم', icon: '🖼️', price: 40, kind: 'easel' },
    { id: 'piece_aquarium', name: 'حوض سمك', icon: '🐠', price: 60, kind: 'aquarium' },
  ];
  const devDecorGroups = {};    // room:piece -> group
  const devWallPanels = {};     // room -> mesh
  const devRugMeshes = {};      // room -> mesh
  const buildDevPiece = (p) => {
    const g = new THREE.Group();
    const add = (geo, color, x, y, z) => {
      const mesh = new THREE.Mesh(geo, devMat(color));
      mesh.position.set(x || 0, y || 0, z || 0);
      g.add(mesh); return mesh;
    };
    if (p.kind === 'plant') {
      add(new THREE.CylinderGeometry(.34, .26, .5, 12), 0xb4663f, 0, .25, 0);
      add(new THREE.SphereGeometry(.48, 12, 10), 0x3f9b5e, 0, .95, 0);
      add(new THREE.SphereGeometry(.34, 10, 8), 0x57b873, .3, 1.2, .15);
    } else if (p.kind === 'lamp') {
      add(new THREE.CylinderGeometry(.3, .36, .12, 12), 0x2e3a59, 0, .06, 0);
      add(new THREE.CylinderGeometry(.05, .05, 1.25, 8), 0x2e3a59, 0, .7, 0);
      const shade = add(new THREE.ConeGeometry(.46, .55, 14, 1, true), 0xffd98a, 0, 1.5, 0);
      shade.material.side = THREE.DoubleSide;
      shade.material.emissive = new THREE.Color(0xffb84d);
      shade.material.emissiveIntensity = .55;
    } else if (p.kind === 'chair') {
      add(new THREE.BoxGeometry(.85, .14, .8), 0xe56aa0, 0, .55, 0);
      add(new THREE.BoxGeometry(.85, .95, .14), 0xe56aa0, 0, 1.05, -.36);
      for (const [x, z] of [[-.35, .32], [.35, .32], [-.35, -.32], [.35, -.32]])
        add(new THREE.CylinderGeometry(.06, .06, .55, 8), 0x8a5a34, x, .27, z);
    } else if (p.kind === 'toybox') {
      add(new THREE.BoxGeometry(1.15, .65, .7), 0x3f6fb5, 0, .33, 0);
      add(new THREE.BoxGeometry(1.22, .14, .76), 0xf2c14e, 0, .72, 0);
      add(new THREE.SphereGeometry(.24, 12, 10), 0xe4572e, -.3, .92, 0);
      add(new THREE.SphereGeometry(.2, 12, 10), 0x3f9b5e, .25, .9, .1);
    } else if (p.kind === 'shelf') {
      add(new THREE.BoxGeometry(1.1, 1.7, .34), 0x8a5a34, 0, .85, 0);
      const cols = [0xe4572e, 0xf2c14e, 0x3f9b5e, 0x3f6fb5, 0x7a4fb5];
      for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++)
        add(new THREE.BoxGeometry(.16, .4, .1), cols[(s + i) % 5], -.36 + i * .24, .42 + s * .52, .2);
    } else if (p.kind === 'easel') {
      add(new THREE.BoxGeometry(1.0, 1.15, .08), 0xfff6dd, 0, 1.05, 0);
      add(new THREE.SphereGeometry(.3, 14, 10), 0xf2c14e, -.22, 1.32, .07).scale.z = .25;
      add(new THREE.BoxGeometry(.85, .34, .05), 0x3f9b5e, 0, .68, .07);
      for (const dx of [-.42, .42]) {
        const leg = add(new THREE.CylinderGeometry(.045, .045, 1.5, 8), 0x8a5a34, dx, .6, -.12);
        leg.rotation.x = .22;
      }
    } else if (p.kind === 'aquarium') {
      add(new THREE.BoxGeometry(1.25, .85, .62), 0x9fd4f2, 0, .75, 0).material.transparent = true;
      const tank = g.children[g.children.length - 1];
      tank.material.opacity = .45;
      add(new THREE.BoxGeometry(1.3, .34, .68), 0x2e3a59, 0, .17, 0);
      const fish = add(new THREE.SphereGeometry(.17, 12, 10), 0xf28c3c, -.25, .8, 0);
      fish.scale.set(1.5, .8, .6);
      const fish2 = add(new THREE.SphereGeometry(.13, 12, 10), 0xe56aa0, .3, .62, .1);
      fish2.scale.set(1.5, .8, .6);
    }
    return g;
  };
  const roomHome = (roomId) => {
    const r = ROOMS.find(x => x.id === roomId) || ROOMS[0];
    return { x: r.kid[0], y: r.kid[1], z: r.kid[2], room: r };
  };
  const applyDecorRoom = (roomId) => {
    const { d } = devSave();
    const dec = d.decor[roomId] || {};
    const home = roomHome(roomId);
    const interior = EXTERIOR_ROOMS.indexOf(roomId) < 0;
    /* الحيطة: لوحة لون على الحيطة اللي ورا الأوضة */
    if (devWallPanels[roomId]) { scene.remove(devWallPanels[roomId]); delete devWallPanels[roomId]; }
    if (dec.wall && interior && devOwned(dec.wall)) {
      const wall = DEV_WALLS.find(w => w.id === dec.wall);
      if (wall) {
        const r = home.room;
        const dir = new THREE.Vector3(r.look[0] - r.pos[0], 0, r.look[2] - r.pos[2]).normalize();
        let t = 30;
        if (Math.abs(dir.x) > .01) t = Math.min(t, ((dir.x > 0 ? 16.4 : -16.4) - r.pos[0]) / dir.x);
        if (Math.abs(dir.z) > .01) t = Math.min(t, ((dir.z > 0 ? 10.3 : -10.2) - r.pos[2]) / dir.z);
        t = Math.max(3, t - .18);
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(17, 5.4),
          new THREE.MeshLambertMaterial({ color: new THREE.Color(wall.color).getHex() }));
        panel.position.set(r.pos[0] + dir.x * t, home.y + 2.45, r.pos[2] + dir.z * t);
        panel.lookAt(r.pos[0], home.y + 2.45, r.pos[2]);
        scene.add(panel);
        devWallPanels[roomId] = panel;
      }
    }
    /* السجادة تحت مكان الولد في الأوضة */
    if (devRugMeshes[roomId]) { scene.remove(devRugMeshes[roomId]); delete devRugMeshes[roomId]; }
    if (dec.rug && devOwned(dec.rug)) {
      const rugDef = DEV_RUGS.find(x => x.id === dec.rug);
      if (rugDef) {
        const rugMesh = new THREE.Mesh(new THREE.CircleGeometry(2.3, 28),
          new THREE.MeshLambertMaterial({ color: new THREE.Color(rugDef.color).getHex() }));
        rugMesh.rotation.x = -Math.PI / 2;
        rugMesh.position.set(home.x, home.y + .06, home.z);
        scene.add(rugMesh);
        devRugMeshes[roomId] = rugMesh;
        if (dec.rug === 'rug_rainbow') {
          [1.7, 1.15, .6].forEach((rr, i) => {
            const ring = new THREE.Mesh(new THREE.CircleGeometry(rr, 28),
              new THREE.MeshLambertMaterial({ color: [0xf2c14e, 0x3f9b5e, 0x3f6fb5][i] }));
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(home.x, home.y + .065 + i * .004, home.z);
            scene.add(ring);
            rugMesh.attach ? null : null;
            devRugMeshes[roomId + ':' + i] = ring;
          });
        }
      }
    }
    /* القطع: بتظهر في أوضتها بس، ومكانها محفوظ */
    for (const key in devDecorGroups) {
      if (key.indexOf(roomId + ':') === 0) devDecorGroups[key].visible = (state.room === roomId);
    }
    const pieces = dec.pieces || {};
    for (const pid in pieces) {
      if (!devOwned(pid)) continue;
      const key = roomId + ':' + pid;
      if (!devDecorGroups[key]) {
        const p = DEV_PIECES.find(x => x.id === pid);
        if (!p) continue;
        const g = buildDevPiece(p);
        g.userData.devDecor = key;
        g.traverse(o => { o.userData.devDecor = key; });
        devDecorGroups[key] = g;
        scene.add(g);
      }
      const pos = pieces[pid];
      devDecorGroups[key].position.set(pos[0], home.y + .03, pos[1]);
      devDecorGroups[key].visible = (state.room === roomId);
    }
  };
  const saveDecorPos = (key, pos) => {
    const [roomId, pid] = key.split(':');
    const { sv, d } = devSave();
    d.decor[roomId] = d.decor[roomId] || {};
    d.decor[roomId].pieces = d.decor[roomId].pieces || {};
    const home = roomHome(roomId);
    d.decor[roomId].pieces[pid] = [
      THREE.MathUtils.clamp(pos.x, home.x - 5.5, home.x + 5.5),
      THREE.MathUtils.clamp(pos.z, home.z - 5.5, home.z + 5.5)];
    devPut(sv);
    applyDecorRoom(roomId);
  };
  const renderDecor = () => {
    const roomId = state.room;
    const roomLabel = (ROOMS.find(r => r.id === roomId) || {}).label || roomId;
    const { d } = devSave();
    const dec = d.decor[roomId] || {};
    const section = (title, list, kind) =>
      '<div style="font-weight:700;color:#2e3a59;margin:10px 0 7px">' + title + '</div>' +
      '<div style="' + grid2 + '">' + list.map(it => {
        const active = dec[kind] === it.id || (kind === 'pieces' && dec.pieces && dec.pieces[it.id]);
        return '<button data-decor="' + kind + ':' + it.id + '" style="' + btnStyle(active ? '#eefaf0' : '#fff') + '">' +
          '<span style="font-size:25px;display:block">' + it.icon + '</span>' + it.name +
          priceTag(it.id, it.price) + '</button>';
      }).join('') + '</div>';
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:4px">' +
      'بتزيّن: <b style="color:#2e3a59">' + roomLabel + '</b> · القطع بتتسحب وتتحرك بإيدك 🎨</div>' +
      section('🖌️ لون الحيطة', DEV_WALLS, 'wall') +
      section('🧶 السجادة', DEV_RUGS, 'rug') +
      section('🪑 قطع جديدة (اسحبها لمكانها)', DEV_PIECES, 'pieces');
    hubBody.querySelectorAll('[data-decor]').forEach(b => {
      b.onclick = () => {
        const [kind, id] = b.getAttribute('data-decor').split(':');
        const list = kind === 'wall' ? DEV_WALLS : kind === 'rug' ? DEV_RUGS : DEV_PIECES;
        const it = list.find(x => x.id === id);
        const put = () => {
          const { sv, d: d2 } = devSave();
          d2.decor[roomId] = d2.decor[roomId] || {};
          if (kind === 'pieces') {
            d2.decor[roomId].pieces = d2.decor[roomId].pieces || {};
            if (!d2.decor[roomId].pieces[id]) {
              const home = roomHome(roomId);
              d2.decor[roomId].pieces[id] = [home.x + 1.9, home.z + 1.2];
            }
          } else d2.decor[roomId][kind] = id;
          devPut(sv);
          devStat('decor');
          applyDecorRoom(roomId);
          toast('الأوضة بقت أحلى 🎨');
        };
        if (devBuy(it.id, it.price, it.name, put)) renderHub();
      };
    });
  };

  /* ---------- ٦) أصوات وموسيقى لكل مكان ---------- */
  const DEV_TRACKS = [
    { id: 'track_nature', name: 'موسيقى الطبيعة', icon: '🌿', price: 20, scale: [392, 440, 523, 587, 659], tempo: 620 },
    { id: 'track_party', name: 'موسيقى الحفلة', icon: '🎉', price: 25, scale: [523, 587, 659, 784, 880], tempo: 360 },
    { id: 'track_sleep', name: 'موسيقى النوم', icon: '🌙', price: 15, scale: [330, 392, 440, 494], tempo: 900 },
    { id: 'track_hero', name: 'موسيقى الأبطال', icon: '🦸', price: 40, scale: [440, 523, 659, 880, 1046], tempo: 300 },
  ];
  const ROOM_MUSIC = {
    kitchen: [523, 587, 659, 587], dining: [494, 587, 659, 587],
    garden: [392, 523, 587, 659], pool: [440, 523, 659, 784],
    bedroom: [330, 392, 440, 392], play: [659, 784, 880, 784],
    playRoom: [659, 784, 880, 784], guest: [587, 659, 784, 659],
    prayer: [392, 440, 494, 440], mosque: [392, 440, 494, 440],
    school: [523, 659, 784, 659], park: [440, 587, 659, 880],
    market: [587, 659, 587, 784], living: [440, 523, 587, 523],
    farm: [392, 494, 587, 494], beach: [523, 659, 880, 659],
    hospital: [440, 523, 440, 392], airport: [659, 784, 880, 1046],
    office: [392, 494, 587, 494], outside: [523, 659, 784, 880],
  };
  const devAmbient = { room: null, track: 'basic', playing: false, notes: 0, timer: 0, step: 0, started: false };
  const devAmbientScale = () => {
    const { d } = devSave();
    const t = DEV_TRACKS.find(x => x.id === d.track && devOwned(x.id));
    if (t) { devAmbient.track = t.id; return { scale: t.scale, tempo: t.tempo }; }
    devAmbient.track = 'basic';
    return { scale: ROOM_MUSIC[state.room] || [440, 523, 587, 659], tempo: 560 };
  };
  const devAmbientTick = () => {
    if (muted || musicOff || document.hidden) { devAmbient.playing = false; return; }
    const { scale } = devAmbientScale();
    const note = scale[devAmbient.step % scale.length];
    devAmbient.step++;
    tone(note, .5, 'sine', .028);
    if (devAmbient.step % 4 === 0) tone(note / 2, .9, 'triangle', .02);
    devAmbient.notes++;
    devAmbient.playing = true;
    devAmbient.room = state.room;
  };
  const devAmbientStart = () => {
    if (devAmbient.started) return;
    devAmbient.started = true;
    const loop = () => {
      devAmbientTick();
      devAmbient.timer = setTimeout(loop, devAmbientScale().tempo);
    };
    loop();
  };
  document.addEventListener('pointerdown', devAmbientStart, { once: true, capture: true });
  document.addEventListener('touchstart', devAmbientStart, { once: true, capture: true, passive: true });
  const renderSound = () => {
    const { d } = devSave();
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px">' +
      'كل مكان ليه صوته: المطبخ غير الجنينة غير أوضة اللعب 🎵 وزرار الصوت اللي تحت بيقفلها</div>' +
      '<button data-track="basic" style="' + btnStyle(!d.track ? '#eefaf0' : '#fff') + ';margin-bottom:8px">' +
      '<span style="font-size:25px;display:block">🎵</span>أصوات الأماكن (ببلاش)' +
      (!d.track ? '<span style="display:block;font-size:11px;color:#1d7a4d">شغالة دلوقتي ✅</span>' : '') + '</button>' +
      '<div style="' + grid2 + '">' +
      DEV_TRACKS.map(t =>
        '<button data-track="' + t.id + '" style="' + btnStyle(d.track === t.id ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:25px;display:block">' + t.icon + '</span>' + t.name + priceTag(t.id, t.price) +
        (d.track === t.id ? '<span style="display:block;font-size:11px;color:#1d7a4d">شغالة دلوقتي ✅</span>' : '') +
        '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-track]').forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute('data-track');
        const put = () => {
          const { sv, d: d2 } = devSave();
          d2.track = id === 'basic' ? null : id;
          devPut(sv);
          devAmbientStart();
          toast('الموسيقى اتغيّرت 🎵');
        };
        if (id === 'basic') { put(); renderHub(); return; }
        const t = DEV_TRACKS.find(x => x.id === id);
        if (devBuy(t.id, t.price, t.name, put)) renderHub();
      };
    });
  };

  /* ---------- ٧) أماكن برّه البيت ---------- */
  const DEV_PLACES = [
    { id: 'mosque', label: '🕌 الجامع', price: 60, center: [72, 0, 0], ground: 0xd9e8c9,
      acts: [
        { id: 'mosque_quiet', label: 'أدخل بهدوء وأسلّم 🤲', good: 'برافو! الجامع مكان هدوء وسلام 🕌', xp: 'values', coins: 3 },
        { id: 'mosque_wudu', label: 'أتوضى قبل الصلاة 💧', good: 'النضافة من الإيمان 💧', xp: 'values', coins: 3 },
        { id: 'mosque_help', label: 'أساعد راجل كبير يقعد 💛', good: 'ربنا بيحب اللي يساعد الكبار 💛', xp: 'values', coins: 4 },
      ] },
    { id: 'school', label: '🏫 المدرسة', price: 80, center: [72, 0, 48], ground: 0xf2e3b8,
      acts: [
        { id: 'school_letters', label: 'أتعلم حروف جديدة 🔤', good: 'أ ب ت… شاطر! 🔤', xp: 'arabic', coins: 3 },
        { id: 'school_numbers', label: 'أعدّ من ١ ل١٠ 🔢', good: 'واحد اتنين تلاتة… عشرة! 🔢', xp: 'math', coins: 3 },
        { id: 'school_share', label: 'أشارك أقلامي مع صاحبي ✏️', good: 'المشاركة بتكبّر القلب ✏️', xp: 'values', coins: 4 },
      ] },
    { id: 'park', label: '🎠 الحديقة', price: 70, center: [118, 0, 0], ground: 0xa8d98a,
      acts: [
        { id: 'park_play', label: 'ألعب على الزحليقة 🎢', good: 'هيييه! لعب حلو وآمن 🎢', xp: 'health', coins: 3 },
        { id: 'park_clean', label: 'أرمي الورقة في السلة 🗑️', good: 'الحديقة نضيفة بيك 🎠', xp: 'env', coins: 4 },
        { id: 'park_birds', label: 'أأكّل العصافير 🐦', good: 'العصافير بتشكرك 🐦', xp: 'env', coins: 3 },
      ] },
    { id: 'market', label: '🛒 السوق', price: 90, center: [118, 0, 48], ground: 0xf0d9b5,
      acts: [
        { id: 'market_count', label: 'أعدّ الفلوس صح 🪙', good: 'حسابك مظبوط يا بطل 🪙', xp: 'math', coins: 4 },
        { id: 'market_honest', label: 'أرجّع الباقي الزيادة 🤲', good: 'الأمانة أحلى حاجة 🤲', xp: 'values', coins: 5 },
        { id: 'market_help', label: 'أشيل الشنط مع ماما 🛍️', good: 'مساعدة ماما عبادة وحب 💛', xp: 'values', coins: 4 },
      ] },
    { id: 'farm', label: '🚜 المزرعة', price: 100, center: [164, 0, 0], ground: 0xb8d98a,
      acts: [
        { id: 'farm_feed', label: 'أأكّل الحيوانات 🐄', good: 'الرحمة بالحيوان عبادة 🐄', xp: 'env', coins: 4 },
        { id: 'farm_plant', label: 'أزرع بذرة وأسقيها 🌱', good: 'الزرع بيكبر بالصبر 🌱', xp: 'env', coins: 4 },
        { id: 'farm_eggs', label: 'أجمع البيض بهدوء 🥚', good: 'شغل مرتب يا بطل 🥚', xp: 'values', coins: 3 },
      ] },
    { id: 'beach', label: '🏖️ الشاطئ', price: 110, center: [164, 0, 48], ground: 0xf2dfae,
      acts: [
        { id: 'beach_swim', label: 'أعوم في مكان آمن 🏊', good: 'لعب آمن ومبسوط 🏖️', xp: 'health', coins: 4 },
        { id: 'beach_clean', label: 'أنضّف الشاطئ من البلاستيك 🗑️', good: 'البحر نضيف بيك 🌊', xp: 'env', coins: 5 },
        { id: 'beach_castle', label: 'أبني قلعة رمل 🏰', good: 'قلعة جميلة يا فنان 🏰', xp: 'values', coins: 3 },
      ] },
    { id: 'hospital', label: '🏥 المستشفى', price: 120, center: [210, 0, 0], ground: 0xdcecf2,
      acts: [
        { id: 'hosp_visit', label: 'أزور عيان وأطمن عليه 💛', good: 'زيارة المريض أجر وحب 💛', xp: 'values', coins: 5 },
        { id: 'hosp_wash', label: 'أغسل إيدي قبل ما أدخل 🧼', good: 'النضافة بتحمي الكل 🧼', xp: 'health', coins: 3 },
        { id: 'hosp_thanks', label: 'أشكر الدكتور والممرضة 🙏', good: 'الشكر بيفرّح القلب 🙏', xp: 'values', coins: 4 },
      ] },
    { id: 'airport', label: '✈️ المطار', price: 140, center: [210, 0, 48], ground: 0xd8dee8,
      acts: [
        { id: 'air_passport', label: 'أجهّز جواز السفر 🛂', good: 'جاهز للسفر يا بطل ✈️', xp: 'values', coins: 4 },
        { id: 'air_help', label: 'أساعد ست كبيرة في الشنط 🧳', good: 'مساعدة الكبار أجر كبير 💛', xp: 'values', coins: 5 },
        { id: 'air_dua', label: 'أقول دعاء السفر 🤲', good: 'ربنا يحفظك في سفرك 🤲', xp: 'values', coins: 4 },
      ] },
  ];
  const buildDevPlace = (p) => {
    const g = new THREE.Group();
    const [cx, , cz] = p.center;
    g.position.set(cx, 0, cz);
    const add = (geo, color, x, y, z, ry) => {
      const mesh = new THREE.Mesh(geo, devMat(color));
      mesh.position.set(x || 0, y || 0, z || 0);
      if (ry) mesh.rotation.y = ry;
      mesh.userData.devPlace = p.id;
      g.add(mesh); return mesh;
    };
    const ground = add(new THREE.CylinderGeometry(17, 17, .5, 36), p.ground, 0, -.25, 0);
    ground.receiveShadow = true;
    add(new THREE.CylinderGeometry(6.5, 6.5, .12, 28), 0xfff6dd, 0, .06, 3);
    const tree = (x, z, s) => {
      add(new THREE.CylinderGeometry(.22 * s, .3 * s, 1.8 * s, 8), 0x8a5a34, x, .9 * s, z);
      add(new THREE.SphereGeometry(1.25 * s, 14, 12), 0x3f9b5e, x, 2.5 * s, z);
      add(new THREE.SphereGeometry(.85 * s, 12, 10), 0x57b873, x + .7 * s, 3.1 * s, z + .3 * s);
    };
    tree(-11, -6, 1.15); tree(11, -7, 1); tree(-12, 7, .9); tree(12, 8, 1.2);
    /* يافطة باسم المكان + ممر حجري + لمبات + ورد: المكان يتقرأ من أول نظرة */
    const signTex = (() => {
      try {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160;
        const cx2 = cv.getContext('2d');
        cx2.fillStyle = '#fff6dd'; cx2.fillRect(0, 0, 512, 160);
        cx2.strokeStyle = '#2e6f5e'; cx2.lineWidth = 14; cx2.strokeRect(10, 10, 492, 140);
        cx2.fillStyle = '#2e3a59'; cx2.font = '700 64px system-ui'; cx2.textAlign = 'center';
        cx2.textBaseline = 'middle';
        cx2.fillText(p.label.replace(/^[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F ]+/u, ''), 256, 84);
        const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
      } catch (e) { return null; }
    })();
    if (signTex) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.45, .18),
        [devMat(0x8a5a34), devMat(0x8a5a34), devMat(0x8a5a34), devMat(0x8a5a34),
         new THREE.MeshLambertMaterial({ map: signTex }), devMat(0x8a5a34)]);
      board.position.set(2.8, 1.95, 7.2); board.rotation.y = .3; board.scale.setScalar(.8); board.userData.devPlace = p.id; g.add(board);
      for (const dx of [-1.7, 1.7]) {
        const post = add(new THREE.CylinderGeometry(.11, .11, 1.9, 8), 0x8a5a34, 2.8 + dx * Math.cos(.3) * .8, .8, 7.2 - dx * Math.sin(.3) * .8);
        post.rotation.y = .42;
      }
    }
    for (let i = 0; i < 5; i++)
      add(new THREE.CylinderGeometry(.85, .95, .1, 14), 0xe8dcc2, (i % 2 ? .5 : -.5), .08, 8.6 - i * 1.7);
    for (const [lx, lz] of [[-8.5, 5], [8.5, 5]]) {
      add(new THREE.CylinderGeometry(.09, .12, 3.1, 8), 0x2e3a59, lx, 1.55, lz);
      add(new THREE.SphereGeometry(.34, 12, 10), 0xfff3b0, lx, 3.35, lz);
    }
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      add(new THREE.SphereGeometry(.26, 10, 8), [0xe56aa0, 0xf2c14e, 0xffffff][i % 3],
        Math.sin(a) * 13.5, .3, Math.cos(a) * 13.5);
    }
    if (p.id === 'mosque') {
      add(new THREE.BoxGeometry(13, 6.5, 9), 0xf7efdc, 0, 3.25, -6);
      const dome = add(new THREE.SphereGeometry(4.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0x2e9e8f, 0, 6.5, -6);
      dome.scale.y = 1.15;
      add(new THREE.CylinderGeometry(.09, .09, 1.6, 8), 0xd9a51f, 0, 12, -6);
      add(new THREE.SphereGeometry(.42, 12, 10), 0xd9a51f, 0, 12.9, -6);
      add(new THREE.CylinderGeometry(1.05, 1.3, 13, 14), 0xf7efdc, -8.6, 6.5, -6);
      add(new THREE.ConeGeometry(1.55, 3.2, 14), 0x2e9e8f, -8.6, 14.6, -6);
      add(new THREE.BoxGeometry(2.6, 4.4, .3), 0x5d3b22, 0, 2.2, -1.35);
      for (const dx of [-4.2, 4.2]) {
        add(new THREE.BoxGeometry(1.7, 2.9, .25), 0x9fd4f2, dx, 3.6, -1.4);
        const arch = add(new THREE.CylinderGeometry(.85, .85, .25, 16, 1, false, 0, Math.PI), 0x9fd4f2, dx, 5.05, -1.4);
        arch.rotation.x = Math.PI / 2;
      }
      add(new THREE.BoxGeometry(7, .18, 3.4), 0x8c3b34, 0, .12, 3.2);
      add(new THREE.BoxGeometry(7, .2, .5), 0xd9b878, 0, .13, 1.8);
    } else if (p.id === 'school') {
      add(new THREE.BoxGeometry(14, 7, 9), 0xf6d98a, 0, 3.5, -6);
      const roof = add(new THREE.ConeGeometry(9.6, 3.4, 4), 0xc0392b, 0, 8.7, -6);
      roof.rotation.y = Math.PI / 4; roof.scale.z = .68;
      add(new THREE.BoxGeometry(2.4, 4.2, .3), 0x3f6fb5, 0, 2.1, -1.35);
      for (const dx of [-4.6, -2.3, 2.3, 4.6])
        add(new THREE.BoxGeometry(1.5, 1.9, .25), 0xbfe3f2, dx, 4.4, -1.4);
      add(new THREE.CylinderGeometry(.07, .07, 6.5, 8), 0x888888, 7.5, 3.25, 2);
      const flag = add(new THREE.BoxGeometry(2.2, 1.3, .08), 0x2e9e8f, 8.65, 5.9, 2);
      flag.userData.devFlag = true;
      add(new THREE.BoxGeometry(5.5, 2.6, .25), 0x2e6f5e, -6.5, 1.7, 3.5, .5);
      add(new THREE.BoxGeometry(4.6, .3, .1), 0xffffff, -6.5, 2.2, 3.72, .5);
    } else if (p.id === 'park') {
      const slide = add(new THREE.BoxGeometry(1.3, .22, 6.5), 0xe4572e, -4.5, 1.7, 1);
      slide.rotation.x = .52;
      add(new THREE.BoxGeometry(1.5, 3.1, 1.5), 0xf2c14e, -4.5, 1.55, -2.2);
      add(new THREE.ConeGeometry(1.7, 1.2, 4), 0x3f6fb5, -4.5, 3.7, -2.2).rotation.y = Math.PI / 4;
      for (const dx of [3.2, 6.8]) add(new THREE.CylinderGeometry(.11, .11, 3.6, 8), 0x2e3a59, dx, 1.8, .5);
      add(new THREE.CylinderGeometry(.09, .09, 4.2, 8), 0x2e3a59, 5, 3.6, .5).rotation.z = Math.PI / 2;
      for (const dx of [4.1, 5.9]) {
        add(new THREE.CylinderGeometry(.035, .035, 1.7, 6), 0x888888, dx, 2.7, .5);
        add(new THREE.BoxGeometry(.95, .14, .55), 0xe56aa0, dx, 1.8, .5);
      }
      add(new THREE.CylinderGeometry(.55, .42, 1.05, 12), 0x3f9b5e, 0, .52, 6.5);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2;
        add(new THREE.SphereGeometry(.3, 10, 8), [0xe56aa0, 0xf2c14e, 0xe4572e][i % 3],
          Math.sin(a) * 9.5, .35, 3 + Math.cos(a) * 6.5);
      }
    } else if (p.id === 'market') {
      const stall = (x, z, color, goods) => {
        add(new THREE.BoxGeometry(4.6, 1.15, 2.2), 0x8a5a34, x, .58, z);
        for (const [dx, dz] of [[-2.1, -1], [2.1, -1], [-2.1, 1], [2.1, 1]])
          add(new THREE.CylinderGeometry(.09, .09, 3.4, 8), 0x6e4725, x + dx, 1.7, z + dz);
        const awn = add(new THREE.BoxGeometry(5.4, .18, 3.4), color, x, 3.55, z);
        awn.rotation.x = .16;
        goods.forEach((c, i) => {
          add(new THREE.SphereGeometry(.42, 12, 10), c, x - 1.5 + (i % 3) * 1.5, 1.45, z - .45 + Math.floor(i / 3) * .95);
        });
      };
      stall(-5.2, -3.5, 0xe4572e, [0xd63c2e, 0xf28c3c, 0xf2c14e, 0xd63c2e, 0xf2c14e, 0xf28c3c]);
      stall(5.2, -3.5, 0x3f9b5e, [0x57b873, 0x3f9b5e, 0xa8d98a, 0x3f9b5e, 0x57b873, 0xa8d98a]);
      stall(0, -8.5, 0x3f6fb5, [0xe56aa0, 0x7a4fb5, 0x49b6d6, 0xf2c14e, 0xe56aa0, 0x49b6d6]);
      add(new THREE.BoxGeometry(1.3, 1.3, 1.3), 0xc98d4b, -2.6, .65, 4.5);
      add(new THREE.BoxGeometry(1.1, 1.1, 1.1), 0xb4663f, -2.4, 1.85, 4.5);
    } else if (p.id === 'farm') {
      add(new THREE.BoxGeometry(11, 5.5, 8), 0xc0392b, 0, 2.75, -6);
      const roof = add(new THREE.ConeGeometry(8.4, 3.2, 4), 0x8a5a34, 0, 7.1, -6);
      roof.rotation.y = Math.PI / 4; roof.scale.z = .72;
      add(new THREE.BoxGeometry(3, 3.8, .3), 0xfff6dd, 0, 1.9, -1.9);
      for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(.28, 1.15, .28), 0x8a5a34, -8 + i * 2.7, .58, 5.5);
      add(new THREE.BoxGeometry(17, .22, .22), 0xa8734a, 0, .95, 5.5);
      add(new THREE.SphereGeometry(1.15, 14, 11), 0xffffff, -5, 1.05, 2.5).scale.set(1.35, .85, 1);
      add(new THREE.SphereGeometry(.62, 12, 10), 0xffffff, -3.4, 1.45, 2.5);
      add(new THREE.SphereGeometry(.4, 10, 8), 0x444444, -5.4, 1.25, 3.35);
      for (const [lx, lz] of [[-5.8, 1.9], [-4.2, 1.9], [-5.8, 3.1], [-4.2, 3.1]])
        add(new THREE.CylinderGeometry(.14, .16, .85, 8), 0xffffff, lx, .42, lz);
      add(new THREE.SphereGeometry(.2, 8, 8), 0xf2b8c6, -2.95, 1.3, 2.5);
      add(new THREE.BoxGeometry(3, .28, .2), 0xfff6dd, 0, 2.6, -1.72).rotation.z = .6;
      add(new THREE.BoxGeometry(3, .28, .2), 0xfff6dd, 0, 2.6, -1.72).rotation.z = -.6;
      for (const dx of [-3.8, 3.8]) add(new THREE.BoxGeometry(1.4, 1.4, .25), 0xbfe3f2, dx, 3.6, -1.9);
      add(new THREE.SphereGeometry(.85, 12, 10), 0xf2c14e, 5.2, .8, 2.8);
      add(new THREE.CylinderGeometry(.5, .5, 1.5, 12), 0xf2c14e, 7.6, .75, 4.6).rotation.z = Math.PI / 2;
    } else if (p.id === 'beach') {
      add(new THREE.CylinderGeometry(15, 15, .3, 32), 0x49b6d6, 0, .02, -11);
      add(new THREE.BoxGeometry(30, .24, 2.2), 0xfff6dd, 0, .1, -2.5);
      for (const [x, c] of [[-6, 0xe4572e], [0, 0x3f9b5e], [6, 0xe56aa0]]) {
        add(new THREE.CylinderGeometry(.09, .09, 3.4, 8), 0x8a5a34, x, 1.7, 3.5);
        add(new THREE.ConeGeometry(1.95, 1.0, 14), c, x, 3.65, 3.5);
        add(new THREE.BoxGeometry(2.6, .14, 1.3), c, x, .14, 5.2);
      }
      add(new THREE.BoxGeometry(2.2, 1.6, 2.2), 0xf2dfae, -3.2, .8, 7.5);
      add(new THREE.ConeGeometry(1.1, 1.3, 10), 0xf2c14e, -3.2, 2.25, 7.5);
      add(new THREE.TorusGeometry(.75, .24, 10, 20), 0xe4572e, 4.2, .35, 7.8).rotation.x = Math.PI / 2;
    } else if (p.id === 'hospital') {
      add(new THREE.BoxGeometry(15, 8, 9), 0xffffff, 0, 4, -6);
      add(new THREE.BoxGeometry(15.4, .7, 9.4), 0x49b6d6, 0, 8.3, -6);
      add(new THREE.BoxGeometry(1.5, 4.4, .35), 0xd63c2e, 0, 6.2, -1.35);
      add(new THREE.BoxGeometry(4.4, 1.5, .35), 0xd63c2e, 0, 6.2, -1.35);
      add(new THREE.BoxGeometry(2.8, 4.2, .3), 0x3f6fb5, 0, 2.1, -1.35);
      for (const dx of [-5.4, -2.7, 2.7, 5.4])
        add(new THREE.BoxGeometry(1.6, 2, .25), 0xbfe3f2, dx, 4.6, -1.4);
      add(new THREE.BoxGeometry(4.6, 1.9, 2), 0xffffff, 6.8, 1.15, 3.6);
      add(new THREE.BoxGeometry(4.6, .8, 2.05), 0xd63c2e, 6.8, .55, 3.6);
      add(new THREE.BoxGeometry(1.5, 1.1, .25), 0xbfe3f2, 5.2, 1.85, 3.6);
      for (const dx of [5.4, 8.2]) add(new THREE.CylinderGeometry(.42, .42, .3, 14), 0x2e3a59, dx, .42, 4.65).rotation.x = Math.PI / 2;
      add(new THREE.BoxGeometry(.5, 1.5, .2), 0xd63c2e, 7.6, 1.5, 4.68);
      add(new THREE.BoxGeometry(1.5, .5, .2), 0xd63c2e, 7.6, 1.5, 4.68);
    } else if (p.id === 'airport') {
      add(new THREE.BoxGeometry(16, 6.5, 8), 0xdcecf2, -2, 3.25, -7);
      add(new THREE.BoxGeometry(16.4, .6, 8.4), 0x2e3a59, -2, 6.8, -7);
      for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(1.7, 2.6, .25), 0x9fd4f2, -8 + i * 2.5, 3.8, -2.9);
      add(new THREE.CylinderGeometry(1.1, 1.5, 11, 12), 0xf2f2f2, 8.5, 5.5, -6);
      add(new THREE.CylinderGeometry(1.9, 1.9, 1.7, 14), 0x49b6d6, 8.5, 11.4, -6);
      const body = add(new THREE.CylinderGeometry(.85, .85, 7.5, 14), 0xffffff, 6.2, 1.9, 2.2);
      body.rotation.z = Math.PI / 2;
      add(new THREE.SphereGeometry(.85, 14, 11), 0xffffff, 9.9, 1.9, 2.2);
      for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(.17, 8, 8), 0x9fd4f2, 4.2 + i * .95, 2.25, 3.02);
      for (const dx of [4.8, 8.2]) add(new THREE.CylinderGeometry(.34, .34, .24, 12), 0x2e3a59, dx, .34, 2.2).rotation.x = Math.PI / 2;
      add(new THREE.BoxGeometry(2.2, .16, 5.4), 0x3f6fb5, 5.6, 2.1, 2.2);
      add(new THREE.BoxGeometry(1.5, 2.0, .2), 0xd63c2e, 2.6, 3.0, 2.2);
      add(new THREE.BoxGeometry(20, .14, 3.4), 0x555f6e, 3, .08, 2.2);
    }
    g.visible = false;
    return g;
  };
  for (const p of DEV_PLACES) {
    if (!ROOMS.find(r => r.id === p.id)) {
      /* يوسف يقف جنوب المكان بعيد عن الباب واليافطة، فأول نظرة بعينه
         تشوف المكان كله واليافطة جنبه مش وراه */
      const kidOff = { airport: [-1.2, 9.6], beach: [1.8, 9.2], farm: [-1.6, 8.8],
        hospital: [-1.7, 9.4], mosque: [-1.5, 9.2], school: [-1.6, 9.4], park: [1.7, 8.6], market: [-1.7, 9.0] }[p.id] || [-1.5, 9.0];
      const fpOff = { park: [-2.5, 1.8, -1], beach: [-2, 1.6, -3], airport: [2.5, 2.2, -2],
        market: [0, 2.0, -5] }[p.id] || [0, 2.4, -4];
      const lookOffX = p.id === 'airport' ? 1.5 : 0;
      ROOMS.push({ id: p.id, label: p.label,
        /* بند ١١: يوسف كان نقطة صغيرة (١٥٪ من الشاشة) لأن الكاميرا كانت على ١٩٫٥ متر.
           بقت على ~٦ متر ورا يوسف مباشرة وبتعدّى على صدره — المكان لسه باين كله. */
        pos: [p.center[0] + kidOff[0] * .45 + .9 + (p.id === 'beach' ? 3.6 : 0), 2.7, p.center[2] + kidOff[1] + 6.2],
        look: [p.center[0] + kidOff[0], 1.55, p.center[2] + kidOff[1]],
        posLand: [p.center[0] + kidOff[0] * .45 + 3.4, 3.0, p.center[2] + kidOff[1] + 5.6],
        lookLand: [p.center[0] + kidOff[0], 1.5, p.center[2] + kidOff[1]],
        fpLook: [p.center[0] + fpOff[0], fpOff[1], p.center[2] + fpOff[2]], fpPitch: -.04,
        fpYaw: p.id === 'park' ? .785 : undefined,
        kid: [p.center[0] + kidOff[0], .1, p.center[2] + kidOff[1]] });
    }
    if (EXTERIOR_ROOMS.indexOf(p.id) < 0) EXTERIOR_ROOMS.push(p.id);
    EXTERIOR_GROUPS[p.id] = ['sky'];
    ROOM_GROUPS[p.id] = [p.id];
    NAV[p.id] = [p.center[0] - 1.5, .1, p.center[2] + 9.0]; // نقطة وصول عامة
    if (!EDGES.some(e => e[0] === 'gate' && e[1] === p.id)) EDGES.push(['gate', p.id]);
    if (!p._collided) {
      p._collided = true;
      const [pcx, , pcz] = p.center;
      const PC = (x1, z1, x2, z2) => COLLIDERS.push({ x1: pcx + x1, z1: pcz + z1, x2: pcx + x2, z2: pcz + z2, y0: 0, y1: 3 });
      PC(1.4, 6.9, 4.2, 7.5); /* اليافطة */
      for (const [lx, lz] of [[-8.5, 5], [8.5, 5], [-11, -6], [11, -7], [-12, 7], [12, 8]])
        PC(lx - .45, lz - .45, lx + .45, lz + .45); /* لمبات وشجر */
      if (p.id === 'mosque') { PC(-6.5, -10.5, 6.5, -1.5); PC(-9.9, -7.3, -7.3, -4.7); }
      else if (p.id === 'school') { PC(-7, -10.5, 7, -1.5); PC(7.2, 1.7, 7.8, 2.3); PC(-9, 2, -4, 5); }
      else if (p.id === 'park') { PC(-5.6, -3, -3.4, 4.2); PC(3, 0, 3.4, 1); PC(6.6, 0, 7, 1); PC(-.6, 5.9, .6, 7.1); }
      else if (p.id === 'market') { PC(-7.5, -4.6, -2.9, -2.4); PC(2.9, -4.6, 7.5, -2.4); PC(-2.3, -9.6, 2.3, -7.4); PC(-3.3, 3.8, -1.9, 5.2); }
      else if (p.id === 'farm') { PC(-5.5, -10, 5.5, -2); PC(-6.6, 1.4, -2.8, 3.6); PC(4.3, 1.9, 6.1, 3.7); PC(6.8, 3.9, 8.4, 5.3);
        PC(-8.5, 5.3, -1.6, 5.7); PC(1.6, 5.3, 8.5, 5.7); /* سور ببوابة في النص */ }
      else if (p.id === 'beach') { PC(-15, -13, 15, -1.6); /* حد المياه */
        for (const ux of [-6, 0, 6]) PC(ux - .3, 3.2, ux + .3, 3.8);
        PC(-4.3, 6.4, -2.1, 8.6); PC(3.4, 7, 5, 8.6); }
      else if (p.id === 'hospital') { PC(-7.5, -10.5, 7.5, -1.5); PC(4.5, 2.6, 9.1, 4.6); }
      else if (p.id === 'airport') { PC(-10, -11, 6, -3); PC(7, -7.5, 10, -4.5); PC(2.4, 1.2, 10.8, 3.2); PC(4.5, -.5, 6.7, 4.9); }
    }
    if (!groups[p.id]) {
      groups[p.id] = buildDevPlace(p);
      scene.add(groups[p.id]);
    }
    if (!chips[p.id]) {
      const b = document.createElement('button');
      b.style.cssText = mapCellStyle(false, false);
      b.onclick = () => {
        if (!devOwned('place_' + p.id)) { openHub('places'); return; }
        ui.querySelector('[data-role="map"]').style.display = 'none';
        goRoom(p.id, true);
      };
      mapGrid.appendChild(b);
      chips[p.id] = b;
    }
  }
  const paintPlaceChips = () => {
    for (const p of DEV_PLACES) {
      const c = chips[p.id];
      if (!c) continue;
      const owned = devOwned('place_' + p.id);
      const done = DONE_ROOMS.has(p.id);
      c.innerHTML = '<span style="display:block">' + p.label + '</span>' +
        '<span style="display:block;margin-top:3px;font-size:11px;font-weight:700;color:' +
        (owned ? (done ? '#1d7a4d' : '#9a8a6a') : '#9a6a12') + '">' +
        (owned ? (done ? '✅ خلصت' : '●') : '🔒 ' + arDigits(p.price) + ' عملة') + '</span>';
    }
  };
  /* زرار وشيت أنشطة المكان */
  const placeBtn = document.createElement('button');
  placeBtn.setAttribute('data-act', 'placeact-open');
  placeBtn.textContent = '✨ العب هنا';
  placeBtn.style.cssText = 'position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:13;' +
    'display:none;border:3px solid #fff;border-radius:999px;padding:12px 22px;min-height:52px;' +
    'background:#2e6f5e;color:#fff;font-weight:700;font-size:17px;cursor:pointer;' +
    'box-shadow:0 8px 22px rgba(0,0,0,.3);font-family:inherit';
  ui.appendChild(placeBtn);
  const placeEl = document.createElement('div');
  placeEl.setAttribute('data-role', 'placeact');
  placeEl.style.cssText = 'position:absolute;inset:0;z-index:48;display:none;align-items:center;' +
    'justify-content:center;background:rgba(18,24,40,.45);backdrop-filter:blur(2px);' +
    'padding:150px 10px 86px;box-sizing:border-box';
  placeEl.innerHTML =
    '<div style="background:rgba(255,251,242,.98);border-radius:24px;padding:16px;width:min(94vw,430px);' +
    'box-shadow:0 18px 50px rgba(0,0,0,.4);max-height:100%;overflow-y:auto;box-sizing:border-box;text-align:center">' +
    '<div data-role="place-title" style="font-size:21px;font-weight:700;color:#2e3a59"></div>' +
    '<div data-role="place-body" style="margin-top:10px"></div>' +
    '<button data-act="place-close" style="margin-top:10px;width:100%;border:0;border-radius:999px;padding:12px;min-height:48px;' +
    'font-size:16px;font-weight:700;background:#2e3a59;color:#fff;cursor:pointer">اقفل</button></div>';
  ui.appendChild(placeEl);
  const openPlaceActs = () => {
    const p = DEV_PLACES.find(x => x.id === state.room);
    if (!p) return;
    closeAllSheets(placeEl);
    placeEl.querySelector('[data-role="place-title"]').textContent = p.label + ' — نعمل إيه؟';
    const { d } = devSave();
    const today = devDayKey();
    placeEl.querySelector('[data-role="place-body"]').innerHTML = p.acts.map(a => {
      const doneToday = d.placeDay[a.id] === today;
      return '<button data-pact="' + a.id + '" style="' + btnStyle(doneToday ? '#eefaf0' : '#fff') + ';margin-bottom:8px">' +
        a.label + '<span style="display:block;font-size:11.5px;color:' + (doneToday ? '#1d7a4d' : '#9a6a12') + '">' +
        (doneToday ? '✅ عملتها النهاردة' : 'الجايزة 🪙 ' + a.coins + ' عملة') + '</span></button>';
    }).join('');
    placeEl.querySelectorAll('[data-pact]').forEach(b => {
      b.onclick = () => {
        const a = p.acts.find(x => x.id === b.getAttribute('data-pact'));
        const { sv, d: d2 } = devSave();
        const first = d2.placeDay[a.id] !== devDayKey();
        d2.placeDay[a.id] = devDayKey();
        devPut(sv);
        devStat('place');
        if (first) { addCoins(a.coins); addXP(a.xp, 2); }
        devSay(a.good + (first ? ' +' + a.coins + ' عملة 🪙' : ''));
        tone(784, .15, 'sine', .13); tone(1046, .2, 'sine', .13, .13);
        if (!fp.on) tween(anim, .6, k => { kid.position.y = kidTarget.y + Math.sin(k * Math.PI) * .35; });
        placeEl.style.display = 'none';
      };
    });
    placeEl.style.display = 'flex';
  };
  placeBtn.onclick = openPlaceActs;
  placeEl.querySelector('[data-act="place-close"]').onclick = () => { placeEl.style.display = 'none'; };
  const renderPlaces = () => {
    hubBody.innerHTML =
      '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px">' +
      'أماكن جديدة برّه البيت، كل مكان يتفتح بالعملة مرة واحدة ويفضل بتاعك 🗺️</div>' +
      '<div style="' + grid2 + '">' +
      DEV_PLACES.map(p =>
        '<button data-place="' + p.id + '" style="' + btnStyle(devOwned('place_' + p.id) ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:27px;display:block">' + p.label.split(' ')[0] + '</span>' +
        p.label.split(' ').slice(1).join(' ') + priceTag('place_' + p.id, p.price) +
        (devOwned('place_' + p.id) ? '<span style="display:block;font-size:11px;color:#6b7a99">دوس عشان تروح</span>' : '') +
        '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-place]').forEach(b => {
      b.onclick = () => {
        const p = DEV_PLACES.find(x => x.id === b.getAttribute('data-place'));
        const go = () => { hubEl.style.display = 'none'; goRoom(p.id, true); };
        if (devOwned('place_' + p.id)) { go(); return; }
        if (devBuy('place_' + p.id, p.price, p.label, go)) paintPlaceChips();
        renderHubTabs();
      };
    });
  };
  /* ---------- ٨) مزايا المنافسين: كل جديد بالعملة ---------- */
  const devD = () => { const r = devSave(); const d = r.d;
    d.pet = d.pet || null; d.treasures = Array.isArray(d.treasures) ? d.treasures : [];
    d.profDay = d.profDay || {}; d.carry = d.carry || null; d.companion = d.companion || null;
    d.pantry = d.pantry || {}; d.recipes = Array.isArray(d.recipes) ? d.recipes : [];
    d.season = d.season || null; d.photos = Array.isArray(d.photos) ? d.photos : [];
    d.seasonDay = d.seasonDay || {}; return r; };
  const devRewardDay = (bag, id, coinsN, xpKind, msg) => {
    const { sv, d } = devD(); const first = d[bag][id] !== devDayKey();
    d[bag][id] = devDayKey(); devPut(sv);
    if (first) { addCoins(coinsN); if (xpKind) addXP(xpKind, 2); }
    devSay(msg + (first ? ' +' + coinsN + ' عملة 🪙' : ''));
    tone(784, .15, 'sine', .13); tone(1046, .2, 'sine', .13, .13);
    return first;
  };
  const secTitle = (t) => '<div style="font-weight:700;color:#2e3a59;font-size:15.5px;margin:12px 0 7px;text-align:center">' + t + '</div>';
  const secNote = (t) => '<div style="font-size:13px;font-weight:700;color:#6b7a99;text-align:center;margin-bottom:9px;line-height:1.6">' + t + '</div>';

  /* ٨-١ حيوان أليف */
  const DEV_PETS = [
    { id: 'pet_cat', icon: '🐱', name: 'قطة', price: 30, color: 0xf2a65a },
    { id: 'pet_rabbit', icon: '🐰', name: 'أرنب', price: 40, color: 0xf2f2f2 },
    { id: 'pet_parrot', icon: '🦜', name: 'بغبغان', price: 50, color: 0x3f9b5e },
    { id: 'pet_puppy', icon: '🐶', name: 'كلب صغير', price: 60, color: 0xc98d4b },
  ];
  const DEV_PET_ACC = [
    { id: 'petacc_collar', icon: '🎀', name: 'طوق ملون', price: 10 },
    { id: 'petacc_bow', icon: '🎀', name: 'فيونكة', price: 15 },
    { id: 'petacc_hat', icon: '🎩', name: 'برنيطة صغيرة', price: 20 },
  ];
  let devPetGroup = null;
  const buildPet = () => {
    const { d } = devD(); if (!d.pet) return null;
    const def = DEV_PETS.find(x => x.id === d.pet.id) || DEV_PETS[0];
    if (devPetGroup) { scene.remove(devPetGroup); devPetGroup = null; }
    const g = new THREE.Group();
    const add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, devMat(c)); m.position.set(x, y, z); g.add(m); return m; };
    add(new THREE.SphereGeometry(.42, 14, 11), def.color, 0, .48, 0).scale.set(1, .82, 1.25);
    add(new THREE.SphereGeometry(.34, 14, 11), def.color, 0, .82, .42);
    add(new THREE.SphereGeometry(.07, 8, 7), 0x22242a, -.13, .9, .72);
    add(new THREE.SphereGeometry(.07, 8, 7), 0x22242a, .13, .9, .72);
    if (def.id === 'pet_cat' || def.id === 'pet_puppy') {
      add(new THREE.ConeGeometry(.13, .3, 8), def.color, -.2, 1.14, .4);
      add(new THREE.ConeGeometry(.13, .3, 8), def.color, .2, 1.14, .4);
    }
    if (def.id === 'pet_rabbit') {
      add(new THREE.CylinderGeometry(.07, .09, .55, 8), def.color, -.14, 1.3, .4);
      add(new THREE.CylinderGeometry(.07, .09, .55, 8), def.color, .14, 1.3, .4);
    }
    if (def.id === 'pet_parrot') add(new THREE.ConeGeometry(.12, .34, 8), 0xf28c3c, 0, .78, .78).rotation.x = Math.PI / 2;
    for (const [x, z] of [[-.24, .3], [.24, .3], [-.24, -.34], [.24, -.34]])
      add(new THREE.CylinderGeometry(.09, .1, .42, 8), def.color, x, .21, z);
    const tail = add(new THREE.CylinderGeometry(.05, .08, .55, 8), def.color, 0, .72, -.58);
    tail.rotation.x = -.8;
    if (d.pet.acc === 'petacc_collar') add(new THREE.TorusGeometry(.3, .07, 8, 18), 0xe4572e, 0, .72, .38).rotation.x = Math.PI / 2.4;
    if (d.pet.acc === 'petacc_bow') add(new THREE.SphereGeometry(.16, 10, 8), 0xe56aa0, .24, 1.16, .45);
    if (d.pet.acc === 'petacc_hat') {
      add(new THREE.CylinderGeometry(.34, .36, .07, 14), 0x2e3a59, 0, 1.14, .42);
      add(new THREE.CylinderGeometry(.22, .24, .3, 14), 0x2e3a59, 0, 1.3, .42);
    }
    g.visible = true; scene.add(g); devPetGroup = g;
    return g;
  };
  const devPetTick = () => {
    const { d } = devD();
    if (!d.pet) { if (devPetGroup) devPetGroup.visible = false; return; }
    if (!devPetGroup) buildPet();
    if (!devPetGroup) return;
    devPetGroup.visible = !fp.on;
    const tx = kid.position.x + 1.15, tz = kid.position.z + .55;
    devPetGroup.position.x += (tx - devPetGroup.position.x) * .12;
    devPetGroup.position.z += (tz - devPetGroup.position.z) * .12;
    devPetGroup.position.y = kid.position.y + Math.abs(Math.sin(performance.now() / 320)) * .07;
    devPetGroup.rotation.y = kid.rotation.y;
  };
  const renderPet = () => {
    const { d } = devD();
    const cur = d.pet ? DEV_PETS.find(x => x.id === d.pet.id) : null;
    hubBody.innerHTML = secNote('اشتري حيوانك الأليف بالعملة، سمّيه، واهتم بيه كل يوم 🐾') +
      (cur ? '<div style="background:#eefaf0;border:2px solid #bfe3c8;border-radius:18px;padding:11px;text-align:center;margin-bottom:9px">' +
        '<div style="font-size:34px">' + cur.icon + '</div>' +
        '<div style="font-weight:700;color:#2e3a59;font-size:17px">' + (d.pet.name || cur.name) + '</div>' +
        '<div style="font-weight:700;color:#c0396b">❤️ السعادة ' + (d.pet.happy || 0) + '/١٠٠</div>' +
        '<div style="height:12px;background:#fff;border-radius:999px;overflow:hidden;border:2px solid #eadfc6;margin-top:5px">' +
        '<div style="height:100%;width:' + Math.min(100, d.pet.happy || 0) + '%;background:#e56aa0"></div></div></div>' +
        '<div style="' + grid2 + '">' +
        [['feed', '🍎 أكّله'], ['play', '🧶 العب معاه'], ['wash', '🫧 حمّيه'], ['hug', '🤗 احضنه']].map(([id, label]) =>
          '<button data-petcare="' + id + '" style="' + btnStyle() + '">' + label + '</button>').join('') + '</div>' +
        secTitle('إكسسوارات الحيوان') +
        '<div style="' + grid2 + '">' + DEV_PET_ACC.map(a =>
          '<button data-petacc="' + a.id + '" style="' + btnStyle(d.pet.acc === a.id ? '#eefaf0' : '#fff') + '">' +
          '<span style="font-size:24px;display:block">' + a.icon + '</span>' + a.name + priceTag(a.id, a.price) + '</button>').join('') + '</div>'
        : '') +
      secTitle(cur ? 'حيوان تاني؟' : 'اختار حيوانك') +
      '<div style="' + grid2 + '">' + DEV_PETS.map(p =>
        '<button data-pet="' + p.id + '" style="' + btnStyle(d.pet && d.pet.id === p.id ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:30px;display:block">' + p.icon + '</span>' + p.name + priceTag(p.id, p.price) + '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => {
      const p = DEV_PETS.find(x => x.id === b.getAttribute('data-pet'));
      const put = () => {
        const { sv, d: d2 } = devD();
        const names = { pet_cat: 'مشمس', pet_rabbit: 'جزرة', pet_parrot: 'كوكو', pet_puppy: 'بندق' };
        d2.pet = { id: p.id, name: names[p.id], happy: 50, acc: (d2.pet && d2.pet.acc) || null };
        devPut(sv); buildPet(); devSay('أهلًا بـ' + names[p.id] + ' ' + p.icon + ' صاحبك الجديد!');
      };
      if (devBuy(p.id, p.price, p.name, put)) renderHub();
    });
    hubBody.querySelectorAll('[data-petcare]').forEach(b => b.onclick = () => {
      const { sv, d: d2 } = devD(); if (!d2.pet) return;
      d2.pet.happy = Math.min(100, (d2.pet.happy || 0) + 12); devPut(sv);
      const msgs = { feed: 'يم يم! شبعان ومبسوط 🍎', play: 'بيجري ويلعب معاك 🧶', wash: 'نضيف وريحته حلوة 🫧', hug: 'حضن دافي ❤️' };
      devSay((d2.pet.name || '') + ': ' + msgs[b.getAttribute('data-petcare')]);
      tone(990, .14, 'sine', .12); devStat('talk'); renderHub();
    });
    hubBody.querySelectorAll('[data-petacc]').forEach(b => b.onclick = () => {
      const a = DEV_PET_ACC.find(x => x.id === b.getAttribute('data-petacc'));
      const put = () => { const { sv, d: d2 } = devD(); if (d2.pet) d2.pet.acc = a.id; devPut(sv); buildPet(); };
      if (devBuy(a.id, a.price, a.name, put)) renderHub();
    });
  };

  /* ٨-٢ أسرار وكنوز مخفية */
  const DEV_TREASURES = [
    ['living', '⭐ نجمة الكنبة'], ['kitchen', '💎 جوهرة المطبخ'], ['bedroom', '🔑 مفتاح الأوضة'],
    ['garden', '🌟 نجمة الجنينة'], ['prayer', '📿 سبحة الكنز'], ['playRoom', '🧸 دبدوب مخفي'],
    ['office', '📚 كتاب الأسرار'], ['pool', '🐚 صدفة البحر'], ['terrace', '🌙 هلال التراس'],
    ['mosque', '🕌 نجمة الجامع'], ['park', '🦋 فراشة دهبي'], ['market', '🪙 عملة قديمة'],
    ['school', '✏️ قلم دهبي'], ['farm', '🥚 بيضة دهبي'], ['beach', '🏖️ نجمة الشاطئ'],
    ['hospital', '❤️ قلب الشفا'], ['airport', '✈️ طيارة صغيرة'],
  ];
  let devTreasureMesh = null, devTreasureRoom = null, devTreasureSpot = null;
  /* الكنز بيقف فى مكان ثابت جوّه الأوضة (كان ماشى مع يوسف وبيعدّى الحيطان) */
  const devTreasurePlace = () => {
    if (devTreasureRoom === state.room && devTreasureSpot) return devTreasureSpot;
    const r = ROOMS.find((x) => x.id === state.room);
    /* نقطة دخول يوسف فى الأوضة = مكان مضمون جوّه الأوضة وفاضى */
    const bx = r ? r.kid[0] * SX : kid.position.x;
    const bz = r ? r.kid[2] * SZ : kid.position.z;
    const by = r ? r.kid[1] * SY : kid.position.y;
    const gy = groundY(bx, bz, by + .6);
    let spot = null;
    for (const [ox, oz] of [[0, 0], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) {
      const x = bx + ox, z = bz + oz;
      const g2 = groundY(x, z, gy + .6);
      if (!isFinite(g2) || Math.abs(g2 - gy) > .5) continue;
      if (collides(x, z, Math.max(g2, gy - .2))) continue;
      spot = { x, y: Math.max(g2, gy) + .55, z };
      break;
    }
    devTreasureRoom = state.room;
    devTreasureSpot = spot || { x: bx, y: gy + .55, z: bz };
    return devTreasureSpot;
  };
  const devTreasureTick = () => {
    const { d } = devD();
    const here = DEV_TREASURES.find(([room]) => room === state.room && d.treasures.indexOf(room) < 0);
    if (!here) { if (devTreasureMesh) devTreasureMesh.visible = false; return; }
    if (!devTreasureMesh) {
      devTreasureMesh = new THREE.Mesh(new THREE.OctahedronGeometry(.2),
        new THREE.MeshLambertMaterial({ color: 0xd99a16, emissive: 0x5c4208 }));
      scene.add(devTreasureMesh);
    }
    const sp = devTreasurePlace();
    devTreasureMesh.visible = true;
    devTreasureMesh.position.set(sp.x, sp.y + Math.sin(performance.now() / 400) * .06, sp.z);
    devTreasureMesh.rotation.y = performance.now() / 500;
  };
  const renderTreasure = () => {
    const { d } = devD();
    const found = d.treasures.length, hasMap = devOwned('treasure_map');
    const here = DEV_TREASURES.find(([room]) => room === state.room && d.treasures.indexOf(room) < 0);
    hubBody.innerHTML = secNote('في كنوز مخفية بتلمع في الأماكن ✨ روح المكان ودوس «لقيتها» — لقيت ' + found + ' من ' + DEV_TREASURES.length) +
      (here ? '<button data-treasure-find="1" style="' + btnStyle('#fff5dc') + ';margin-bottom:9px">✨ في كنز بيخبط هنا… لقيتها!</button>'
        : '<div style="text-align:center;font-weight:700;color:#6b7a99;margin-bottom:9px">مفيش كنز مستخبي في المكان ده دلوقتي</div>') +
      '<button data-treasure-map="1" style="' + btnStyle(hasMap ? '#eefaf0' : '#fff') + ';margin-bottom:9px">🗺️ خريطة الكنز' + priceTag('treasure_map', 15) + '</button>' +
      '<div style="' + grid2 + '">' + DEV_TREASURES.map(([room, label]) => {
        const got = d.treasures.indexOf(room) >= 0;
        const roomLabel = (ROOMS.find(r => r.id === room) || {}).label || room;
        return '<div style="' + btnStyle(got ? '#eefaf0' : '#fff') + '">' +
          (got ? label + '<span style="display:block;font-size:11px;color:#1d7a4d">✅ في ' + roomLabel + '</span>'
            : '❓ كنز مخفي<span style="display:block;font-size:11px;color:#9a8a6a">' +
              (hasMap ? 'مستخبي في ' + roomLabel : 'اشتري الخريطة عشان تعرف مكانه') + '</span>') + '</div>';
      }).join('') + '</div>';
    const fb = hubBody.querySelector('[data-treasure-find]');
    if (fb) fb.onclick = () => {
      const { sv, d: d2 } = devD();
      if (d2.treasures.indexOf(state.room) >= 0) return;
      d2.treasures.push(state.room); devPut(sv);
      const label = (DEV_TREASURES.find(([r]) => r === state.room) || [])[1] || 'كنز';
      addCoins(6); addXP('values', 2); devStat('place');
      celebrate('لقيت كنز! ✨', label + ' · +٦ عملة', '💎');
      if (d2.treasures.length % 5 === 0) { addCoins(15); addSticker(); }
      renderHub();
    };
    hubBody.querySelector('[data-treasure-map]').onclick = () => {
      if (devBuy('treasure_map', 15, 'خريطة الكنز', () => {})) renderHub();
    };
  };

  /* ٨-٣ مهن */
  const DEV_PROFS = [
    { id: 'prof_doctor', icon: '🩺', name: 'دكتور', price: 40, shirt: '#ffffff', place: 'hospital',
      acts: [['أكشف على العيانين', 'خففت وجعهم، برافو يا دكتور 🩺'], ['أدي الدوا في معاده', 'الشفا من عند ربنا 💊'], ['أطمن ماما على ابنها', 'كلامك طمّنها 💛']] },
    { id: 'prof_teacher', icon: '👩‍🏫', name: 'مدرّس', price: 25, shirt: '#3f6fb5', place: 'school',
      acts: [['أشرح الدرس بهدوء', 'العيال فهموا وحبوك 📚'], ['أصحح الكراسات', 'شغل نضيف ومرتب ✏️'], ['أشجع الشاطرين', 'التشجيع بيكبّر النجاح ⭐']] },
    { id: 'prof_engineer', icon: '🏗️', name: 'مهندس بناء', price: 35, shirt: '#f28c3c', place: 'garden',
      acts: [['أرسم خريطة البيت', 'رسمك مظبوط يا مهندس 📐'], ['أبني سور الجنينة', 'بناء قوي وآمن 🧱'], ['أصلح الحنفية', 'المية وقفت، شاطر 🔧']] },
    { id: 'prof_imam', icon: '🕌', name: 'إمام صغير', price: 30, shirt: '#2e6f5e', place: 'mosque',
      acts: [['أأذّن للصلاة', 'صوتك جميل 🕌'], ['أعلّم الصغيرين الوضوء', 'علّمتهم صح 💧'], ['أقرا سورة قصيرة', 'قراية حلوة 📖']] },
    { id: 'prof_chef', icon: '👨‍🍳', name: 'طبّاخ', price: 30, shirt: '#e4572e', place: 'kitchen',
      acts: [['أطبخ أكلة صحية', 'ريحة تجنن 👨‍🍳'], ['أرتّب السفرة', 'سفرة شيك 🍽️'], ['أشارك الأكل مع الجيران', 'المشاركة بركة 💛']] },
    { id: 'prof_fire', icon: '🚒', name: 'رجل مطافي', price: 50, shirt: '#d63c2e', place: 'park',
      acts: [['أطفي النار بالميا', 'أنقذت المكان 🚒'], ['أعلّم العيال السلامة', 'الوقاية أهم حاجة 🧯'], ['أنقذ قطة من الشجرة', 'القطة بتشكرك 🐱']] },
  ];
  const renderProf = () => {
    const { d } = devD();
    hubBody.innerHTML = secNote('اشتري عدة المهنة بالعملة، البسها، واعمل شغلها في مكانها واكسب كل يوم 👷') +
      DEV_PROFS.map(p => {
        const owned = devOwned(p.id);
        return '<div style="border:2px solid #e8dcc2;border-radius:18px;padding:10px;margin-bottom:8px;background:' + (owned ? '#eefaf0' : '#fff') + '">' +
          '<div style="display:flex;align-items:center;gap:8px"><span style="font-size:28px">' + p.icon + '</span>' +
          '<div style="flex:1;font-weight:700;color:#2e3a59">' + p.name +
          '<span style="display:block;font-size:11.5px;color:#6b7a99">مكان الشغل: ' + ((ROOMS.find(r => r.id === p.place) || {}).label || p.place) + '</span></div>' +
          '<button data-prof="' + p.id + '" style="border:0;border-radius:999px;padding:10px 14px;min-height:44px;background:#2e6f5e;color:#fff;font-weight:700;cursor:pointer;font-family:inherit">' +
          (owned ? 'البسها 👕' : '🪙 ' + p.price) + '</button></div>' +
          (owned ? '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' +
            p.acts.map((a, i) => {
              const done = d.profDay[p.id + ':' + i] === devDayKey();
              return '<button data-prof-act="' + p.id + ':' + i + '" style="' + btnStyle(done ? '#eefaf0' : '#fff') + '">' +
                a[0] + '<span style="display:block;font-size:11px;color:' + (done ? '#1d7a4d' : '#9a6a12') + '">' +
                (done ? '✅ عملتها النهاردة' : 'الجايزة 🪙 ٤ عملة') + '</span></button>';
            }).join('') + '</div>' : '') + '</div>';
      }).join('');
    hubBody.querySelectorAll('[data-prof]').forEach(b => b.onclick = () => {
      const p = DEV_PROFS.find(x => x.id === b.getAttribute('data-prof'));
      const wear = () => { saveOutfit({ shirt: p.shirt }); shopParts = null; applyOutfit(); devSay('بقيت ' + p.name + ' ' + p.icon); };
      if (devBuy(p.id, p.price, p.name, wear)) renderHub();
    });
    hubBody.querySelectorAll('[data-prof-act]').forEach(b => b.onclick = () => {
      const [pid, idx] = b.getAttribute('data-prof-act').split(':');
      const p = DEV_PROFS.find(x => x.id === pid);
      devRewardDay('profDay', pid + ':' + idx, 4, 'values', p.acts[+idx][1]);
      renderHub();
    });
  };

  /* ٨-٤ نقل الحاجات والشخصيات (الشنطة) */
  const renderCarry = () => {
    const { d } = devD();
    const ownedItems = DEV_ITEMS.filter(it => devOwned(it.id));
    hubBody.innerHTML = secNote('حط حاجة في شنطتك وخدها معاك لأي مكان 🎒 وخلّي حد من العيلة ييجي معاك') +
      '<div style="background:#fff5dc;border:2px solid #ffc23c;border-radius:16px;padding:10px;text-align:center;font-weight:700;color:#2e3a59;margin-bottom:9px">' +
      (d.carry ? '🎒 في الشنطة: ' + d.carry.label + ' (من ' + d.carry.from + ')' : '🎒 الشنطة فاضية') +
      (d.companion ? '<span style="display:block;font-size:12px;color:#6b7a99">ومعاك: ' + d.companion.label + '</span>' : '') + '</div>' +
      (d.carry ? '<button data-carry-drop="1" style="' + btnStyle('#eefaf0') + ';margin-bottom:9px">طلّعها هنا في ' +
        ((ROOMS.find(r => r.id === state.room) || {}).label || state.room) + ' ✨</button>' : '') +
      secTitle('حط في الشنطة') +
      (ownedItems.length ? '<div style="' + grid2 + '">' + ownedItems.map(it =>
        '<button data-carry-item="' + it.id + '" style="' + btnStyle() + '">' +
        '<span style="font-size:25px;display:block">' + it.icon + '</span>' + it.name + '</button>').join('') + '</div>'
        : '<div style="text-align:center;font-weight:700;color:#6b7a99">اشتري حاجات من تبويب «حاجاتي» الأول 🧸</div>') +
      '<button data-carry-bag="1" style="' + btnStyle(devOwned('carry_bigbag') ? '#eefaf0' : '#fff') + ';margin-top:9px">🎒 شنطة كبيرة (تشيل الحيوان كمان)' + priceTag('carry_bigbag', 20) + '</button>' +
      secTitle('خد حد معاك') +
      '<div style="' + grid2 + '">' + DEV_FAMILY.map(f =>
        '<button data-carry-fam="' + f.id + '" style="' + btnStyle(d.companion && d.companion.id === f.id ? '#eefaf0' : '#fff') + '">' +
        '<span style="font-size:25px;display:block">' + f.icon + '</span>' + f.name + '</button>').join('') + '</div>';
    hubBody.querySelectorAll('[data-carry-item]').forEach(b => b.onclick = () => {
      const it = DEV_ITEMS.find(x => x.id === b.getAttribute('data-carry-item'));
      const { sv, d: d2 } = devD();
      d2.carry = { id: it.id, label: it.icon + ' ' + it.name, from: (ROOMS.find(r => r.id === state.room) || {}).label || state.room };
      devPut(sv); devSay('حطيت ' + it.name + ' في الشنطة 🎒 روح أي مكان وطلّعها هناك');
      renderHub();
    });
    const drop = hubBody.querySelector('[data-carry-drop]');
    if (drop) drop.onclick = () => {
      const { sv, d: d2 } = devD(); if (!d2.carry) return;
      const it = DEV_ITEMS.find(x => x.id === d2.carry.id);
      const label = d2.carry.label; d2.carry = null; devPut(sv);
      if (it) spawnDevItem(it);
      devSay('طلّعت ' + label + ' هنا ✨'); hubEl.style.display = 'none';
    };
    hubBody.querySelector('[data-carry-bag]').onclick = () => {
      if (devBuy('carry_bigbag', 20, 'شنطة كبيرة', () => {})) renderHub();
    };
    hubBody.querySelectorAll('[data-carry-fam]').forEach(b => b.onclick = () => {
      const f = DEV_FAMILY.find(x => x.id === b.getAttribute('data-carry-fam'));
      const { sv, d: d2 } = devD();
      d2.companion = { id: f.id, label: f.icon + ' ' + f.name }; devPut(sv);
      try {
        const rec = anim.family.find(x => x.id === f.id);
        if (rec) { rec.rooms = [state.room]; rec.g.visible = true; }
        if (typeof placeCharacter === 'function')
          placeCharacter(f.id, kid.position.x + 2.2, kid.position.y, kid.position.z, 0, [state.room]);
      } catch (e) {}
      devSay(f.name + ' جه معاك ' + f.icon + ' يلا نلعب سوا');
      devStat('talk'); hubEl.style.display = 'none';
    });
  };

  /* ٨-٥ مطبخ وخلط مكونات */
  const DEV_ING = [
    { id: 'ing_egg', icon: '🥚', name: 'بيض', price: 3 }, { id: 'ing_milk', icon: '🥛', name: 'لبن', price: 3 },
    { id: 'ing_flour', icon: '🌾', name: 'دقيق', price: 4 }, { id: 'ing_fruit', icon: '🍓', name: 'فاكهة', price: 4 },
    { id: 'ing_honey', icon: '🍯', name: 'عسل', price: 5 }, { id: 'ing_choco', icon: '🍫', name: 'شوكولاتة', price: 5 },
    { id: 'ing_veg', icon: '🥕', name: 'خضار', price: 3 }, { id: 'ing_bread', icon: '🍞', name: 'عيش', price: 3 },
  ];
  const DEV_RECIPES = [
    { id: 'rec_cake', icon: '🎂', name: 'كيكة', need: ['ing_egg', 'ing_flour', 'ing_milk'] },
    { id: 'rec_juice', icon: '🧃', name: 'عصير فاكهة بالعسل', need: ['ing_fruit', 'ing_honey'] },
    { id: 'rec_sandwich', icon: '🥪', name: 'ساندويتش بيض', need: ['ing_bread', 'ing_egg'] },
    { id: 'rec_soup', icon: '🍲', name: 'شوربة خضار', need: ['ing_veg', 'ing_milk'] },
    { id: 'rec_salad', icon: '🥗', name: 'سلطة فاكهة', need: ['ing_fruit', 'ing_milk'] },
    { id: 'rec_chococake', icon: '🍫', name: 'كيكة شوكولاتة', need: ['ing_flour', 'ing_choco', 'ing_egg'] },
    { id: 'rec_honeymilk', icon: '🍯', name: 'لبن بالعسل', need: ['ing_milk', 'ing_honey'] },
    { id: 'rec_omelette', icon: '🍳', name: 'أومليت خضار', need: ['ing_egg', 'ing_veg'] },
  ];
  let devMixSel = [];
  const renderKitchen = () => {
    const { d } = devD();
    hubBody.innerHTML = secNote('اشتري مكونات بالعملة، اختار ٢ أو ٣ واخلطهم واكتشف وصفات جديدة 👨‍🍳') +
      '<div style="' + grid2 + '">' + DEV_ING.map(g => {
        const n = d.pantry[g.id] || 0, sel = devMixSel.indexOf(g.id) >= 0;
        return '<div style="' + btnStyle(sel ? '#fff5dc' : '#fff') + '">' +
          '<span style="font-size:25px;display:block">' + g.icon + '</span>' + g.name +
          '<span style="display:block;font-size:12px;color:#6b7a99">' + (n ? 'عندي ' + arDigits(n) : 'مفيش عندك لسه') + '</span>' +
          '<button data-ing-buy="' + g.id + '" style="border:0;border-radius:999px;padding:7px 12px;min-height:44px;margin:4px 2px;background:#2e6f5e;color:#fff;font-weight:700;cursor:pointer;font-family:inherit">اشتري 🪙' + arDigits(g.price) + '</button>' +
          '<button data-ing-sel="' + g.id + '" ' + (!n && !sel ? 'disabled aria-disabled="true" ' : '') + 'style="border:0;border-radius:999px;padding:7px 12px;min-height:44px;margin:4px 2px;background:' + (sel ? '#ffc23c' : '#eef2f7') + ';color:#2e3a59;font-weight:700;cursor:' + (!n && !sel ? 'not-allowed' : 'pointer') + ';opacity:' + (!n && !sel ? '.45' : '1') + ';font-family:inherit">' + (sel ? '✅ في الحلة' : 'حط في الحلة') + '</button></div>';
      }).join('') + '</div>' +
      '<button data-mix="1" style="' + btnStyle('#fff5dc') + ';margin-top:10px">🥣 اخلط المكونات (' + arDigits(devMixSel.length) + ')</button>' +
      secTitle('كتاب الوصفات 📖 اكتشفت ' + arDigits(d.recipes.length) + ' من ' + arDigits(DEV_RECIPES.length)) +
      '<div style="' + grid2 + '">' + DEV_RECIPES.map(r => {
        const got = d.recipes.indexOf(r.id) >= 0;
        return '<div style="' + btnStyle(got ? '#eefaf0' : '#fff') + '">' +
          (got ? '<span style="font-size:25px;display:block">' + r.icon + '</span>' + r.name
            : '<span style="font-size:25px;display:block">❓</span>وصفة مخفية') + '</div>';
      }).join('') + '</div>';
    hubBody.querySelectorAll('[data-ing-buy]').forEach(b => b.onclick = () => {
      const g = DEV_ING.find(x => x.id === b.getAttribute('data-ing-buy'));
      if (coins() < g.price) { devNeedCoins(g.price); return; }
      const { sv, d: d2 } = devD();
      d2.pantry[g.id] = (d2.pantry[g.id] || 0) + 1; devPut(sv);
      addCoins(-g.price); devStat('buy'); tone(880, .12, 'sine', .12); renderHub();
    });
    hubBody.querySelectorAll('[data-ing-sel]').forEach(b => b.onclick = () => {
      const id = b.getAttribute('data-ing-sel');
      const i = devMixSel.indexOf(id);
      if (i >= 0) devMixSel.splice(i, 1);
      else if (devMixSel.length < 3) devMixSel.push(id);
      else toast('الحلة تشيل ٣ مكونات بس 🥣');
      renderHub();
    });
    hubBody.querySelector('[data-mix]').onclick = () => {
      const { sv, d: d2 } = devD();
      if (devMixSel.length < 2) { toast('اختار مكونين على الأقل 🥣'); return; }
      for (const id of devMixSel)
        if (!(d2.pantry[id] > 0)) { toast('ناقصك مكون، اشتريه الأول 🛍️'); return; }
      for (const id of devMixSel) d2.pantry[id]--;
      const key = devMixSel.slice().sort().join('+');
      const rec = DEV_RECIPES.find(r => r.need.slice().sort().join('+') === key);
      devMixSel = [];
      if (rec) {
        const isNew = d2.recipes.indexOf(rec.id) < 0;
        if (isNew) d2.recipes.push(rec.id);
        devPut(sv);
        if (isNew) { addCoins(8); addSticker(); }
        addXP('health', 2);
        celebrate(rec.icon + ' ' + rec.name + '!', isNew ? 'وصفة جديدة! +٨ عملة وستيكر · قول بسم الله وشاركها مع العيلة 💛' : 'عملتها تاني، بالهنا والشفا 💛', rec.icon);
      } else {
        devPut(sv);
        devSay('الخلطة دي ما طلعتش وصفة 🤔 جرّب مكونات تانية، وما ترميش الأكل');
      }
      tone(659, .15, 'sine', .13); tone(880, .18, 'sine', .13, .13);
      renderHub();
    };
  };

  /* ٨-٦ مواسم ومناسبات */
  const DEV_SEASONS = [
    { id: 'season_ramadan', icon: '🌙', name: 'رمضان', price: 45, color: 0x2e6f5e,
      acts: [['أجهّز سفرة الفطار', 'فطار جماعي وبركة 🌙'], ['أقرا قرآن بالليل', 'نور في قلبك 📖'], ['أتصدق على المحتاج', 'الصدقة بتكبّر الأجر 🤲']] },
    { id: 'season_eid', icon: '🎈', name: 'العيد', price: 40, color: 0xe56aa0,
      acts: [['أوزّع عيدية على الصغيرين', 'فرّحتهم بالعيد 🎈'], ['أزور العيلة وأعيّد عليهم', 'صلة رحم وحب 💛'], ['ألبس هدوم العيد', 'شيك أوي! ✨']] },
    { id: 'season_school', icon: '🎒', name: 'رجوع المدرسة', price: 35, color: 0x3f6fb5,
      acts: [['أجهّز شنطة المدرسة', 'جاهز من بدري 🎒'], ['أنام بدري وأصحى نشيط', 'نشاط وحيوية ☀️'], ['أراجع دروسي', 'شاطر ومجتهد 📚']] },
  ];
  let devSeasonGroup = null;
  const applySeason = () => {
    const { d } = devD();
    if (devSeasonGroup) { scene.remove(devSeasonGroup); devSeasonGroup = null; }
    const s = DEV_SEASONS.find(x => x.id === d.season);
    if (!s) return;
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const x = -9 + i * 2.25, y = 6.4 - Math.abs(i - 4) * .28;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 10),
        new THREE.MeshLambertMaterial({ color: s.color, emissive: s.color, emissiveIntensity: .45 }));
      lamp.position.set(x, y, 9.5); g.add(lamp);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.22, .34, 10), devMat(0xd9a51f));
      cap.position.set(x, y + .42, 9.5); g.add(cap);
    }
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(1.1, .3, 10, 24, Math.PI * 1.45),
      new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x8a6a12 }));
    crescent.position.set(0, 9.6, 9.5); crescent.rotation.z = Math.PI * .78; g.add(crescent);
    scene.add(g); devSeasonGroup = g;
  };
  const renderSeason = () => {
    const { d } = devD();
    hubBody.innerHTML = secNote('اشتري زينة المناسبة بالعملة وعلّقها على البيت، وشغّلها أو اقفلها وقت ما تحب 🎉') +
      DEV_SEASONS.map(s => {
        const owned = devOwned(s.id), active = d.season === s.id;
        return '<div style="border:2px solid #e8dcc2;border-radius:18px;padding:10px;margin-bottom:8px;background:' + (active ? '#fff5dc' : '#fff') + '">' +
          '<div style="display:flex;align-items:center;gap:8px"><span style="font-size:28px">' + s.icon + '</span>' +
          '<div style="flex:1;font-weight:700;color:#2e3a59">' + s.name + '</div>' +
          '<button data-season="' + s.id + '" style="border:0;border-radius:999px;padding:10px 14px;min-height:44px;background:#2e6f5e;color:#fff;font-weight:700;cursor:pointer;font-family:inherit">' +
          (owned ? (active ? 'اقفلها' : 'شغّلها ✨') : '🪙 ' + s.price) + '</button></div>' +
          (owned ? '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' +
            s.acts.map((a, i) => {
              const done = d.seasonDay[s.id + ':' + i] === devDayKey();
              return '<button data-season-act="' + s.id + ':' + i + '" style="' + btnStyle(done ? '#eefaf0' : '#fff') + '">' +
                a[0] + '<span style="display:block;font-size:11px;color:' + (done ? '#1d7a4d' : '#9a6a12') + '">' +
                (done ? '✅ عملتها النهاردة' : 'الجايزة 🪙 ٤ عملة') + '</span></button>';
            }).join('') + '</div>' : '') + '</div>';
      }).join('');
    hubBody.querySelectorAll('[data-season]').forEach(b => b.onclick = () => {
      const s = DEV_SEASONS.find(x => x.id === b.getAttribute('data-season'));
      const toggle = () => {
        const { sv, d: d2 } = devD();
        d2.season = d2.season === s.id ? null : s.id; devPut(sv); applySeason();
        devSay(d2.season ? 'البيت اتزيّن لـ' + s.name + ' ' + s.icon : 'شيلنا الزينة');
      };
      if (devBuy(s.id, s.price, s.name, toggle)) renderHub();
    });
    hubBody.querySelectorAll('[data-season-act]').forEach(b => b.onclick = () => {
      const [sid, idx] = b.getAttribute('data-season-act').split(':');
      const s = DEV_SEASONS.find(x => x.id === sid);
      devRewardDay('seasonDay', sid + ':' + idx, 4, 'values', s.acts[+idx][1]);
      renderHub();
    });
  };

  /* ٨-٧ تصوير القصص */
  const DEV_FRAMES = [
    { id: 'frame_gold', icon: '🖼️', name: 'إطار دهبي', price: 15, color: '#ffc23c' },
    { id: 'frame_stars', icon: '⭐', name: 'إطار نجوم', price: 25, color: '#7a4fb5' },
    { id: 'frame_hearts', icon: '❤️', name: 'إطار قلوب', price: 35, color: '#e56aa0' },
  ];
  let devFrameSel = null;
  const renderPhoto = () => {
    const { d } = devD();
    hubBody.innerHTML = secNote('رتّب نفسك والعيلة والحيوان في المشهد، اقفل الشيت، وبعدين افتح هنا ودوس «صوّر» 📸 الصور بتتحفظ في ألبومك (١٢ صورة)') +
      '<div style="' + grid2 + '">' + DEV_FRAMES.map(f =>
        '<button data-frame="' + f.id + '" style="' + btnStyle(devFrameSel === f.id ? '#fff5dc' : '#fff') + '">' +
        '<span style="font-size:25px;display:block">' + f.icon + '</span>' + f.name + priceTag(f.id, f.price) + '</button>').join('') + '</div>' +
      '<button data-photo-take="1" style="' + btnStyle('#fff5dc') + ';margin-top:10px">📸 صوّر دلوقتي</button>' +
      secTitle('ألبومي 🖼️ ' + d.photos.length + ' صورة') +
      (d.photos.length ? '<div style="' + grid2 + '">' + d.photos.map((src, i) =>
        '<div style="border:3px solid #e8dcc2;border-radius:14px;overflow:hidden;background:#fff">' +
        '<img src="' + src + '" style="width:100%;display:block" alt="صورة">' +
        '<a href="' + src + '" download="bayti-photo-' + (i + 1) + '.jpg" style="display:block;text-align:center;padding:8px;font-weight:700;color:#2e6f5e;text-decoration:none">نزّلها ⬇️</a></div>').join('') + '</div>'
        : '<div style="text-align:center;font-weight:700;color:#6b7a99">لسه مفيش صور، صوّر أول صورة 📸</div>');
    hubBody.querySelectorAll('[data-frame]').forEach(b => b.onclick = () => {
      const f = DEV_FRAMES.find(x => x.id === b.getAttribute('data-frame'));
      const put = () => { devFrameSel = f.id; };
      if (devBuy(f.id, f.price, f.name, put)) renderHub();
    });
    hubBody.querySelector('[data-photo-take]').onclick = () => {
      hubEl.style.display = 'none';
      setTimeout(() => {
        try {
          renderer.render(scene, camera);
          const src = renderer.domElement;
          const cv = document.createElement('canvas');
          const W = 360, H = Math.round(360 * src.height / Math.max(1, src.width));
          cv.width = W; cv.height = H;
          const cx = cv.getContext('2d');
          cx.drawImage(src, 0, 0, W, H);
          const fr = DEV_FRAMES.find(x => x.id === devFrameSel && devOwned(x.id));
          if (fr) {
            cx.strokeStyle = fr.color; cx.lineWidth = 16; cx.strokeRect(8, 8, W - 16, H - 16);
            cx.font = '30px serif'; cx.fillText(fr.icon, 14, 40); cx.fillText(fr.icon, W - 48, 40);
          }
          cx.font = '900 17px system-ui'; cx.fillStyle = '#fff';
          cx.shadowColor = 'rgba(0,0,0,.55)'; cx.shadowBlur = 5;
          cx.fillText('🏰 بليّة: بيتي · طفولة بتتلعب، مش بتتفرّج', 14, H - 14);
          const url = cv.toDataURL('image/jpeg', .72);
          const { sv, d: d2 } = devD();
          d2.photos.unshift(url);
          d2.photos = d2.photos.slice(0, 12);
          devPut(sv);
          hubTab = 'photo'; renderHub(); hubEl.style.display = 'flex'; /* الألبوم يبان بالصورة الجديدة على طول */
          celebrate('اتصوّرت! 📸', 'الصورة اتحفظت في ألبومك في «حاجاتي»', '📸');
          tone(1174, .16, 'sine', .14);
        } catch (e) { toast('الصورة ما اتاخدتش، جرّب تاني 📸'); }
      }, 350);
    };
  };

  /* ---------- 🌙 ليالي بليّة (جديد — بالعملات) ---------- */
  const DEV_NIGHTS = [
    { id: 'night-lanterns', icon: '🏮', name: 'فوانيس الجنينة', price: 20, msg: 'الفوانيس نورت الجنينة 🏮 روح شوفها برّه البيت' },
    { id: 'night-fireflies', icon: '✨', name: 'يراعات بتلمع', price: 30, msg: 'اليراعات بترقص حوالين البيت ✨' },
    { id: 'night-story', icon: '📖', name: 'حكاية قبل النوم', price: 40, msg: 'حكاية الليلة: يوسف ساعد جاره العجوز وشال عنه الشنط، فدعاله بالخير 🌙' },
    { id: 'night-scope', icon: '🔭', name: 'تلسكوب السطح', price: 50, msg: 'شفت القمر والنجوم من السطح 🔭⭐' },
  ];
  const renderNights = () => {
    hubBody.innerHTML =
      '<div style="text-align:center;font-weight:700;color:#2e3a59;margin-bottom:8px">🌙 ليالي بليّة: بيتي<br><span style="font-size:12.5px;color:#6b7a99">حاجات ليلية حلوة، كل واحدة بالعملات وبتفضل عندك على طول</span></div>' +
      '<div style="' + grid2 + '">' + DEV_NIGHTS.map(n =>
        '<button data-night="' + n.id + '" style="' + btnStyle(devOwned(n.id) ? '#eef7f1' : '#fff') + '">' +
        '<span style="font-size:25px;display:block">' + n.icon + '</span>' + n.name + priceTag(n.id, n.price) + '</button>').join('') + '</div>' +
      '<button data-night-go="1" style="' + btnStyle('#2e3a59', '#ffe9b0') + ';margin-top:10px">🌙 خلّيها ليل دلوقتي</button>';
    hubBody.querySelectorAll('[data-night]').forEach(b => b.onclick = () => {
      const n = DEV_NIGHTS.find(x => x.id === b.getAttribute('data-night'));
      if (devBuy(n.id, n.price, n.name, () => { try { setNight(true, true); } catch (e) {} toast(n.msg); })) renderHub();
    });
    hubBody.querySelector('[data-night-go]').onclick = () => {
      try { setNight(true, true); } catch (e) {}
      hubEl.style.display = 'none';
      toast('ليل هادي في بليّة: بيتي 🌙');
    };
  };


  /* ---------- تطوير: «رحلتي» خريطة تقدّم ومحطات بجوائز (بالعملات) ---------- */
  const JOURNEY_PRICE = 25;
  const JOURNEY_STOPS = [
    { id: 'j_visit10', icon: '🚪', label: 'زور ١٠ أماكن', need: () => (devSave().d.stats.visit || 0), target: 10, coins: 10 },
    { id: 'j_treasure3', icon: '💎', label: 'لاقي ٣ كنوز', need: () => (devSave().d.treasures || []).length, target: 3, coins: 15 },
    { id: 'j_sticker5', icon: '🎒', label: 'اجمع ٥ ستيكرات', need: () => stickerList().length, target: 5, coins: 15 },
    { id: 'j_level3', icon: '⭐', label: 'اوصل مستوى ٣', need: () => devLevel().lv, target: 3, coins: 20 },
    { id: 'j_buy5', icon: '🛍️', label: 'اشتري ٥ حاجات', need: () => (devSave().d.stats.buy || 0), target: 5, coins: 20 },
    { id: 'j_visit30', icon: '🏰', label: 'زور ٣٠ مكان', need: () => (devSave().d.stats.visit || 0), target: 30, coins: 30 },
    { id: 'j_treasure10', icon: '👑', label: 'لاقي ١٠ كنوز', need: () => (devSave().d.treasures || []).length, target: 10, coins: 40 },
  ];
  const journeyTouchDay = () => {
    const { sv, d } = devSave();
    d.days = Array.isArray(d.days) ? d.days : [];
    const today = devDayKey();
    if (d.days.indexOf(today) < 0) { d.days.push(today); if (d.days.length > 60) d.days = d.days.slice(-60); devPut(sv); }
    return d.days;
  };
  const renderJourney = () => {
    const days = journeyTouchDay();
    if (!devOwned('journey_map')) {
      hubBody.innerHTML = secNote('🧭 خريطة رحلتك: شوف تقدّمك محطة محطة، وكل محطة تخلصها ليها جايزة عملات. ولو غبت يوم، رحلتك ما بتتصفّرش — بنكمل من مكان ما وقفنا.') +
        '<button data-journey-buy="1" style="' + btnStyle('#fff5dc') + '">🧭 افتح خريطة رحلتي' + priceTag('journey_map', JOURNEY_PRICE) + '</button>';
      hubBody.querySelector('[data-journey-buy]').onclick = () => {
        if (devBuy('journey_map', JOURNEY_PRICE, 'خريطة رحلتي', () => {})) renderHub();
      };
      return;
    }
    const { d } = devSave();
    const claimed = journeyClaimedAll(d);
    const doneN = JOURNEY_STOPS.filter(s => claimed[s.id]).length;
    hubBody.innerHTML =
      '<div style="background:#fff5dc;border:2px solid #ffc23c;border-radius:18px;padding:11px 13px;margin-bottom:10px;text-align:center">' +
      '<div style="font-weight:700;color:#2e3a59;font-size:16px">🧭 رحلتك: ' + arDigits(doneN) + ' من ' + arDigits(JOURNEY_STOPS.length) + ' محطات</div>' +
      '<div style="font-size:12.5px;font-weight:700;color:#6b7a99;margin-top:3px">📅 لعبت في ' + arDigits(days.length) + ' يوم · الغياب ما بيصفّرش رحلتك</div></div>' +
      JOURNEY_STOPS.map(s => {
        const got = Math.min(s.need(), s.target), done = got >= s.target;
        return '<div style="display:flex;align-items:center;gap:8px;border:2px solid #e8dcc2;border-radius:16px;padding:9px 11px;margin-bottom:7px;background:' + (done ? '#eefaf0' : '#fff') + '">' +
          '<span style="font-size:24px">' + s.icon + '</span>' +
          '<div style="flex:1;font-weight:700;color:#2e3a59;font-size:14px">' + s.label +
          '<span style="display:block;font-size:12px;color:#6b7a99">' + arDigits(got) + ' من ' + arDigits(s.target) + ' · الجايزة ' + arCoins(s.coins) + '</span></div>' +
          (claimed[s.id] ? '<span style="font-weight:700;color:#1d7a4d">✅ اتاخدت</span>'
            : done ? '<button data-journey-claim="' + s.id + '" style="border:0;border-radius:999px;padding:10px 14px;min-height:44px;background:#2e6f5e;color:#fff;font-weight:700;cursor:pointer;font-family:inherit">خد الجايزة 🎁</button>'
            : '<span style="font-weight:700;color:#9a8a6a">⏳</span>') + '</div>';
      }).join('');
    hubBody.querySelectorAll('[data-journey-claim]').forEach(b => {
      b.onclick = () => {
        const s = JOURNEY_STOPS.find(x => x.id === b.getAttribute('data-journey-claim'));
        if (!s || s.need() < s.target) return;
        const { sv, d: dd } = devSave();
        dd.journeyClaimed = dd.journeyClaimed || {};
        const paidLog = journeyLog();
        if (dd.journeyClaimed[s.id] || paidLog.claimed[s.id]) {
          /* مدفوعة قبل كده (السجل المدفوع ما بيضيعش لو الحفظ اترجع أو العلامة اتشالت) */
          if (!dd.journeyClaimed[s.id]) { dd.journeyClaimed[s.id] = paidLog.claimed[s.id]; devPut(sv); }
          toast('الجايزة دى اتاخدت قبل كده ✅');
          renderHub();
          return;
        }
        dd.journeyClaimed[s.id] = devDayKey();
        paidLog.claimed[s.id] = dd.journeyClaimed[s.id];
        journeyLogPut(paidLog);
        devPut(sv);
        addCoins(s.coins);
        toast('برافو! خلصت محطة ' + s.label + ' وخدت ' + arCoins(s.coins) + ' 🎉');
        tone(880, .14, 'sine', .14); tone(1174, .18, 'sine', .14, .12);
        renderHub();
      };
    });
  };

  function renderHub() {
    renderHubTabs();
    if (hubTab === 'missions') renderMissions();
    else if (hubTab === 'items') renderItems();
    else if (hubTab === 'family') renderFamily();
    else if (hubTab === 'look') renderLook();
    else if (hubTab === 'decor') renderDecor();
    else if (hubTab === 'sound') renderSound();
    else if (hubTab === 'places') renderPlaces();
    else if (hubTab === 'pet') renderPet();
    else if (hubTab === 'treasure') renderTreasure();
    else if (hubTab === 'prof') renderProf();
    else if (hubTab === 'carry') renderCarry();
    else if (hubTab === 'kitchen2') renderKitchen();
    else if (hubTab === 'season') renderSeason();
    else if (hubTab === 'photo') renderPhoto();
    else if (hubTab === 'nights') renderNights();
    else if (hubTab === 'qgarden') renderQuranGarden();
    else if (hubTab === 'journey') renderJourney();
  }

  /* ---------- متابعة تغيير الأوضة: تنقّل الأماكن، الديكور، الصوت ---------- */
  let devPrevRoom = state.room;
  let devVisitDay = devDayKey();
  const devVisitedToday = new Set([state.room]);
  let devLookSig = '';
  let devLastLevel = devLevel().lv;
  const devOnRoomChange = (roomId, prevId) => {
    const isPlace = DEV_PLACES.some(p => p.id === roomId);
    const wasPlace = DEV_PLACES.some(p => p.id === prevId);
    if (isPlace || wasPlace) {
      const r = ROOMS.find(x => x.id === roomId);
      if (r) {
        const fade = ui.querySelector('[data-role="roomfade"]');
        if (fade) {
          fade.style.transition = 'opacity .18s';
          fade.style.opacity = '.85';
          setTimeout(() => { fade.style.opacity = '0'; }, 220);
        }
        kid.position.set(r.kid[0], r.kid[1], r.kid[2]);
        kidTarget.set(r.kid[0], r.kid[1], r.kid[2]);
        kidPath = [];
      }
    }
    if (devVisitDay !== devDayKey()) { devVisitDay = devDayKey(); devVisitedToday.clear(); }
    if (!devVisitedToday.has(roomId)) {
      devVisitedToday.add(roomId);
      devStat('visit');
    }
    placeBtn.style.display = isPlace ? 'block' : 'none';
    if (!isPlace) placeEl.style.display = 'none';
    for (const key in devDecorGroups)
      devDecorGroups[key].visible = key.indexOf(roomId + ':') === 0;
    for (const key in devWallPanels) devWallPanels[key].visible = key === roomId;
    for (const key in devRugMeshes) devRugMeshes[key].visible = key.split(':')[0] === roomId;
    applyDecorRoom(roomId);
    devAmbient.room = roomId;
    devAmbient.step = 0;
    paintPlaceChips();
  };
  setInterval(() => {
    if (state.room !== devPrevRoom) {
      const prev = devPrevRoom;
      devPrevRoom = state.room;
      try { devOnRoomChange(state.room, prev); } catch (e) {}
    }
    hubBtn.style.visibility = ui.classList.contains('sheet-open') ? 'hidden' : 'visible';
    try { devPetTick(); devTreasureTick(); } catch (e) {}
    const mapEl2 = ui.querySelector('[data-role="map"]');
    if (mapEl2 && mapEl2.style.display !== 'none') paintPlaceChips();
    const sig = JSON.stringify((outfitOf().devLook || {})) + '|' + (kid.userData.isModel ? 'm' : 'p');
    if (sig !== devLookSig) { devLookSig = sig; try { applyDevLook(); } catch (e) {} }
    const lv = devLevel().lv;
    if (lv > devLastLevel) {
      devLastLevel = lv;
      addCoins(10);
      celebrate('مستوى جديد! ⭐', 'بقيت مستوى ' + lv + ' · +١٠ عملة', '🏆');
    }
  }, 400);
  /* أول تطبيق: الديكور والإكسسوارات والشكل من الحفظ */
  try {
    for (const roomId in devSave().d.decor) applyDecorRoom(roomId);
    applyDecorRoom(state.room);
    applyFamAcc();
    applyDevLook();
    paintPlaceChips();
    applySeason();
    if (devD().d.pet) buildPet();
    placeBtn.style.display = DEV_PLACES.some(p => p.id === state.room) ? 'block' : 'none';
  } catch (e) {}


  /* =====================================================================
     k4: شاشة الأهل + حد وقت اللعب + نشاط بره الشاشة + حديقة التحفيظ
     الأهل والأمان ببلاش، وحديقة التحفيظ بالعملات زي قاعدة محمود.
     ===================================================================== */
  const PARENT_KEY = 'bayti.parent';
  /* جوه تطبيق أندرويد (window.BilyaPush) مفيش أى مدخل للأهل من جوه ٣د:
     الدوت المخفى، «الأهل» فى المزيد، وزرار «أنا ولي الأمر» فى شاشة نهاية اليوم.
     الطريق الوحيد هو الدايرة العايمة بتاعة التطبيق. فى المتصفح كل حاجة زى ما هى. */
  /* ملاحظة مهمة: window.BilyaPush لوحده مش دليل — push.js بيعرّفه فى المتصفح كمان.
     فبنعتمد على علامات التطبيق الحقيقية: جسر أصلى (BilyaNative/BilyaApp/AndroidBridge)
     أو WebView أندرويد (الـUA فيه "; wv)"). لو التطبيق بيحقن علامة تانية، ضيف اسمها هنا. */
  const IN_APP = (() => {
    try {
      if (typeof window === 'undefined') return false;
      if (window.BilyaNative || window.BilyaApp || window.AndroidBridge) return true;
      if (window.BilyaPush && (window.BilyaPush.native === true || window.BilyaPush.isNative === true)) return true;
      const ua = navigator.userAgent || '';
      if (/BilyaApp|Bilya/i.test(ua)) return true; /* توكن التطبيق: UA بيبقى فيه BilyaApp/1.4 */
      if (/Android/i.test(ua) && /;\s*wv\)/i.test(ua)) return true; /* WebView جوه التطبيق */
      return false;
    } catch (e) { return false; }
  })();
  const parentLoad = () => {
    let d;
    try { d = JSON.parse(localStorage.getItem(PARENT_KEY) || '{}') || {}; } catch (e) { d = {}; }
    d.limitMin = Math.max(0, Math.min(1440, d.limitMin | 0));
    d.limitBy = (d.limitBy && typeof d.limitBy === 'object') ? d.limitBy : {};
    /* ترحيل الحد القديم (رقم واحد للكل) لحد لكل طفل — مرة واحدة بس */
    if (!d.limitMigrated) {
      for (const c of CHILDREN) if (!(c.id in d.limitBy)) d.limitBy[c.id] = d.limitMin;
      d.limitMigrated = 1;
    }
    for (const c of CHILDREN) d.limitBy[c.id] = Math.max(0, Math.min(1440, d.limitBy[c.id] | 0));
    d.play = d.play && typeof d.play === 'object' ? d.play : {};
    d.extra = d.extra && typeof d.extra === 'object' ? d.extra : {};
    return d;
  };
  const parentSave = (d) => { try { localStorage.setItem(PARENT_KEY, JSON.stringify(d)); } catch (e) {} };

  /* ---- صوت شاشة الأهل: باك صغير خاص بالحد (audio/plimit.json) ----
     مفاتيحه من بره فهرس الصوت العام، عشان شاشة الأهل تفضل مستقلة. */
  /* باكات صوت صغيرة خاصة بالشاشات الجديدة (نفس شكل باقى الباكات: مفتاح → data URL) */
  const CLIP_PACKS = { plimit: { data: null, req: null }, shopnames: { data: null, req: null }, bird: { data: null, req: null } };
  const clipLoad = (pack) => {
    const P = CLIP_PACKS[pack] || (CLIP_PACKS[pack] = { data: null, req: null });
    if (P.data) return Promise.resolve(P.data);
    if (!P.req) {
      P.req = fetch(new URL('./audio/' + pack + '.json', import.meta.url).href)
        .then((r) => (r.ok ? r.json() : {}))
        .then((j) => { P.data = (j && typeof j === 'object') ? j : {}; return P.data; })
        .catch(() => { P.data = {}; return P.data; });
    }
    return P.req;
  };
  /* باك العصفور كان ميجا واحدة بتتنزّل كلها أول نطق (٣٢ مقطع). بقى ٦ ملفات
     بالأوضة: audio/bird/<pack>.json — أكبر ملف ١٩٤ كيلو بدل ١٠٧٦. المفاتيح
     الكاملة زى ما هى جوه كل ملف، ولو المفتاح مش فى الجدول بنقرا bird_help. */
  const BIRD_PACKS = {
    bird_outside: ['bird_outside', 'bird_outside_free', 'bird_outside_help', 'bird_garden', 'bird_beach'],
    bird_living: ['bird_living', 'bird_dining', 'bird_bedroom', 'bird_balcony', 'bird_stairs'],
    bird_kitchen: ['bird_kitchen', 'bird_laundry', 'bird_bath', 'bird_bath2', 'bird_pool'],
    bird_prayer: ['bird_prayer', 'bird_mosque', 'bird_school', 'bird_office', 'bird_terrace'],
    bird_play: ['bird_play', 'bird_playRoom', 'bird_guest', 'bird_guestRoom', 'bird_parents', 'bird_parentsBalcony'],
    bird_help: ['bird_airport', 'bird_farm', 'bird_hospital', 'bird_market', 'bird_park', 'bird_roof'],
  };
  const BIRD_PACK_OF = {};
  for (const _bp in BIRD_PACKS) for (const _bk of BIRD_PACKS[_bp]) BIRD_PACK_OF[_bk] = _bp;
  const CLIP_URLS = new Map();
  const clipLoadUrl = (url) => {
    if (!CLIP_URLS.has(url)) {
      CLIP_URLS.set(url, fetch(url)
        .then((r) => (r.ok ? r.json() : {}))
        .then((j) => (j && typeof j === 'object') ? j : {})
        .catch(() => ({})));
    }
    return CLIP_URLS.get(url);
  };
  let clipAudio = null;
  let plTitleTimer = null;
  const playClip = (pack, key) => {
    try {
      const sb = document.querySelector('[data-act="sound"]');
      if (sb && /مقفول/.test(sb.textContent || '')) return;
      const load = (pack === 'bird')
        ? clipLoadUrl(new URL('./audio/bird/' + encodeURIComponent(BIRD_PACK_OF[key] || 'bird_help') + '.json', import.meta.url).href)
        : clipLoad(pack);
      load.then((pk) => {
        const src = pk && pk[key];
        if (!src) return;                       /* المقطع لسه ماوصلش: نسكت من غير ما نكسر */
        try { stopVoice(); } catch (e) {}
        if (clipAudio) { try { clipAudio.pause(); clipAudio.remove(); } catch (e) {} }
        const a = new Audio();
        a.src = src;
        a.preload = 'auto';
        a.setAttribute('data-bayti-voice', key);
        a.style.display = 'none';
        document.body.appendChild(a);
        a.onended = () => { try { a.remove(); } catch (e) {} if (clipAudio === a) clipAudio = null; };
        a.onerror = () => { try { a.remove(); } catch (e) {} if (clipAudio === a) clipAudio = null; };
        clipAudio = a;
        const p = a.play();
        if (p && p.catch) p.catch(() => {});
      });
    } catch (e) {}
  };
  const speakLimit = (key) => {
    if (plTitleTimer) { clearTimeout(plTitleTimer); plTitleTimer = null; }
    playClip('plimit', key);
  };

  const playRec = (d, id) => {
    const today = devDayKey(), wk = devWeekKey();
    d.play[id] = d.play[id] || {};
    const r = d.play[id];
    if (r.day !== today) { r.day = today; r.secToday = 0; }
    if (r.week !== wk) { r.week = wk; r.secWeek = 0; }
    r.secToday = Math.max(0, Math.min(86400, r.secToday | 0));
    r.secWeek = Math.max(0, Math.min(604800, r.secWeek | 0));
    return r;
  };

  /* ---- حد وقت اللعب: لكل طفل لوحده (٢٥-١٢) ---- */
  const LIMIT_CHIPS = [
    { min: 30, label: 'نص ساعة' },
    { min: 60, label: 'ساعة' },
    { min: 90, label: 'ساعة ونص' },
    { min: 120, label: 'ساعتين' },
    { min: 180, label: '٣ ساعات' },
    { min: 240, label: '٤ ساعات' },
    { min: 0, label: 'بدون حد' },
  ];
  const arNum = (n) => String(n).replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[+x]);
  const timeWords = (min) => {
    const m = Math.round(min);
    if (!m) return 'بدون حد';
    if (m < 60) return arNum(m) + ' دقيقة';
    const h = Math.floor(m / 60), r = m % 60;
    const hw = h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : arNum(h) + ' ساعات';
    if (!r) return hw;
    if (r === 30) return hw + ' ونص';
    return hw + ' و' + arNum(r) + ' دقيقة';
  };
  const kidNameOf = (id) => (CHILDREN.find((c) => c.id === id) || {}).name || '';
  /* عنوان نهاية الوقت: بيقول الوقت اللي ولي الأمر حدده بالظبط */
  const endHead = (min) => {
    const m = Math.round(min);
    if (!m) return 'خلص وقت اللعب النهاردة!';
    if (m === 30) return 'خلصت نص الساعة!';
    if (m === 60) return 'خلصت الساعة!';
    if (m === 90) return 'خلصت الساعة ونص!';
    if (m === 120) return 'خلصت الساعتين!';
    return 'خلصت الـ' + timeWords(m) + '!';
  };
  const limitOf = (d, id) => Math.max(0, Math.min(1440, (d.limitBy && d.limitBy[id]) | 0));
  const extraOf = (d, id) => {
    const ex = d.extra[id];
    return (ex && ex.day === devDayKey()) ? Math.max(0, Math.min(240, ex.min | 0)) : 0;
  };
  const limitFor = (d, id) => {
    const base = limitOf(d, id);
    if (!base) return 0;
    return (base + extraOf(d, id)) * 60;
  };
  const fmtMin = (sec) => {
    const m = Math.round(sec / 60);
    if (m < 1) return 'أقل من دقيقة';
    return timeWords(m);
  };
  const OFFSCREEN = [
    { icon: '🧹', text: 'ساعد ماما في حاجة صغيرة في البيت' },
    { icon: '🎨', text: 'ارسم رسمة ووريها لبابا وماما' },
    { icon: '⚽', text: 'العب بالكورة شوية في مكان آمن' },
    { icon: '🌱', text: 'اسقي الزرع وكلم النبتة كلام حلو' },
    { icon: '📖', text: 'اقرا قصة قصيرة مع حد كبير' },
    { icon: '🧩', text: 'ركّب بازل أو العب لعبة تركيب' },
    { icon: '🤲', text: 'قول دعاء حلو لماما وبابا' },
    { icon: '🧸', text: 'رتّب لعبك وحط كل حاجة مكانها' },
  ];
  const offscreenOfDay = () => {
    const n = sdDayCairo();
    return OFFSCREEN[n % OFFSCREEN.length];
  };

  /* ---- شاشة «خلصنا النهاردة» ---- */
  const endEl = document.createElement('div');
  endEl.setAttribute('data-role', 'dayend');
  endEl.style.cssText = 'position:absolute;inset:0;z-index:95;display:none;align-items:center;justify-content:center;' +
    'background:rgba(24,32,54,.72);padding:16px;box-sizing:border-box';
  ui.appendChild(endEl);
  let dayEnded = false;
  const showDayEnd = () => {
    if (dayEnded) return;
    dayEnded = true;
    const a = offscreenOfDay();
    const cid = activeChild();
    const pd = parentLoad();
    const setMin = limitOf(pd, cid) + extraOf(pd, cid);
    const kid = kidNameOf(cid);
    endEl.innerHTML =
      '<div style="background:#fffbf2;border-radius:26px;padding:22px 18px;width:min(92vw,400px);text-align:center;' +
      'box-shadow:0 18px 50px rgba(0,0,0,.45);max-height:92%;overflow-y:auto;box-sizing:border-box">' +
      '<div style="font-size:52px;line-height:1.1">🌙</div>' +
      '<div style="font-size:23px;font-weight:800;color:#2e3a59;margin:6px 0">' + endHead(setMin) + '</div>' +
      '<div style="font-size:15px;color:#5b6b8c;line-height:1.7">' +
        (setMin
          ? 'ده حد وقت اللعب اللي ولي الأمر حدده' + (kid ? ' لـ' + kid : '') + ' النهاردة: <b>' + timeWords(setMin) + '</b><br>'
          : '') +
        'لعبت واتعلمت كتير النهاردة، برافو عليك 👏 دلوقتي وقت اللعب الحقيقي بره الشاشة.</div>' +
      '<div style="background:#eef7f1;border:2px solid #bfe3cd;border-radius:18px;padding:14px;margin:14px 0">' +
      '<div style="font-size:34px">' + a.icon + '</div>' +
      '<div style="font-weight:800;color:#1d7a4d;font-size:16px;line-height:1.6">نشاط النهاردة:<br>' + a.text + '</div></div>' +
      '<button data-end="parent" style="width:100%;min-height:52px;border:2px solid #e8dcc2;border-radius:16px;background:#fff;' +
      'color:#2e3a59;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer">👨‍👩‍👧 أنا ولي الأمر</button></div>';
    endEl.style.display = 'flex';
    try { stopVoice(); } catch (e) {}
    try { tone(523, .25, 'sine', .1); tone(659, .25, 'sine', .1, .18); tone(784, .35, 'sine', .1, .36); } catch (e) {}
    try { setTimeout(() => speakLimit('pl_end'), 700); } catch (e) {}
    /* قرار محمود: الدوسة العادية ميتة — الضغطة الطويلة ١٫٢ ث بس هى اللى تفتح بوابة الحساب */
    (() => {
      const b = endEl.querySelector('[data-end="parent"]');
      if (!b) return;
      if (IN_APP) { b.style.display = 'none'; b.setAttribute('aria-hidden', 'true'); return; } /* جوه التطبيق: مفيش بوابة */
      let t = null, armed = false;
      const start = (e) => {
        try { if (e && e.cancelable) e.preventDefault(); } catch (err) {}
        if (t) return;
        armed = false;
        t = setTimeout(() => {
          t = null; armed = true;
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
        }, 1200);
      };
      /* البوابة بتفتح بعد ما الصباع يتشال — عشان ما تفتحش تحت الصباع نفسه */
      const release = () => {
        if (t) { clearTimeout(t); t = null; try { toast('اسأل ماما أو بابا'); } catch (e) {} return; }
        if (armed) { armed = false; setTimeout(() => { try { openParentGate(true); } catch (e) {} }, 80); }
      };
      const cancel = () => { if (t) { clearTimeout(t); t = null; } armed = false; };
      ['pointerdown', 'touchstart'].forEach((ev) => b.addEventListener(ev, start, { passive: false }));
      ['pointerup', 'touchend'].forEach((ev) => b.addEventListener(ev, release));
      ['pointerleave', 'pointercancel', 'touchcancel'].forEach((ev) => b.addEventListener(ev, cancel));
      b.addEventListener('click', (e) => { try { e.preventDefault(); e.stopPropagation(); } catch (err) {} });
    })();
  };
  const hideDayEnd = () => { dayEnded = false; endEl.style.display = 'none'; };

  /* ---- تتبّع وقت اللعب وحدّ اليوم ---- */
  const checkDayEnd = (increment) => {
    const d = parentLoad();
    const id = activeChild();
    const r = playRec(d, id);
    if (increment) { r.secToday += 5; r.secWeek += 5; parentSave(d); }
    const lim = limitFor(d, id);
    if (lim && r.secToday >= lim && !dayEnded) showDayEnd();
    if (lim && r.secToday < lim && dayEnded) hideDayEnd();
  };
  checkDayEnd(false); /* إعادة التحميل ما تعدّيش حد اليوم */
  /* العدّاد مايعدّش وانت واقف على شاشة نهاية اليوم، ولا وشاشة الأهل مفتوحة،
     ولا وشاشة كلمة السر مفتوحة، ولا والتطبيق فى الخلفية — عشان «+١٠ دقايق» تفرق فعلًا. */
  setInterval(() => {
    if (document.hidden) return;
    /* اليوم اتغيّر والشاشة لسه مرفوعة؟ بنعيد الحساب كل تكة من غير ما نعدّ
       ثانية زيادة: playRec بيرجّع عدّاد اليوم الجديد لصفر فالشاشة تتشال،
       ولما حد اليوم الجديد يخلص تانى تتقفل. (كان return بيسيبها مقفولة للأبد) */
    if (dayEnded) { checkDayEnd(false); return; }
    try { if (parentEl.style.display === 'flex') return; } catch (e) {}
    try { if (lockSheet.style.display === 'flex') return; } catch (e) {}
    checkDayEnd(true);
  }, 5000);

  /* ---- تقرير طفل من حفظه (قراية بس) ---- */
  const childReport = (id) => {
    let sv = {}, lr = {};
    try { sv = JSON.parse(localStorage.getItem('bayti.save.' + id) || '{}') || {}; } catch (e) {}
    try { lr = JSON.parse(localStorage.getItem('bayti.learning.' + id) || '{}') || {}; } catch (e) {}
    const q = lr.quran || {};
    const ayahs = Object.keys(q).filter(k => (q[k] | 0) >= 3).length;
    let surahs = 0;
    try {
      const Q = (typeof window !== 'undefined' && window.QURAN_DATA) || { surahs: {} };
      for (const sid of Object.keys(Q.surahs || {})) {
        const vs = (Q.surahs[sid] && Q.surahs[sid].ayahs) || [];
        if (!vs.length) continue;
        const k3 = String(sid).padStart(3, '0');
        if (vs.every((v, i) => ((q[k3 + String(i + 1).padStart(3, '0')]) | 0) >= 3)) surahs++;
      }
    } catch (e) {}
    const d = parentLoad();
    const r = playRec(d, id);
    return {
      coins: sv.coins | 0, stars: sv.stars | 0,
      places: Array.isArray(sv.visitedRooms) ? sv.visitedRooms.length : 0,
      ayahs, surahs,
      stories: Object.keys(lr.sitSeen || {}).length,
      pillars: Object.keys(lr.pillars || {}).filter(k => lr.pillars[k]).length,
      secToday: r.secToday, secWeek: r.secWeek,
    };
  };

  /* ---- شاشة الأهل خلف بوابة حساب ---- */
  const parentEl = document.createElement('div');
  parentEl.setAttribute('data-role', 'parent');
  parentEl.style.cssText = 'position:fixed;inset:0;z-index:96;display:none;align-items:center;justify-content:center;' +
    'background:rgba(18,24,40,.62);padding:calc(10px + env(safe-area-inset-top,0px)) 8px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;overflow:auto';
  ui.appendChild(parentEl);

  /* زر الإشعارات بيتخفى وقت شاشة الأهل والقفل (مش بيتمسح، بيفضل فى الصفحة) */
  /* قرار محمود: زرار الإشعارات مخفى على كل الشاشات إلا شاشة الأهل.
     مخفى مش متمسح. بنستخدم CSS بـ!important عشان أى كود تانى (push.js)
     ما يقدرش يرجّعه باين، والزرار بيفضل فى الصفحة ويشتغل عادى جوه شاشة الأهل. */
  try {
    const st = document.createElement('style');
    st.id = 'bilya-push-hide';
    st.textContent = '#bilya-push-btn{display:none !important;pointer-events:none !important}' +
      'body.bilya-parents-open #bilya-push-btn{display:flex !important;pointer-events:auto !important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
  const syncPushBtn = () => {
    const pb = document.getElementById('bilya-push-btn');
    try { document.body.classList.toggle('bilya-parents-open', !!(parentEl.style.display && parentEl.style.display !== 'none')); } catch (e) {}
    if (!pb) return;
    /* قرار محمود: زرار الإشعارات مخفى على كل الشاشات إلا شاشة الأهل.
       مخفى مش متمسح — الزرار لسه فى الصفحة، وبيفضل يقدر يطلب الإذن
       لما الأب يدوس مفتاح الإشعارات جوه شاشة الأهل. */
    const parentsOpen = parentEl.style.display && parentEl.style.display !== 'none';
    pb.style.visibility = parentsOpen ? '' : 'hidden';
    pb.style.pointerEvents = parentsOpen ? '' : 'none';
  };
  try { new MutationObserver(syncPushBtn).observe(parentEl, { attributes: true, attributeFilter: ['style'] }); } catch (e) {}
  setInterval(syncPushBtn, 1000);
  let parentChild = activeChild();
  let gateAnswer = 0;
  let parentTitleSpoken = false;
  const parentCard = (inner) =>
    '<div style="background:#fffbf2;border-radius:24px;padding:16px 16px calc(96px + env(safe-area-inset-bottom,0px));width:min(94vw,440px);max-height:calc(100vh - 30px);overflow-y:auto;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.45);box-sizing:border-box;position:relative">' + inner + '</div>';
  const pBtn = (bg, col) => 'border:2px solid #e8dcc2;border-radius:14px;padding:10px 8px;min-height:50px;background:' +
    (bg || '#fff') + ';color:' + (col || '#2e3a59') + ';cursor:pointer;font-family:inherit;font-weight:800;font-size:14px;width:100%;box-sizing:border-box';
  /* ---- حد المحاولات ثابت: بيتحفظ فى localStorage فإعادة فتح الصفحة ما بتصفّرهوش ----
     (كان gateFails/gateLockUntil متغيّرين فى الذاكرة، فالريفريش كان بيصفّر القفل) */
  const LOCK_TRY_KEY = 'bayti.lockTries';
  const lockTries = () => {
    try {
      const o = JSON.parse(localStorage.getItem(LOCK_TRY_KEY) || '{}') || {};
      /* مهم: التواريخ أرقام كبيرة — |0 بيقصّها لـ32 بت فالقفل كان بيضيع. بنستخدم + */
      return { gate: o.gate | 0, pass: o.pass | 0, rec: o.rec | 0,
        gateUntil: +o.gateUntil || 0, passUntil: +o.passUntil || 0, recUntil: +o.recUntil || 0 };
    } catch (e) { return { gate: 0, pass: 0, rec: 0, gateUntil: 0, passUntil: 0, recUntil: 0 }; }
  };
  const lockTriesSave = (o) => { try { localStorage.setItem(LOCK_TRY_KEY, JSON.stringify(o)); } catch (e) {} };
  const lockBlockedFor = (kind) => {
    const o = lockTries(); const u = +o[kind + 'Until'] || 0;
    return u > Date.now() ? Math.ceil((u - Date.now()) / 1000) : 0;
  };
  const lockFail = (kind) => {
    const o = lockTries(); o[kind] = (o[kind] | 0) + 1;
    if (o[kind] >= 5) { o[kind] = 0; o[kind + 'Until'] = Date.now() + 60000; }
    lockTriesSave(o); return o;
  };
  const lockOk = (kind) => { const o = lockTries(); o[kind] = 0; o[kind + 'Until'] = 0; lockTriesSave(o); };
  let gateFails = 0, gateLockUntil = 0;
  function openParentGate(fromEnd) {
    const a = 23 + Math.floor(Math.random() * 67), b = 3 + Math.floor(Math.random() * 7);
    gateAnswer = a * b;
    parentEl.innerHTML = parentCard(
      '<div style="text-align:center;font-size:20px;font-weight:800;color:#2e3a59">👨‍👩‍👧 شاشة الأهل</div>' +
      '<div style="text-align:center;color:#6b7a99;font-size:13.5px;margin:6px 0 12px">عشان نتأكد إنك حد كبير، جاوب:</div>' +
      '<div style="text-align:center;font-size:30px;font-weight:800;color:#2e3a59" dir="ltr">' + arNum(a) + ' × ' + arNum(b) + ' = ؟</div>' +
      '<input data-gate="in" inputmode="numeric" type="text" autocomplete="off" style="width:100%;min-height:54px;margin:12px 0;border:2px solid #e8dcc2;' +
      'border-radius:14px;text-align:center;font-size:22px;font-family:inherit;box-sizing:border-box" placeholder="الناتج">' +
      '<div data-gate="err" style="display:none;text-align:center;color:#c0392b;font-weight:700;margin-bottom:8px">مش صح، جرّب تاني</div>' +
      '<button data-gate="ok" style="' + pBtn('#2e6f5e', '#fff') + '">دخول</button>' +
      '<button data-gate="cancel" style="' + pBtn() + ';margin-top:8px">رجوع للعب</button>');
    parentEl.style.display = 'flex';
    const inp = parentEl.querySelector('[data-gate="in"]');
    const tryIn = () => {
      const now = Date.now();
      const errEl = parentEl.querySelector('[data-gate="err"]');
      const blocked = lockBlockedFor('gate');
      if (blocked) {
        if (errEl) { errEl.textContent = 'استنى ' + arNum(blocked) + ' ثانية وجرّب تاني'; errEl.style.display = 'block'; }
        return;
      }
      const val = parseInt(String(inp.value || '').replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)), 10) || 0;
      if (val === gateAnswer) {
        lockOk('gate'); gateFails = 0; gateLockUntil = 0;
        /* البوابة الحسابية للطفل بس — لو فيه كلمة سر متعينة، البوابة ما تدخلش شاشة الأهل؛
           بتفتح شاشة كلمة السر وبس. شاشة الأهل نفسها مقفولة بكلمة السر. */
        if (passHashOf()) { parentEl.style.display = 'none'; openLockSheet('enter'); }
        else renderParent();
      } else {
        const o = lockFail('gate');
        gateFails = o.gate | 0; gateLockUntil = +o.gateUntil || 0;
        openParentGate(fromEnd); /* سؤال جديد كل مرة غلط */
        const err = parentEl.querySelector('[data-gate="err"]');
        if (err) {
          err.textContent = (+o.gateUntil || 0) > Date.now()
            ? 'محاولات كتير غلط — استنى دقيقة وجرّب تاني'
            : 'مش صح، جرّب تاني (فاضل ' + arNum(5 - (o.gate | 0)) + ' محاولات)';
          err.style.display = 'block';
        }
      }
    };
    parentEl.querySelector('[data-gate="ok"]').onclick = tryIn;
    inp.onkeydown = (e) => { if (e.key === 'Enter') tryIn(); };
    parentEl.querySelector('[data-gate="cancel"]').onclick = () => { parentEl.style.display = 'none'; };
  }

  /* =====================================================================
     القفل المخفي: دوت شفاف ١٠٪ + ضغطة ١.٢ ثانية → شاشة الأهل بكلمة سر.
     كلمة السر بتتحفظ فى bayti.parent (هاش SHA-256، مش النص).
     مفيش كلمة سر فى الكود، وأول مرة بيطلب من الأهل يحددوها.
     بوابة الحساب (gateAnswer) زى ما هى — القفل ده طريق تانى ليها.
     ===================================================================== */
  const PASS_FIELD = 'passHash';
  /* كود استرجاع ٦ أرقام: بيتولّد مع كلمة السر، بيتعرض لولى الأمر مرة واحدة،
     والهاش بس بيتخزن. مفاتيح ٣د مستقلة عن ٢د (السجل ده bayti.parent بتاع ٣د). */
  const REC_FIELD = 'recHash';
  /* تطبيع الأرقام: عربى ٠-٩ وفارسى ۰-۹ -> 0-9، عشان البوابة تقبل الاتنين */
  const normDigits = (t) => String(t == null ? '' : t)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
  const hashRaw = async (t) => {
    const txt = 'bayti-lock:' + String(t);
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      let h = 5381;
      for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0;
      return 'djb:' + (h >>> 0).toString(16);
    }
  };
  const hashPass = async (t) => {
    const txt = 'bayti-lock:' + normDigits(t);
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      /* من غير crypto: هاش بسيط — الحماية هنا من الطفل مش من مخترق */
      let h = 5381;
      for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) | 0;
      return 'djb:' + (h >>> 0).toString(16);
    }
  };
  const passHashOf = () => (parentLoad()[PASS_FIELD] || '');

  const lockEl = document.createElement('div');
  lockEl.setAttribute('data-role', 'lockdot');
  lockEl.style.cssText = 'position:fixed;left:4px;bottom:calc(4px + env(safe-area-inset-bottom,0px));' +
    'width:18px;height:18px;border-radius:50%;background:#22304f;opacity:.05;z-index:70;' +
    'touch-action:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(lockEl);
  if (IN_APP) { lockEl.style.display = 'none'; lockEl.setAttribute('aria-hidden', 'true'); } /* جوه التطبيق: مخفى ومعطّل */

  const lockSheet = document.createElement('div');
  lockSheet.style.cssText = 'position:fixed;inset:0;z-index:97;display:none;align-items:center;justify-content:center;' +
    'background:rgba(18,24,40,.62);padding:12px;box-sizing:border-box';
  document.body.appendChild(lockSheet);

  const lockBtn = (bg, col, extra) => 'border:2px solid #e8dcc2;border-radius:14px;padding:11px 8px;min-height:50px;' +
    'background:' + (bg || '#fff') + ';color:' + (col || '#2e3a59') + ';cursor:pointer;font-family:inherit;' +
    'font-weight:800;font-size:14.5px;width:100%;box-sizing:border-box;' + (extra || '');

  /* mode: 'set' (أول مرة / تغيير) أو 'enter' */
  function openLockSheet(mode, onOk) {
    const first = !passHashOf();
    const isSet = mode === 'set';
    /* تغيير كلمة السر لازم يطلب القديمة — مفيش تغيير من غيرها */
    const needOld = isSet && !first;
    const iSty = 'width:100%;min-height:52px;margin-bottom:8px;border:2px solid #e8dcc2;border-radius:14px;' +
      'text-align:center;font-size:22px;font-family:inherit;box-sizing:border-box';
    lockSheet.innerHTML =
      '<div style="background:#fffbf2;border-radius:24px;padding:18px;width:min(94vw,400px);direction:rtl;' +
      'font-family:system-ui;box-shadow:0 18px 50px rgba(0,0,0,.45)">' +
      '<div style="text-align:center;font-size:19px;font-weight:800;color:#2e3a59">🔒 ' +
        (isSet ? (first ? 'حدد كلمة سر للأهل' : 'غيّر كلمة السر') : 'كلمة السر') + '</div>' +
      (first && isSet
        ? '<div style="margin:8px 0 10px;background:#fff3d6;border:2px solid #f0d79a;border-radius:12px;padding:9px;' +
          'font-size:12.5px;color:#8a5a00;font-weight:700;line-height:1.6">اختار كلمة سر للأهل. ' +
          'كلمة السر دى هى اللى بتقفل شاشة الأهل ومنها بس تتغير.</div>'
        : '<div style="text-align:center;color:#6b7a99;font-size:13px;margin:6px 0 10px">' +
          (isSet ? (needOld ? 'اكتب القديمة وبعدين الجديدة (٤ أرقام على الأقل)' : '٤ أرقام على الأقل') : 'اكتب كلمة السر') + '</div>') +
      (needOld ? '<input data-lock="old" inputmode="numeric" type="password" autocomplete="off" ' +
        'style="' + iSty + '" placeholder="كلمة السر القديمة">' : '') +
      '<input data-lock="a" inputmode="numeric" type="password" autocomplete="new-password" ' +
        'style="' + iSty + '" placeholder="' +
        (isSet ? 'كلمة السر الجديدة' : 'كلمة السر') + '">' +
      (isSet ? '<input data-lock="b" inputmode="numeric" type="password" autocomplete="new-password" ' +
        'style="' + iSty + '" placeholder="تأكيد كلمة السر">' : '') +
      '<div data-lock="err" style="display:none;text-align:center;color:#c0392b;font-weight:700;margin-bottom:8px"></div>' +
      '<button data-lock="ok" style="' + lockBtn('#2e6f5e', '#fff') + '">' + (isSet ? 'احفظ' : 'دخول') + '</button>' +
      '<button data-lock="cancel" style="' + lockBtn() + ';margin-top:8px">رجوع للعب</button>' +
      (!isSet ? '<button data-lock="forgot" style="' + lockBtn('#fff', '#8a5a00') + ';margin-top:8px">🔑 نسيت كلمة السر؟</button>' : '') + '</div>';
    lockSheet.style.display = 'flex';
    const OLD = lockSheet.querySelector('[data-lock="old"]');
    const A = lockSheet.querySelector('[data-lock="a"]');
    const B = lockSheet.querySelector('[data-lock="b"]');
    const err = lockSheet.querySelector('[data-lock="err"]');
    const say = (t) => { err.textContent = t; err.style.display = 'block'; };
    /* قرار محمود: مفيش فوكس أوتوماتيك — الكيبورد بيفتح بس لما حد يدوس على الخانة */
    lockSheet.querySelector('[data-lock="cancel"]').onclick = () => { lockSheet.style.display = 'none'; };
    /* مسار «نسيت كلمة السر؟»: بيشيل كلمة السر بس — تقدّم الأطفال والعملات والمهام
       ما بيتلمسش خالص. الضغط لازم يكون مطوّل ١.٥ ثانية عشان ما يتفتحش بالغلط. */
    const forgotBtn = lockSheet.querySelector('[data-lock="forgot"]');
    if (forgotBtn) forgotBtn.onclick = () => { try { openRecovery(); } catch (e) {} };
    /* استرجاع بكود ٦ أرقام — مفيش مسح لكلمة السر من غير الكود */
    function openRecovery() {
      const hasCode = !!parentLoad()[REC_FIELD];
      if (!hasCode) {
        lockSheet.innerHTML = '<div style="background:#fffbf2;border-radius:24px;padding:18px;width:min(94vw,400px);direction:rtl;font-family:system-ui;box-shadow:0 18px 50px rgba(0,0,0,.45)">' +
          '<div style="text-align:center;font-size:19px;font-weight:800;color:#2e3a59">🔑 نسيت كلمة السر؟</div>' +
          '<div style="margin:10px 0;background:#fdecea;border:2px solid #f3b8b0;border-radius:12px;padding:10px;font-size:13px;font-weight:700;color:#8a2a1e;line-height:1.7">' +
            'مفيش كود استرجاع محفوظ على الجهاز ده.<br>الكود بيتولّد لما تحدد أو تغيّر كلمة السر — فلو فاكرها، غيّرها من شاشة الأهل وهيطلعلك كود جديد.</div>' +
          '<button data-lock="rback" style="' + lockBtn() + '">رجوع</button></div>';
        lockSheet.querySelector('[data-lock="rback"]').onclick = () => { try { openLockSheet(mode, onOk); } catch (e) {} };
        return;
      }
      lockSheet.innerHTML = '<div style="background:#fffbf2;border-radius:24px;padding:18px;width:min(94vw,400px);direction:rtl;font-family:system-ui;box-shadow:0 18px 50px rgba(0,0,0,.45)">' +
        '<div style="text-align:center;font-size:19px;font-weight:800;color:#2e3a59">🔑 كود الاسترجاع</div>' +
        '<div style="text-align:center;color:#6b7a99;font-size:13px;margin:6px 0 10px">اكتب الـ٦ أرقام اللى ظهرتلك وقت ما حددت كلمة السر</div>' +
        '<input data-lock="rc" inputmode="numeric" maxlength="6" type="tel" autocomplete="off" style="' + iSty + '" placeholder="٦ أرقام">' +
        '<div data-lock="rerr" style="display:none;text-align:center;color:#c0392b;font-weight:700;margin-bottom:8px"></div>' +
        '<button data-lock="rok" style="' + lockBtn('#2e6f5e', '#fff') + '">تأكيد الكود</button>' +
        '<button data-lock="rback" style="' + lockBtn() + ';margin-top:8px">رجوع</button></div>';
      const RC = lockSheet.querySelector('[data-lock="rc"]');
      const RERR = lockSheet.querySelector('[data-lock="rerr"]');
      const rSay = (t) => { RERR.textContent = t; RERR.style.display = 'block'; };
      lockSheet.querySelector('[data-lock="rback"]').onclick = () => { try { openLockSheet(mode, onOk); } catch (e) {} };
      lockSheet.querySelector('[data-lock="rok"]').onclick = async () => {
        const blocked = lockBlockedFor('rec');
        if (blocked) return rSay('محاولات كتير غلط — استنى ' + arNum(blocked) + ' ثانية وجرّب تاني');
        const code = String(RC.value || '').replace(/\D/g, '');
        if (code.length !== 6) return rSay('اكتب ٦ أرقام');
        const want = parentLoad()[REC_FIELD] || '';
        const got = await hashPass(code);
        if (got !== want) {
          const o = lockFail('rec');
          if ((+o.recUntil || 0) > Date.now()) return rSay('محاولات كتير غلط — استنى دقيقة وجرّب تاني');
          RC.value = '';
          return rSay('الكود مش صح، جرّب تاني (فاضل ' + arNum(Math.max(0, 5 - (o.rec | 0))) + ' محاولات)');
        }
        lockOk('rec');
        /* كود صح → كلمة سر جديدة، من غير مسح أى تقدّم */
        lockSheet.innerHTML = '<div style="background:#fffbf2;border-radius:24px;padding:18px;width:min(94vw,400px);direction:rtl;font-family:system-ui;box-shadow:0 18px 50px rgba(0,0,0,.45)">' +
          '<div style="text-align:center;font-size:19px;font-weight:800;color:#2e3a59">🔒 كلمة سر جديدة</div>' +
          '<div style="text-align:center;color:#6b7a99;font-size:13px;margin:6px 0 10px">٤ أرقام على الأقل</div>' +
          '<input data-lock="na" inputmode="numeric" type="password" autocomplete="new-password" style="' + iSty + '" placeholder="كلمة السر الجديدة">' +
          '<input data-lock="nb" inputmode="numeric" type="password" autocomplete="new-password" style="' + iSty + '" placeholder="تأكيد كلمة السر">' +
          '<div data-lock="nerr" style="display:none;text-align:center;color:#c0392b;font-weight:700;margin-bottom:8px"></div>' +
          '<button data-lock="nok" style="' + lockBtn('#2e6f5e', '#fff') + '">احفظ</button></div>';
        const NA = lockSheet.querySelector('[data-lock="na"]');
        const NB = lockSheet.querySelector('[data-lock="nb"]');
        const NERR = lockSheet.querySelector('[data-lock="nerr"]');
        lockSheet.querySelector('[data-lock="nok"]').onclick = async () => {
          const a = String(NA.value || '').trim(), b = String(NB.value || '').trim();
          if (a.length < 4) { NERR.textContent = '٤ أرقام على الأقل'; NERR.style.display = 'block'; return; }
          if (a !== b) { NERR.textContent = 'التأكيد مش مطابق'; NERR.style.display = 'block'; return; }
          const dd = parentLoad();
          dd[PASS_FIELD] = await hashPass(a);
          parentSave(dd);
          lockSheet.style.display = 'none';
          try { toast('اتغيرت كلمة السر 🔒 — تقدّم الأطفال زى ما هو'); } catch (e) {}
          renderParent(); parentEl.style.display = 'flex';
        };
      };
    }
    const checkPass = async (raw) => {
      const want = passHashOf();
      const got = await hashPass(raw);
      /* توافق خلفى: كلمة سر قديمة اتخزنت قبل تطبيع الأرقام */
      if (got === want) return true;
      try { return (await hashRaw(raw)) === want; } catch (e) { return false; }
    };
    const submit = async () => {
      const a = String(A.value || '').trim();
      if (isSet) {
        if (needOld) {
          const blocked = lockBlockedFor('pass');
          if (blocked) return say('محاولات كتير غلط — استنى ' + arNum(blocked) + ' ثانية وجرّب تاني');
          const oldOk = await checkPass(String((OLD && OLD.value) || '').trim());
          if (!oldOk) {
            const o = lockFail('pass');
            if (OLD) OLD.value = '';
            return say((+o.passUntil || 0) > Date.now()
              ? 'محاولات كتير غلط — استنى دقيقة وجرّب تاني'
              : 'كلمة السر القديمة مش صح، جرّب تاني (فاضل ' + arNum(5 - (o.pass | 0)) + ' محاولات)');
          }
          lockOk('pass');
        }
        if (a.length < 4) return say('٤ أرقام على الأقل');
        if (B && a !== String(B.value || '').trim()) return say('التأكيد مش مطابق');
        const recCode = String(Math.floor(100000 + Math.random() * 900000));
        await (async () => {
          const d = parentLoad();
          d[PASS_FIELD] = await hashPass(a);
          d[REC_FIELD] = await hashPass(recCode);   /* الهاش بس هو اللى بيتخزن */
          parentSave(d);
        })();
        /* الكود بيظهر مرة واحدة بس — بعدها مفيش طريقة تعرضه تانى */
        lockSheet.innerHTML = '<div style="background:#fffbf2;border-radius:24px;padding:18px;width:min(94vw,400px);direction:rtl;font-family:system-ui;box-shadow:0 18px 50px rgba(0,0,0,.45)">' +
          '<div style="text-align:center;font-size:19px;font-weight:800;color:#2e3a59">🔑 كود الاسترجاع</div>' +
          '<div style="margin:10px 0;background:#fff3d6;border:2px solid #f0d79a;border-radius:12px;padding:12px;text-align:center">' +
            '<div dir="ltr" style="font-family:ui-monospace,Menlo,monospace;font-size:34px;font-weight:800;letter-spacing:6px;color:#2e3a59">' + recCode + '</div></div>' +
          '<div style="background:#fdecea;border:2px solid #f3b8b0;border-radius:12px;padding:10px;font-size:13px;font-weight:700;color:#8a2a1e;line-height:1.7">' +
            'اكتب الكود ده واحفظه فى مكان أمين. <b>مش هيظهر تانى</b>، وهو الطريقة الوحيدة لو نسيت كلمة السر. ' +
            'من غيره مش هتقدر تدخل شاشة الأهل تانى.</div>' +
          '<button data-lock="recok" style="' + lockBtn('#2e6f5e', '#fff') + ';margin-top:10px">حفظت الكود ✅</button></div>';
        lockSheet.querySelector('[data-lock="recok"]').onclick = () => {
          lockSheet.style.display = 'none';
          renderParent(); parentEl.style.display = 'flex';
          try { toast('اتحفظت كلمة السر 🔒'); } catch (e) {}
        };
        return;
      }
      const blocked = lockBlockedFor('pass');
      if (blocked) return say('محاولات كتير غلط — استنى ' + arNum(blocked) + ' ثانية وجرّب تاني');
      const ok = await checkPass(a);
      if (ok) {
        lockOk('pass');
        lockSheet.style.display = 'none';
        if (typeof onOk === 'function') { try { onOk(); } catch (e) {} }
        else { renderParent(); parentEl.style.display = 'flex'; }
      } else {
        const o = lockFail('pass');
        say((+o.passUntil || 0) > Date.now()
          ? 'محاولات كتير غلط — استنى دقيقة وجرّب تاني'
          : 'مش صح، جرّب تاني (فاضل ' + arNum(5 - (o.pass | 0)) + ' محاولات)');
        A.value = '';
      }
    };
    lockSheet.querySelector('[data-lock="ok"]').onclick = submit;
    const onKey = (e) => { if (e.key === 'Enter') submit(); };
    if (OLD) OLD.onkeydown = onKey;
    A.onkeydown = onKey; if (B) B.onkeydown = onKey;
  }

  /* ضغطة طويلة ١.٢ ثانية على الدوت */
  let lockTimer = null;
  const lockStart = (e) => {
    try { if (e && e.cancelable) e.preventDefault(); } catch (err) {}
    if (IN_APP) return; /* جوه التطبيق: الدوت مش بيفتح حاجة */
    if (lockTimer) return; /* pointerdown+touchstart بيوصلوا مع بعض — تايمر واحد بس، عشان الضغطة القصيرة ما تفتحش */
    lockTimer = setTimeout(() => {
      lockTimer = null;
      /* أول ضبط لكلمة السر بقى من جوّه شاشة الأهل بس (بعد البوابة) — مش من أى مكان.
         فالدوت لما مفيش كلمة سر بيفتح البوابة الحسابية، وبعدها شاشة الأهل. */
      if (passHashOf()) openLockSheet('enter'); else openParentGate(false);
    }, 1200);
  };
  const lockStop = () => { if (lockTimer) { clearTimeout(lockTimer); lockTimer = null; } };
  lockEl.addEventListener('pointerdown', lockStart);
  lockEl.addEventListener('pointerup', lockStop);
  lockEl.addEventListener('pointerleave', lockStop);
  lockEl.addEventListener('pointercancel', lockStop);
  lockEl.addEventListener('touchstart', lockStart, { passive: false });
  lockEl.addEventListener('touchend', lockStop);
  lockEl.addEventListener('touchcancel', lockStop);
  lockEl.addEventListener('contextmenu', (e) => { try { e.preventDefault(); } catch (err) {} });

  /* زرار «تغيير كلمة السر» بقى جزء من شاشة الأهل نفسها (تحت الباسورد).
     السبب: كان MutationObserver بيلزقه على أى كارت، فكان بيظهر على كارت بوابة الحساب
     قبل ما تتحل، ودوسته بتفتح تغيير كلمة السر من غير القديمة وتدخل شاشة الأهل.
     دلوقتى: الزرار فى HTML شاشة الأهل بس (شوف renderParent) — مفيش أى نسخة على البوابة. */
  function renderParent() {
    const d = parentLoad();
    const rep = childReport(parentChild);
    const lim = limitOf(d, parentChild);
    const kidSel = kidNameOf(parentChild);
    const notifOn = (() => { try { return typeof Notification !== 'undefined' && Notification.permission === 'granted'; } catch (e) { return false; } })();
    const row = (icon, label, val) =>
      '<div style="display:flex;justify-content:space-between;padding:8px 4px;border-bottom:1px solid #f0e6cf;font-size:14.5px">' +
      '<span style="color:#5b6b8c;font-weight:700">' + icon + ' ' + label + '</span>' +
      '<b style="color:#2e3a59">' + val + '</b></div>';
    /* كارت حد وقت اللعب: فوق الشاشة على طول، و٧ شرائح ٤ فى الصف عشان يبانوا كلهم من غير سكرول */
    const limitBlock =
      '<div style="background:#fff7e6;border:2px solid #f0e0bd;border-radius:18px;padding:10px 10px 8px;margin:2px 0 12px">' +
      '<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">' +
        '<div style="font-weight:800;color:#2e3a59;font-size:14.5px">⏳ حد وقت اللعب في اليوم</div>' +
        '<button data-p="saytitle" style="flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:2px solid #d8c9a6;' +
          'background:#fff;color:#22304f;font-size:14px;cursor:pointer;padding:0">🔊</button></div>' +
      '<div style="font-size:11.5px;color:#6b7a99;margin-bottom:6px">' +
        (kidSel ? 'الحد ده لـ' + kidSel + ' لوحده · بيتحفظ بعد ما تقفل اللعبة' : 'الحد ده للطفل المختار لوحده · بيتحفظ بعد ما تقفل اللعبة') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">' +
      LIMIT_CHIPS.map(ch => '<button data-plimit="' + ch.min + '" style="' +
        'border:2px solid ' + (lim === ch.min ? '#2e6f5e' : '#e8dcc2') + ';border-radius:12px;padding:7px 2px;min-height:44px;' +
        'background:' + (lim === ch.min ? '#eef7f1' : '#fff') + ';color:#2e3a59;cursor:pointer;font-family:inherit;' +
        'font-weight:800;font-size:12px;line-height:1.2;width:100%;box-sizing:border-box">' +
        ch.label + '</button>').join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:6px">' +
      [10, 15, 30].map(m => '<button data-pext="' + m + '" style="' +
        'border:2px solid #e8dcc2;border-radius:12px;padding:7px 2px;min-height:44px;background:#fff5dc;color:#2e3a59;' +
        'cursor:pointer;font-family:inherit;font-weight:800;font-size:12px;width:100%;box-sizing:border-box">' +
        '➕ ' + arNum(m) + ' دقايق</button>').join('') + '</div>' +
      '<div style="font-size:11px;color:#6b7a99;margin-top:4px">الزيادة دي للنهاردة بس</div></div>';
    parentEl.innerHTML = parentCard(
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
        '<div style="flex:1;text-align:center;font-size:20px;font-weight:800;color:#2e3a59">👨‍👩‍👧 شاشة الأهل</div>' +
        '<button data-p="close2" aria-label="اقفل شاشة الأهل" style="flex:0 0 auto;width:44px;height:44px;min-width:44px;min-height:44px;border-radius:50%;border:2px solid #e8dcc2;background:#fff;color:#2e3a59;font-size:20px;font-weight:800;line-height:1;cursor:pointer;font-family:inherit">✕</button></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px">' +
      CHILDREN.map(c => '<button data-pchild="' + c.id + '" style="' +
        pBtn(parentChild === c.id ? '#fff5dc' : '#fff') + '">' + c.emoji + ' ' + c.name + '</button>').join('') + '</div>' +
      limitBlock +
      row('⏰', 'لعب النهاردة', fmtMin(rep.secToday)) +
      row('📅', 'لعب الأسبوع ده', fmtMin(rep.secWeek)) +
      row('🗺️', 'أماكن زارها', rep.places === 0 ? 'لسه مفيش' : rep.places === 1 ? 'أوضة واحدة' : rep.places === 2 ? 'أوضتين' : arNum(rep.places) + ' أوض') +
      row('📖', 'آيات محفوظة', (rep.ayahs || rep.surahs) ? arCount(rep.ayahs, 'آية واحدة', 'آيتين', 'آيات', 'آية') + ' · ' + arCount(rep.surahs, 'سورة واحدة', 'سورتين', 'سور', 'سورة') : 'لسه مفيش') +
      row('💛', 'مواقف وحكايات', rep.stories ? arNum(rep.stories) : 'لسه مفيش') +
      row('🕋', 'أركان خلصها', arNum(rep.pillars) + ' من ٥') +
      row('🪙', 'عملات ونجوم', arCoins(rep.coins) + ' · ' + arStars(rep.stars)) +
      '<div style="background:#eef4fb;border:2px solid #cfdff2;border-radius:14px;padding:9px 11px;margin-top:10px;font-size:13px;font-weight:700;color:#2e3a59;line-height:1.8">' +
      'حدود الأولاد: ' + CHILDREN.map(c => c.name + ' ' + timeWords(limitOf(d, c.id))).join(' · ') +
      '<button data-p="limitall" style="display:block;width:100%;margin-top:7px;min-height:44px;border:2px solid #b9d2ee;border-radius:12px;background:#fff;color:#2e3a59;font-family:inherit;font-weight:800;cursor:pointer">طبّق حد ' + kidSel + ' على الكل</button></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">' +
      '<button data-p="music" style="' + pBtn(musicOff ? '#eef7f1' : '#fff') + '">' +
      (musicOff ? '🔇 بدون موسيقى ✅' : '🎵 الموسيقى شغالة') + '</button>' +
      '<button data-p="sfx" style="' + pBtn(muted ? '#eef7f1' : '#fff') + '">' +
      (muted ? '🔇 الصوت مقفول ✅' : '🔊 الصوت شغال') + '</button></div>' +
      '<button data-p="notif" style="' + pBtn(notifOn ? '#eef7f1' : '#fff') + ';margin-top:8px">' +
      (notifOn ? '🔔 الإشعارات مفعّلة ✅' : '🔕 الإشعارات مقفولة — دوس للتفعيل') + '</button>' +
      '<button data-p="activity" style="' + pBtn() + ';margin-top:10px">🌱 نشاط بره الشاشة دلوقتي</button>' +
      '<button data-p="reset" style="' + pBtn('#fff', '#c0392b') + ';margin-top:8px">🗑️ تصفير تقدّم ' +
      (CHILDREN.find(c => c.id === parentChild) || {}).name + '</button>' +
      '<button data-p="chpass" style="' + pBtn('#fff', '#2e3a59') + ';margin-top:10px">🔒 تغيير كلمة السر</button>' +
      '<button data-p="age" style="' + pBtn() + ';margin-top:8px">🎂 تغيير السن</button>' +
      '<button data-p="close" style="' + pBtn('#2e3a59', '#ffe9b0') + ';margin:18px auto 6px;display:block;width:60%;height:48px;min-height:48px;padding:0 10px;font-size:15px;border-radius:16px">اقفل</button>');
    parentEl.style.display = 'flex';
    if (!parentTitleSpoken) { parentTitleSpoken = true; try { plTitleTimer = setTimeout(() => { plTitleTimer = null; speakLimit('pl_par'); }, 300); } catch (e) {} }
    parentEl.querySelectorAll('[data-pchild]').forEach(b => b.onclick = () => { parentChild = b.getAttribute('data-pchild'); renderParent(); });
    parentEl.querySelectorAll('[data-plimit]').forEach(b => b.onclick = () => {
      const dd = parentLoad();
      const m = parseInt(b.getAttribute('data-plimit'), 10) || 0;
      dd.limitBy[parentChild] = m;
      dd.limitMin = m;                       /* توافق مع الحفظ القديم */
      parentSave(dd);
      try { speakLimit('pl_' + m); } catch (e) {}
      if (parentChild === activeChild()) {
        const r = playRec(dd, parentChild);
        const lf = limitFor(dd, parentChild);
        parentSave(dd);
        if (lf && r.secToday >= lf) showDayEnd(); else hideDayEnd();
      }
      toast(m ? 'حد اللعب بقى ' + timeWords(m) + ' في اليوم' + (kidNameOf(parentChild) ? ' لـ' + kidNameOf(parentChild) : '') + ' ⏳'
              : 'شلت حد وقت اللعب' + (kidNameOf(parentChild) ? ' عن ' + kidNameOf(parentChild) : ''));
      renderParent();
    });
    parentEl.querySelectorAll('[data-pext]').forEach(b => b.onclick = () => {
      const add = parseInt(b.getAttribute('data-pext'), 10) || 10;
      const dd = parentLoad();
      dd.extra[parentChild] = { day: devDayKey(), min: Math.max(0, Math.min(240, extraOf(dd, parentChild) + add)) };
      parentSave(dd);
      try { speakLimit('pl_add' + add); } catch (e) {}
      const stillOver = parentChild === activeChild() && (() => {
        const lf = limitFor(dd, parentChild);
        return lf && playRec(dd, parentChild).secToday >= lf;
      })();
      if (stillOver) {
        /* لسه فوق الحد: شاشة النهاية تفضل مكانها من غير وميض لعب */
        dayEnded = false; showDayEnd();
        toast('زوّدنا ' + arNum(add) + ' دقايق، بس لسه فوق الحد — زوّد كمان من شاشة الأهل');
      } else {
        if (parentChild === activeChild()) hideDayEnd();
        toast('زوّدنا ' + arNum(add) + ' دقايق لعب النهاردة 🎈');
      }
      parentEl.style.display = 'none';
    });
    parentEl.querySelector('[data-p="saytitle"]').onclick = () => { try { speakLimit('pl_par'); } catch (e) {} };
    parentEl.querySelector('[data-p="music"]').onclick = () => { setMusicOff(!musicOff, true); renderParent(); };
    parentEl.querySelector('[data-p="notif"]').onclick = () => {
      /* الطلب بيطلع بس من هنا — بضغطة الأب جوه شاشة الأهل */
      try {
        const pb = document.getElementById('bilya-push-btn');
        if (pb) pb.click();
        else if (window.BilyaPush && typeof window.BilyaPush.enable === 'function') window.BilyaPush.enable();
      } catch (e) {}
      setTimeout(() => { try { renderParent(); } catch (e) {} }, 1800);
    };
    parentEl.querySelector('[data-p="sfx"]').onclick = () => {
      muted = !muted;
      try { localStorage.setItem('adv.muted', muted ? '1' : '0'); } catch (e) {}
      try { paintSound(); } catch (e) {}
      if (muted) {
        try { document.querySelectorAll('audio').forEach(x => x.pause()); } catch (e) {}
        try { stopVoice(); } catch (e) {}
        if (clipAudio) { try { clipAudio.pause(); } catch (e) {} }
      }
      renderParent();
    };
    const laBtn = parentEl.querySelector('[data-p="limitall"]');
    if (laBtn) laBtn.onclick = () => {
      const dd = parentLoad();
      const m = limitOf(dd, parentChild);
      for (const c of CHILDREN) dd.limitBy[c.id] = m;
      dd.limitMin = m;
      parentSave(dd);
      toast('بقى حد اللعب ' + timeWords(m) + ' لكل الأولاد ⏳');
      renderParent();
    };
    parentEl.querySelector('[data-p="activity"]').onclick = () => {
      parentEl.style.display = 'none';
      showDayEnd();
    };
    let resetArmed = false;
    const resetBtn = parentEl.querySelector('[data-p="reset"]');
    resetBtn.onclick = () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'متأكد؟ دوس تاني للتصفير نهائيًا';
        resetBtn.style.background = '#fdecea';
        setTimeout(() => { if (resetArmed) renderParent(); }, 4000);
        return;
      }
      try {
        for (const k of ['bayti.save.' + parentChild, 'bayti.learning.' + parentChild]) {
          localStorage.removeItem(k); localStorage.removeItem(k + '.sig');
          localStorage.removeItem(k + '.bak'); localStorage.removeItem(k + '.corrupt');
        }
        /* يوسف: مفتاح الحفظ القديم bayti.save/bayti.learning لازم يتمسح كمان،
           وإلا migrateOnce بترحّله تانى بعد إعادة التحميل والتقدّم يرجع. */
        if (parentChild === 'yusuf') {
          for (const k of ['bayti.save', 'bayti.learning'])
            for (const x of ['', '.sig', '.bak', '.legacy']) localStorage.removeItem(k + x);
        }
        const pd = parentLoad();
        if (pd.play) delete pd.play[parentChild];
        if (pd.extra) delete pd.extra[parentChild];
        parentSave(pd);
        /* هدية الأسبوع مشتركة: تصفير طفل ما يصفّرهاش للباقيين */
        localStorage.removeItem('bayti.celRooms20.' + parentChild);
      } catch (e) {}
      toast('اتصفّر التقدّم، هنبدأ من الأول 🌱');
      setTimeout(() => location.reload(), 900);
    };
    parentEl.querySelector('[data-p="close"]').onclick = () => { parentEl.style.display = 'none'; parentTitleSpoken = false; };
    const closeTop = parentEl.querySelector('[data-p="close2"]');
    if (closeTop) closeTop.onclick = () => { parentEl.style.display = 'none'; parentTitleSpoken = false; };
    const chpassBtn = parentEl.querySelector('[data-p="chpass"]');
    if (chpassBtn) chpassBtn.onclick = () => openLockSheet('set');
    /* تغيير السن بيتم فى صفحة البداية (index.html) — ملك وكيل ٢د، إحنا بنفتحها بس */
    const ageBtn = parentEl.querySelector('[data-p="age"]');
    if (ageBtn) ageBtn.onclick = () => { try { location.href = '../index.html?change=1'; } catch (e) {} };
  }
  if (typeof window !== 'undefined') window.__parent = {
    open: openParentGate, showEnd: showDayEnd,
    state: () => {
      const d = parentLoad();
      return { limitMin: limitOf(d, activeChild()), limitBy: d.limitBy, extra: d.extra, ended: dayEnded, musicOff };
    },
    limitOf: (id) => limitOf(parentLoad(), id),
    setLimit: (id, min) => {
      const d = parentLoad();
      d.limitBy[id || activeChild()] = Math.max(0, Math.min(1440, min | 0));
      d.limitMin = d.limitBy[id || activeChild()];
      parentSave(d);
      return d.limitBy;
    },
  };

  /* ---- 🌸 حديقة التحفيظ (بالعملات، بتكبر مع الحفظ) ---- */
  const DEV_GARDEN = [
    { id: 'qgarden-plot', icon: '🌱', name: 'أرض الحديقة', price: 15 },
    { id: 'qgarden-flowers', icon: '🌸', name: 'ورد الحفظ', price: 25 },
    { id: 'qgarden-tree', icon: '🌳', name: 'شجرة السور', price: 40 },
    { id: 'qgarden-fountain', icon: '⛲', name: 'نافورة الحديقة', price: 60 },
    { id: 'qgarden-lights', icon: '🏮', name: 'فوانيس الحديقة', price: 80 },
  ];
  const renderQuranGarden = () => {
    const rep = childReport(activeChild());
    const hasPlot = devOwned('qgarden-plot');
    const flowers = devOwned('qgarden-flowers') ? Math.min(40, rep.ayahs) : 0;
    const trees = devOwned('qgarden-tree') ? Math.min(20, rep.surahs) : 0;
    const stage = !hasPlot ? 'اشتري أرض الحديقة وابدأ تزرع بحفظك 🌱'
      : rep.surahs >= 20 ? 'ما شاء الله! حديقة العشرين سورة كاملة 🌟'
      : rep.ayahs >= 30 ? 'حديقتك بتكبر وبتزهر 🌸 كمل حفظ'
      : rep.ayahs > 0 ? 'أول وردات طلعت 🌷 كل آية محفوظة وردة جديدة'
      : 'الأرض جاهزة، احفظ أول آية وازرع أول وردة 🌱';
    const bed =
      '<div style="background:linear-gradient(#dff3ff,#eaf7e2);border:2px solid #bfe3cd;border-radius:18px;' +
      'padding:14px 10px;text-align:center;margin-bottom:10px;min-height:96px;box-sizing:border-box">' +
      '<div style="font-size:15px;font-weight:800;color:#1d7a4d;margin-bottom:6px">🌸 حديقة التحفيظ</div>' +
      (hasPlot
        ? '<div style="font-size:26px;line-height:1.5;word-break:break-all">' +
          (devOwned('qgarden-lights') ? '🏮 ' : '') +
          (trees ? '🌳'.repeat(Math.max(1, Math.min(6, trees))) + ' ' : '') +
          (flowers ? '🌸'.repeat(Math.max(1, Math.min(24, flowers))) : '🌱') +
          (devOwned('qgarden-fountain') ? ' ⛲' : '') + '</div>'
        : '<div style="font-size:40px">🔒🌱</div>') +
      '<div style="font-size:13.5px;color:#2e3a59;font-weight:700;margin-top:6px;line-height:1.6">' + stage + '<br>' +
      'حفظت ' + arCount(rep.ayahs, 'آية واحدة', 'آيتين', 'آيات', 'آية') + ' · ' + arCount(rep.surahs, 'سورة واحدة', 'سورتين', 'سور', 'سورة') + ' من ٢٠</div></div>';
    hubBody.innerHTML = bed +
      '<div style="' + grid2 + '">' + DEV_GARDEN.map(g => {
        const locked = !hasPlot && g.id !== 'qgarden-plot' && !devOwned(g.id);
        return '<button data-qg="' + g.id + '" ' + (locked ? 'aria-disabled="true" ' : '') + 'style="' + btnStyle(devOwned(g.id) ? '#eef7f1' : '#fff') + (locked ? ';opacity:.5' : '') + '">' +
        '<span style="font-size:25px;display:block">' + (locked ? '🔒' : g.icon) + '</span>' + g.name +
        (locked ? '<span style="display:block;font-size:12px;color:#6b7a99">اشتري أرض الحديقة الأول</span>' : priceTag(g.id, g.price)) +
        '</button>';
      }).join('') + '</div>' +
      '<button data-qg-go="1" style="' + btnStyle('#2e6f5e', '#fff') + ';margin-top:10px">📖 يلا نحفظ آية جديدة</button>';
    hubBody.querySelectorAll('[data-qg]').forEach(b => b.onclick = () => {
      const g = DEV_GARDEN.find(x => x.id === b.getAttribute('data-qg'));
      if (!devOwned('qgarden-plot') && g.id !== 'qgarden-plot' && !devOwned(g.id)) { toast('اشتري أرض الحديقة الأول 🌱'); return; }
      if (devBuy(g.id, g.price, g.name, () => toast('حديقتك كبرت ' + g.icon))) renderHub();
    });
    hubBody.querySelector('[data-qg-go]').onclick = () => {
      hubEl.style.display = 'none';
      try { prayerRoom.open('quran'); } catch (e) {}
    };
  };


  /* =====================================================================
     إصلاح التصميم (٢٤-١٢ ليل): واجهة منظمة بنظام واحد
     - فوق: صف أساسي واحد (صلاة/حكايات/دكان/أوض/ألعاب/زيادة) والباقي في
       شيت «زيادة» — كان صفين ١٢ زرار واخدين تلت الشاشة
     - التلميح و«لعب حر» في سطر واحد صغير تحت الصف
     - الزراير العائمة بأسماء تحت الأيقونة وحدود أرفع
     - أي شيت مفتوح: الشريطات والعائمة يختفوا، والكارت صلب واضح،
       وإغلاق واحد X ٤٤×٤٤ + ضغطة برّه الكارت
     - تبويبات «حاجاتي» شبكة ٥ أعمدة والجسم بيسكرول لوحده
     - أرقام عربي-هندي في الواجهة كلها (الساعة لاتيني)
     ===================================================================== */
  try {
    const dStyle = document.createElement('style');
    dStyle.textContent = `
      .h3d-ui,.h3d-ui *{font-family:'HeroAr',system-ui,'Segoe UI',Tahoma,sans-serif !important}
      .h3d-top{padding:calc(16px + env(safe-area-inset-top,0px)) 8px 6px;gap:6px}
      /* جولة ٣: في العرضي الخط ١٢px والمسافة ١٦px (كان ٩.٥px و٦px) */
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-top{padding-top:calc(16px + env(safe-area-inset-top,0px)) !important}
        .h3d-row button{min-height:40px !important;font-size:clamp(11px,1.45vw,12.5px) !important}
      }
      .h3d-row button{min-height:52px;border-radius:15px;font-size:12.5px;padding:5px 2px}
      .h3d-row button .e{font-size:1.45em}
      .h3d-subrow{display:flex;align-items:center;justify-content:center;gap:8px;pointer-events:none}
      .h3d-subrow .h3d-hint{flex:0 1 auto;max-width:68vw}
      .h3d-subrow .h3d-fp{min-height:38px;padding:6px 16px;font-size:13px;flex:0 0 auto}
      .h3d-morebtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
        min-height:66px;padding:8px 4px;border:2px solid #e8dcc2;border-radius:16px;background:#fff;
        color:#2e3a59;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}
      .h3d-morebtn .e{font-size:1.5em;line-height:1}
      .h3d-ui [data-act="hub"],.h3d-gift,.h3d-music,.h3d-ui [data-act="bird"]{
        width:56px !important;height:56px !important;border:2px solid #ffd23f !important;
        background:rgba(255,255,255,.96) !important;flex-direction:column;gap:0;
        font-size:23px !important;line-height:1.05}
      .h3d-flabel{font-size:9.5px;font-weight:700;color:#2e3a59;line-height:1.1}
      /* الأيقونة والتسمية كانوا جنب بعض فى دايرة ٥٦px فالتسمية كانت بتطلع بره الدايرة
         (شكوى «عصفورة خارج دائرتها») — بقوا فوق بعض والدايرة بتقص الزيادة */
      .h3d-ui [data-act="hub"],.h3d-ui .h3d-music,.h3d-ui .h3d-gift,.h3d-ui [data-act="bird"]{
        flex-direction:column !important;gap:0 !important;overflow:hidden !important;padding:0 !important}
      .h3d-ui [data-act="hub"]>span:first-child,.h3d-ui .h3d-music>span:first-child,
      .h3d-ui .h3d-gift>span:first-child,.h3d-ui [data-act="bird"]>span:first-child{
        font-size:19px !important;line-height:1 !important}
      .h3d-ui [data-act="hub"]>svg{width:22px !important;height:22px !important}
      .h3d-ui [data-act="hub"] .h3d-flabel,.h3d-ui .h3d-music .h3d-flabel,
      .h3d-ui .h3d-gift .h3d-flabel,.h3d-ui [data-act="bird"] .h3d-flabel{
        font-size:9px !important;line-height:1 !important;max-width:46px !important;
        letter-spacing:-.2px !important;white-space:nowrap !important}
      .h3d-ui [data-act="hub"]{top:calc(128px + env(safe-area-inset-top,0px)) !important}
      .h3d-ui:not(.freeplay) .h3d-music{top:calc(194px + env(safe-area-inset-top,0px))}
      .h3d-ui:not(.freeplay) .h3d-gift{top:calc(260px + env(safe-area-inset-top,0px))}
      .h3d-ui.freeplay [data-act="hub"]{top:calc(128px + env(safe-area-inset-top,0px)) !important}
      .h3d-ui.sheet-open .h3d-gift,.h3d-ui.sheet-open .h3d-music,
      .h3d-ui.sheet-open [data-act="bird"],.h3d-ui.sheet-open [data-act="hub"]{display:none !important}
      .h3d-ui [data-role="shop"],.h3d-ui [data-role="family"],.h3d-ui [data-role="math"],
      .h3d-ui [data-role="games"],.h3d-ui [data-role="album"],.h3d-ui [data-role="act"],
      .h3d-ui [data-role="sadaqah"],.h3d-ui [data-role="prayer"],.h3d-ui [data-role="map"],
      .h3d-ui [data-role="hub"],.h3d-ui [data-role="more"],.h3d-ui [data-role="placeact"],
      .h3d-ui [data-role="whoplay"]{
        padding:calc(14px + env(safe-area-inset-top,0px)) 8px calc(14px + env(safe-area-inset-bottom,0px)) !important;
        background:rgba(18,24,40,.62) !important;backdrop-filter:none !important;box-sizing:border-box}
      .h3d-ui [data-role="shop"]>div,.h3d-ui [data-role="family"]>div,.h3d-ui [data-role="math"]>div,
      .h3d-ui [data-role="games"]>div,.h3d-ui [data-role="album"]>div,.h3d-ui [data-role="act"]>div,
      .h3d-ui [data-role="sadaqah"]>div,.h3d-ui [data-role="prayer"]>div,.h3d-ui [data-role="map"]>div,
      .h3d-ui [data-role="hub"]>div,.h3d-ui [data-role="more"]>div,.h3d-ui [data-role="placeact"]>div,
      .h3d-ui [data-role="whoplay"]>div{
        background:#fffbf2 !important;border-radius:24px !important;max-height:100% !important;
        overflow-y:auto !important;box-sizing:border-box;position:relative;
        box-shadow:0 18px 50px rgba(0,0,0,.45) !important}
      .h3d-ui [data-role="hub"]>div{display:flex;flex-direction:column;overflow:hidden !important}
      .h3d-ui [data-role="hub-tabs"]{display:grid !important;grid-template-columns:repeat(5,1fr);
        gap:6px !important;margin-bottom:8px !important}
      .h3d-ui [data-role="hub-tabs"] button{min-height:48px !important;padding:4px 2px !important;
        border-radius:14px !important;font-size:11.5px !important;line-height:1.25}
      .h3d-ui [data-role="hub-body"]{overflow-y:auto;min-height:0;padding-bottom:18px;scroll-padding-bottom:18px}
      .h3d-x{position:sticky;float:left;top:8px;left:8px;margin:8px;width:44px;height:44px;border-radius:50%;
        border:2px solid #e6dcc8;background:#fff;color:#2e3a59;font-size:18px;font-weight:700;
        line-height:1;cursor:pointer;font-family:inherit;display:flex;align-items:center;
        justify-content:center;z-index:9999 !important;box-shadow:0 3px 10px rgba(0,0,0,.14)}
      .h3d-ui [data-role="shop"]>div{padding-bottom:calc(16px + 46px) !important}
      .h3d-ui [data-act="shop-close"],.h3d-ui [data-act="mth-close"],
      .h3d-ui [data-act="gm-close"],.h3d-ui [data-act="alb-close"],
      .h3d-ui [data-act="act-close"],.h3d-ui [data-act="closemap"],
      .h3d-ui [data-act="closeprayer"],.h3d-ui [data-act="fam-close"],
      .h3d-ui [data-act="hub-close"],.h3d-ui [data-act="sd-close"]{display:none !important}
      .h3d-bottom button[data-act="eye"]{background:#fff;border-color:#ffd23f}
      .h3d-bottom button{font-size:12px;padding:10px 2px}
      .h3d-bottom button[data-act="back"]{flex:1.35 1 0}
      .h3d-bottom button[data-act="coins"]{flex:1.25 1 0}
      .h3d-ui [data-role="doorprompt"]{left:50% !important;right:auto !important;
        transform:translateX(-50%);width:min(92vw,370px);max-width:92vw !important;
        bottom:calc(86px + env(safe-area-inset-bottom,0px)) !important}
      .h3d-ui [data-act="bird"]{bottom:calc(86px + env(safe-area-inset-bottom,0px)) !important}
      .h3d-ui.popup-open .h3d-hint,.h3d-ui.bird-on .h3d-hint{display:none !important}
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-top{flex-direction:column;align-items:center;gap:5px;
          padding:calc(6px + env(safe-area-inset-top,0px)) 8px 4px}
        .h3d-row{width:min(760px,94vw)}
        .h3d-row button{flex:1 1 0;min-height:44px;font-size:12px}
        .h3d-subrow .h3d-hint{position:static;transform:none;max-width:56vw}
        .h3d-ui [data-act="hub"]{top:calc(112px + env(safe-area-inset-top,0px)) !important;
          width:50px !important;height:50px !important}
        .h3d-ui .h3d-music,.h3d-ui:not(.freeplay) .h3d-music{top:auto !important;
          bottom:calc(122px + env(safe-area-inset-bottom,0px)) !important;width:50px !important;height:50px !important}
        .h3d-ui .h3d-gift,.h3d-ui:not(.freeplay) .h3d-gift{top:auto !important;
          bottom:calc(64px + env(safe-area-inset-bottom,0px)) !important;width:50px !important;height:50px !important}
        .h3d-ui [data-act="bird"]{bottom:calc(64px + env(safe-area-inset-bottom,0px)) !important;
          width:50px !important;height:50px !important}
        .h3d-ui [data-role="hub-tabs"]{grid-template-columns:repeat(7,1fr)}
        .h3d-flabel{font-size:8px;letter-spacing:-.6px;white-space:normal;text-align:center;line-height:1.05;max-width:48px}
      }
      /* شيت مفتوح: الشريطات والعائمة والطابع يختفوا خالص — كانوا فوق الكارت
         وبيغطوا المحتوى وزرار الإغلاق */
      .h3d-ui.sheet-open .h3d-top,.h3d-ui.sheet-open .h3d-bottom,
      .h3d-ui.sheet-open [data-role="build-stamp-pill"],
      .h3d-ui.sheet-open [data-act="placeact-open"],
      .h3d-ui.sheet-open [data-role="learn"],
      .h3d-ui.sheet-open [data-role="doorprompt"]{display:none !important}
      /* لوحة الباب: صغيرة تحت على اليمين، مش مغطية الشاشة في عين يوسف */
      .h3d-ui [data-role="doorprompt"]{
        left:auto !important;right:10px !important;transform:none !important;
        width:auto !important;max-width:min(72vw,300px) !important;
        bottom:calc(84px + env(safe-area-inset-bottom,0px)) !important;
        padding:8px 10px !important;flex-wrap:nowrap !important;gap:6px !important}
      .h3d-ui [data-role="doorlabel"]{flex:1 1 auto !important;min-width:0;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px !important}
      .h3d-ui [data-act="dooropen"],.h3d-ui [data-act="doorclose"]{
        min-height:44px !important;padding:8px 14px !important;flex:0 0 auto}
      .h3d-ui.fp-on [data-role="doorprompt"]{
        bottom:calc(84px + env(safe-area-inset-bottom,0px)) !important;top:auto !important}
      /* عناوين الشريط اللي تحت ما تتقصش */
      .h3d-bottom button{white-space:nowrap;overflow:hidden;text-overflow:clip;
        font-size:clamp(11px,3.4vw,13px);min-height:48px}
      /* أهداف لمس ٤٤ على الأقل جوّه شيتات الأوض (شرائح القرآن وزرار إغلاق الصلاة) */
      .pr-sheet button,.sr-sheet button,.fr-sheet button,.lr-sheet button,
      .as-sheet button,.gd-sheet button{min-height:44px !important}
      .pr-sheet button[class*="close"],.sr-sheet button[class*="close"],
      .fr-sheet button[class*="close"],.pr-sheet [data-act*="close"],
      .sr-sheet [data-act*="close"]{min-width:44px !important;min-height:44px !important}
    `;
    ui.appendChild(dStyle);

    /* ---- صف أساسي واحد + شيت «زيادة» ---- */
    const topEl = ui.querySelector('.h3d-top');
    const rows = topEl.querySelectorAll('.h3d-row');
    const mainRow = rows[0];
    const moreEl = document.createElement('div');
    moreEl.setAttribute('data-role', 'more');
    moreEl.style.cssText = 'position:absolute;inset:0;z-index:78;display:none;align-items:center;' +
      'justify-content:center;padding:14px 8px;box-sizing:border-box';
    moreEl.innerHTML = '<div style="background:#fffbf2;border-radius:24px;padding:16px;' +
      'width:min(92vw,420px);box-shadow:0 18px 50px rgba(0,0,0,.45);text-align:center;position:relative">' +
      '<div style="font-size:20px;font-weight:700;color:#2e3a59;margin-bottom:12px">المزيد</div>' +
      '<div data-role="moregrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div>' +
      '<div data-role="build-stamp" style="margin-top:12px;font-size:13px;font-weight:700;color:#2e6f5e">🏷️ ' + BAYTI_BUILD + ' · <span data-build="' + BAYTI_BUILD_ID + '" dir="ltr" style="font-family:ui-monospace,Menlo,monospace;unicode-bidi:isolate"></span></div>' +
      '<style>[data-build]::after{content:attr(data-build)}</style></div>';
    ui.appendChild(moreEl);
    const stamp = document.createElement('div');
    stamp.setAttribute('data-role', 'build-stamp-pill');
    stamp.textContent = '🏷️ ' + BAYTI_BUILD;
    stamp.style.cssText = 'position:absolute;left:50%;bottom:calc(78px + env(safe-area-inset-bottom,0px));' +
      'transform:translateX(-50%);z-index:9;pointer-events:none;background:rgba(46,111,94,.88);color:#fff;' +
      'font-size:11px;font-weight:700;border-radius:999px;padding:3px 10px;white-space:nowrap';
    ui.appendChild(stamp);
    setTimeout(() => { try { stamp.remove(); } catch (e) {} }, 10000); /* طابع مؤقت — الثابت في «المزيد» */
    const moreGrid = moreEl.querySelector('[data-role="moregrid"]');
    for (const act of ['wudubar', 'quranbar', 'sadaqahbar', 'prayertimes', 'math', 'night', 'quality']) {
      const b = ui.querySelector('[data-act="' + act + '"]');
      if (!b) continue;
      b.className = 'h3d-morebtn';
      b.removeAttribute('style');
      if (act === 'night') b.style.background = '#2e3a59', b.style.color = '#ffe9b0';
      if (act === 'quality') b.style.background = '#2e6f5e', b.style.color = '#fff';
      moreGrid.appendChild(b);
    }
    for (const act of ['map', 'games']) {
      const b = ui.querySelector('[data-act="' + act + '"]');
      if (b) mainRow.appendChild(b);
    }
    const moreBtn = document.createElement('button');
    moreBtn.setAttribute('data-act', 'more');
    moreBtn.style.cssText = 'background:#fff;color:#2e3a59';
    moreBtn.innerHTML = '<span class="e">⋯</span><span class="t">المزيد</span>';
    mainRow.appendChild(moreBtn);
    if (rows[1]) rows[1].remove();
    moreBtn.onclick = () => { closeAllSheets(moreEl); moreEl.style.display = 'flex'; };
    /* عدّاد فريمات اختياري (مقفول افتراضيًا) — عشان محمود يشوف الرقم على موبايله */
    const fpsBtn = document.createElement('button');
    fpsBtn.type = 'button'; fpsBtn.className = 'h3d-morebtn';
    fpsBtn.setAttribute('data-act', 'fpscounter');
    fpsBtn.style.background = '#dff0e6'; fpsBtn.style.color = '#14532d';
    const fpsBox = document.createElement('div');
    fpsBox.setAttribute('data-role', 'fps-counter');
    fpsBox.style.cssText = 'position:absolute;bottom:calc(148px + env(safe-area-inset-bottom,0px));left:10px;' +
      'z-index:80;pointer-events:none;background:rgba(20,28,44,.72);color:#fff;display:none;' +
      'font:700 13px/1.5 var(--bayti-ar,system-ui);padding:5px 12px;border-radius:999px;white-space:nowrap';
    ui.appendChild(fpsBox);
    let fpsOn = false;
    try { fpsOn = localStorage.getItem('bayti-fps-counter') === '1'; } catch (e) {}
    let fpsTimer = 0;
    const paintFpsBtn = () => {
      fpsBtn.innerHTML = '<span class="e">📈</span><span class="t">الفريمات ' + (fpsOn ? 'شغالة' : 'مقفولة') + '</span>';
      fpsBox.style.display = fpsOn ? 'block' : 'none';
      if (fpsOn && !fpsTimer) fpsTimer = setInterval(() => {
        fpsBox.textContent = '📈 ' + arDigits(Math.round(fpsEma)) + ' فريم · ' + arDigits(renderer.info.render.calls) + ' رسمة';
      }, 500);
      if (!fpsOn && fpsTimer) { clearInterval(fpsTimer); fpsTimer = 0; }
    };
    fpsBtn.onclick = () => {
      fpsOn = !fpsOn;
      try { localStorage.setItem('bayti-fps-counter', fpsOn ? '1' : '0'); } catch (e) {}
      paintFpsBtn();
    };
    moreGrid.appendChild(fpsBtn);
    paintFpsBtn();
    const parentBtn = document.createElement('button');
    parentBtn.type = 'button'; parentBtn.className = 'h3d-morebtn';
    parentBtn.setAttribute('data-act', 'parentscreen');
    parentBtn.innerHTML = '<span class="e">👨‍👩‍👧</span><span class="t">الأهل</span>';
    if (IN_APP) { parentBtn.style.display = 'none'; parentBtn.setAttribute('aria-hidden', 'true'); }
    /* قرار محمود: «الأهل» فى المزيد ضغطة طويلة ١٫٢ ث بس — الدوسة العادية بتقول «اسأل ماما أو بابا» */
    if (!IN_APP) (() => {
      let t = null, armed = false;
      const start = (e) => {
        try { if (e && e.cancelable) e.preventDefault(); } catch (err) {}
        if (t) return;
        armed = false;
        t = setTimeout(() => {
          t = null; armed = true;
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
        }, 1200);
      };
      const release = () => {
        if (t) { clearTimeout(t); t = null; try { toast('اسأل ماما أو بابا'); } catch (e) {} return; }
        if (armed) {
          armed = false;
          setTimeout(() => {
            try { moreEl.style.display = 'none'; } catch (e) {}
            try { window.__parent.open(); } catch (e) {}
          }, 80);
        }
      };
      const cancel = () => { if (t) { clearTimeout(t); t = null; } armed = false; };
      ['pointerdown', 'touchstart'].forEach((ev) => parentBtn.addEventListener(ev, start, { passive: false }));
      ['pointerup', 'touchend'].forEach((ev) => parentBtn.addEventListener(ev, release));
      ['pointerleave', 'pointercancel', 'touchcancel'].forEach((ev) => parentBtn.addEventListener(ev, cancel));
      parentBtn.addEventListener('click', (e) => { try { e.preventDefault(); e.stopPropagation(); } catch (err) {} });
    })();
    moreGrid.appendChild(parentBtn);
    const noMusicBtn = document.createElement('button');
    noMusicBtn.type = 'button'; noMusicBtn.className = 'h3d-morebtn';
    noMusicBtn.setAttribute('data-act', 'nomusic');
    const paintNoMusic = () => {
      const off = !!(window.__music && window.__music.off());
      noMusicBtn.innerHTML = '<span class="e">' + (off ? '🔇' : '🎵') + '</span><span class="t">' +
        (off ? 'شغّل الموسيقى' : 'اقفل الموسيقى') + '</span>';
      noMusicBtn.style.background = off ? '#eef7f1' : '#fff';
    };
    noMusicBtn.onclick = () => { try { window.__music.set(!window.__music.off()); } catch (e) {} paintNoMusic(); };
    moreGrid.appendChild(noMusicBtn);
    paintNoMusic();
    moreGrid.querySelectorAll('[data-act]').forEach((b) => {
      if (b.getAttribute('data-act') === 'fpscounter') return;
      b.addEventListener('click', () => { moreEl.style.display = 'none'; }, true);
    });
    /* التلميح و«لعب حر» في سطر واحد */
    const sub = document.createElement('div');
    sub.className = 'h3d-subrow';
    const hintEl = ui.querySelector('[data-role="hint"]');
    const fpBtn = ui.querySelector('[data-act="freeplay"]');
    if (hintEl) sub.appendChild(hintEl);
    if (fpBtn) sub.appendChild(fpBtn);
    topEl.appendChild(sub);
    if (fpBtn) fpBtn.addEventListener('click', () => {
      if (hintEl) hintEl.textContent = ui.classList.contains('freeplay')
        ? 'اتفسّح براحتك وادخل أي أوضة ✨'
        : 'بليّة: بيتي · دوس على أوضة… أو على أي حاجة جوّه ✨';
    });
    /* أسماء تحت أيقونات الزراير العائمة */
    const labelize = (sel, icon, label) => {
      const b = ui.querySelector(sel);
      if (b) b.innerHTML = '<span>' + icon + '</span><span class="h3d-flabel">' + label + '</span>';
    };
    { const hb = ui.querySelector('[data-act="hub"]');
      if (hb && !hb.querySelector('.h3d-flabel')) {
        const lbl = document.createElement('span'); lbl.className = 'h3d-flabel'; lbl.textContent = 'حاجاتي';
        hb.appendChild(lbl);
      } }
    labelize('[data-act="music"]', '🎵', 'موسيقى');
    labelize('[data-act="gift"]', '🎁', 'هدية');
    labelize('[data-act="bird"]', '🦜', 'عصفورة');
    try { paintMusic(); paintGift(); } catch (e) {} /* العدّاد والحالة بعد التسمية */
    /* زرار العملات أيقونة وعدد بس — كلمة «عملة» كانت بتزحم الشريط وتقص العناوين */

    /* ---- إغلاق واحد X + ضغطة برّه لكل الشيتات ---- */
    const CLOSERS = { shop: 'shop-close', family: 'fam-close', math: 'mth-close',
      games: 'gm-close', album: 'alb-close', act: 'act-close', sadaqah: 'sd-close',
      prayer: 'closeprayer', map: 'closemap', hub: 'hub-close', whoplay: 'wp-cancel',
      more: null, placeact: null };
    const closeWrap = (wrap, act) => {
      const btn = act ? wrap.querySelector('[data-act="' + act + '"]') : null;
      if (btn) { try { btn.click(); return; } catch (e) {} }
      wrap.style.display = 'none';
    };
    for (const role in CLOSERS) {
      const wrap = ui.querySelector('[data-role="' + role + '"]');
      if (!wrap || !wrap.firstElementChild) continue;
      const card = wrap.firstElementChild;
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      card.style.zIndex = '6';
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'h3d-x'; x.textContent = '✕';
      x.setAttribute('aria-label', 'اقفل');
      x.onclick = (ev) => { ev.stopPropagation(); closeWrap(wrap, CLOSERS[role]); };
      /* زرار الإغلاق لازم يبقى أول حاجة فى الكارت: كان بيتحط فى الآخر فكان بيبان
         بس قرب آخر السكرول (شكوى «زر إغلاق الدكان مش باين») */
      card.insertBefore(x, card.firstChild);
      wrap.addEventListener('pointerdown', (ev) => {
        if (ev.target === wrap) closeWrap(wrap, CLOSERS[role]);
      });
    }

    /* ---- أرقام عربي-هندي (الساعة والمواقيت لاتيني) ---- */
    const AR_D = '٠١٢٣٤٥٦٧٨٩';
    const SKIP = 'script,style,textarea,code,pre,input,select,[data-latin]';
    const scanDigits = (root) => {
      if (!root || root.nodeType !== 1) return;
      if (root.closest && root.closest(SKIP)) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const list = []; let n;
      while ((n = w.nextNode())) {
        if (!n.nodeValue || !/[0-9]/.test(n.nodeValue)) continue;
        const pe = n.parentElement;
        if (!pe || (pe.closest && pe.closest(SKIP))) continue;
        list.push(n);
      }
      for (const t of list) t.nodeValue = t.nodeValue.replace(/[0-9]/g, (d) => AR_D[+d]);
    };
    let arPend = [], arTimer = 0;
    const queueDigits = (node) => {
      if (!node || node.nodeType !== 1) return;
      arPend.push(node);
      if (arTimer) return;
      arTimer = requestAnimationFrame(() => {
        arTimer = 0;
        const batch = arPend; arPend = [];
        for (const x of batch) { try { scanDigits(x); } catch (e) {} }
      });
    };
    scanDigits(ui);
    new MutationObserver((recs) => {
      for (const r of recs) {
        if (r.type === 'childList') { for (const a of r.addedNodes) queueDigits(a); }
        else if (r.type === 'characterData') queueDigits(r.target.parentElement);
      }
    }).observe(container || ui, { childList: true, subtree: true, characterData: true });
  } catch (e) { try { (window.__baytiDebug ? console.warn : function(){})('[bayty] design26', e && e.message); } catch (e2) {} }

  /* هوكس اختبار (مش واجهة للطفل) */
  window.__dev = {
    openHub, renderHub, devBuy, devOwned, devMissions, devClaim, devLevel,
    spawnItem: (id) => { const it = DEV_ITEMS.find(x => x.id === id); return it ? spawnDevItem(it) : null; },
    useItem: (id) => {
      const it = DEV_ITEMS.find(x => x.id === id);
      if (it && devItemGroups[id]) useDevItem(it, devItemGroups[id]);
    },
    itemPos: (id) => devItemGroups[id] ? devItemGroups[id].position.toArray() : null,
    emote: devEmote, applyDevLook, applyDecorRoom, applyFamAcc,
    ambient: () => ({ ...devAmbient, muted }),
    places: DEV_PLACES.map(p => p.id),
    features: () => { const d = devD().d; return { pet: d.pet, treasures: d.treasures.length,
      recipes: d.recipes.length, photos: d.photos.length, season: d.season, carry: d.carry }; },
    save: () => devSave().d,
    bubble: () => devBubble.textContent,
  };

  const api = {
    goRoom, setNight, setFP, prayerRoom,
    _test: { THREE, floorUnder, fixFamilyFeet, placeCharacter, visitor: visitorG, family: anim.family, applyQualityMode, applyTier, getTier: () => tier, getTarget: () => targetFps, hzFromSamples, stableRate, collides, knock: () => knock(), anyOverlayOpen, groundY, moveWithCollision, fp, kid, camera, renderer, scene, COLLIDERS, doors, setDoor, nearDoor: () => nearDoor, interactives: anim.interactives, triggerInteractive, groups, applyCulling, camTo, PRAYER_CONTENT_CAM, storiesRoom, factsRoom, lianRoom, anasRoom, gardenRoom, balconyRoom, diningRoom, parentsRoom, guestRoomUI, playRoomUI, gameState: () => gm, ROOMS },
    pause() { state.running = false; },
    resume() { if (!state.running) { state.running = true; clock.getDelta(); tick(); } },
    state: () => ({ room: state.room, night: state.night, nightMix, fp: fp.on, pathLeft: kidPath.length,
      camPos: camera.position.toArray().map(v => +v.toFixed(2)),
      kidPos: kid.position.toArray().map(v => +v.toFixed(2)),
      meshes: (() => { let n = 0; scene.traverse(o => { if (!o.isMesh) return; let c = o, v = true; while (c) { if (!c.visible) { v = false; break; } c = c.parent; } if (v) n++; }); return n; })(),
      fps: Math.round(fpsEma), pixelRatio, shadows: renderer.shadowMap.enabled, qualityLevel, qualityMode, antialias: !!(renderer.getContext().getContextAttributes() || {}).antialias, tier, displayHz, targetFps, locked30: locked,
      modelsLoaded: loadedModels.size, visibleGroups,
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    // لقطة من الكانفس نفسه (مفيدة للمعاينة والاختبار)
    snapshot() {
      if (fp.on) {
        camera.position.set(kid.position.x, kid.position.y + 1.66, kid.position.z);
        const dir = new THREE.Vector3(-Math.sin(fp.yaw) * Math.cos(fp.pitch),
          Math.sin(fp.pitch), -Math.cos(fp.yaw) * Math.cos(fp.pitch));
        camera.lookAt(camera.position.clone().add(dir));
      } else if (!state.tween) applyCam();
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    },
    destroy() {
      state.running = false; ro.disconnect();
      renderer.dispose(); container.innerHTML = '';
    },
  };
  api.registerSheet = registerSheet;
  api.unregisterSheet = unregisterSheet;
  api.frameContent = frameContent;
  api.debug = () => ({
    rooms: ROOMS.map(r => r.id),
    registered: [...SHEETS.keys()],
    doneRooms: [...DONE_ROOMS],
    openSheet: openSheetId(),
    storageKeys: STORAGE_KEYS.slice(),
    room: state.room, fp: fp.on, muted,
  });
  /* قياس على موبايل حقيقي: ?stats=1 بيوري FPS وعدد الرسمات والدقة */
  try {
    if (new URLSearchParams(location.search).get('stats') === '1') {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;top:6px;left:6px;z-index:9999;background:rgba(0,0,0,.72);color:#fff;' +
        'font:700 12px/1.45 system-ui;padding:6px 8px;border-radius:8px;pointer-events:none;direction:ltr;white-space:pre';
      document.body.appendChild(box);
      setInterval(() => {
        const s = api.state();
        box.textContent = 'fps ' + s.fps + '\ncalls ' + s.drawCalls + '\ntris ' + s.triangles +
          '\npx ' + s.pixelRatio + '\nq ' + s.qualityMode + '\nshadows ' + (s.shadows ? 'on' : 'off') +
          '\nmem ' + (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + 'MB' : '-');
      }, 700);
    }
  } catch (e) {}

  /* =====================================================================
     إصلاحات z6 الأخيرة: CSS يكسب الكاسكيد + سلوكيات صغيرة
     ===================================================================== */
  try {
    const zStyle = document.createElement('style');
    zStyle.textContent = `
      .h3d-subrow .h3d-fp{min-height:44px !important}
      .h3d-flabel{font-size:10.5px !important}
      .h3d-ui [data-act="hub"]{left:8px !important}
      .h3d-ui [data-act="coins"]{gap:4px}
      .h3d-ui [data-role="coincount"]{font-variant-numeric:tabular-nums;min-width:2.2em;text-align:center}
      /* لوحة الباب: مدمجة، الاسم كامل، مفيش ركوب على الجويستيك/العصفورة */
      .h3d-ui [data-role="doorprompt"]{width:min(58vw,250px) !important;max-width:min(58vw,250px) !important;
        right:10px !important;left:auto !important;flex-wrap:wrap !important}
      .h3d-ui [data-role="doorlabel"]{flex:1 1 100% !important;white-space:normal !important;
        overflow:visible !important;text-overflow:clip !important;line-height:1.35}
      .h3d-ui.door-prompt-on [data-act="bird"]{bottom:calc(238px + env(safe-area-inset-bottom,0px)) !important}
      /* «العب هنا» ما يغطيش يافطة المكان */
      .h3d-ui [data-act="placeact-open"]{bottom:calc(150px + env(safe-area-inset-bottom,0px)) !important}
      /* التلميح في العين: خلفية واضحة */
      .h3d-ui.fp-on .h3d-hint{background:rgba(20,28,44,.78) !important;color:#fff !important;
        border-radius:999px;padding:6px 14px}
      .h3d-ui [data-role="birdtalk"]{max-width:min(62vw,340px) !important}
      /* اللعب الحر: صف مدمج (دكان/أوض/ألعاب/المزيد) مش زرار واحد عريض */
      .h3d-ui.freeplay .h3d-row button{display:none !important}
      .h3d-ui.freeplay .h3d-row button[data-act="shop"],
      .h3d-ui.freeplay .h3d-row button[data-act="map"],
      .h3d-ui.freeplay .h3d-row button[data-act="games"],
      .h3d-ui.freeplay .h3d-row button[data-act="more"]{display:flex !important;flex:0 1 92px !important}
      .h3d-ui.freeplay .h3d-row{justify-content:center}
      .h3d-ui.freeplay .h3d-subrow{justify-content:center}
      /* فوق: «الحكايات» ما تتقصش */
      @media (max-width:430px){
        .h3d-row button{font-size:11.5px !important;padding:5px 1px !important}
        .h3d-row button .e{font-size:1.3em}
        .h3d-row button .t{font-size:.85em !important}
      }
      @media (orientation:landscape) and (min-aspect-ratio:13/10){
        .h3d-row{width:min(430px,94vw) !important;max-width:94vw;margin-inline:auto}
        .h3d-row button{flex:1 1 0 !important;min-height:44px !important;padding:4px 2px !important}
        .h3d-row button .t{font-size:.8em !important;letter-spacing:-.8px}
        .h3d-flabel{font-size:10px !important}
        .h3d-ui [data-role="hub"]>div{width:min(92vw,760px) !important}
        .h3d-ui [data-role="hub-tabs"]{grid-template-columns:repeat(8,1fr) !important}
        .h3d-ui [data-act="placeact-open"]{bottom:calc(118px + env(safe-area-inset-bottom,0px)) !important}
        .h3d-ui [data-role="doorprompt"]{width:min(40vw,250px) !important;max-width:min(40vw,250px) !important}
      }
      @media (orientation:portrait){
        .h3d-ui [data-role="hub-tabs"]{grid-template-columns:repeat(4,1fr) !important}
      }
      /* أوضة الصلاة/القرآن (موديول خارجي): أهداف لمس ٤٤ */
      .pr-iconbtn{width:44px !important;height:44px !important;min-width:44px !important;min-height:44px !important}
      .pr-chips button,.pr-vplay,.pr-hide,.pr-card{min-height:44px !important}
      .pr-vplay{min-width:44px !important}
      .h3d-ui.sheet-open [data-role="fps-counter"]{display:none !important}
      .h3d-gift{animation:none !important}
      .h3d-ui.has-gift .h3d-gift{box-shadow:0 0 0 5px rgba(255,210,63,.55),0 8px 22px rgba(0,0,0,.32) !important}
    `;
    ui.appendChild(zStyle);

    /* زرار الرجوع يقول رايح فين */
    const backBtnZ = ui.querySelector('[data-act="back"]');
    const paintBack = () => {
      if (!backBtnZ) return;
      backBtnZ.textContent = state.room === 'outside' ? '↩️ للعبة ٢د' : '↩️ برّه البيت';
    };
    paintBack();
    setInterval(paintBack, 1200);

    /* تنبيه لو جايزة اتقصت بسقف العملات */
    let lastCapAt = 0;
    setInterval(() => {
      try {
        const c = lastCoinCap && lastCoinCap();
        if (c && c.at > lastCapAt && c.applied < c.requested) {
          lastCapAt = c.at;
          toast('خدت ' + arDigits(c.applied) + ' عملة من ' + arDigits(c.requested) + ' — الباقي هييجي مع اللعب 🪙');
        }
      } catch (e) {}
    }, 4000);

    /* أوضة الصلاة: ضغطة برّه تقفل + تظبيط قرآن (شريحة/بسملة/أرقام آيات/زرار الإخفاء) */
    let prayerOpenedAt = 0;
    document.addEventListener('pointerdown', (ev) => {
      try {
        const root = document.querySelector('.pr-root.pr-on');
        if (!root) return;
        if (ev.target.closest('.pr-sheet,.h3d-top,.h3d-bottom,[data-act="hub"],[data-act="music"],[data-act="gift"],[data-act="bird"]')) return;
        if (prayerRoom && prayerRoom.close) prayerRoom.close();
      } catch (e) {}
    }, true);
    const fixPrayerDom = () => {
      try {
        const root = document.querySelector('.pr-root');
        if (!root) return;
        const on = root.classList.contains('pr-on');
        if (on && !prayerOpenedAt) prayerOpenedAt = Date.now();
        if (!on && prayerOpenedAt) {
          if (Date.now() - prayerOpenedAt >= 20000) { try { missionTick('pray'); } catch (e) {} }
          prayerOpenedAt = 0;
        }
        if (!on) return;
        const chips = root.querySelectorAll('.pr-chips button');
        if (chips.length && !root.querySelector('.pr-chips button.on')) chips[0].classList.add('on');
        const bas = root.querySelector('.pr-basmala');
        const firstVerse = root.querySelector('.pr-verse, .pr-ayah, [class*="verse"]');
        if (bas && firstVerse && /بسم/.test(firstVerse.textContent || '')) bas.style.display = 'none';
        root.querySelectorAll('.pr-verse, .pr-ayah').forEach((v, i) => {
          if (!v.dataset.ayahNum) {
            v.dataset.ayahNum = '1';
            const b = document.createElement('span');
            b.textContent = ' ﴿' + arDigits(i + 1) + '﴾';
            b.style.cssText = 'color:#2e6f5e;font-weight:700';
            v.appendChild(b);
          }
        });
        root.querySelectorAll('.pr-hide').forEach((b) => {
          const t = (b.textContent || '').trim();
          const map = { 'شوية': '🙈 مخفي شوية', 'نصهم': '🙈 مخفي نصهم', 'كلهم': '🙈 مخفي كلهم', 'اظهر': '👀 اظهر الكل' };
          if (map[t]) b.textContent = map[t];
          else if (!/اخفي|مخفي|اظهر/.test(t)) b.textContent = '🙈 اخفي كلمة';
        });
      } catch (e) {}
    };
    let prayerFixT = 0;
    new MutationObserver(() => {
      const now = Date.now();
      if (now - prayerFixT < 300) return;
      prayerFixT = now;
      fixPrayerDom();
    }).observe(container || ui, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    /* الدكان: تلميح سكرول */
    const shopCard = ui.querySelector('[data-role="shop"] > div');
    if (shopCard && !shopCard.querySelector('[data-role="shop-scroll-hint"]')) {
      const hint = document.createElement('div');
      hint.setAttribute('data-role', 'shop-scroll-hint');
      hint.textContent = 'انزل تحت ↓ فيه شخصيات وأشكال كمان';
      hint.style.cssText = 'position:sticky;bottom:6px;margin:8px auto 0;width:fit-content;background:#2e6f5e;color:#fff;' +
        'font-weight:700;font-size:12.5px;border-radius:999px;padding:6px 14px;pointer-events:none';
      shopCard.appendChild(hint);
      shopCard.addEventListener('scroll', () => {
        hint.style.display = shopCard.scrollTop + shopCard.clientHeight >= shopCard.scrollHeight - 110 ? 'none' : 'block';
      });
    }
    window.__house3dReady = true;
  } catch (e) { try { (window.__baytiDebug ? console.warn : function(){})('[bayty] z6-final', e && e.message); } catch (e2) {} }

  window.__house3d = api;
  window.BAYTI3D = api;
  window.__houseStats = () => api.state(); // قياس أداء فعلي: رسمات/مثلثات/FPS
  window.__houseCharacters = charDefs; // سجلّ الشخصيات (جاهز لشخصيات محمود)
  return api;
}

/* ===== تحميل باكات أصوات الواجهة فى الخلفية =====
   ui3d.json كان ١.٢ ميجا بيتحمّل كله أول ما الطفل يدوس أول زرار، فالصوت كان
   بييجى بعد ١٨ ثانية على Slow 4G. اتقسم لـ٧ باكات صغيرة، وده بيحمّلهم واحد
   ورا التانى بعد ما اللعبة تبقى جاهزة — أول باك (٧٤ كيلو) بيبقى جاهز فى ~٢ ثانية. */
(function warmUiAudio() {
  try {
    const LIST = ['ui3d_hdr', 'ui3d_tab', 'ui3d_room17', 'ui3d_room16', 'ui3d_room15', 'ui3d_room14', 'ui3d_room13', 'ui3d_room12', 'ui3d_room11', 'ui3d_room10', 'ui3d_room9', 'ui3d_room8', 'ui3d_room7', 'ui3d_room6', 'ui3d_room5', 'ui3d_room4', 'ui3d_room3', 'ui3d_room2', 'ui3d_room1', 'ui3d_games'];
    let i = 0;
    const step = () => {
      if (i >= LIST.length) return;
      const pack = LIST[i++];
      import('./voice.js?v=20261228c')
        .then((v) => (v.warmPack ? v.warmPack(pack) : false))
        .catch(() => false)
        .then(() => setTimeout(step, 700));
    };
    const go = () => setTimeout(step, 1200);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  } catch (e) {}
})();
