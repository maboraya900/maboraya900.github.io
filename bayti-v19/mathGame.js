/* =====================================================================
   mathGame.js — لعبة الحساب (نفس منطق اللعبة الحية بالحرف)
   ---------------------------------------------------------------------
   نفس التمارين ونفس النصوص ونفس تدرّج المستويات: عدّ وجمع وطرح وضرب
   وقسمة، ٣ مستويات لكل عملية، ٥ نجوم في الجولة، وبدون عقاب — أول غلطة
   بيحاول تاني، والتانية بيشوف الإجابة الصح ونكمّل.
   ===================================================================== */

export const MATH_OPS = ['add', 'sub', 'mul', 'div'];
const AR_D = '٠١٢٣٤٥٦٧٨٩';
export const arN = (n) => String(n).replace(/[0-9]/g, (d) => AR_D.charAt(+d));

export const mathState = (raw) => {
  const m = (raw && typeof raw === 'object') ? raw : {};
  const out = { add: 1, sub: 1, mul: 1, div: 1, ok: {}, miss: {} };
  for (const o of MATH_OPS) out[o] = Math.max(1, Math.min(3, m[o] || 1));
  out.ok = m.ok || {}; out.miss = m.miss || {};
  return out;
};

/* أقل عملية في المستوى = اللي بنسألها (نفس mathPickOp) */
export const pickOp = (m) => {
  let best = MATH_OPS[0], bestLv = 99;
  for (const o of MATH_OPS) { const lv = m[o] || 1; if (lv < bestLv) { bestLv = lv; best = o; } }
  return best;
};

const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; };

export function makeQuestion(op, lv) {
  const q = { op, lv, dots: 0, dots2: 0, take: 0, a: 0, b: 0, ans: 0, text: '' };
  const R = (n) => 1 + Math.floor(Math.random() * n);
  if (op === 'add') {
    if (lv === 1) { q.dots = R(5); q.ans = q.dots; q.text = 'كام حاجة في الصورة؟'; }
    else if (lv === 2) { q.a = R(5); q.b = R(4); q.ans = q.a + q.b; q.dots = q.a; q.dots2 = q.b; q.text = arN(q.a) + ' + ' + arN(q.b) + ' = كام؟'; }
    else { q.a = 6 + R(9); q.b = 2 + R(8); q.ans = q.a + q.b; q.text = arN(q.a) + ' + ' + arN(q.b) + ' = كام؟'; }
  } else if (op === 'sub') {
    if (lv === 1) { q.dots = 3 + R(4); q.take = R(q.dots - 1); q.ans = q.dots - q.take; q.text = 'فيه ' + arN(q.dots) + ' وشيلنا ' + arN(q.take) + '، فاضل كام؟'; }
    else if (lv === 2) { q.a = 4 + R(6); q.b = R(q.a - 1); q.ans = q.a - q.b; q.dots = q.a; q.take = q.b; q.text = arN(q.a) + ' − ' + arN(q.b) + ' = كام؟'; }
    else { q.a = 10 + R(10); q.b = 2 + R(8); if (q.b > q.a) q.b = q.a - 1; q.ans = q.a - q.b; q.text = arN(q.a) + ' − ' + arN(q.b) + ' = كام؟'; }
  } else if (op === 'mul') {
    if (lv === 1) { q.a = 2; q.b = R(4); q.ans = q.a * q.b; q.dots = q.b; q.dots2 = q.b; q.text = 'مجموعتين في كل واحدة ' + arN(q.b) + ' — كام؟'; }
    else if (lv === 2) { q.a = 2 + R(3); q.b = R(5); q.ans = q.a * q.b; q.text = arN(q.a) + ' × ' + arN(q.b) + ' = كام؟'; }
    else { q.a = 2 + R(8); q.b = 2 + R(8); q.ans = q.a * q.b; q.text = arN(q.a) + ' × ' + arN(q.b) + ' = كام؟'; }
  } else {
    if (lv === 1) { q.b = 2; q.a = q.b * (1 + R(3)); q.ans = q.a / q.b; q.dots = q.a; q.dots2 = q.b; q.text = 'هنقسم ' + arN(q.a) + ' على ' + arN(q.b) + ' — كل واحد ياخد كام؟'; }
    else if (lv === 2) { q.b = 2 + R(2); q.a = q.b * (1 + R(4)); q.ans = q.a / q.b; q.text = arN(q.a) + ' ÷ ' + arN(q.b) + ' = كام؟'; }
    else { q.b = 2 + R(4); q.a = q.b * (2 + R(5)); q.ans = q.a / q.b; q.text = arN(q.a) + ' ÷ ' + arN(q.b) + ' = كام؟'; }
  }
  const opts = [q.ans]; let guard = 0;
  while (opts.length < 3 && guard++ < 40) {
    const d = q.ans + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
    if (d >= 0 && opts.indexOf(d) < 0) opts.push(d);
  }
  while (opts.length < 3) { const d2 = Math.floor(Math.random() * 12); if (opts.indexOf(d2) < 0) opts.push(d2); }
  q.opts = shuffle(opts);
  return q;
}

/* مفتاح الصوت للسؤال (نفس mathSayQ) */
export const questionVoice = (q) => {
  if (!q) return null;
  if (q.op === 'add' && q.lv === 1) return 'm_howmany';
  if (q.op === 'add') return 'm_add';
  if (q.op === 'sub') return 'm_sub';
  if (q.op === 'mul') return 'm_mul';
  if (q.op === 'div') return 'm_div';
  return null;
};
