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
    const c = activeChild();
    const oldS = localStorage.getItem('bayti.save'), newS = localStorage.getItem('bayti.save.' + c);
    if (oldS && !newS) localStorage.setItem('bayti.save.' + c, oldS);
    const oldL = localStorage.getItem('bayti.learning'), newL = localStorage.getItem('bayti.learning.' + c);
    if (oldL && !newL) localStorage.setItem('bayti.learning.' + c, oldL);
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
  if (Array.isArray(v)) return v.slice(0, 400).map((x) => _clean(x, depth + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).slice(0, 300)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      o[String(k).slice(0, 80)] = _clean(v[k], depth + 1);
    }
    return o;
  }
  if (typeof v === 'string') return v.slice(0, 300000);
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
function _snapshot(key, d) {
  if (key.indexOf('bayti.save') === 0) return { coins: d.coins | 0, stars: d.stars | 0 };
  const xp = {}; for (const dom of DOMAINS) xp[dom] = (d.xp && d.xp[dom]) | 0;
  return { xp };
}
function _sign(key, json, d) {
  try { localStorage.setItem(_sigKey(key), JSON.stringify({ s: _hash(_SALT + key + json), snap: _snapshot(key, d) })); } catch (e) {}
}

const subs = new Set();
const notify = () => subs.forEach((f) => { try { f(); } catch (e) {} });
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }

function read(key, dflt) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(dflt));
    let d = JSON.parse(raw) || {};
    if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
    d = Object.assign(JSON.parse(JSON.stringify(dflt)), d);
    d = _sanitize(key, d);
    /* فحص البصمة: تعديل من برّه اللعبة (أو لعب ٢د) بيبان هنا */
    let meta = null;
    try { meta = JSON.parse(localStorage.getItem(_sigKey(key)) || 'null'); } catch (e) {}
    if (meta && meta.s && meta.s !== _hash(_SALT + key + raw)) {
      const snap = meta.snap || {};
      let cut = false;
      if (key.indexOf('bayti.save') === 0) {
        const maxCoins = Math.min(99999, (snap.coins | 0) + 1000);
        const maxStars = Math.min(99999, (snap.stars | 0) + 1000);
        if (d.coins > maxCoins) { d.coins = maxCoins; cut = true; }
        if (d.stars > maxStars) { d.stars = maxStars; cut = true; }
      } else if (snap.xp) {
        for (const dom of DOMAINS) {
          const mx = Math.min(999999, (snap.xp[dom] | 0) + 500);
          if (d.xp[dom] > mx) { d.xp[dom] = mx; cut = true; }
        }
      }
      if (cut) _tamperNotice = true;
      write(key, d); /* إعادة توقيع النسخة المظبوطة */
    } else if (!meta) {
      write(key, d); /* أول مرة: توقيع الحفظ الحالي بعد تظبيطه */
    }
    return d;
  } catch (e) { return JSON.parse(JSON.stringify(dflt)); }
}
function write(key, val) {
  try {
    const clean = _sanitize(key, Object.assign({}, val));
    const json = JSON.stringify(clean);
    localStorage.setItem(key, json);
    _sign(key, json, clean);
  } catch (e) {}
}

export const getSave = () => { migrateOnce(); return read(SAVE_KEY(), SAVE_DFLT); };
export const getLearn = () => { migrateOnce(); return read(LEARN_KEY(), LEARN_DFLT); };

/* علامة ✓ للركن: بتتكتب على مفتاح الطفل (bayti.learning.<طفل>) — مش على المفتاح القديم.
   بترجّع true أول مرة بس، عشان المكافأة (XP/عملة) ماتتكررش. */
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
export function addCoins(n) {
  n = Math.floor(Number(n) || 0);
  if (n > 0) {
    n = Math.min(n, 200); /* مكافأة واحدة معقولة */
    const now = Date.now();
    _earnWindow = _earnWindow.filter((t) => now - t.at < 60000);
    const earned = _earnWindow.reduce((a, t) => a + t.n, 0);
    if (earned + n > 600) n = Math.max(0, 600 - earned); /* سقف كسب في الدقيقة */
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
  try { localStorage.removeItem(SAVE_KEY()); localStorage.removeItem(LEARN_KEY()); localStorage.removeItem(SAVE_KEY() + '.sig'); localStorage.removeItem(LEARN_KEY() + '.sig'); } catch (e) {}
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
