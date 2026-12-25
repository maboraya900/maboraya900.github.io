/* =====================================================================
   prayerRoom.js — أوضة الصلاة جوّه البيت
   ---------------------------------------------------------------------
   شاشة المحتوى اللي بتظهر للولد وهو واقف جوّه أوضة الصلاة:
   الصلاة (الخمس صلوات بخطواتها) + الوضوء + القرآن + الأركان والواجبات.
   كل النصوص جاية من prayerRoomData.js اللي منقول حرفيًا من prayer.html
   و wudu.html — مفيش نص واحد متغيّر أو مكتوب من برّه.
   الشكل بلون البيت نفسه: كحلي #22304f + كريمي #fffbf2 + دهبي #ffc23c.
   ===================================================================== */

import { quranLevel, setQuranLevel, addXP, addCoins, getLearn } from './progress.js';
import { playVoice, currentKey, onChange } from './voice.js?v=20261224d';
import { PRAYER_SRC as P, WUDU_SRC as W } from './prayerRoomData.js';

const NAVY = '#22304f', NAVY2 = '#2e3a59', CREAM = '#fffbf2', CREAM2 = '#f6ead3', GOLD = '#ffc23c';
const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const KIND_CLS = { 'ركن': 'k-rukn', 'واجب': 'k-wajib', 'سنة': 'k-sunna', 'شرط': 'k-shart' };

/* ---------------------------------------------------------------------
   الصوت: خريطة مفتاح → ملف. متولّدة من ملفات audio/ نفسها، فمفيش أي طلب
   لملف مش موجود (مفيش prayer.json خالص). التحميل عند الحاجة بس: مفيش
   أي fetch قبل ما الطفل يدوس تشغيل، والملف بيتحمّل مرة واحدة ويتخزن.
   --------------------------------------------------------------------- */
const AUDIO_FILE = {
  // quran_1
  '001001':'quran_1',
  '001002':'quran_1',
  '001003':'quran_1',
  '001004':'quran_1',
  '001005':'quran_1',
  '001006':'quran_1',
  '001007':'quran_1',

  // quran_112
  '112001':'quran_112',
  '112002':'quran_112',
  '112003':'quran_112',
  '112004':'quran_112',

  // quran_113
  '113001':'quran_113',
  '113002':'quran_113',
  '113003':'quran_113',
  '113004':'quran_113',
  '113005':'quran_113',

  // quran_114
  '114001':'quran_114',
  '114002':'quran_114',
  '114003':'quran_114',
  '114004':'quran_114',
  '114005':'quran_114',
  '114006':'quran_114',

  // adhan
  'adhan':'adhan',

  // arkan_b
  'ar_close':'arkan_b',
  'ar_open':'arkan_b',

  // arkan_a
  'ar_p1':'arkan_a',
  'ar_p2':'arkan_a',
  'ar_p3':'arkan_a',
  'ar_p4':'arkan_a',
  'ar_p5':'arkan_a',
  'ar_q_more':'arkan_a',

  // arkan_b
  'ar_voc_baba':'arkan_b',
  'ar_voc_mama':'arkan_b',

  // prayer_d
  'b_rukn':'prayer_d',
  'b_shart':'prayer_d',
  'b_sunnah':'prayer_d',
  'b_wajib':'prayer_d',

  // prayer_e
  'dua_dunya':'prayer_e',

  // prayer_d
  'i_dua_dunya':'prayer_d',

  // prayer_c
  'i_fatiha':'prayer_c',

  // prayer_d
  'i_istighfar':'prayer_d',
  'i_istighfar3':'prayer_d',

  // prayer_c
  'i_itidal':'prayer_c',

  // prayer_d
  'i_itidal_imam':'prayer_d',

  // prayer_c
  'i_julus':'prayer_c',
  'i_niyyah':'prayer_c',
  'i_ruku':'prayer_c',
  'i_salam':'prayer_c',

  // prayer_d
  'i_salam_dua':'prayer_d',

  // prayer_c
  'i_salawat':'prayer_c',

  // prayer_d
  'i_salawat_after':'prayer_d',

  // prayer_c
  'i_stand':'prayer_c',
  'i_sujud':'prayer_c',
  'i_surah':'prayer_c',
  'i_takbir':'prayer_c',
  'i_tashahhud1':'prayer_c',
  'i_tashahhud2':'prayer_c',

  // prayer_a
  'iq_notnow':'prayer_a',

  // prayer_e
  'istighfar':'prayer_e',
  'istighfar3':'prayer_e',

  // prayer_a
  'itidal':'prayer_a',
  'itidal_full':'prayer_a',

  // wudu_c
  'iw_dua':'wudu_c',

  // wudu_a
  'iw_istinshaq':'wudu_a',
  'iw_kaffayn':'wudu_a',
  'iw_madmada':'wudu_a',
  'iw_niyyah':'wudu_a',

  // wudu_b
  'iw_ras':'wudu_b',

  // wudu_c
  'iw_rijlayn':'wudu_c',

  // wudu_a
  'iw_sart':'wudu_a',

  // wudu_b
  'iw_udhnayn':'wudu_b',
  'iw_wajh':'wudu_b',
  'iw_yadayn':'wudu_b',

  // prayer_a
  'julus':'prayer_a',

  // prayer_d
  'n_next':'prayer_d',

  // prayer_b
  'niyyah':'prayer_b',

  // quranui
  'quran_bravo':'quranui',
  'quran_listen':'quranui',
  'quran_next':'quranui',
  'quran_pick':'quranui',
  'quran_repeat':'quranui',
  'quran_start':'quranui',
  'quran_stop':'quranui',

  // prayer_a
  'ruku':'prayer_a',
  'salam':'prayer_a',

  // prayer_e
  'salam_dua':'prayer_e',

  // prayer_b
  'salawat':'prayer_b',

  // prayer_a
  'sujud':'prayer_a',
  'takbir':'prayer_a',

  // prayer_b
  'tashahhud':'prayer_b',

  // wudu_c
  'w_dua':'wudu_c',

  // wudu_d
  'wb_rukn':'wudu_d',
  'wb_shart':'wudu_d',
  'wb_sunnah':'wudu_d',
  'wb_wajib':'wudu_d',
};
const kindChip = (kind) => kind
  ? `<span class="pr-badge ${KIND_CLS[kind] || ''}">${esc(kind)}</span>` : '';

export function createPrayerRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;

  /* ---------------- الشكل ---------------- */
  const root = doc.createElement('div');
  root.className = 'pr-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .pr-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .pr-root.pr-on{display:block}
      .pr-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:46%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .pr-root.pr-on .pr-sheet{transform:none;opacity:1}
      .pr-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;flex-direction:column;gap:7px;flex:0 0 auto}
      .pr-titlerow{display:flex;align-items:center;gap:8px}
      .pr-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .pr-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .pr-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .pr-iconbtn.ghost{background:rgba(255,255,255,.16);color:#fff}
      /* التابات: كل تاب زرار بكامل ارتفاعه وعرضه — مساحة دوس 44px ومفيش فراغ ميت بينهم */
      .pr-tabs{display:flex;gap:0;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.10)}
      .pr-tab{flex:1 1 0;min-width:0;min-height:44px;border:0;border-radius:0;padding:8px 3px;
        display:flex;align-items:center;justify-content:center;text-align:center;
        font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;box-sizing:border-box;
        background:rgba(255,255,255,.14);color:#fff;white-space:nowrap;
        overflow:hidden;text-overflow:ellipsis;transition:background .15s,color .15s;
        -webkit-tap-highlight-color:transparent;touch-action:manipulation}
      .pr-tab.on{background:#ffc23c;color:#22304f}
      .pr-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .pr-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .pr-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
      .pr-foot button.alt{background:#fff;color:#22304f;border:2px solid #d8c9a6}
      .pr-foot button:disabled{opacity:.4;cursor:default}
      .pr-card{width:100%;display:flex;align-items:center;gap:10px;text-align:right;
        background:#fff;border:2px solid #f0e2c4;border-radius:16px;padding:9px 11px;
        margin-bottom:8px;cursor:pointer;font-family:inherit;
        box-shadow:0 3px 10px rgba(34,48,79,.07)}
      .pr-card:active{transform:scale(.99)}
      .pr-card .ic{flex:0 0 auto;width:38px;height:38px;border-radius:12px;
        background:#fff7e4;display:flex;align-items:center;justify-content:center;font-size:20px}
      .pr-card .tx{flex:1 1 auto;min-width:0}
      .pr-card .t1{font-size:14.5px;font-weight:900;color:#22304f;line-height:1.35}
      .pr-card .t2{font-size:11.5px;font-weight:700;color:#6b7a99;margin-top:2px}
      .pr-card .go{flex:0 0 auto;color:#c9a24b;font-weight:900;font-size:16px}
      .pr-prog{display:flex;align-items:center;gap:8px;margin:0 2px 8px}
      .pr-prog .bar{flex:1 1 auto;height:7px;border-radius:999px;background:#eadfc6;overflow:hidden}
      .pr-prog .bar i{display:block;height:100%;border-radius:999px;
        background:linear-gradient(90deg,#ffc23c,#e0a11b)}
      .pr-prog .num{font-size:11.5px;font-weight:900;color:#6b7a99;white-space:nowrap}
      .pr-name{font-size:19px;font-weight:900;color:#22304f;margin:2px 2px 8px;
        display:flex;align-items:center;gap:8px;flex-wrap:wrap;line-height:1.35}
      .pr-badge{font-size:11px;font-weight:900;border-radius:999px;padding:3px 9px;
        background:#eef1f7;color:#22304f;white-space:nowrap}
      .pr-badge.k-rukn{background:#fdeceb;color:#b3423a}
      .pr-badge.k-wajib{background:#fff3dc;color:#9a6a12}
      .pr-badge.k-sunna{background:#e8f3ef;color:#2e6f5e}
      .pr-badge.k-shart{background:#eaf0fd;color:#3a5bb5}
      .pr-text{background:linear-gradient(180deg,#fffdf7,#fdf3dd);border:2px solid #e9d6a8;
        border-radius:16px;padding:11px 12px;margin-bottom:8px;text-align:center}
      .pr-text p{margin:0;font-size:19px;line-height:2.05;font-weight:700;color:#22304f}
      .pr-text p + p{margin-top:6px}
      .pr-text .rep{display:inline-block;margin-top:7px;font-size:11.5px;font-weight:900;
        color:#9a6a12;background:#ffeec4;border-radius:999px;padding:2px 10px}
      .pr-box{background:#fff;border:2px solid #f0e2c4;border-radius:16px;padding:10px 12px;
        margin-bottom:8px}
      .pr-box .lbl{font-size:11px;font-weight:900;color:#c9a24b;margin-bottom:4px;
        letter-spacing:.2px}
      .pr-box p{margin:0;font-size:13.5px;line-height:1.85;color:#33405c;font-weight:600}
      .pr-src{font-size:11px;font-weight:700;color:#8a93a8;margin:2px 2px 8px;line-height:1.6}
      .pr-h{font-size:13px;font-weight:900;color:#22304f;margin:12px 2px 7px;
        display:flex;align-items:center;gap:6px}
      .pr-h:first-child{margin-top:2px}
      .pr-li{display:flex;gap:8px;background:#fff;border:2px solid #f0e2c4;border-radius:14px;
        padding:8px 10px;margin-bottom:7px}
      .pr-li .n{flex:0 0 auto;width:22px;height:22px;border-radius:999px;background:#fff3d6;
        color:#9a6a12;font-size:11.5px;font-weight:900;display:flex;align-items:center;
        justify-content:center}
      .pr-li .tt{font-size:13.5px;font-weight:900;color:#22304f;line-height:1.4}
      .pr-li .dd{font-size:12.5px;font-weight:600;color:#5c6880;line-height:1.75;margin-top:2px}
      .pr-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
      .pr-chips button{border:0;border-radius:999px;padding:7px 13px;font-family:inherit;
        font-size:12.5px;font-weight:900;cursor:pointer;background:#fff;color:#22304f;
        border:2px solid #e6d7b6}
      .pr-chips button.on{background:#2e6f5e;color:#fff;border-color:#2e6f5e}
      .pr-basmala{text-align:center;font-size:16px;font-weight:800;color:#2e6f5e;
        margin:0 0 8px;line-height:1.9}
      .pr-sound{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 2px 8px}
      .pr-sound .pr-play{border:2px solid #d8c9a6;border-radius:999px;background:#fff;
        color:#22304f;font-family:inherit;font-size:12.5px;font-weight:900;padding:7px 13px;cursor:pointer}
      .pr-sound .pr-play.on{background:#2e6f5e;border-color:#2e6f5e;color:#fff}
      .pr-sound .pr-play[disabled]{opacity:.7;cursor:default}
      .pr-sound .pr-stop{border:0;border-radius:999px;background:#b3423a;color:#fff;
        font-family:inherit;font-size:12.5px;font-weight:900;padding:8px 14px;cursor:pointer}
      .pr-sound .pr-err{font-size:11.5px;font-weight:800;color:#b3423a}
      .pr-vplay{border:0;border-radius:999px;background:#fff3d6;color:#9a6a12;
        font-family:inherit;font-size:11px;font-weight:900;padding:2px 8px;margin-inline-start:6px;
        cursor:pointer;vertical-align:middle}
      .pr-vplay.on{background:#2e6f5e;color:#fff}
      .pr-done{text-align:center;padding:14px 8px}
      .pr-done .big{font-size:34px;line-height:1}
      .pr-done h3{margin:8px 0 4px;font-size:17px;font-weight:900;color:#22304f}
      .pr-done p{margin:0;font-size:12.5px;font-weight:700;color:#6b7a99}
      @media (min-height:760px){ .pr-sheet{max-height:48%} }
      /* بالعرض (موبايل أفقي): الشاشة تبقى عمود على اليمين والبيت يفضل باين */
      @media (orientation:landscape) and (max-height:600px){
        .pr-sheet{top:8px;bottom:8px;left:auto;right:8px;width:min(48vw,430px);max-height:none;
          border-radius:20px}
        .pr-title{font-size:14px}
        .pr-tab{font-size:11px;padding:6px 3px;min-height:44px}
      }
    </style>
    <div class="pr-sheet" data-role="sheet">
      <div class="pr-head">
        <div class="pr-titlerow">
          <button class="pr-iconbtn ghost" data-act="back" title="رجوع" aria-label="رجوع">↩</button>
          <div class="pr-title" data-role="title">🕌 أوضة الصلاة</div>
          <button class="pr-iconbtn" data-act="close" title="اقفل" aria-label="اقفل">✕</button>
        </div>
        <div class="pr-tabs" data-role="tabs">
          <button class="pr-tab" data-tab="prayer">🕌 الصلاة</button>
          <button class="pr-tab" data-tab="wudu">💧 الوضوء</button>
          <button class="pr-tab" data-tab="quran">📖 القرآن</button>
          <button class="pr-tab" data-tab="islam">🕋 الإسلام</button>
          <button class="pr-tab" data-tab="arkan">📜 الأركان</button>
        </div>
      </div>
      <div class="pr-body" data-role="body"></div>
      <div class="pr-foot" data-role="foot" style="display:none"></div>
    </div>`;
  host.appendChild(root);

  const sheet = root.querySelector('[data-role="sheet"]');
  const titleEl = root.querySelector('[data-role="title"]');
  const tabsEl = root.querySelector('[data-role="tabs"]');
  const bodyEl = root.querySelector('[data-role="body"]');
  const footEl = root.querySelector('[data-role="foot"]');
  const backBtn = root.querySelector('[data-act="back"]');

  /* ---------------- الحالة ---------------- */
  const S = { open: false, tab: 'prayer', view: 'list', prayer: 0, step: 0, surah: 'fatiha', pick: '112' };

  /* ---- مشغّل الصوت: تحميل عند الحاجة + كاش + إيقاف ---- */
  const audioCache = new Map();   // file -> {key: dataURL}
  let audioEl = null, playingKey = null, loadingKey = null, audioError = null;
  const packFor = (k) => {
    if (!k) return null;
    if (AUDIO_FILE[k]) return AUDIO_FILE[k];
    if (/^[0-9]{6}$/.test(k)) return 'quran_' + parseInt(k.slice(0, 3), 10);   // آية: سورة+آية
    return null;
  };
  const canPlay = (k) => !!packFor(k);
  function stopAudio() {
    if (audioEl) { try { audioEl.pause(); } catch (e) {} audioEl = null; }
    playingKey = null; loadingKey = null;
  }
  async function playKey(key) {
    if (!canPlay(key)) return;
    if (playingKey === key) { stopAudio(); render(); return; }
    stopAudio();
    loadingKey = key; audioError = null; render();
    const file = packFor(key);
    try {
      let pack = audioCache.get(file);
      if (!pack) {
        const url = new URL('./audio/' + file + '.json', import.meta.url).href;
        const res = await fetch(url);
        if (!res.ok) throw new Error('audio ' + file + ' ' + res.status);
        pack = await res.json();
        audioCache.set(file, pack);          // يتخزن مرة واحدة
      }
      const src = pack[key];
      if (!src) throw new Error('no key ' + key);
      const a = new Audio();
      a.src = src;
      a.onended = () => { if (audioEl === a) { audioEl = null; playingKey = null; render(); } };
      a.onerror = () => { if (audioEl === a) { audioEl = null; playingKey = null; audioError = 'الصوت مش راضي يشتغل'; render(); } };
      await a.play();
      audioEl = a; playingKey = key; loadingKey = null; render();
    } catch (e) {
      loadingKey = null; playingKey = null;
      audioError = 'الصوت مش متاح دلوقتي';
      render();
    }
  }

  const PRAYER_STEPS = P.PRAYERS.map((p) => P.buildSteps(p.n, 'mamum'));
  /* ٢٠ سورة من نص اللعبة الحية نفسه (quranData.js)؛ ولو مش موجودة نرجع للأربعة القديمة */
  const QD = (typeof window !== 'undefined' && window.QURAN_DATA) ? window.QURAN_DATA : null;
  const pad3 = (n) => String(n).padStart(3, '0');
  const SURAH_LIST = (QD && QD.surahs)
    ? Object.keys(QD.surahs).map((id) => [id, QD.surahs[id].name,
        QD.surahs[id].ayahs.map((t, i) => ({ k: pad3(id) + pad3(i + 1), t }))])
    : [['fatiha', P.FATIHA.name, P.FATIHA.verses]]
      .concat(Object.keys(P.SURAHS).map((k) => [k, P.SURAHS[k].name, P.SURAHS[k].verses]));

  /* ---------------- الرسم ---------------- */
  function renderList() {
    titleEl.innerHTML = '🕌 أوضة الصلاة <small>اتعلّم هنا</small>';
    backBtn.style.display = 'none';
    footEl.style.display = 'none';
    if (S.tab === 'prayer') {
      bodyEl.innerHTML = `<div class="pr-h">🕌 الصلوات الخمس</div>` +
        P.PRAYERS.map((p, i) => `
          <button class="pr-card" data-pray="${i}">
            <span class="ic">${p.icon}</span>
            <span class="tx">
              <span class="t1">صلاة ${esc(p.name)}</span>
              <span class="t2">${esc(P.rakW(p.n))} · ${PRAYER_STEPS[i].length} خطوة</span>
            </span>
            <span class="go">‹</span>
          </button>`).join('') +
        `<div class="pr-src">الخطوات على مذهب أهل السنة بالتفصيل اللي في صفحة «تعلّم الصلاة».</div>`;
      return;
    }
    if (S.tab === 'wudu') {
      bodyEl.innerHTML = `<div class="pr-h">💧 خطوات الوضوء</div>` +
        W.STEPS.map((s, i) => `
          <button class="pr-card" data-wudu="${i}">
            <span class="ic">${['💧','🤲','🖐️','👄','👃','😊','💪','🧢','👂','🦶','🤍'][i] || '💧'}</span>
            <span class="tx">
              <span class="t1">${esc(s.name)}</span>
              <span class="t2">${esc(s.kind)}${s.times ? ' · ×' + esc(W.toAr(s.times)) : ''}</span>
            </span>
            <span class="go">‹</span>
          </button>`).join('') +
        `<div class="pr-src">الوضوء أربع فرائض، والباقي سنن. الفرائض من آية المائدة ٦.</div>`;
      return;
    }
    if (S.tab === 'quran') {
      bodyEl.innerHTML = `<div class="pr-h">📖 اقرا سورة</div>
        <div class="pr-chips">${SURAH_LIST.map(([k, name]) =>
          `<button data-surah="${k}" class="${k === S.surah ? 'on' : ''}">${esc(name)}</button>`).join('')}</div>
        ${versesHTML()}`;
      return;
    }
    if (S.tab === 'islam') {
      const A = (typeof window !== 'undefined' && window.ARKAN_ISLAM) || { pillars: [], title: 'أركان الإسلام' };
      const done = (getLearn().pillars || {});
      bodyEl.innerHTML = `<div class="pr-h">🕋 ${esc(A.title)} <small>${esc(A.sub || '')}</small></div>` +
        `<div class="pr-src">${esc(A.intro || '')}</div>` +
        A.pillars.map((x, i) => `
          <button class="pr-card" data-islam="${i}">
            <span class="ic">${done[x.key] ? '✅' : x.n}</span>
            <span class="tx">
              <span class="t1">${esc(x.dad)}</span>
              <span class="t2">${esc(x.src)}</span>
            </span>
            <span class="go">🔊</span>
          </button>`).join('') +
        `<div class="pr-src">${esc(A.orderNote || '')}</div>` +
        `<button class="pr-card" data-arkannext="1"><span class="ic">➡️</span>
           <span class="tx"><span class="t1">وبعدين؟</span>
           <span class="t2">نكمّل لشروط الصلاة وأركانها</span></span><span class="go">🔊</span></button>`;
      return;
    }
    // arkan
    bodyEl.innerHTML = `
      <div class="pr-h">📜 شروط الصلاة (${P.PRE.length})</div>
      <div class="pr-li"><span class="n">•</span><div><div class="dd">${P.PRE.map(esc).join(' · ')}</div></div></div>
      <div class="pr-h">🧱 أركان الصلاة (${P.ARKAN.length})</div>
      ${P.ARKAN.map((a, i) => `<div class="pr-li"><span class="n">${P.toAr(i + 1)}</span>
        <div><div class="tt">${esc(a.t)}</div><div class="dd">${esc(a.d)}</div></div></div>`).join('')}
      <div class="pr-h">✅ واجبات الصلاة (${P.WAJIBAT.length})</div>
      ${P.WAJIBAT.map((a, i) => `<div class="pr-li"><span class="n">${P.toAr(i + 1)}</span>
        <div><div class="tt">${esc(a.t)}</div><div class="dd">${esc(a.d)}</div></div></div>`).join('')}
      <div class="pr-h">🏷️ معنى الرموز</div>
      ${P.LEGEND.map((l) => `<div class="pr-li"><span class="n">${kindChip(l.k)}</span>
        <div><div class="dd">${esc(l.d)}</div></div></div>`).join('')}`;
  }

  function versesHTML() {
    const cur = SURAH_LIST.find(([k]) => k === S.surah) || SURAH_LIST[0];
    const vs = cur[2];
    return `<div class="pr-text">
        ${cur[0] !== 'fatiha' ? `<p class="pr-basmala">${esc(P.BASMALA)}</p>` : ''}
        ${vs.map((v) => verseLine(v)).join('')}
      </div>
      <div class="pr-src">${esc(cur[1])} — النص بالتشكيل الكامل، نفس نص المصحف.</div>`;
  }

  /* إخفاء الكلمات: المستوى 0 ظاهر، 1 يخفي كلمة من كل ٤، 2 نص الكلمات، 3 كلهم.
     الدوسة على الكلمة المخفية تظهرها (لنفس الجلسة). */
  const shown = new Set();
  function verseBody(v) {
    const lvl = quranLevel(v.k);
    if (!lvl) return esc(v.t);
    const words = String(v.t).split(' ');
    return words.map((w, i) => {
      const hide = lvl === 3 ? true : lvl === 2 ? (i % 2 === 0) : (i % 4 === 0);
      if (!hide || shown.has(v.k + ':' + i)) return esc(w);
      return `<button class="pr-word" data-word="${esc(v.k)}:${i}" aria-label="اظهر الكلمة">▁▁▁</button>`;
    }).join(' ');
  }
  function verseLine(v) {
    const on = canPlay(v.k);
    const lvl = quranLevel(v.k);
    const names = ['اظهر', 'شوية', 'نصهم', 'كلهم'];
    return `<p>${verseBody(v)}
      ${on ? `<button class="pr-vplay${playingKey === v.k ? ' on' : ''}" data-play="${esc(v.k)}" aria-label="اسمع الآية">${loadingKey === v.k ? '⏳' : (playingKey === v.k ? '⏸' : '▶')}</button>` : ''}
      <button class="pr-hide${lvl ? ' on' : ''}" data-hide="${esc(v.k)}" aria-label="اخفي الكلمات">${lvl ? '🙈 ' + names[lvl] : '🙈 اخفي'}</button></p>`;
  }

  function soundRow(st) {
    const keys = [];
    if (canPlay(st.pkey)) keys.push([st.pkey, '🔊 اسمع الدعاء']);
    else if (canPlay(st.akey)) keys.push([st.akey, '🔊 اسمع']);
    if (canPlay(st.ikey)) keys.push([st.ikey, '🗣️ اسمع الشرح']);
    if (!keys.length && !playingKey && !loadingKey && !audioError) return '';
    return `<div class="pr-sound">
      ${keys.map(([k, label]) => `<button class="pr-play${playingKey === k ? ' on' : ''}"
        data-play="${esc(k)}"${loadingKey === k ? ' disabled' : ''}>${loadingKey === k ? '⏳ بيحمّل…' : (playingKey === k ? '⏸ شغال' : label)}</button>`).join('')}
      ${(playingKey || loadingKey) ? `<button class="pr-stop" data-act="stop">⏹ وقف</button>` : ''}
      ${audioError ? `<span class="pr-err">${esc(audioError)}</span>` : ''}
    </div>`;
  }

  function stepHTML(kind, name, st, total, idx, extra) {
    const kindHint = (st.kind && (extra.hint[st.kind] || '')) || '';
    return `
      <div class="pr-prog">
        <span class="num">خطوة ${P.toAr(idx + 1)} من ${P.toAr(total)}</span>
        <span class="bar"><i style="width:${Math.round(((idx + 1) / total) * 100)}%"></i></span>
      </div>
      <div class="pr-name">${esc(name)} ${kindChip(st.kind)}</div>
      ${soundRow(st)}
      ${st.text ? `<div class="pr-text">
          ${st.text.map((t) => `<p>${esc(t)}</p>`).join('')}
          ${st.repeat ? `<span class="rep">×${esc(P.toAr(st.repeat))}</span>` : ''}
        </div>` : ''}
      ${(st.suras && st.suras.indexOf('fatiha') >= 0) ? `<div class="pr-text">
          ${P.FATIHA.verses.map((v) => verseLine(v)).join('')}
        </div>
        <div class="pr-src">سورة الفاتحة — النص بالتشكيل الكامل، نفس نص المصحف.</div>` : ''}
      ${st.surahPick ? `<div class="pr-chips">${Object.keys(P.SURAHS).map((k) =>
          `<button data-picksurah="${k}" class="${k === S.pick ? 'on' : ''}">${esc(P.SURAHS[k].name)}</button>`).join('')}</div>
        <div class="pr-text">
          <p class="pr-basmala">${esc(P.BASMALA)}</p>
          ${P.SURAHS[S.pick].verses.map((v) => verseLine(v)).join('')}
        </div>
        <div class="pr-src">سورة ${esc(P.SURAHS[S.pick].name)} — النص بالتشكيل الكامل، نفس نص المصحف.</div>` : ''}
      ${st.note ? `<div class="pr-box"><div class="lbl">ملاحظة</div><p>${esc(st.note)}</p></div>` : ''}
      ${(st.meaning || st.howto) ? `<div class="pr-box"><div class="lbl">${st.meaning ? 'المعنى' : 'إزاي تعملها'}</div>
          <p>${esc(st.meaning || st.howto)}</p></div>` : ''}
      ${kindHint ? `<div class="pr-box"><div class="lbl">${esc(st.kind)}</div><p>${esc(kindHint)}</p></div>` : ''}
      ${st.src ? `<div class="pr-src">المصدر: ${esc(st.src)}</div>` : ''}`;
  }

  function renderStepPrayer() {
    const p = P.PRAYERS[S.prayer], steps = PRAYER_STEPS[S.prayer];
    const st = steps[S.step];
    titleEl.innerHTML = `🕌 ${esc(p.name)} <small>${esc(P.rakW(p.n))}</small>`;
    backBtn.style.display = 'flex';
    bodyEl.innerHTML = stepHTML('prayer', st.name, st, steps.length, S.step,
      { hint: P.KIND_HINT });
    renderFoot(S.step, steps.length);
  }

  function renderStepWudu() {
    const steps = W.STEPS, st = steps[S.step];
    titleEl.innerHTML = `💧 الوضوء <small>${esc(W.toAr(S.step + 1))} من ${esc(W.toAr(steps.length))}</small>`;
    backBtn.style.display = 'flex';
    bodyEl.innerHTML = stepHTML('wudu', st.name, st, steps.length, S.step,
      { hint: W.KIND_HINT });
    renderFoot(S.step, steps.length);
  }

  function renderFoot(i, total) {
    footEl.style.display = 'flex';
    footEl.innerHTML = `
      <button class="alt" data-act="prev" ${i === 0 ? 'disabled' : ''}>‹ اللي قبله</button>
      <button data-act="next" ${i === total - 1 ? 'disabled' : ''}>اللي بعده ›</button>`;
  }

  function renderDone() {
    bodyEl.innerHTML = `<div class="pr-done"><div class="big">🎉</div>
      <h3>خلصنا الخطوات كلها</h3>
      <p>تقدر ترجع تراجع من الأول في أي وقت.</p></div>`;
    footEl.style.display = 'flex';
    footEl.innerHTML = `<button class="alt" data-act="again">من الأول 🔁</button>
      <button data-act="list">كل الصلوات</button>`;
    backBtn.style.display = 'flex';
  }

  function render() {
    tabsEl.querySelectorAll('.pr-tab').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-tab') === S.tab);
    });
    if (S.view === 'list') renderList();
    else if (S.view === 'prayer') renderStepPrayer();
    else if (S.view === 'wudu') renderStepWudu();
    else if (S.view === 'done') renderDone();
  }

  /* ---------------- الأحداث ---------------- */
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    const act = t.getAttribute('data-act');
    const playKey2 = t.getAttribute('data-play');
    if (playKey2) { playKey(playKey2); return; }
    if (act === 'stop') { stopAudio(); render(); return; }
    if (act === 'close') { stopAudio(); api.close(); return; }
    if (act === 'back') { stopAudio(); S.view = 'list'; render(); return; }
    if (act === 'prev') {
      if (S.step > 0) { stopAudio(); S.step--; render(); }
      return;
    }
    if (act === 'next') {
      stopAudio();
      const total = S.tab === 'wudu' ? W.STEPS.length : PRAYER_STEPS[S.prayer].length;
      if (S.step < total - 1) { S.step++; render(); }
      else { S.view = 'done'; render(); }
      return;
    }
    if (act === 'again') { stopAudio(); S.step = 0; S.view = S.tab === 'wudu' ? 'wudu' : 'prayer'; render(); return; }
    if (act === 'list') { stopAudio(); S.view = 'list'; render(); return; }
    const tab = t.getAttribute('data-tab');
    if (tab) {
      stopAudio(); S.tab = tab; S.view = 'list'; S.step = 0; render();
      if (tab === 'islam') playVoice('ar_open');
      return;
    }
    const pi = t.getAttribute('data-pray');
    if (pi != null) { stopAudio(); S.prayer = +pi; S.step = 0; S.view = 'prayer'; S.tab = 'prayer'; render(); return; }
    const wi = t.getAttribute('data-wudu');
    const is = t.getAttribute('data-islam');
    if (is != null) {
      const i = +is;
      const A = (typeof window !== 'undefined' && window.ARKAN_ISLAM) || { pillars: [] };
      const pl = A.pillars[i]; if (!pl) return;
      const l = getLearn(); l.pillars = l.pillars || {};
      if (!l.pillars[pl.key]) {                       // أول مرة بس: مكافأة
        l.pillars[pl.key] = true;
        try { localStorage.setItem('bayti.learning', JSON.stringify(l)); } catch (e) {}
        addXP('values', 2); addCoins(1);
      }
      const allDone = A.pillars.length > 0 && A.pillars.every((x) => l.pillars[x.key]);
      if (allDone) speakThen(pl.key, 'ar_close'); else playVoice(pl.key);
      render();
      return;
    }
    const an = t.getAttribute('data-arkannext');
    if (an != null) { playVoice('ar_q_more'); S.tab = 'arkan'; S.view = 'list'; S.step = 0; render(); return; }
    if (wi != null) { stopAudio(); S.step = +wi; S.view = 'wudu'; S.tab = 'wudu'; render(); return; }
    const pk = t.getAttribute('data-picksurah');
    if (pk) { stopAudio(); S.pick = pk; render(); return; }
    const hb = e.target.closest('[data-hide]');
    if (hb) { const k = hb.getAttribute('data-hide'); setQuranLevel(k, (quranLevel(k) + 1) % 4); shown.clear(); render(); return; }
    const wb = e.target.closest('[data-word]');
    if (wb) { shown.add(wb.getAttribute('data-word')); render(); return; }
    const su = t.getAttribute('data-surah');
    if (su) { stopAudio(); S.surah = su; S.tab = 'quran'; S.view = 'list'; render(); return; }
  });

  /* مقطع وبعده مقطع تاني: بنستنى الأول يخلص (voice.js بينضّف curKey عند ended) */
  function speakThen(first, next) {
    playVoice(first);
    let done = false;
    const fire = () => {
      if (done) return; done = true;
      try { off(); } catch (e) {}
      clearTimeout(guard);
      setTimeout(() => { playVoice(next); }, 300);
    };
    const off = onChange(() => { if (currentKey() === null) fire(); });
    const guard = setTimeout(fire, 15000);
  }

  /* ---------------- الواجهة البرمجية ---------------- */
  const api = {
    el: root,
    open(tab) {
      if (tab) { S.tab = tab; S.view = 'list'; S.step = 0; }
      S.open = true;
      root.classList.add('pr-on');
      render();
      if (S.tab === 'islam') playVoice('ar_open');
      if (opts.onOpen) opts.onOpen(S.tab);
    },
    close() {
      stopAudio();
      S.open = false;
      root.classList.remove('pr-on');
      if (opts.onClose) opts.onClose();
    },
    toggle(tab) { S.open ? api.close() : api.open(tab); },
    isOpen() { return S.open; },
    setTab(tab) { stopAudio(); S.tab = tab; S.view = 'list'; S.step = 0; if (S.open) render(); },
    // للمراجعة والاختبار
    state() {
      const total = S.tab === 'wudu' ? W.STEPS.length : PRAYER_STEPS[S.prayer].length;
      return { open: S.open, tab: S.tab, view: S.view, prayer: P.PRAYERS[S.prayer].id,
        step: S.step, total, surah: S.surah, playing: playingKey, loading: loadingKey,
        audioError, filesLoaded: [...audioCache.keys()] };
    },
    goto(prayerIdx, stepIdx) {
      stopAudio();
      S.tab = 'prayer'; S.prayer = prayerIdx; S.step = stepIdx; S.view = 'prayer';
      if (S.open) render();
    },
    data: { P, W, PRAYER_STEPS, SURAH_LIST },
  };
  return api;
}
