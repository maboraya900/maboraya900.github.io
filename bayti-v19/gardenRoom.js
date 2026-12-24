/* =====================================================================
   gardenRoom.js — الجنينة والبلكونة: أزواج
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد في الجنينة (ونفس الشيت على بلكونة يوسف)،
   بنفس نمط باقي الأوض.

   النصوص كلها من tasteData.js (بلوك TASTE من اللعبة الحية، منقول حرفيًا):
   ٦ أزواج كلمات، كل زوج فيه الاتنين + جملة نشاط لكل واحد.
   اللي في الملف ده هو الشكل والعناوين بس: «أزواج»، «اقفل».
   ===================================================================== */

import { voiceButton, attachVoices, stopVoice } from './voice.js?v=20261224d';

const NAVY = '#22304f';

const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const getPairs = () => (typeof window !== 'undefined' && Array.isArray(window.TASTE)) ? window.TASTE : [];

export function createGardenRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;
  const DATA = Array.isArray(opts.data) ? opts.data : getPairs();
  const TITLE = opts.title || 'أزواج';

  const root = doc.createElement('div');
  root.className = 'gd-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .gd-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .gd-root.gd-on{display:block}
      .gd-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:52%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .gd-root.gd-on .gd-sheet{transform:none;opacity:1}
      .gd-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .gd-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .gd-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .gd-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .gd-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .gd-card{background:#fff;border:2px solid #f0e2c4;border-radius:16px;
        padding:10px 11px;margin-bottom:8px;box-shadow:0 3px 10px rgba(34,48,79,.07)}
      .gd-pair{display:flex;gap:7px;align-items:center;justify-content:center;margin-bottom:6px}
      .gd-w{font-size:17px;font-weight:900;color:${NAVY};background:#fff3d6;
        border-radius:12px;padding:4px 12px;line-height:1.6}
      .gd-sl{color:#c9b98f;font-weight:900;font-size:15px}
      .gd-act{display:block;font-size:13px;font-weight:700;color:#3c4a63;line-height:1.85;
        border-top:1px dashed #efe1c2;padding-top:6px;margin-top:6px}
      .gd-act b{color:#2e6f5e}
      .gd-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .gd-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
    </style>
    <div class="gd-sheet">
      <div class="gd-head">
        <div class="gd-title">🌳 ${esc(TITLE)}<small class="gd-sub"></small></div>
        <button class="gd-iconbtn" data-a="close" title="اقفل">✕</button>
      </div>
      <div class="gd-body" data-role="body"></div>
      <div class="gd-foot"><button data-a="close">اقفل</button></div>
    </div>`;
  host.appendChild(root);
  attachVoices(root);   // زر الصوت جاهز لأي كارت له مفتاح

  const body = root.querySelector('[data-role="body"]');
  const sub = root.querySelector('.gd-sub');
  const S = { open: false };

  function render() {
    sub.textContent = `(${DATA.length})`;
    body.innerHTML = DATA.map((p, i) => {
      const a = p.a || {}, b = p.b || {};
      return `<div class="gd-card">
        <span class="gd-pair"><span class="gd-w">${esc(a.n)}${voiceButton(a.k, 'اسمع الكلمة')}</span><span class="gd-sl">/</span><span class="gd-w">${esc(b.n)}${voiceButton(b.k, 'اسمع الكلمة')}</span></span>
        ${a.act ? `<span class="gd-act"><b>${esc(a.n)}:</b> ${esc(a.act)}</span>` : ''}
        ${b.act ? `<span class="gd-act"><b>${esc(b.n)}:</b> ${esc(b.act)}</span>` : ''}
      </div>`;
    }).join('');
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-a="close"]')) api.close();
  });

  const api = {
    el: root,
    open() {
      S.open = true;
      root.classList.add('gd-on');
      render();
      if (opts.onOpen) opts.onOpen();
    },
    close() { stopVoice();
      S.open = false;
      root.classList.remove('gd-on');
      if (opts.onClose) opts.onClose();
    },
    toggle() { S.open ? api.close() : api.open(); },
    isOpen() { return S.open; },
    state() { return { open: S.open, count: DATA.length }; },
    data: { DATA },
  };
  return api;
}
