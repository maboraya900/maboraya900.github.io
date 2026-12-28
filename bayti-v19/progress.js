/* =====================================================================
   progress.js — حفظ التقدّم
   ---------------------------------------------------------------------
   نفس المفتاحين اللي اللعبة الحية (٢د) بتستخدمهم، وبنفس الشكل:
     bayti.save    → { coins, hearts, stars, day, hour, done, ... }
     bayti.learning→ { xp:{6 مجالات}, history, quran, rewards, prizes,
                       math, badges, quizSolved, gamesWon, facts, draws,
                       drawCount, val, sitSeen, famSeen, pray }
   أي حقل مش عارفينه بيتحفظ زي ما هو — مش بنمسح شغل حد.
   ===================================================================== */

/* ---- كل طفل ليه تقدمه لوحده: نفس بنية الحفظ، بس مفتاح لكل طفل ---- */
export const CHILDREN = [
  { id: 'yusuf', name: 'يوسف', emoji: '👦' },
  { id: 'anas',  name: 'أنس',  emoji: '🧒' },
  { id: 'lian',  name: 'ليان', emoji: '👧' },
];
const CHILD_KEY = 'bayti.child';
let MIGRATED = false;
export function activeChild() {
  try {
    const c = localStorage.getItem(CHILD_KEY);
    if (c && CHILDREN.some((x) => x.id === c)) return c;
  } catch (e) {}
  return 'yusuf';
}
export function setActiveChild(id) {
  if (!CHILDREN.some((x) => x.id === id)) return false;
  try { localStorage.setItem(CHILD_KEY, id); } catch (e) { return false; }
  return true;
}
export function childChosen() {
  try { const c = localStorage.getItem(CHILD_KEY); return !!(c && CHILDREN.some((x) => x.id === c)); } catch (e) { return false; }
}
export const SAVE_KEY = () => 'bayti.save.' + activeChild();
export const LEARN_KEY = () => 'bayti.learning.' + activeChild();
/* ترحيل مرة واحدة: تقدّم اللعبة القديم (مفتاح واحد) يبقى تقدّم يوسف */
function migrateOnce() {
  if (MIGRATED) return;
  MIGRATED = true;
  try {
    /* الحفظ القديم بمفتاح واحد كان بتاع يوسف — بيروح ليوسف دايمًا،
       مش للطفل النشط دلوقتي. وبنوقّعه بمفتاحه الجديد عشان بصمة
       المفتاح القديم (اللي فيها اسم المفتاح) ما تبانش عبث. */
    for (const [oldK, newK] of [['bayti.save', 'bayti.save.yusuf'], ['bayti.learning', 'bayti.learning.yusuf']]) {
      const oldV = localStorage.getItem(oldK);
      if (!oldV) continue;
      if (!localStorage.getItem(newK)) {
        localStorage.setItem(newK, oldV);
        try {
          const d = _sanitize(newK, Object.assign({}, JSON.parse(oldV)));
          _sign(newK, oldV, d);
        } catch (e) {}
      }
      /* أرشفة القديم بدل مسحه، عشان ما يترحّلش تاني لو الجديد اتمسح */
      if (!localStorage.getItem(oldK + '.legacy')) localStorage.setItem(oldK + '.legacy', oldV);
      /* ماتمسحش المفتاح القديم — بيفضل مكانه (قرار محمود) */
    }
  } catch (e) {}
}
export const DOMAINS = ['health', 'science', 'math', 'arabic', 'values', 'env'];
export const DOMAIN_AR = { health: 'صحة', science: 'علوم', math: 'حساب', arabic: 'عربي', values: 'قيم', env: 'بيئة' };
export const BADGE_AT = [10, 24, 42];
export const LEVEL_AT = [0, 10, 24, 42];

const SAVE_DFLT = { hour: 7, day: 1, meters: {}, stars: 0, done: {}, coins: 0, hearts: 0,
  helps: [], plantGrow: 0, starsToday: 0, x: 150, screen: 'play' };
const LEARN_DFLT = { xp: { health: 0, science: 0, math: 0, arabic: 0, values: 0, env: 0 },
  history: [], quran: null, rewards: [], prizes: [], math: null, badges: [], quizSolved: 0, stickers: [],
  gamesWon: 0, factDay: 0, facts: [], draws: [], drawCount: 0, val: {}, sitSeen: {}, mission: null,
  famSeen: {}, famLast: null, pray: null };


/* ================= حماية الحفظ من العبث والتلف =================
   بصمة لكل حفظ في مفتاح منفصل (شكل الحفظ نفسه ما اتغيرش عشان
   اللعبة ٢د تفضل شغالة). لو الحفظ اتعدّل من برّه اللعبة أو اتلف:
   القيم بتتظبط لحدود معقولة، والقفزات المستحيلة في العملات/النجوم
   بتتقطع عند آخر نسخة سليمة + هامش لعب طبيعي. دي حماية من العبث
   العادي، مش بديل عن سيرفر. */
const _SALT = 'b' + 'ay' + 'ti' + '#' + '2' + '5' + 'x' + 'q';
function _hash(str) {
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(36) + '.' + (h1 >>> 0).toString(36);
}
const _sigKey = (key) => key + '.sig';
let _tamperNotice = false;
export function consumeTamperNotice() { const t = _tamperNotice; _tamperNotice = false; return t; }
const _num = (v, lo, hi, dflt) => {
  const n = (typeof v === 'number' && isFinite(v)) ? Math.floor(v) : dflt;
  return Math.max(lo, Math.min(hi, n));
};
function _clean(v, depth) {
  if (depth > 6) return null;
  if (Array.isArray(v)) return v.slice(0, 2000).map((x) => _clean(x, depth + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).slice(0, 800)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      o[String(k).slice(0, 80)] = _clean(v[k], depth + 1);
    }
    return o;
  }
  if (typeof v === 'string') return v.slice(0, 1200000); /* صور الألبوم dataURL ما تتقطعش */
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'boolean' || v === null) return v;
  return null;
}
function _sanitize(key, d) {
  d = _clean(d, 0) || {};
  if (key.indexOf('bayti.save') === 0) {
    d.coins = _num(d.coins, 0, 99999, 0);
    d.stars = _num(d.stars, 0, 99999, 0);
    d.hearts = _num(d.hearts, 0, 9999, 0);
    d.day = _num(d.day, 1, 100000, 1);
    d.hour = _num(d.hour, 0, 23, 7);
    d.starsToday = _num(d.starsToday, 0, 9999, 0);
    d.plantGrow = _num(d.plantGrow, 0, 100000, 0);
    const _ids = (a) => Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.length <= 60).slice(0, 600) : [];
    if (d.dev && typeof d.dev === 'object') d.dev.owned = _ids(d.dev.owned);
    if (d.chars && typeof d.chars === 'object') {
      d.chars.owned = _ids(d.chars.owned);
      if (typeof d.chars.active !== 'string') d.chars.active = null;
    }
    if (d.outfit && typeof d.outfit === 'object' && d.outfit.owned) d.outfit.owned = _ids(d.outfit.owned);
    if (d.skins) d.skins = _ids(d.skins);
    if (d.done && typeof d.done === 'object') {
      for (const k of Object.keys(d.done)) d.done[k] = d.done[k] ? 1 : 0;
    } else d.done = {};
    if (!Array.isArray(d.helps)) d.helps = [];
  } else if (key.indexOf('bayti.learning') === 0) {
    d.xp = (d.xp && typeof d.xp === 'object') ? d.xp : {};
    for (const dom of DOMAINS) d.xp[dom] = _num(d.xp[dom], 0, 999999, 0);
    d.quizSolved = _num(d.quizSolved, 0, 999999, 0);
    d.gamesWon = _num(d.gamesWon, 0, 999999, 0);
    d.drawCount = _num(d.drawCount, 0, 999999, 0);
    if (!Array.isArray(d.stickers)) d.stickers = [];
    d.stickers = d.stickers.filter((s) => typeof s === 'string' && s.length <= 20).slice(0, 500);
    if (!Array.isArray(d.facts)) d.facts = [];
    if (!Array.isArray(d.history)) d.history = [];
    if (!Array.isArray(d.badges)) d.badges = [];
    if (d.quran && typeof d.quran === 'object') {
      for (const k of Object.keys(d.quran)) d.quran[k] = _num(d.quran[k], 0, 3, 0);
    }
  }
  return d;
}
/* لقطة الحماية v2: مش عملات ونجوم بس — القلوب و«خلصت» والممتلكات
   والشخصيات واللبس والستيكرات والقرآن والشارات كلها محمية.
   عقد اللعبة ٢د (المفاتيح المشتركة bayti.save.<child> و
   bayti.learning.<child>): ٢د بتكتب من غير بصمة، فأي كتابة مش
   موقّعة بنعاملها كـ«لعب شرعي محتمل»: العملات/النجوم/القلوب/XP
   تتقبل لحد اللقطة + هامش سخي (عملات +١٠٠٠ زي اللايف، نجوم +٣٠٠،
   قلوب +١٠٠، XP +٣٠٠ لكل مجال) وكل اللي فوق كده يتقطع. أما
   الممتلكات اللي ٢د ما بتلمسهاش أصلًا (dev.owned وشخصيات ولبس
   وسكينات) فبترجع للقطة بالظبط. اللقطة نفسها ما بتترفعش عند
   الكتابة المش موقّعة، فالعبث المتكرر ما يبقاش مزرعة؛ وأي كتابة
   من ٣د بعدها بترفع اللقطة للوضع الشرعي الجديد. لو ٢د عاوزة
   توقّع بنفسها: تكتب في <key>.sig قيمة
   JSON.stringify({s:hash(SALT+key+json),snap:{...}}) بنفس _hash
   والملح اللي تحت — وساعتها مفيش أي قطع خالص. */
const _idsOf = (a) => Array.isArray(a) ? a.filter((x) => typeof x === 'string') : [];
function _snapshot(key, d) {
  if (key.indexOf('bayti.save') === 0) return {
    v: 2, coins: d.coins | 0, stars: d.stars | 0, hearts: d.hearts | 0,
    doneKeys: Object.keys(d.done || {}).filter((k) => d.done[k]),
    helpsN: Array.isArray(d.helps) ? d.helps.length : 0,
    devOwned: _idsOf(d.dev && d.dev.owned),
    charsOwned: _idsOf(d.chars && d.chars.owned),
    charsActive: (d.chars && typeof d.chars.active === 'string') ? d.chars.active : null,
    outfitOwned: _idsOf(d.outfit && d.outfit.owned),
    skins: _idsOf(d.skins),
  };
  const xp = {}; for (const dom of DOMAINS) xp[dom] = (d.xp && d.xp[dom]) | 0;
  const q = (d.quran && typeof d.quran === 'object') ? d.quran : {};
  return {
    v: 2, xp,
    stickersN: Array.isArray(d.stickers) ? d.stickers.length : 0,
    quranSum: Object.keys(q).reduce((a, k) => a + _num(q[k], 0, 3, 0), 0),
    quizSolved: d.quizSolved | 0, gamesWon: d.gamesWon | 0,
    rewardsN: Array.isArray(d.rewards) ? d.rewards.length : 0,
    prizesN: Array.isArray(d.prizes) ? d.prizes.length : 0,
    rdN: d.rdSeen ? Object.keys(d.rdSeen).length : 0,
    sitN: d.sitSeen ? Object.keys(d.sitSeen).length : 0,
    factsN: Array.isArray(d.facts) ? d.facts.length : 0,
    pillars: (d.pillars && typeof d.pillars === 'object') ? Object.keys(d.pillars).filter((k) => d.pillars[k]) : [],
  };
}
function _sign(key, json, d, snapOverride) {
  try { localStorage.setItem(_sigKey(key), JSON.stringify({ s: _hash(_SALT + key + json), snap: snapOverride || _snapshot(key, d) })); } catch (e) {}
}
/* تظبيط كتابة مش موقّعة (٢د أو عبث) على حدود اللقطة + الهامش.
   بيرجع true لو حاجة اتقطعت/اترجّعت فعلًا. */
function _trimUnsigned(key, d, snap) {
  let cut = false;
  const cap = (obj, field, max) => { if ((obj[field] | 0) > max) { obj[field] = max; cut = true; } };
  if (key.indexOf('bayti.save') === 0) {
    cap(d, 'coins', Math.min(99999, (snap.coins | 0) + 200));
    cap(d, 'stars', Math.min(99999, (snap.stars | 0) + 100));
    cap(d, 'hearts', Math.min(9999, (snap.hearts | 0) + 50));
    /* «خلصت»: مفاتيح اللقطة + ٦٠ جديدة بالكتير (لعب ٢د شرعي) */
    const allowed = new Set(snap.doneKeys || []);
    let fresh = 0;
    for (const k of Object.keys(d.done || {})) {
      if (!d.done[k]) continue;
      if (!allowed.has(k)) { fresh++; if (fresh > 60) { delete d.done[k]; cut = true; } }
    }
    if (Array.isArray(d.helps) && d.helps.length > (snap.helpsN | 0) + 60) {
      d.helps = d.helps.slice(0, (snap.helpsN | 0) + 60); cut = true;
    }
    /* ممتلكات ٣د بس: ٢د ما بتكتبهاش، فأي تغيير = عبث → ترجع للقطة */
    const restoreIds = (get, set, snapList) => {
      const cur = _idsOf(get());
      const want = _idsOf(snapList);
      if (cur.length !== want.length || cur.some((x) => want.indexOf(x) < 0)) { set(want.slice()); cut = true; }
    };
    if (snap.devOwned) restoreIds(() => d.dev && d.dev.owned,
      (v) => { d.dev = (d.dev && typeof d.dev === 'object') ? d.dev : {}; d.dev.owned = v; }, snap.devOwned);
    if (snap.charsOwned) restoreIds(() => d.chars && d.chars.owned,
      (v) => { d.chars = (d.chars && typeof d.chars === 'object') ? d.chars : {}; d.chars.owned = v; }, snap.charsOwned);
    if (snap.charsOwned && d.chars) {
      const wantActive = (snap.charsActive && snap.charsOwned.indexOf(snap.charsActive) >= 0) ? snap.charsActive : null;
      if (d.chars.active !== wantActive && !(d.chars.active && snap.charsOwned.indexOf(d.chars.active) >= 0)) {
        d.chars.active = wantActive; cut = true;
      }
    }
    if (snap.outfitOwned) restoreIds(() => d.outfit && d.outfit.owned,
      (v) => { d.outfit = (d.outfit && typeof d.outfit === 'object') ? d.outfit : {}; d.outfit.owned = v; }, snap.outfitOwned);
    if (snap.skins) restoreIds(() => d.skins, (v) => { d.skins = v; }, snap.skins);
  } else {
    if (snap.xp) for (const dom of DOMAINS) cap(d.xp, dom, Math.min(999999, (snap.xp[dom] | 0) + 100));
    cap(d, 'quizSolved', (snap.quizSolved | 0) + 200);
    cap(d, 'gamesWon', (snap.gamesWon | 0) + 200);
    const capArr = (field, snapN, margin) => {
      if (Array.isArray(d[field]) && d[field].length > (snapN | 0) + margin) {
        d[field] = d[field].slice(0, (snapN | 0) + margin); cut = true;
      }
    };
    if (Array.isArray(snap.pillars) && d.pillars && typeof d.pillars === 'object') {
      for (const k of Object.keys(d.pillars)) {
        if (d.pillars[k] && snap.pillars.indexOf(k) < 0) { delete d.pillars[k]; cut = true; }
      }
      for (const k of snap.pillars) if (!d.pillars[k]) { d.pillars[k] = true; cut = true; }
    }
    capArr('stickers', snap.stickersN, 60);
    capArr('rewards', snap.rewardsN, 60);
    capArr('prizes', snap.prizesN, 60);
    capArr('facts', snap.factsN, 120);
    const capObj = (field, snapN, margin) => {
      if (!d[field] || typeof d[field] !== 'object') return;
      let n = 0;
      for (const k of Object.keys(d[field])) { n++; if (n > (snapN | 0) + margin) { delete d[field][k]; cut = true; } }
    };
    capObj('rdSeen', snap.rdN, 120);
    capObj('sitSeen', snap.sitN, 120);
    /* قرآن: مجموع المستويات ما يقفزش أكتر من ١٢٠ فوق اللقطة */
    if (d.quran && typeof d.quran === 'object' && typeof snap.quranSum === 'number') {
      let sum = Object.keys(d.quran).reduce((a, k) => a + _num(d.quran[k], 0, 3, 0), 0);
      const maxSum = snap.quranSum + 120;
      if (sum > maxSum) {
        for (const k of Object.keys(d.quran).reverse()) {
          while (sum > maxSum && d.quran[k] > 0) { d.quran[k]--; sum--; }
          if (sum <= maxSum) break;
        }
        cut = true;
      }
    }
    /* شارات المجالات بتتحسب من XP نفسه — إعادة بنائها بتقفل حقن الشارات.
       شارات اليوم بتاعة ٢د (كائنات {id}) تفضل زي ما هي، زي ما ٢د بتعمل. */
    const wantBadges = [];
    for (const dom of DOMAINS) for (let i = 0; i < badgesOf((d.xp && d.xp[dom]) | 0); i++) wantBadges.push(dom + '_' + (i + 1));
    const curBadges = Array.isArray(d.badges) ? d.badges : [];
    const dayBadges = curBadges.filter((b) => b && typeof b === 'object' && typeof b.id === 'string').slice(0, 20);
    const curDomain = curBadges.filter((b) => typeof b === 'string');
    if (curBadges.length !== dayBadges.length + wantBadges.length ||
        curDomain.length !== wantBadges.length || curDomain.some((b) => wantBadges.indexOf(b) < 0)) {
      d.badges = dayBadges.concat(wantBadges); cut = true;
    }
  }
  return cut;
}

const subs = new Set();
const notify = () => subs.forEach((f) => { try { f(); } catch (e) {} });
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }

function _tryParse(raw) {
  try { const d = JSON.parse(raw); return (d && typeof d === 'object' && !Array.isArray(d)) ? d : null; }
  catch (e) { return null; }
}
/* إنقاذ أرقام من حفظ تالف نصيًا (عملات/نجوم/قلوب) بحدود معقولة */
function _salvage(key, raw, dflt) {
  const d = JSON.parse(JSON.stringify(dflt));
  const grab = (field, hi) => {
    const m = new RegExp('"' + field + '"\\s*:\\s*(\\d+)').exec(raw || '');
    if (m) d[field] = Math.min(hi, parseInt(m[1], 10) || 0);
  };
  if (key.indexOf('bayti.save') === 0) { grab('coins', 1000); grab('stars', 300); grab('hearts', 200); }
  return d;
}

/* استعادة من .bak: تتقص على لقطة البصمة لو موجودة، وإلا سقوف بداية */
function _trimRestored(key, d) {
  let meta = null;
  try { meta = JSON.parse(localStorage.getItem(_sigKey(key)) || 'null'); } catch (e) {}
  if (meta && meta.snap) { _trimUnsigned(key, d, meta.snap); return d; }
  if (key.indexOf('bayti.save') === 0) {
    if (d.coins > 1000) d.coins = 1000;
    if (d.stars > 300) d.stars = 300;
    if (d.hearts > 200) d.hearts = 200;
    if (d.dev) d.dev.owned = [];
    if (d.chars) { d.chars.owned = []; d.chars.active = null; }
    if (d.outfit) d.outfit.owned = [];
    d.skins = [];
  } else {
    for (const dom of DOMAINS) if (d.xp && d.xp[dom] > 300) d.xp[dom] = 300;
    if (Array.isArray(d.stickers) && d.stickers.length > 120) d.stickers = d.stickers.slice(0, 120);
  }
  return d;
}
function read(key, dflt) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
    if (!raw) {
      /* المفتاح فاضي بس فيه نسخة احتياطية سليمة؟ نرجّعها */
      const bak = localStorage.getItem(key + '.bak');
      const bakD = bak && _tryParse(bak);
      if (bakD) {
        _tamperNotice = true;
        const d = _trimRestored(key, _sanitize(key, Object.assign(JSON.parse(JSON.stringify(dflt)), bakD)));
        write(key, d);
        return d;
      }
      return JSON.parse(JSON.stringify(dflt));
    }
    let parsed = _tryParse(raw);
    if (!parsed) {
      /* حفظ تالف: الأول نجرب النسخة الاحتياطية السليمة ونرجّعها،
         ولو مفيش، النص التالف يفضل محفوظ في .bak (ما بيتمسحش ولا
         بيتكتب فوقه) وبننقذ الأرقام اللي نقدر عليها + تنبيه. */
      const bak = localStorage.getItem(key + '.bak');
      const bakD = bak && bak !== raw ? _tryParse(bak) : null;
      _tamperNotice = true;
      if (bakD) {
        const d = _trimRestored(key, _sanitize(key, Object.assign(JSON.parse(JSON.stringify(dflt)), bakD)));
        write(key, d); /* .bak زي ما هي، مش بتتلمس */
        return d;
      }
      try { if (bak !== raw) localStorage.setItem(key + '.bak', raw); } catch (e2) {}
      const d = _sanitize(key, _salvage(key, raw, dflt));
      write(key, d);
      return d;
    }
    let d = Object.assign(JSON.parse(JSON.stringify(dflt)), parsed);
    d = _sanitize(key, d);
    /* فحص البصمة: تعديل من برّه اللعبة (أو لعب ٢د) بيبان هنا */
    let meta = null;
    try { meta = JSON.parse(localStorage.getItem(_sigKey(key)) || 'null'); } catch (e) {}
    if (meta && meta.s && meta.s !== _hash(_SALT + key + raw)) {
      const snap = meta.snap || {};
      const cut = _trimUnsigned(key, d, snap);
      if (cut) _tamperNotice = true;
      const clean = _sanitize(key, Object.assign({}, d));
      const json = JSON.stringify(clean);
      try { localStorage.setItem(key, json); } catch (e) {}
      _sign(key, json, clean, snap); /* اللقطة الأصلية زي ما هي: مفيش مزرعة */
      return clean;
    } else if (!meta) {
      /* مفيش بصمة: يا لاعب ٢د لسه ما فتحش ٣د (عملاته شرعية لحد
         ١٠٠٠)، يا بصمة اتمسحت للعبث. الممتلكات اللي ٢د ما بتكتبهاش
         لو موجودة من غير بصمة = حقن، فبتتشال والعملات تتقطع لـ٢٠٠. */
      let cut = false;
      if (key.indexOf('bayti.save') === 0) {
        const hasEntitlements =
          _idsOf(d.dev && d.dev.owned).length > 0 ||
          _idsOf(d.chars && d.chars.owned).length > 0 ||
          _idsOf(d.outfit && d.outfit.owned).length > 0 ||
          _idsOf(d.skins).length > 0;
        if (hasEntitlements) {
          if (d.dev) d.dev.owned = [];
          if (d.chars) { d.chars.owned = []; d.chars.active = null; }
          if (d.outfit) d.outfit.owned = [];
          d.skins = [];
          cut = true;
        }
        const coinCap = hasEntitlements ? 200 : 1000;
        if (d.coins > coinCap) { d.coins = coinCap; cut = true; }
        if (d.stars > 300) { d.stars = 300; cut = true; }
        if (d.hearts > 200) { d.hearts = 200; cut = true; }
        const doneKeys = Object.keys(d.done || {}).filter((k) => d.done[k]);
        if (doneKeys.length > 120) {
          for (const k of doneKeys.slice(120)) delete d.done[k];
          cut = true;
        }
      } else {
        for (const dom of DOMAINS) if (d.xp[dom] > 300) { d.xp[dom] = 300; cut = true; }
        if (d.quizSolved > 200) { d.quizSolved = 200; cut = true; }
        if (d.gamesWon > 200) { d.gamesWon = 200; cut = true; }
        if (Array.isArray(d.stickers) && d.stickers.length > 120) { d.stickers = d.stickers.slice(0, 120); cut = true; }
        if (d.quran && typeof d.quran === 'object') {
          let sum = Object.keys(d.quran).reduce((a, k) => a + _num(d.quran[k], 0, 3, 0), 0);
          if (sum > 240) {
            for (const k of Object.keys(d.quran).reverse()) {
              while (sum > 240 && d.quran[k] > 0) { d.quran[k]--; sum--; }
              if (sum <= 240) break;
            }
            cut = true;
          }
        }
        const wantBadges = [];
        for (const dom of DOMAINS) for (let i = 0; i < badgesOf(d.xp[dom] | 0); i++) wantBadges.push(dom + '_' + (i + 1));
        if (Array.isArray(d.badges)) {
          const dayBadges = d.badges.filter((b) => b && typeof b === 'object' && typeof b.id === 'string').slice(0, 20);
          const curDomain = d.badges.filter((b) => typeof b === 'string');
          if (d.badges.length !== dayBadges.length + wantBadges.length ||
              curDomain.length !== wantBadges.length || curDomain.some((b) => wantBadges.indexOf(b) < 0)) {
            d.badges = dayBadges.concat(wantBadges); cut = true;
          }
        }
      }
      if (cut) _tamperNotice = true;
      write(key, d); /* توقيع الحفظ بعد تظبيطه */
      return _sanitize(key, Object.assign({}, d));
    }
    return d;
  } catch (e) {
    if (raw) { try { if (localStorage.getItem(key + '.bak') !== raw) localStorage.setItem(key + '.bak', raw); } catch (e2) {} _tamperNotice = true; }
    return JSON.parse(JSON.stringify(dflt));
  }
}
function write(key, val) {
  try {
    const clean = _sanitize(key, Object.assign({}, val));
    let json = JSON.stringify(clean);
    if (json.length > 4500000 && clean.dev && Array.isArray(clean.dev.photos)) {
      /* قربنا من سقف localStorage: نقلل الصور بدل ما الكتابة تفشل صامت */
      while (json.length > 4500000 && clean.dev.photos.length > 1) {
        clean.dev.photos.pop();
        json = JSON.stringify(clean);
      }
    }
    const prev = localStorage.getItem(key);
    if (prev && prev !== json && _tryParse(prev)) { try { localStorage.setItem(key + '.bak', prev); } catch (e2) {} }
    localStorage.setItem(key, json);
    _sign(key, json, clean);
  } catch (e) {}
}

/* ثقة مرة واحدة بحفظ قديم من غير بصمة: قبل نظام البصمة كانت الحفظات شرعية،
   فأول مرة بس نوقّعها زى ما هى. بعد العلامة، أى حفظ من غير بصمة = تعديل
   ⇒ الحماية العادية تحت بتمسك فيه.
   علامة ٣د اسمها bayti.sigMigrated2 ومشتركة مع ٢د: العلامة القديمة
   (bayti.sigMigrated) بتتكتب من ٢د، ولو ٣د استخدمها كان حفظ أخ تانى
   بيتقص لما يتفتح ٣د بعد ٢د. */
function trustLegacyOnce() {
  try {
    if (localStorage.getItem('bayti.sigMigrated2')) return;
    for (const c of CHILDREN) {
      for (const key of ['bayti.save.' + c.id, 'bayti.learning.' + c.id]) {
        const raw = localStorage.getItem(key);
        if (!raw || localStorage.getItem(_sigKey(key))) continue;
        const d = _tryParse(raw);
        if (d) _sign(key, raw, _sanitize(key, d));
      }
    }
    localStorage.setItem('bayti.sigMigrated2', '1');
  } catch (e) {}
}
export const getSave = () => { migrateOnce(); trustLegacyOnce(); return read(SAVE_KEY(), SAVE_DFLT); };
export const getLearn = () => { migrateOnce(); trustLegacyOnce(); return read(LEARN_KEY(), LEARN_DFLT); };

/* علامة ✓ للركن على مفتاح الطفل — بترجّع true أول مرة بس (عشان المكافأة ماتتكررش) */
export function setPillar(key) {
  if (!key) return false;
  const l = getLearn();
  l.pillars = l.pillars || {};
  if (l.pillars[key]) return false;
  l.pillars[key] = true;
  write(LEARN_KEY(), l);
  return true;
}

export function levelOf(xp) {
  let lv = 1;
  for (let i = 0; i < LEVEL_AT.length; i++) if (xp >= LEVEL_AT[i]) lv = i + 1;
  return lv;
}
export function badgesOf(xp) {
  let n = 0;
  for (const t of BADGE_AT) if (xp >= t) n++;
  return n;
}
export function totalXP() {
  const l = getLearn();
  return DOMAINS.reduce((s, d) => s + (l.xp[d] || 0), 0);
}
export function putSave(obj) {
  write(SAVE_KEY(), obj);
  notify();
  return obj;
}
export function coins() { return getSave().coins || 0; }

let _earnWindow = [];
let _lastCoinCap = null;
/* آخر مرة مكافأة اتقطعت بسقف الأمان — الواجهة بتقول للطفل بدل الصمت */
export function lastCoinCap() { return _lastCoinCap; }
export function addCoins(n) {
  const requested = Math.floor(Number(n) || 0);
  n = requested;
  if (n > 0) {
    n = Math.min(n, 200); /* مكافأة واحدة معقولة */
    const now = Date.now();
    _earnWindow = _earnWindow.filter((t) => now - t.at < 60000);
    const earned = _earnWindow.reduce((a, t) => a + t.n, 0);
    if (earned + n > 600) n = Math.max(0, 600 - earned); /* سقف كسب في الدقيقة */
    if (n < requested) _lastCoinCap = { requested, applied: n, at: now };
    if (n > 0) _earnWindow.push({ at: now, n });
    if (!n) return coins();
  } else {
    n = Math.max(n, -100000);
  }
  const s = getSave();
  s.coins = Math.max(0, Math.min(99999, (s.coins || 0) + n));
  write(SAVE_KEY(), s);
  notify();
  return s.coins;
}

export function addXP(domain, n) {
  n = Math.max(0, Math.min(100, Math.floor(Number(n) || 0)));
  if (!DOMAINS.includes(domain) || !n) return totalXP();
  const l = getLearn();
  l.xp = l.xp || {};
  const before = l.xp[domain] || 0;
  l.xp[domain] = before + n;
  // الشارات: بتتحسب من الـxp نفسه، فمفيش شارة مرتين
  const got = badgesOf(before), now = badgesOf(l.xp[domain]);
  if (now > got) for (let i = got; i < now; i++) l.badges.push(domain + '_' + (i + 1));
  write(LEARN_KEY(), l);
  notify();
  return l.xp[domain];
}

/* ---- منع تكرار المكافأة لنفس الحاجة ---- */
/* حفظ حالة لعبة الحساب (نفس مكان اللعبة الحية: bayti.learning.math) */
/* ---- مهمة النهاردة: نفس فكرة اللعبة الحية (يوم + got/need + done) ---- */
export function getMission() { return getLearn().mission || null; }
export function saveMission(m) {
  const l = getLearn();
  l.mission = m;
  write(LEARN_KEY(), l);
  notify();
  return m;
}

/* ---- الستيكرات: نفس كتالوج اللعبة الحية (١٠ ستيكرات بتلف) ---- */
export const STICKERS = ['star', 'ball', 'flower', 'cat', 'balloon', 'rocket', 'fish', 'apple', 'moon', 'car'];
export function stickerList() { const l = getLearn(); return Array.isArray(l.stickers) ? l.stickers.slice() : []; }
export function addSticker() {
  const l = getLearn();
  const list = Array.isArray(l.stickers) ? l.stickers.slice() : [];
  const next = STICKERS[list.length % STICKERS.length];
  list.push(next);
  l.stickers = list;
  write(LEARN_KEY(), l);
  notify();
  return next;
}

export function saveMath(m) {
  const l = getLearn();
  l.math = m;
  write(LEARN_KEY(), l);
  notify();
  return m;
}

export function factSeen(id) { return getLearn().facts.indexOf(id) !== -1; }
export function markFact(id, xp = 2, coin = 1) {
  const l = getLearn();
  if (l.facts.indexOf(id) !== -1) return false;
  l.facts.push(id);
  write(LEARN_KEY(), l);
  addXP('science', xp);
  addCoins(coin);
  return true;
}
export function sitSeen(id) { return !!(getLearn().sitSeen || {})[id]; }
export function markSit(id, xp = 2, coin = 1) {
  const l = getLearn();
  l.sitSeen = l.sitSeen || {};
  if (l.sitSeen[id]) return false;
  l.sitSeen[id] = 1;
  write(LEARN_KEY(), l);
  addXP('values', xp);
  addCoins(coin);
  return true;
}
export function markQuestion(domain) {
  const l = getLearn();
  l.quizSolved = (l.quizSolved || 0) + 1;
  write(LEARN_KEY(), l);
  addXP(DOMAINS.includes(domain) ? domain : 'values', 2);
  addCoins(1);
  return l.quizSolved;
}
export function markQuiz() {
  const l = getLearn();
  l.quizSolved = (l.quizSolved || 0) + 1;
  write(LEARN_KEY(), l);
  addXP('env', 2);
  addCoins(1);
  return l.quizSolved;
}
export function rdSeen(key) { return !!(getLearn().rdSeen || {})[key]; }
export function markReading(key, xp = 1, coin = 0) {
  const l = getLearn();
  l.rdSeen = l.rdSeen || {};
  if (l.rdSeen[key]) return false;
  l.rdSeen[key] = 1;
  write(LEARN_KEY(), l);
  addXP('arabic', xp);
  if (coin) addCoins(coin);
  return true;
}

export function reset() {
  try { localStorage.removeItem(SAVE_KEY()); localStorage.removeItem(LEARN_KEY()); localStorage.removeItem(SAVE_KEY() + '.sig'); localStorage.removeItem(LEARN_KEY() + '.sig'); localStorage.removeItem(SAVE_KEY() + '.bak'); localStorage.removeItem(LEARN_KEY() + '.bak'); } catch (e) {}
  notify();
}

/* ---- مستويات حفظ الآيات: 0 ظاهرة، 1 نص الكلمات مخفي، 2 نصهم، 3 كلهم ---- */
export function quranLevels() { const l = getLearn(); return l.quran || {}; }
export function quranLevel(key) { return (quranLevels()[key] | 0); }
export function setQuranLevel(key, lvl) {
  const l = getLearn();
  l.quran = l.quran || {};
  l.quran[key] = Math.max(0, Math.min(3, lvl | 0));
  write(LEARN_KEY(), l);
  notify();
  return l.quran[key];
}
