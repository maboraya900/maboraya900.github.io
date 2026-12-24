/* =====================================================================
   factsRoom.js — المكتب: كروت معلومات
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد جوّه المكتب، بنفس نمط أوضة الصلاة
   وأوضة القعدة (نفس الشكل وألوان البيت).

   النصوص: من factsData.js (بلوك FACTS من اللعبة الحية، منقول حرفيًا،
   نص صاحب اللعبة نفسه). مفيش نص واحد مكتوب هنا — اللي في الملف ده
   هو الشكل والعناوين بس: «معلومات»، «اقفل».
   ===================================================================== */

import { voiceButton, attachVoices, stopVoice, playVoice } from './voice.js?v=20261224d';
import { markFact, markQuestion, factSeen } from './progress.js';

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
      .fr-card.fr-seen{border-color:#8fc9a8}
      .fr-opt.bad{background:#fdeaea;border-color:#d98a8a;color:#a33}
      .fr-try{display:block;margin-top:6px;font-size:12.5px;font-weight:800;color:#b3423a}
      .fr-tick{margin-inline-start:auto;color:#1d7a4d;font-weight:900;font-size:16px}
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
  const S = { open: false, revealed: {}, picked: {} };

/* مفاتيح اختيار مستخدمة في أكتر من سؤال بصياغة مختلفة، فمقطع واحد
   مش هيطابق نص كل واحد منها — من غير زرار صوت لحد ما تتسجّل النسخ.
   opt_wash: أغسل إيديا الأول / أرجع أغسل بالصابون / أغسل إيديّا
   opt_leave: أسيبها للصبح / أسيبه / أسيبها برة / أسيبها كده
   opt_help: أساعده / أروح أساعدها
   opt_hide: أرمي الزجاج وأمشي / أخبّيه في جيبي */
const AMBIGUOUS_OPT = { opt_wash: 1, opt_leave: 1, opt_help: 1, opt_hide: 1 };

  // شيت واحد يقدر يجمع سؤال (qa) + معلومات (data) لو الاتنين اتبعتوا مع بعض.
  const EXTRA = (QUIZ && Array.isArray(opts.data)) ? DATA : [];
  function factCard(f, i) {
    const done = f.id ? factSeen(f.id) : false;
    return `
      <div class="fr-card${done ? ' fr-seen' : ''}" data-fact="${esc(f.id || '')}">
        <span class="n">${i + 1}</span>
        <span class="tx">${esc(f.text)}</span>
        ${voiceButton(f.id, 'اسمع المعلومة')}
        ${done ? '<span class="fr-tick">✓</span>' : ''}
      </div>`;
  }
  function render() {
    sub.textContent = `(${QUIZ ? QUIZ.length + EXTRA.length : DATA.length})`;
    if (QUIZ) {
      body.innerHTML = QUIZ.map((q, i) => {
        const on = !!S.revealed[i];
        const picked = S.picked[i];
        const opts = (q.opts || []).map((o, k) => {
          let cls = 'fr-opt';
          if (on && k === q.ok) cls += ' on';
          else if (picked === k && k !== q.ok) cls += ' bad';
          const ok = (q.optKeys || [])[k] || '';
          const vb = AMBIGUOUS_OPT[ok] ? '' : voiceButton(ok, 'اسمع الاختيار');
          return `
          <span class="${cls}${picked === k ? ' picked' : ''}" data-opt="${k}">${esc(o)}${vb}</span>`;
        }).join('');
        return `<div class="fr-card fr-q" data-q="${i}">
          <span class="n">${i + 1}</span>
          <span class="tx">
            <span class="fr-qt">${esc(q.q)}${voiceButton(q.qz || '', 'اسمع السؤال')}</span>
            <span class="fr-opts">${opts}</span>
            ${on && q.why ? `<span class="fr-why">${esc(q.why)}${voiceButton(q.whyKey || '', 'اسمع ليه')}</span>` : ''}
            ${on ? '' : (picked != null ? '<span class="fr-try">مش دي — جرّب تاني 🙂</span>' : '')}
          </span>
        </div>`;
      }).join('') + EXTRA.map((f, i) => factCard(f, QUIZ.length + i)).join('');
      return;
    }
    body.innerHTML = DATA.map((f, i) => factCard(f, i)).join('');
  }

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-a="close"]');
    if (btn) { api.close(); return; }
    if (e.target.closest('[data-voice]')) return;   // زرار الصوت مش بيكشف الإجابة
    const qc = e.target.closest('[data-q]');
    if (qc) {
      const i = +qc.getAttribute('data-q');
      const ob = e.target.closest('[data-opt]');
      if (ob) {
        const k = +ob.getAttribute('data-opt');
        const item = QUIZ[i];
        S.picked[i] = k;
        if (k === item.ok) {
          if (!S.revealed[i]) {                 // أول إجابة صح = مكافأة مرة واحدة
            S.revealed[i] = true;
            markQuestion(opts.domain || 'env');
            if (typeof playVoice === 'function') playVoice(item.whyKey || '');
          }
        }
        render();
        return;
      }
      S.revealed[i] = !S.revealed[i];          // دوسة على الكارت = كشف/قفل
      render();
      return;
    }
    const fc = e.target.closest('[data-fact]');
    if (fc) {                                 // دوسة على كارت معلومة = xp + عملة مرة واحدة
      const id = fc.getAttribute('data-fact');
      if (id && markFact(id)) render();
    }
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
    state() { return { open: S.open, count: QUIZ ? QUIZ.length + EXTRA.length : DATA.length, quiz: !!QUIZ }; },
    data: { DATA, QUIZ },
  };
  return api;
}
