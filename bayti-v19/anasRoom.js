/* =====================================================================
   anasRoom.js — أوضة أنس: مواقف
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد جوّه أوضة أنس، بنفس نمط باقي الأوض
   (أوضة الصلاة / القعدة / المكتب / يوسف / المطبخ / ليان).

   النصوص كلها من sitsData.js (بلوك SITS من اللعبة الحية، منقول حرفيًا):
   ٢٠ موقف، كل واحد فيه الموقف + اختيارين + رد فعل + السبب.
   اللي في الملف ده هو الشكل والعناوين بس: «مواقف»، «اقفل»، وعلامات
   ✓ / ✗. مفيش جملة واحدة مكتوبة من عندي.
   ===================================================================== */

import { voiceButton, attachVoices, stopVoice, playVoice } from './voice.js?v=20261224d';
import { markSit } from './progress.js';

const NAVY = '#22304f';

const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const getSits = () => (typeof window !== 'undefined' && Array.isArray(window.SITS)) ? window.SITS : [];

export function createAnasRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;
  const DATA = Array.isArray(opts.data) ? opts.data : getSits();
  const TITLE = opts.title || 'مواقف';

  const root = doc.createElement('div');
  root.className = 'as-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .as-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .as-root.as-on{display:block}
      .as-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:52%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .as-root.as-on .as-sheet{transform:none;opacity:1}
      .as-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .as-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .as-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .as-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .as-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .as-card{background:#fff;border:2px solid #f0e2c4;border-radius:16px;
        padding:10px 11px;margin-bottom:8px;box-shadow:0 3px 10px rgba(34,48,79,.07);cursor:pointer}
      .as-sc{display:flex;gap:9px;align-items:flex-start}
      .as-card .n{flex:0 0 auto;width:24px;height:24px;border-radius:999px;background:#fff3d6;
        color:#9a6a12;font-size:12px;font-weight:900;display:flex;align-items:center;
        justify-content:center;margin-top:2px}
      .as-tx{flex:1 1 auto;min-width:0;font-size:15px;line-height:1.9;font-weight:800;color:${NAVY}}
      .as-opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}
      .as-opt{font-size:13.5px;font-weight:900;border-radius:12px;padding:6px 11px;
        background:#fff;border:2px solid #e6d7b6;color:#5c6880;line-height:1.7}
      .as-opt.ok{background:#2e6f5e;border-color:#2e6f5e;color:#fff}
      .as-opt.bad{background:#fbe3e3;border-color:#d98a8a;color:#a33}
      .as-react{display:block;margin-top:8px;font-size:13px;font-weight:800;color:#2e6f5e;
        background:#e8f3ef;border-radius:12px;padding:7px 10px;line-height:1.8}
      .as-react.bad{color:#a33;background:#fbeaea}
      .as-why{display:block;margin-top:6px;font-size:13px;font-weight:700;color:#7a5a12;
        background:#fff5dd;border-radius:12px;padding:7px 10px;line-height:1.8}
      .as-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .as-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
    </style>
    <div class="as-sheet">
      <div class="as-head">
        <div class="as-title">🧢 ${esc(TITLE)}<small class="as-sub"></small></div>
        <button class="as-iconbtn" data-a="close" title="اقفل">✕</button>
      </div>
      <div class="as-body" data-role="body"></div>
      <div class="as-foot"><button data-a="close">اقفل</button></div>
    </div>`;
  host.appendChild(root);
  attachVoices(root);   // زر الصوت جاهز لأي كارت له مفتاح

  const body = root.querySelector('[data-role="body"]');
  const sub = root.querySelector('.as-sub');
  const S = { open: false, opened: {}, picked: {} };

  function render() {
    sub.textContent = `(${DATA.length})`;
    body.innerHTML = DATA.map((s, i) => {
      const isOpen = !!S.opened[i];
      const picked = S.picked[i];
      const opts = isOpen ? `<span class="as-opts">${(s.opts || []).map((o, k) => {
        let cls = 'as-opt';
        if (picked === k) cls += o.good ? ' ok' : ' bad';
        return `<span class="${cls}">${esc(o.t)}${voiceButton(s.id + '_opt' + (k + 1), 'اسمع الاختيار')}</span>`;
      }).join('')}</span>` : '';
      let react = '';
      if (isOpen && picked != null) {
        const o = s.opts[picked];
        react = `<span class="as-react${o.good ? '' : ' bad'}">${o.good ? '✓ ' : '✗ '}${esc(o.react)}${voiceButton(s.id + '_react' + (picked + 1), 'اسمع الرد')}</span>`
          + (s.why ? `<span class="as-why">${esc(s.why)}${voiceButton(s.id + '_why', 'اسمع ليه')}</span>` : '');
      }
      return `<div class="as-card" data-s="${i}">
        <span class="as-sc"><span class="n">${i + 1}</span><span class="as-tx">${esc(s.scene)}</span>${voiceButton(s.id + '_scene', 'اسمع الموقف')}</span>
        ${opts}${react}
      </div>`;
    }).join('');
  }

  /* نطق تلقائى: الطفل مش بيدوس 🔊 — السؤال بيتنطق لوحده لما الكارت يتفتح،
     والرد والدرس بعد الاختيار. زرار 🔊 فضل موجود زى ما هو. */
  let sayTok = 0;
  function sayChain(keys) {
    const my = ++sayTok;
    let i = 0;
    const next = () => {
      if (my !== sayTok || i >= keys.length) return;
      const k = keys[i++];
      Promise.resolve(playVoice(k)).then((ok) => {
        if (my !== sayTok) return;
        try { (window.__sitLog3d = window.__sitLog3d || []).push({ k, ok: !!ok }); } catch (e) {}
        const a = document.querySelector('[data-bayti-voice]');
        if (!ok || !a) { setTimeout(next, 200); return; }
        let fired = false;
        const go = () => { if (fired) return; fired = true; setTimeout(next, 160); };
        try { a.addEventListener('ended', go, { once: true }); } catch (e) {}
        setTimeout(go, 15000);
      }).catch(() => {});
    };
    next();
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-a="close"]')) { api.close(); return; }
    if (e.target.closest('[data-voice]')) return;   // زرار الصوت مش بيفتح الكارت
    const card = e.target.closest('[data-s]');
    if (!card) return;
    const i = +card.getAttribute('data-s');
    const opt = e.target.closest('.as-opt');
    const sid0 = (DATA[i] && DATA[i].id) || ('s' + (i + 1));
    if (opt) {
      const k = [...card.querySelectorAll('.as-opt')].indexOf(opt);
      S.picked[i] = k; S.opened[i] = true;
      markSit(sid0);                           // أول اختيار في الموقف = مكافأة مرة واحدة
      const keys = [sid0 + '_react' + (k + 1)];
      if (DATA[i] && DATA[i].why) keys.push(sid0 + '_why');
      sayChain(keys);
    } else {
      const wasOpen = !!S.opened[i];
      S.opened[i] = !wasOpen;
      if (!wasOpen) sayChain([sid0 + '_scene']);
    }
    render();
  });

  const api = {
    el: root,
    open() {
      S.open = true;
      S.opened = {}; S.picked = {};
      root.classList.add('as-on');
      render();
      if (opts.onOpen) opts.onOpen();
    },
    close() { stopVoice();
      S.open = false;
      root.classList.remove('as-on');
      if (opts.onClose) opts.onClose();
    },
    toggle() { S.open ? api.close() : api.open(); },
    isOpen() { return S.open; },
    state() { return { open: S.open, count: DATA.length, opened: Object.keys(S.opened).length, picked: Object.keys(S.picked).length }; },
    data: { DATA },
  };
  return api;
}
