/* =====================================================================
   lianRoom.js — أوضة ليان: حروفي (حروف/كلمات/جمل/تمرين)
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد جوّه أوضة ليان، بنفس نمط أوضة الصلاة
   وأوضة القعدة والمكتب (نفس الشكل وألوان البيت).

   النصوص كلها من readingData.js (بلوك READING من اللعبة الحية، منقول
   حرفيًا): ٢٨ حرف، ٢٠ كلمة، ٨ جمل. التمرين مبني على نفس النصوص:
   بيطلع الحرف، والولد يختار الكلمة اللي بتبدأ بيه من كلمات الحروف
   نفسها — مفيش كلمة ولا جملة واحدة جديدة من عندي.
   اللي في الملف ده هو الشكل والعناوين بس، والعناوين نفسها من
   READ_TABS بتاع اللعبة: «حروفي»، «الحروف»، «الكلمات»، «الجمل»،
   «التمرين»، و«اقفل».
   ===================================================================== */

import { voiceButton, attachVoices, stopVoice } from './voice.js?v=20261224d';
import { markReading } from './progress.js';

const NAVY = '#22304f';

const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const getReading = () => (typeof window !== 'undefined' && window.READING) ? window.READING : {};

export function createLianRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;
  const R = getReading();
  const LETTERS = Array.isArray(R.letters) ? R.letters : [];
  const WORDS = Array.isArray(R.words) ? R.words : [];
  const SENTS = Array.isArray(R.sentences) ? R.sentences : [];
  const TITLE = opts.title || 'حروفي';

  // التابات: أسماء من READ_TABS بتاع اللعبة (حروفي = عنوان الشيت)
  const TABS = [['letters', 'الحروف'], ['words', 'الكلمات'], ['sentences', 'الجمل'], ['quiz', 'التمرين']];

  // التمرين: لكل حرف، الكلمة الصح = كلمة الحرف نفسه، والغلط من كلمات حروف تانية
  const QUIZ = LETTERS.map((L, i) => {
    const n = LETTERS.length || 1;
    const wrong = [LETTERS[(i + 7) % n].word, LETTERS[(i + 13) % n].word]
      .filter(w => w && w !== L.word);
    const o = [L.word, ...wrong];
    // ترتيب ثابت (بدون عشوائية) عشان الاختبار يبقى قابل للتكرار
    const shift = i % o.length;
    const options = o.slice(shift).concat(o.slice(0, shift));
    return { ch: L.ch, name: L.name, ok: options.indexOf(L.word), options };
  });

  const root = doc.createElement('div');
  root.className = 'lr-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .lr-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .lr-root.lr-on{display:block}
      .lr-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:52%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .lr-root.lr-on .lr-sheet{transform:none;opacity:1}
      .lr-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .lr-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .lr-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .lr-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .lr-tabs{flex:0 0 auto;display:flex;gap:6px;padding:8px 10px 4px;background:#fff8ea;
        overflow-x:auto;-webkit-overflow-scrolling:touch}
      .lr-tab{border:2px solid #e6d7b6;background:#fff;color:#5c6880;border-radius:999px;
        padding:5px 12px;font-family:inherit;font-size:12.5px;font-weight:900;
        cursor:pointer;white-space:nowrap;flex:0 0 auto}
      .lr-tab.on{background:#22304f;border-color:#22304f;color:#fff}
      .lr-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:8px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .lr-card{display:flex;gap:10px;align-items:center;background:#fff;border:2px solid #f0e2c4;
        border-radius:16px;padding:9px 11px;margin-bottom:8px;box-shadow:0 3px 10px rgba(34,48,79,.07)}
      .lr-card .n{flex:0 0 auto;width:24px;height:24px;border-radius:999px;background:#fff3d6;
        color:#9a6a12;font-size:12px;font-weight:900;display:flex;align-items:center;
        justify-content:center}
      .lr-card .tx{flex:1 1 auto;min-width:0;font-size:16px;line-height:1.9;
        font-weight:800;color:${NAVY}}
      .lr-big{flex:0 0 auto;width:44px;height:44px;border-radius:14px;background:#fff3d6;
        color:#9a6a12;font-size:24px;font-weight:900;display:flex;align-items:center;
        justify-content:center;line-height:1}
      .lr-name{color:#9a6a12;font-weight:900}
      .lr-arrow{color:#c9b98f;font-weight:900;margin:0 4px}
      .lr-q{cursor:pointer;align-items:flex-start}
      .lr-qt{display:flex;align-items:center;gap:8px}
      .lr-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}
      .lr-opt{font-size:14px;font-weight:900;border-radius:999px;padding:5px 13px;
        background:#fff;border:2px solid #e6d7b6;color:#5c6880}
      .lr-opt.ok{background:#2e6f5e;border-color:#2e6f5e;color:#fff}
      .lr-opt.bad{background:#fbe3e3;border-color:#d98a8a;color:#a33}
      .lr-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .lr-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
    </style>
    <div class="lr-sheet">
      <div class="lr-head">
        <div class="lr-title">🎀 ${esc(TITLE)}<small class="lr-sub"></small></div>
        <button class="lr-iconbtn" data-a="close" title="اقفل">✕</button>
      </div>
      <div class="lr-tabs" data-role="tabs"></div>
      <div class="lr-body" data-role="body"></div>
      <div class="lr-foot"><button data-a="close">اقفل</button></div>
    </div>`;
  host.appendChild(root);
  attachVoices(root);   // زر الصوت في كل كارت

  const tabsEl = root.querySelector('[data-role="tabs"]');
  const body = root.querySelector('[data-role="body"]');
  const sub = root.querySelector('.lr-sub');
  const S = { open: false, tab: 'letters', picked: {}, wrong: {} };

  tabsEl.innerHTML = TABS.map(([k, t]) =>
    `<button class="lr-tab" data-tab="${k}">${esc(t)}</button>`).join('');

  function countFor(tab) {
    if (tab === 'letters') return LETTERS.length;
    if (tab === 'words') return WORDS.length;
    if (tab === 'sentences') return SENTS.length;
    return QUIZ.length;
  }

  function render() {
    [...tabsEl.children].forEach(b => b.classList.toggle('on', b.getAttribute('data-tab') === S.tab));
    sub.textContent = `(${countFor(S.tab)})`;
    if (S.tab === 'letters') {
      body.innerHTML = LETTERS.map((L, i) => `
        <div class="lr-card">
          <span class="lr-big">${esc(L.ch)}</span>
          <span class="tx"><span class="lr-name">${esc(L.name)}</span><span class="lr-arrow">←</span>${esc(L.word)}</span>
          ${voiceButton(L.k, 'اسمع الحرف')}
        </div>`).join('');
      return;
    }
    if (S.tab === 'words') {
      body.innerHTML = WORDS.map((w, i) => `
        <div class="lr-card"><span class="n">${i + 1}</span><span class="tx">${esc(w.t)}</span>${voiceButton(w.k, 'اسمع الكلمة')}</div>`).join('');
      return;
    }
    if (S.tab === 'sentences') {
      body.innerHTML = SENTS.map((s, i) => `
        <div class="lr-card"><span class="n">${i + 1}</span><span class="tx">${esc(s.t)}</span>${voiceButton(s.k, 'اسمع الجملة')}</div>`).join('');
      return;
    }
    body.innerHTML = QUIZ.map((q, i) => {
      const picked = S.picked[i];
      const opts = q.options.map((o, k) => {
        let cls = 'lr-opt';
        if (picked != null && k === q.ok) cls += ' ok';
        else if (picked === k && k !== q.ok) cls += ' bad';
        return `<span class="${cls}">${esc(o)}</span>`;
      }).join('');
      const mark = picked === q.ok ? ' ✓' : (picked != null ? ' ✗' : '');
      return `<div class="lr-card lr-q" data-q="${i}">
        <span class="n">${i + 1}</span>
        <span class="tx">
          <span class="lr-qt"><span class="lr-big">${esc(q.ch)}</span><span class="lr-name">${esc(q.name)}</span>${mark}</span>
          <span class="lr-opts">${opts}</span>
        </span>
      </div>`;
    }).join('');
  }

  root.addEventListener('click', (e) => {
    const vb = e.target.closest('[data-voice]');
    if (vb) { const k = vb.getAttribute('data-voice'); if (k) markReading(k); return; }
    const close = e.target.closest('[data-a="close"]');
    if (close) { api.close(); return; }
    const tab = e.target.closest('[data-tab]');
    if (tab) { S.tab = tab.getAttribute('data-tab'); render(); return; }
    const card = e.target.closest('[data-q]');
    if (!card) return;
    const i = +card.getAttribute('data-q');
    const opt = e.target.closest('.lr-opt');
    if (!opt) return;
    const k = [...card.querySelectorAll('.lr-opt')].indexOf(opt);
    if (S.picked[i] === QUIZ[i].ok) return;   // خلاص صح
    S.picked[i] = k;
    render();
  });

  const api = {
    el: root,
    open(tab) {
      S.open = true;
      S.tab = tab || S.tab || 'letters';
      S.picked = {};
      root.classList.add('lr-on');
      render();
      if (opts.onOpen) opts.onOpen();
    },
    close() { stopVoice();
      S.open = false;
      root.classList.remove('lr-on');
      if (opts.onClose) opts.onClose();
    },
    toggle() { S.open ? api.close() : api.open(); },
    isOpen() { return S.open; },
    state() {
      return {
        open: S.open, tab: S.tab,
        counts: { letters: LETTERS.length, words: WORDS.length, sentences: SENTS.length, quiz: QUIZ.length },
      };
    },
    data: { LETTERS, WORDS, SENTS, QUIZ, TABS },
  };
  return api;
}
