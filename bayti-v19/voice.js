/* =====================================================================
   voice.js — الصوت المشترك لكل الشيتات
   ---------------------------------------------------------------------
   مفتاح واحد → باك واحد. الباك بيتحمّل مرة واحدة وبيتخزن، والصوت
   بيتشغّل بمقطع واحد بس في نفس الوقت في البيت كله، وبيحترم زرار
   «الصوت» اللي في الشريط السفلي (لو مقفول ما بيشتغلش).

   مفاتيح الصوت نفسها من اللعبة الحية (audio/*.json) — مفيش مقطع
   واحد متولّد أو متغيّر هنا.
   ===================================================================== */

const PACK_OF = { info: 'info', reading: 'reading', core: 'core', cons: 'cons', sits: 'sits', env: 'env', adhan: 'adhan' };

/* كل مفتاح وباكه — مأخوذ من ملفات الصوت نفسها */
const KEYS = {
  adhan: 'adhan',
  bravo: 'core',
  col_01: 'info',
  col_02: 'info',
  col_03: 'info',
  cons_01: 'cons',
  cons_02: 'cons',
  cons_03: 'cons',
  cons_04: 'cons',
  cons_05: 'cons',
  cons_06: 'cons',
  cons_07: 'cons',
  cons_08: 'cons',
  cons_09: 'cons',
  dishes: 'core',
  done: 'core',
  draw: 'core',
  drink: 'core',
  eat: 'core',
  hello: 'core',
  inf_01: 'info',
  inf_02: 'info',
  inf_03: 'info',
  inf_04: 'info',
  inf_05: 'info',
  inf_06: 'info',
  inf_07: 'info',
  inf_08: 'info',
  inf_09: 'info',
  inf_10: 'info',
  inf_11: 'info',
  inf_12: 'info',
  inf_13: 'info',
  inf_14: 'info',
  inf_15: 'info',
  inf_16: 'info',
  inf_17: 'info',
  inf_18: 'info',
  inf_19: 'info',
  inf_20: 'info',
  ltr_01: 'reading',
  ltr_02: 'reading',
  ltr_03: 'reading',
  ltr_04: 'reading',
  ltr_05: 'reading',
  ltr_06: 'reading',
  ltr_07: 'reading',
  ltr_08: 'reading',
  ltr_09: 'reading',
  ltr_10: 'reading',
  ltr_11: 'reading',
  ltr_12: 'reading',
  ltr_13: 'reading',
  ltr_14: 'reading',
  ltr_15: 'reading',
  ltr_16: 'reading',
  ltr_17: 'reading',
  ltr_18: 'reading',
  ltr_19: 'reading',
  ltr_20: 'reading',
  ltr_21: 'reading',
  ltr_22: 'reading',
  ltr_23: 'reading',
  ltr_24: 'reading',
  ltr_25: 'reading',
  ltr_26: 'reading',
  ltr_27: 'reading',
  ltr_28: 'reading',
  night: 'core',
  play: 'core',
  question: 'core',
  read: 'core',
  rest: 'core',
  salat_asr: 'core',
  salat_dhuhr: 'core',
  salat_done: 'core',
  salat_fajr: 'core',
  salat_go: 'core',
  salat_isha: 'core',
  salat_maghrib: 'core',
  salat_pray: 'core',
  shower: 'core',
  sleep: 'core',
  snt_01: 'reading',
  snt_02: 'reading',
  snt_03: 'reading',
  snt_04: 'reading',
  snt_05: 'reading',
  snt_06: 'reading',
  snt_07: 'reading',
  snt_08: 'reading',
  swing: 'core',
  tidy: 'core',
  tv: 'core',
  ui_back: 'core',
  ui_dash: 'core',
  ui_days: 'core',
  ui_lock: 'core',
  ui_mute: 'core',
  ui_other: 'core',
  ui_quran: 'core',
  ui_sound: 'core',
  wash: 'core',
  water: 'core',
  wrd_01: 'reading',
  wrd_02: 'reading',
  wrd_03: 'reading',
  wrd_04: 'reading',
  wrd_05: 'reading',
  wrd_06: 'reading',
  wrd_07: 'reading',
  wrd_08: 'reading',
  wrd_09: 'reading',
  wrd_10: 'reading',
  wrd_11: 'reading',
  wrd_12: 'reading',
  wrd_13: 'reading',
  wrd_14: 'reading',
  wrd_15: 'reading',
  wrd_16: 'reading',
  wrd_17: 'reading',
  wrd_18: 'reading',
  wrd_19: 'reading',
  wrd_20: 'reading',
  wrong: 'core',
  s1_scene: 'sits',
  s1_opt1: 'sits',
  s1_opt2: 'sits',
  s1_react1: 'sits',
  s1_react2: 'sits',
  s1_why: 'sits',
  s2_scene: 'sits',
  s2_opt1: 'sits',
  s2_opt2: 'sits',
  s2_react1: 'sits',
  s2_react2: 'sits',
  s2_why: 'sits',
  s3_scene: 'sits',
  s3_opt1: 'sits',
  s3_opt2: 'sits',
  s3_react1: 'sits',
  s3_react2: 'sits',
  s3_why: 'sits',
  s4_scene: 'sits',
  s4_opt1: 'sits',
  s4_opt2: 'sits',
  s4_react1: 'sits',
  s4_react2: 'sits',
  s4_why: 'sits',
  s5_scene: 'sits',
  s5_opt1: 'sits',
  s5_opt2: 'sits',
  s5_react1: 'sits',
  s5_react2: 'sits',
  s5_why: 'sits',
  s6_scene: 'sits',
  s6_opt1: 'sits',
  s6_opt2: 'sits',
  s6_react1: 'sits',
  s6_react2: 'sits',
  s6_why: 'sits',
  s7_scene: 'sits',
  s7_opt1: 'sits',
  s7_opt2: 'sits',
  s7_react1: 'sits',
  s7_react2: 'sits',
  s7_why: 'sits',
  s8_scene: 'sits',
  s8_opt1: 'sits',
  s8_opt2: 'sits',
  s8_react1: 'sits',
  s8_react2: 'sits',
  s8_why: 'sits',
  s9_scene: 'sits',
  s9_opt1: 'sits',
  s9_opt2: 'sits',
  s9_react1: 'sits',
  s9_react2: 'sits',
  s9_why: 'sits',
  s10_scene: 'sits',
  s10_opt1: 'sits',
  s10_opt2: 'sits',
  s10_react1: 'sits',
  s10_react2: 'sits',
  s10_why: 'sits',
  s11_scene: 'sits',
  s11_opt1: 'sits',
  s11_opt2: 'sits',
  s11_react1: 'sits',
  s11_react2: 'sits',
  s11_why: 'sits',
  s12_scene: 'sits',
  s12_opt1: 'sits',
  s12_opt2: 'sits',
  s12_react1: 'sits',
  s12_react2: 'sits',
  s12_why: 'sits',
  s13_scene: 'sits',
  s13_opt1: 'sits',
  s13_opt2: 'sits',
  s13_react1: 'sits',
  s13_react2: 'sits',
  s13_why: 'sits',
  s14_scene: 'sits',
  s14_opt1: 'sits',
  s14_opt2: 'sits',
  s14_react1: 'sits',
  s14_react2: 'sits',
  s14_why: 'sits',
  s15_scene: 'sits',
  s15_opt1: 'sits',
  s15_opt2: 'sits',
  s15_react1: 'sits',
  s15_react2: 'sits',
  s15_why: 'sits',
  s16_scene: 'sits',
  s16_opt1: 'sits',
  s16_opt2: 'sits',
  s16_react1: 'sits',
  s16_react2: 'sits',
  s16_why: 'sits',
  s17_scene: 'sits',
  s17_opt1: 'sits',
  s17_opt2: 'sits',
  s17_react1: 'sits',
  s17_react2: 'sits',
  s17_why: 'sits',
  s18_scene: 'sits',
  s18_opt1: 'sits',
  s18_opt2: 'sits',
  s18_react1: 'sits',
  s18_react2: 'sits',
  s18_why: 'sits',
  s19_scene: 'sits',
  s19_opt1: 'sits',
  s19_opt2: 'sits',
  s19_react1: 'sits',
  s19_react2: 'sits',
  s19_why: 'sits',
  s20_scene: 'sits',
  s20_opt1: 'sits',
  s20_opt2: 'sits',
  s20_react1: 'sits',
  s20_react2: 'sits',
  s20_why: 'sits',
  env_q1: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why1: 'env',
  env_q2: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why2: 'env',
  env_q3: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why3: 'env',
  env_q4: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why4: 'env',
  env_q5: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why5: 'env',
  env_q6: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why6: 'env',
  env_q7: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why7: 'env',
  env_q8: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why8: 'env',
  env_q9: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why9: 'env',
  env_q10: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why10: 'env',
  env_q11: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why11: 'env',
  env_q12: 'env',
  env_opt1: 'env',
  env_opt2: 'env',
  env_why12: 'env',
};

const packs = new Map();       // باك → { مفتاح: dataURL }
let el = null;                 // عنصر الصوت الوحيد
let curKey = null;
const subs = new Set();

const isMuted = () => {
  const b = (typeof document !== 'undefined') && document.querySelector('[data-act="sound"]');
  return !!(b && /مقفول/.test(b.textContent || ''));
};
const notify = () => subs.forEach((f) => { try { f(curKey); } catch (e) {} });

export function hasVoice(key) { return !!(key && KEYS[key]); }
export function currentKey() { return curKey; }
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }

export function stopVoice() {
  if (el) { try { el.pause(); } catch (e) {} try { el.remove(); } catch (e) {} }
  el = null;
  if (curKey) { curKey = null; notify(); }
}

async function load(key) {
  const pack = PACK_OF[KEYS[key]];
  if (!pack) throw new Error('no pack');
  let data = packs.get(pack);
  if (!data) {
    const url = new URL('./audio/' + pack + '.json', import.meta.url).href;
    const res = await fetch(url);
    if (!res.ok) throw new Error('audio ' + pack + ' ' + res.status);
    data = await res.json();
    packs.set(pack, data);          // بيتخزن مرة واحدة
  }
  const src = data[key];
  if (!src) throw new Error('no key ' + key);
  return src;
}

export async function playVoice(key) {
  if (!hasVoice(key) || isMuted()) return false;
  if (curKey === key) { stopVoice(); return false; }
  stopVoice();
  let src;
  try { src = await load(key); } catch (e) { return false; }   // الباك لسه مش موجود: ما نكسرش الشيت
  const a = new Audio();
  a.src = src;
  a.preload = 'auto';
  a.setAttribute('data-bayti-voice', key);
  a.style.display = 'none';
  document.body.appendChild(a);      // عشان زرار الكتم العام يلاقيه
  a.onended = () => { if (el === a) { try { a.remove(); } catch (e) {} el = null; curKey = null; notify(); } };
  a.onerror = () => { if (el === a) { try { a.remove(); } catch (e) {} el = null; curKey = null; notify(); } };
  await a.play();
  el = a; curKey = key; notify();
  return true;
}

export function toggleVoice(key) {
  if (curKey === key) { stopVoice(); return false; }
  return playVoice(key);
}

/* زر 🔊 لكارت — بيرجع فاضي لو مفيش صوت للمفتاح ده */
export function voiceButton(key, label) {
  if (!hasVoice(key)) return '';
  return '<button class="vbtn" data-voice="' + key + '" title="' + (label || 'اسمع') + '" aria-label="' + (label || 'اسمع') + '">🔊</button>';
}

/* ربط الزر الواحد بكل الكروت اللي جوه الشيت + تزامن الحالة */
export function attachVoices(root) {
  if (!root || root.__voiceBound) return;
  root.__voiceBound = true;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-voice]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggleVoice(b.getAttribute('data-voice'));
  });
  const sync = (k) => root.querySelectorAll('[data-voice]').forEach((b) => {
    b.classList.toggle('on', b.getAttribute('data-voice') === k);
    b.textContent = b.getAttribute('data-voice') === k ? '⏹' : '🔊';
  });
  subs.add(sync);
  sync(curKey);
  if (!document.getElementById('vbtn-style')) {
    const st = document.createElement('style');
    st.id = 'vbtn-style';
    st.textContent = '.vbtn{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:2px solid #d8c9a6;' +
      'background:#fff;color:#22304f;font-size:17px;line-height:1;display:inline-flex;align-items:center;' +
      'justify-content:center;cursor:pointer;padding:0;margin:0 2px;align-self:flex-start}' +
      '.vbtn.on{background:#2e6f5e;border-color:#2e6f5e;color:#fff}' +
      '.vbtn:active{transform:scale(.94)}';
    document.head.appendChild(st);
  }
}
