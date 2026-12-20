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

const subs = new Set();
const notify = () => subs.forEach((f) => { try { f(); } catch (e) {} });
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }

function read(key, dflt) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(dflt));
    const d = JSON.parse(raw) || {};
    return Object.assign(JSON.parse(JSON.stringify(dflt)), d);
  } catch (e) { return JSON.parse(JSON.stringify(dflt)); }
}
function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

export const getSave = () => { migrateOnce(); return read(SAVE_KEY(), SAVE_DFLT); };
export const getLearn = () => { migrateOnce(); return read(LEARN_KEY(), LEARN_DFLT); };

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

export function addCoins(n) {
  const s = getSave();
  s.coins = Math.max(0, (s.coins || 0) + n);
  write(SAVE_KEY(), s);
  notify();
  return s.coins;
}

export function addXP(domain, n) {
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
  try { localStorage.removeItem(SAVE_KEY()); localStorage.removeItem(LEARN_KEY()); } catch (e) {}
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
