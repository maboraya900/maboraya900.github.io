/* =====================================================================
   factsRoom.js — المكتب: كروت معلومات
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد جوّه المكتب، بنفس نمط أوضة الصلاة
   وأوضة القعدة (نفس الشكل وألوان البيت).

   النصوص: من factsData.js (بلوك FACTS من اللعبة الحية، منقول حرفيًا،
   نص صاحب اللعبة نفسه). مفيش نص واحد مكتوب هنا — اللي في الملف ده
   هو الشكل والعناوين بس: «معلومات»، «اقفل».
   ===================================================================== */

import { voiceButton, attachVoices, stopVoice } from './voice.js';

const NAVY = '#22304f';

const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const getFacts = () => (typeof window !== 'undefined' && Array.isArray(window.FACTS)) ? window.FACTS : [];

export function createFactsRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;
  // مصدر المحتوى: افتراضيًا FACTS بتاع المكتب، أو أي قايمة بتتبعت في opts
  const DATA = Array.isArray(opts.data) ? opts.data : getFacts();
  const QUIZ = Array.isArray(opts.qa) ? opts.qa : null;
  const TITLE = opts.title || 'معلومات';

  const root = doc.createElement('div');
  root.className = 'fr-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .fr-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .fr-root.fr-on{display:block}
      .fr-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:52%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .fr-root.fr-on .fr-sheet{transform:none;opacity:1}
      .fr-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .fr-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .fr-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .fr-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .fr-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .fr-card{display:flex;gap:9px;background:#fff;border:2px solid #f0e2c4;border-radius:16px;
        padding:10px 11px;margin-bottom:8px;box-shadow:0 3px 10px rgba(34,48,79,.07)}
      .fr-card .n{flex:0 0 auto;width:24px;height:24px;border-radius:999px;background:#fff3d6;
        color:#9a6a12;font-size:12px;font-weight:900;display:flex;align-items:center;
        justify-content:center;margin-top:2px}
      .fr-card .tx{flex:1 1 auto;min-width:0;font-size:15px;line-height:1.95;
        font-weight:700;color:${NAVY}}
      .fr-q{cursor:pointer}
      .fr-qt{display:block}
      .fr-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
      .fr-opt{font-size:12.5px;font-weight:900;border-radius:999px;padding:4px 11px;
        background:#fff;border:2px solid #e6d7b6;color:#5c6880}
      .fr-opt.on{background:#2e6f5e;border-color:#2e6f5e;color:#fff}
      .fr-why{display:block;margin-top:7px;font-size:13px;font-weight:700;color:#2e6f5e;
        background:#e8f3ef;border-radius:12px;padding:7px 10px;line-height:1.8}
      .fr-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .fr-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
    </style>
    <div class="fr-sheet">
      <div class="fr-head">
        <div class="fr-title">📚 ${esc(TITLE)}<small class="fr-sub"></small></div>
        <button class="fr-iconbtn" data-a="close" title="اقفل">✕</button>
      </div>
      <div class="fr-body" data-role="body"></div>
      <div class="fr-foot"><button data-a="close">اقفل</button></div>
    </div>`;
  host.appendChild(root);
  attachVoices(root);   // زر الصوت في كل كارت

  const body = root.querySelector('[data-role="body"]');
  const sub = root.querySelector('.fr-sub');
  const S = { open: false, revealed: {} };

  function render() {
    sub.textContent = `(${QUIZ ? QUIZ.length : DATA.length})`;
    if (QUIZ) {
      body.innerHTML = QUIZ.map((q, i) => {
        const on = !!S.revealed[i];
        const opts = (q.opts || []).map((o, k) => `
          <span class="fr-opt${on && k === q.ok ? ' on' : ''}">${esc(o)}</span>`).join('');
        return `<div class="fr-card fr-q" data-q="${i}">
          <span class="n">${i + 1}</span>
          <span class="tx">
            <span class="fr-qt">${esc(q.q)}</span>
            <span class="fr-opts">${opts}</span>
            ${on && q.why ? `<span class="fr-why">${esc(q.why)}</span>` : ''}
          </span>
        </div>`;
      }).join('');
      return;
    }
    body.innerHTML = DATA.map((f, i) => `
      <div class="fr-card">
        <span class="n">${i + 1}</span>
        <span class="tx">${esc(f.text)}</span>
        ${voiceButton(f.id, 'اسمع المعلومة')}
      </div>`).join('');
  }

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-a="close"]');
    if (btn) { api.close(); return; }
    const q = e.target.closest('[data-q]');
    if (q) { const i = +q.getAttribute('data-q'); S.revealed[i] = !S.revealed[i]; render(); }
  });

  const api = {
    el: root,
    open() {
      S.open = true;
      S.revealed = {};
      root.classList.add('fr-on');
      render();
      if (opts.onOpen) opts.onOpen();
    },
    close() { stopVoice();
      S.open = false;
      root.classList.remove('fr-on');
      if (opts.onClose) opts.onClose();
    },
    toggle() { S.open ? api.close() : api.open(); },
    isOpen() { return S.open; },
    state() { return { open: S.open, count: QUIZ ? QUIZ.length : DATA.length, quiz: !!QUIZ }; },
    data: { DATA, QUIZ },
  };
  return api;
}
