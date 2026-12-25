// bilya push client - /bayti-v19/push.js
// Adds one small bell button to the game that turns on update notifications.
// Everything is wrapped so a broken or missing server can never break the game:
// if any step fails, the button just says so and the game keeps running.
(function () {
  'use strict';

  var WORKER = 'https://bilya-push.bilya-eg.workers.dev'; // set at deploy time
  var SW_URL = 'sw.js'; // /bayti-v19/sw.js
  var LS_KEY = 'bilya-push-off';

  function log() {
    try { console.log.apply(console, ['[bilya-push]'].concat([].slice.call(arguments))); } catch (e) {}
  }

  function b64ToBytes(s) {
    var pad = '='.repeat((4 - (s.length % 4)) % 4);
    var raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function toast(text, ms) {
    try {
      var t = document.createElement('div');
      t.textContent = text;
      t.style.cssText =
        'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:99999;' +
        'background:#0b1220ee;color:#e8eefc;font:15px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;' +
        'padding:10px 16px;border-radius:14px;border:1px solid #2a3b5c;max-width:86vw;text-align:center;' +
        'box-shadow:0 8px 24px #0006;direction:rtl';
      document.body.appendChild(t);
      setTimeout(function () { try { t.remove(); } catch (e) {} }, ms || 4200);
    } catch (e) {}
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function supported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  function button(label, title) {
    var b = document.createElement('button');
    b.id = 'bilya-push-btn';
    b.type = 'button';
    b.textContent = label;
    b.title = title || label;
    b.setAttribute('aria-label', title || label);
    b.style.cssText =
      'position:fixed;bottom:18px;left:14px;z-index:99998;width:46px;height:46px;border-radius:50%;' +
      'border:1px solid #2a3b5c;background:#0b1220cc;color:#e8eefc;font-size:21px;line-height:1;' +
      'display:flex;align-items:center;justify-content:center;cursor:pointer;' +
      'box-shadow:0 6px 18px #0007;backdrop-filter:blur(6px);-webkit-tap-highlight-color:transparent';
    return b;
  }

  async function registerSW() {
    var reg = await navigator.serviceWorker.register(SW_URL, { scope: './' });
    await navigator.serviceWorker.ready;
    return reg;
  }

  async function currentSub() {
    try {
      var reg = await navigator.serviceWorker.getRegistration('./');
      if (!reg) return null;
      return await reg.pushManager.getSubscription();
    } catch (e) {
      return null;
    }
  }

  async function subscribe(btn) {
    btn.disabled = true;
    btn.textContent = '⏳';
    try {
      if (isIOS() && !isStandalone()) {
        toast('على الآيفون: ضيف اللعبة للشاشة الرئيسية الأول (زر المشاركة ← إضافة إلى الشاشة الرئيسية)، وبعدين افتحها من هناك وفعّل الإشعارات.', 9000);
        btn.textContent = '🔔';
        btn.disabled = false;
        return;
      }
      await registerSW();
      var perm = Notification.permission;
      if (perm !== 'granted') perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        toast('مافيش صلاحية إشعارات. لو حبيت تفعّلها: إعدادات المتصفح ← الإشعارات ← بليه.');
        btn.textContent = '🔔';
        btn.disabled = false;
        return;
      }
      var reg = await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.getSubscription();
      if (!sub) {
        var key = await (await fetch(WORKER + '/key', { cache: 'no-store' })).text();
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key.trim()) });
      }
      var res = await fetch(WORKER + '/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
      });
      if (!res.ok) throw new Error('subscribe ' + res.status);
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      btn.textContent = '✅';
      toast('تمام! هتوصلك رسالة هنا أول ما ينزل تحديث جديد للعبة.');
      setTimeout(function () { try { btn.remove(); } catch (e) {} }, 2600);
    } catch (err) {
      log('subscribe failed', err && err.message);
      btn.textContent = '🔔';
      btn.disabled = false;
      toast('مش قادر أفعّل الإشعارات دلوقتى. جرّب تانى بعد شوية.');
    }
  }

  async function init() {
    try {
      if (!supported()) return;
      if (Notification.permission === 'denied') return;
      var sub = await currentSub();
      var granted = Notification.permission === 'granted';
      if (sub && granted) {
        // Already on: keep it registered with the server (silently, once per session).
        try {
          fetch(WORKER + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) });
        } catch (e) {}
        return;
      }
      var off = false;
      try { off = localStorage.getItem(LS_KEY) === '1'; } catch (e) {}
      if (off) return;

      var btn = button('🔔', 'فعّل إشعارات التحديثات');
      btn.addEventListener('click', function () { subscribe(btn); });
      document.body.appendChild(btn);
    } catch (e) {
      log('init failed', e && e.message);
    }
  }

  window.BilyaPush = {
    enable: function () {
      var btn = document.getElementById('bilya-push-btn') || button('🔔');
      if (!btn.parentNode) document.body.appendChild(btn);
      return subscribe(btn);
    },
    supported: supported,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// --- bidi guard for the update panel -------------------------------------
// Arabic sentence + Latin build id must read: إنت على أحدث نسخة — 20261225z3m
// Wrapping the id in isolate marks keeps the order right no matter who
// rebuilds house3d.js. Runs only when the panel exists; never throws.
(function () {
  var A = 'إنت على أحدث نسخة — ', B = 'الجديد فى النسخة ';
  var L = '\u2066', R = '\u2069';
  function fix() {
    try {
      var p = document.querySelector('[data-role="update-panel"]');
      if (!p) return;
      var els = p.querySelectorAll('div'), i, e, t, head, rest;
      for (i = 0; i < els.length; i++) {
        e = els[i];
        if (e.children.length) continue;
        t = e.textContent || '';
        if (t.indexOf(L) >= 0) continue;
        head = t.indexOf(A) === 0 ? A : (t.indexOf(B) === 0 ? B : null);
        if (!head) continue;
        rest = t.slice(head.length).replace(/\s+$/, '');
        if (!rest) continue;
        e.textContent = head + L + rest + R;
        e.style.unicodeBidi = 'isolate';
        e.style.direction = 'rtl';
      }
    } catch (err) {}
  }
  try {
    var pending = null;
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = null; fix(); }, 200);
    }).observe(document.documentElement, { childList: true, subtree: true });
    fix();
  } catch (err) {}
})();
