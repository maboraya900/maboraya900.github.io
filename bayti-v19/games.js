/* ============================================================
   ألعاب بيتي الصغيرة — منقولة بالحرف من اللعبة الحية (CATALOG + GAMES)
   كل لعبة: make() يحضّر الحالة، view() يرسم HTML، tap(k) يعالج الدوسة.
   مفيش أي صوت بيشتغل لوحده: الصوت كله من playVoice وقت الدوسة.
   ============================================================ */
export const GAME_CATALOG = [
  { id: 'sallat_alghaseel', name: 'سلة الغسيل',      room: 'الحمام',      roomId: 'bath',     engine: 'sort' },
  { id: 'meen_yakol_eh',    name: 'مين ياكل إيه',    room: 'المطبخ',      roomId: 'kitchen',  engine: 'food' },
  { id: 'feen_sahbo',       name: 'فين صاحبه',       room: 'أوضة النوم',  roomId: 'bedroom',  engine: 'memory' },
  { id: 'eh_elle_etghayyar',name: 'إيه اللي اتغيّر', room: 'أوضة القعدة', roomId: 'living',   engine: 'changed' },
  { id: 'bel_tarteeb',      name: 'بالترتيب',        room: 'ركن الصلاة',  roomId: 'prayer',   engine: 'order' },
  { id: 'elharf_elnakes',   name: 'الحرف الناقص',    room: 'غرفة الطعام', roomId: 'dining',   engine: 'letter' },
  { id: 'elshakl_elle_ynfa',name: 'الشكل اللي ينفع', room: 'الجنينة',     roomId: 'garden',   engine: 'shapes' },
  { id: 'sot_meen_dah',     name: 'صوت مين ده',      room: 'أوضة القعدة', roomId: 'living',   engine: 'sounds' },
  { id: 'negnma3_w_natrah', name: 'نجمع ونطرح',      room: 'غرفة الطعام', roomId: 'dining',   engine: 'maths' },
  { id: 'elle_ba3doh_eh',   name: 'اللي بعده إيه',   room: 'الشرفة',      roomId: 'terrace',  engine: 'pattern' },
];

const AR_D = '٠١٢٣٤٥٦٧٨٩';
export const arNum = (n) => String(n).replace(/[0-9]/g, (d) => AR_D.charAt(+d));
export const gShuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

/* ---- أشكال اللعبة الحية: دايرة/مربع/مثلث/نجمة بالأربع ألوان ---- */
const SH_KINDS = ['circle', 'square', 'triangle', 'star'];
const SH_COLS = ['#FF8A65', '#7E9CFF', '#7ED47C', '#FFC23C'];
export function shapeSvg(kind, col, size) {
  const r = size / 2 - 3, c = size / 2;
  let body;
  if (kind === 'circle') body = `<circle cx="${c}" cy="${c}" r="${r}" fill="${col}"/>`;
  else if (kind === 'square') body = `<rect x="${c - r}" y="${c - r}" width="${r * 2}" height="${r * 2}" rx="6" fill="${col}"/>`;
  else if (kind === 'triangle') body = `<polygon points="${c},${c - r} ${c + r * 0.92},${c + r * 0.78} ${c - r * 0.92},${c + r * 0.78}" fill="${col}"/>`;
  else {
    let pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 === 0) ? r : r * 0.45;
      pts.push((c + Math.cos(ang) * rr).toFixed(1) + ',' + (c + Math.sin(ang) * rr).toFixed(1));
    }
    body = `<polygon points="${pts.join(' ')}" fill="${col}"/>`;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="display:block">${body}</svg>`;
}
/* ---- الحيوانات والأكل: نفس أنواع اللعبة الحية، مرسومة بالإيموجي ---- */
const ANIMAL_EMOJI = { cat: '🐱', dog: '🐶', rooster: '🐓', chicken: '🐔', duck: '🦆', sheep: '🐑', cow: '🐄', rabbit: '🐰', monkey: '🐵' };
const FOOD_EMOJI = { fish: '🐟', carrot: '🥕', banana: '🍌', grass: '🌿', seed: '🌾', bone: '🦴' };

const CARD = (inner, o = {}) =>
  `<button data-k="${o.k || ''}" ${o.dis ? 'disabled' : ''} style="border:3px solid ${o.edge || '#DCE6F2'};` +
  `background:${o.bg || '#fff'};border-radius:20px;padding:${o.pad || '10px 6px'};cursor:${o.dis ? 'default' : 'pointer'};` +
  `box-shadow:0 3px 10px rgba(0,0,0,.07);font-family:inherit;color:#2e3a59;` +
  `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;` +
  `font-size:${o.fs || '17px'};font-weight:900;line-height:1.25;${o.extra || ''}">${inner}</button>`;

const starsLine = (st) => `نجوم: ${arNum(st.right || 0)} من ${arNum(st.need || 3)}`;

/* ============ 1) فين صاحبه (الذاكرة): كروت مقلوبة، افتح اتنين متشابهين ============ */
const memory = {
  title: 'لعبة الذاكرة', say: 'game_pairs',
  make() {
    const pairs = [{ icon: 'نجمة' }, { icon: 'قطة' }, { icon: 'زهرة' }];
    const cards = [];
    for (const p of pairs) { cards.push({ icon: p.icon, open: false, done: false }); cards.push({ icon: p.icon, open: false, done: false }); }
    return { cards: gShuffle(cards), first: -1, lock: false, right: 0, need: 3, msg: 'لاقي الأزواج المتشابهة' };
  },
  view(st) {
    const cells = st.cards.map((c, i) => {
      const face = c.open || c.done;
      return CARD(face ? c.icon : '؟', { k: 'm' + i, bg: face ? (c.done ? '#E7F7EA' : '#FFF6DC') : '#EEF3FA', edge: face ? '#7ED47C' : '#C9D6E8', fs: face ? '19px' : '26px', extra: 'aspect-ratio:1/1;' });
    }).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:8px">${st.msg}</div>` +
      `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${cells}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k || st.lock) return {};
    const i = +k.slice(1), c = st.cards[i];
    if (!c || c.done || c.open) return {};
    c.open = true;
    if (st.first < 0) { st.first = i; return { render: true, sfx: 'tap' }; }
    const a = st.cards[st.first];
    if (a.icon === c.icon) {
      a.done = c.done = true; st.first = -1; st.right++;
      st.msg = 'لاقي الأزواج المتشابهة';
      return { render: true, ok: true, win: st.right >= st.need };
    }
    st.lock = true; st.first = -1; st.msg = 'مش متشابهين — جرّب تاني';
    return { render: true, wrong: true, then: () => { a.open = false; c.open = false; st.lock = false; st.msg = 'لاقي الأزواج المتشابهة'; } };
  },
};

/* ============ 2) بالترتيب: دوس على الحاجات بالترتيب الصح ============ */
const order = {
  title: 'رتّب بالترتيب', say: 'game_sort',
  make() {
    const items = [{ t: '١' }, { t: '٢' }, { t: '٣' }, { t: '٤' }];
    const arr = items.map((it, i) => ({ t: it.t, order: i }));
    return { items: gShuffle(arr.slice()), next: 0, right: 0, need: 4, msg: 'دوس عليهم بالترتيب من الأول' };
  },
  view(st) {
    const cells = st.items.map((it, i) => CARD(it.t, {
      k: 'o' + i, dis: it.done, bg: it.done ? '#E7F7EA' : '#fff', edge: it.done ? '#7ED47C' : '#DCE6F2',
      fs: '30px', pad: '16px 6px', extra: 'flex:1;min-width:0;',
    })).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:10px">${st.msg}</div>` +
      `<div style="display:flex;gap:8px">${cells}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k) return {};
    const it = st.items[+k.slice(1)];
    if (!it || it.done) return {};
    if (it.order === st.next) {
      it.done = true; st.next++; st.right++; st.msg = 'دوس عليهم بالترتيب من الأول';
      return { render: true, ok: true, win: st.next >= st.items.length };
    }
    st.msg = 'لأ، اللي بعده رقم ' + arNum(st.next + 1);
    return { render: true, wrong: true };
  },
};

/* ============ 3) الحرف الناقص: اختار الحرف اللي بيكمّل الكلمة ============ */
const letter = {
  title: 'الحرف الناقص', say: 'game_count',
  make() {
    const d = { word: 'قمر', missing: 1, options: ['م', 'ب', 'ت'] };
    return { word: d.word, missing: d.missing, options: gShuffle(d.options.slice()), solved: false, right: 0, need: 1, msg: 'إيه الحرف الناقص؟' };
  },
  view(st) {
    const chars = st.word.split('');
    const shown = chars.map((c, i) => (i === st.missing ? '_' : c)).join(' ');
    const cells = st.options.map((o, i) => CARD(o, { k: 'l' + i, fs: '30px', pad: '14px 6px', extra: 'flex:1;min-width:0;', bg: st.solved && o === st.word.charAt(st.missing) ? '#E7F7EA' : '#fff', edge: st.solved && o === st.word.charAt(st.missing) ? '#7ED47C' : '#DCE6F2' })).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:6px">${st.msg}</div>` +
      `<div style="font-size:44px;font-weight:900;color:#2e3a59;letter-spacing:4px;margin-bottom:12px">${shown}</div>` +
      `<div style="display:flex;gap:8px">${cells}</div>`;
  },
  tap(st, k) {
    if (!k || st.solved) return {};
    const pick = st.options[+k.slice(1)], right = st.word.charAt(st.missing);
    if (pick === right) { st.solved = true; st.right = 1; st.msg = 'برافو! الكلمة بقت ' + st.word; return { render: true, ok: true, win: true }; }
    st.msg = 'مش ده — جرّب حرف تاني';
    return { render: true, wrong: true };
  },
};

/* ============ 4) الشكل اللي ينفع: اختار الشكل اللي اسمه اتقال ============ */
const shapes = {
  title: 'الأشكال', say: 'game_count',
  make() {
    const d = { target: 'دايرة', options: ['دايرة', 'مربع', 'مثلث'] };
    return { target: d.target, options: gShuffle(d.options.slice()), solved: false, right: 0, need: 1, msg: 'فين ' + d.target + '؟' };
  },
  view(st) {
    const draw = (nm) => {
      const col = SH_COLS[st.options.indexOf(nm) % 4];
      if (nm === 'دايرة' || nm === 'دائرة') return shapeSvg('circle', col, 74);
      if (nm === 'مربع') return shapeSvg('square', col, 74);
      if (nm === 'مثلث') return shapeSvg('triangle', col, 74);
      if (nm === 'نجمة') return shapeSvg('star', col, 74);
      return `<div style="font-size:20px;font-weight:900;color:${col}">${nm}</div>`;
    };
    const cells = st.options.map((o, i) => CARD(draw(o), {
      k: 's' + i, pad: '14px 6px', extra: 'flex:1;min-width:0;',
      bg: st.solved && o === st.target ? '#E7F7EA' : '#fff', edge: st.solved && o === st.target ? '#7ED47C' : '#DCE6F2',
    })).join('');
    return `<div style="font-size:20px;font-weight:900;color:#3E4E6E;margin-bottom:10px">${st.msg}</div>` +
      `<div style="display:flex;gap:8px">${cells}</div>`;
  },
  tap(st, k) {
    if (!k || st.solved) return {};
    const pick = st.options[+k.slice(1)];
    if (pick === st.target) { st.solved = true; st.right = 1; st.msg = 'برافو! ده ' + st.target; return { render: true, ok: true, win: true }; }
    st.msg = 'مش ده — فين ' + st.target + '؟';
    return { render: true, wrong: true };
  },
};

/* ============ 5) اللي بعده إيه: صف ماشي بنمط، والخانة الأخيرة فاضية ============ */
const pattern = {
  title: 'اللي بعده إيه', say: 'm_howmany',
  make() {
    const a = { k: SH_KINDS[Math.floor(Math.random() * 4)], c: SH_COLS[Math.floor(Math.random() * 4)] };
    let b = { k: SH_KINDS[Math.floor(Math.random() * 4)], c: SH_COLS[Math.floor(Math.random() * 4)] };
    while (b.k === a.k && b.c === a.c) b = { k: SH_KINDS[Math.floor(Math.random() * 4)], c: SH_COLS[Math.floor(Math.random() * 4)] };
    const unit = Math.random() < 0.5 ? [a, b] : [a, a, b];
    let seq = [];
    const need = 7;
    while (seq.length < need) seq = seq.concat(unit.map((o) => ({ k: o.k, c: o.c })));
    seq = seq.slice(0, need);
    const answer = unit[seq.length % unit.length];
    const opts = gShuffle([answer].concat([a, b].filter((o) => !(o.k === answer.k && o.c === answer.c))).slice(0, 3));
    return { seq, answer: { k: answer.k, c: answer.c }, opts, right: 0, need: 3, msg: 'إيه اللي بعده؟' };
  },
  view(st) {
    const row = st.seq.map((it) => `<span style="display:inline-flex">${shapeSvg(it.k, it.c, 34)}</span>`).join('');
    const slot = `<span style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:#FFF1CC;border:3px dashed #FFC23C;font-weight:900;color:#8A5A1A;font-size:18px">؟</span>`;
    const cells = st.opts.map((o, i) => CARD(shapeSvg(o.k, o.c, 56), {
      k: 'p' + i, pad: '10px 6px', extra: 'flex:1;min-width:0;',
      bg: st.shown === i ? '#E7F7EA' : '#fff', edge: st.shown === i ? '#7ED47C' : '#DCE6F2',
    })).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:8px">${st.msg}</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:center;margin-bottom:12px">${row}${slot}</div>` +
      `<div style="display:flex;gap:8px">${cells}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k || st.shown >= 0) return {};
    const o = st.opts[+k.slice(1)];
    if (!o) return {};
    if (o.k === st.answer.k && o.c === st.answer.c) {
      st.shown = +k.slice(1); st.right++;
      return { render: true, ok: true, win: st.right >= st.need, next: st.right < st.need };
    }
    st.msg = 'مش ده — بص على الصف تاني';
    return { render: true, wrong: true };
  },
};

/* ============ 6) إيه اللي اتغيّر: الأوضة بتظهر، تغيب لحظة، ترجع ناقصة حاجة ============ */
const changed = {
  title: 'إيه اللي اتغيّر', say: 'm_howmany',
  make() {
    const items = [], used = {};
    while (items.length < 4) {
      const k = SH_KINDS[Math.floor(Math.random() * 4)], c = SH_COLS[Math.floor(Math.random() * 4)], key = k + c;
      if (used[key]) continue;
      used[key] = 1; items.push({ k, c });
    }
    const gone = Math.floor(Math.random() * 4);
    return { items, gone, phase: 'show', opts: [], shown: -1, right: 0, need: 3, msg: 'بص كويس…' };
  },
  view(st) {
    const row = st.items.map((it, i) => {
      const hidden = st.phase === 'ask' && i === st.gone;
      return `<span style="display:inline-flex;opacity:${hidden ? '0.16' : '1'};transition:opacity .3s">${shapeSvg(it.k, it.c, 52)}</span>`;
    }).join('');
    let opts = '';
    if (st.phase === 'ask') {
      opts = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">' +
        st.opts.map((o, i) => CARD(shapeSvg(o.k, o.c, 46), {
          k: 'c' + i, pad: '8px 6px',
          bg: st.shown === i ? '#E7F7EA' : '#fff', edge: st.shown === i ? '#7ED47C' : '#DCE6F2',
        })).join('') + '</div>';
    }
    return `<div style="font-size:17px;font-weight:900;color:#2E3A59;margin-bottom:10px">${st.msg}</div>` +
      `<div style="display:flex;gap:10px;justify-content:center;align-items:center">${row}</div>` + opts +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  /* بعد ٣ ثواني الصور تغيب ويسأل: إيه اللي اختفى؟ (نفس توقيت اللعبة الحية) */
  afterOpen(st, rerender) {
    st.phase = 'show'; st.msg = 'بص كويس…';
    return setTimeout(() => {
      const target = st.items[st.gone], pool = [];
      for (let i = 0; i < st.items.length; i++) if (i !== st.gone) pool.push(st.items[i]);
      const opts = [target];
      for (let k = 0; k < pool.length && opts.length < 4; k++) opts.push(pool[k]);
      st.opts = gShuffle(opts.slice(0, 4)); st.phase = 'ask'; st.shown = -1; st.msg = 'إيه اللي اختفى؟';
      rerender();
    }, 3000);
  },
  tap(st, k) {
    if (!k || st.phase !== 'ask' || st.shown >= 0) return {};
    const o = st.opts[+k.slice(1)], target = st.items[st.gone];
    if (!o) return {};
    if (o.k === target.k && o.c === target.c) {
      st.shown = +k.slice(1); st.right++;
      return { render: true, ok: true, win: st.right >= st.need, next: st.right < st.need };
    }
    st.msg = 'مش ده — إيه اللي اختفى؟';
    return { render: true, wrong: true };
  },
};

/* ============ 7) مين ياكل إيه: دوس على الحيوان وبعدين على أكله ============ */
const FOOD_PAIRS = [{ a: 'cat', f: 'fish' }, { a: 'rabbit', f: 'carrot' }, { a: 'monkey', f: 'banana' },
  { a: 'cow', f: 'grass' }, { a: 'chicken', f: 'seed' }, { a: 'dog', f: 'bone' }];
const food = {
  title: 'مين ياكل إيه', say: 'm_howmany',
  make() {
    const three = gShuffle(FOOD_PAIRS.slice()).slice(0, 3);
    return { pairs: three, done: three.map(() => false), sel: -1, right: 0, need: 3, msg: 'دوس على الحيوان الأول' };
  },
  view(st) {
    const animals = st.pairs.map((p, i) => CARD(ANIMAL_EMOJI[p.a] || '🐾', {
      k: 'fa' + i, dis: st.done[i], pad: '10px 4px', fs: '34px', extra: 'flex:1;min-width:0;',
      bg: st.done[i] ? '#E7F7EA' : (st.sel === i ? '#FFF6DC' : '#fff'),
      edge: st.done[i] ? '#7ED47C' : (st.sel === i ? '#E8A317' : '#DCE6F2'),
    })).join('');
    const foods = gShuffle(st.pairs.map((p, i) => ({ f: p.f, i })));
    const foodCells = foods.map((fo, k) => CARD(FOOD_EMOJI[fo.f] || '🍽️', {
      k: 'ff' + fo.i, dis: st.done[fo.i], pad: '10px 4px', fs: '34px', extra: 'flex:1;min-width:0;',
      bg: st.done[fo.i] ? '#E7F7EA' : '#fff', edge: st.done[fo.i] ? '#7ED47C' : '#DCE6F2',
    })).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:8px">${st.msg}</div>` +
      `<div style="display:flex;gap:8px">${animals}</div>` +
      `<div style="display:flex;gap:8px;margin-top:10px">${foodCells}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k) return {};
    if (k.slice(0, 2) === 'fa') {
      const i = +k.slice(2);
      if (st.done[i]) return {};
      st.sel = i; st.msg = 'دوس على أكل ' + (ANIMAL_EMOJI[st.pairs[i].a] || '');
      return { render: true, sfx: 'tap' };
    }
    const i = +k.slice(2);
    if (st.done[i] || st.sel < 0) return {};
    if (st.sel === i) {
      st.done[i] = true; st.sel = -1; st.right++; st.msg = 'دوس على الحيوان الأول';
      return { render: true, ok: true, win: st.right >= st.need };
    }
    st.sel = -1; st.msg = 'مش ده أكله — جرّب تاني';
    return { render: true, wrong: true };
  },
};

/* ============ 8) صوت مين ده: اللعبة بتقول الصوت، والطفل بيدوس على الحيوان ============ */
const SOUND_ANIMALS = [{ k: 'cat', snd: 's_cat' }, { k: 'dog', snd: 's_dog' }, { k: 'rooster', snd: 's_rooster' },
  { k: 'duck', snd: 's_duck' }, { k: 'sheep', snd: 's_sheep' }, { k: 'cow', snd: 's_cow' }];
const sounds = {
  title: 'صوت مين ده', say: 'm_howmany',
  make() {
    const pool = gShuffle(SOUND_ANIMALS.slice());
    const pick = pool[0];
    const opts = gShuffle([pick].concat(pool.slice(1, 4)));
    return { target: pick, opts, right: 0, need: 3, shown: -1, msg: 'اسمع… ده صوت مين؟' };
  },
  view(st) {
    const cells = st.opts.map((o, i) => CARD(ANIMAL_EMOJI[o.k] || '🐾', {
      k: 'n' + i, pad: '12px 4px', fs: '38px', extra: 'flex:1;min-width:0;',
      bg: st.shown === i ? '#E7F7EA' : '#fff', edge: st.shown === i ? '#7ED47C' : '#DCE6F2',
    })).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:8px">${st.msg}</div>` +
      CARD('🔊 اسمع تاني', { k: 'replay', pad: '10px', fs: '16px', bg: '#FFF6DC', edge: '#E8C98A', extra: 'width:100%;margin-bottom:10px;' }) +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${cells}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k) return {};
    if (k === 'replay') return { play: st.target.snd };
    if (st.shown >= 0) return {};
    const o = st.opts[+k.slice(1)];
    if (!o) return {};
    if (o.k === st.target.k) {
      st.shown = +k.slice(1); st.right++;
      return { render: true, ok: true, win: st.right >= st.need, next: st.right < st.need, play: 's_' + st.target.k, delay: 900 };
    }
    return { wrong: true };
  },
};

/* ============ 9) سلة الغسيل: كل حاجة في سلتها بلونها ============ */
const GCOL = ['#FF8A65', '#7E9CFF', '#7ED47C'];
const sortGame = {
  title: 'سلة الغسيل', say: 'game_sort',
  make() {
    const items = [];
    for (let j = 0; j < 6; j++) items.push({ c: j % 3, done: false });
    return { items: gShuffle(items), sel: -1, right: 0, need: 6, msg: 'دوس على الحاجة وبعدين على سلتها' };
  },
  view(st) {
    const baskets = GCOL.map((c, i) => `<button data-k="b${i}" style="border:3px dashed ${c};background:#fff;border-radius:18px;padding:10px 4px;cursor:pointer;flex:1;min-width:0;font-family:inherit;font-weight:900;font-size:12.5px;color:#2e3a59;display:flex;flex-direction:column;align-items:center;gap:6px">
      <span style="width:34px;height:34px;border-radius:8px;background:${c};display:block"></span>سلة ${arNum(i + 1)}</button>`).join('');
    const items = st.items.map((it, i) => {
      const col = GCOL[it.c];
      return `<button data-k="i${i}" ${it.done ? 'disabled' : ''} style="border:3px solid ${it.done ? '#7ED47C' : (st.sel === i ? '#E8A317' : '#DCE6F2')};background:${it.done ? '#E7F7EA' : '#fff'};border-radius:14px;padding:6px;cursor:pointer;flex:0 0 auto">
        <span style="width:30px;height:30px;border-radius:50%;background:${col};display:block;opacity:${it.done ? '.35' : '1'}"></span></button>`;
    }).join('');
    return `<div style="font-size:15px;font-weight:900;color:#3E4E6E;margin-bottom:10px">${st.msg}</div>` +
      `<div style="display:flex;gap:8px;margin-bottom:12px">${baskets}</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${items}</div>` +
      `<div style="margin-top:10px;font-weight:900;color:#7a5a3a;font-size:14px">${starsLine(st)}</div>`;
  },
  tap(st, k) {
    if (!k) return {};
    if (k[0] === 'i') {
      const i = +k.slice(1);
      if (st.items[i].done) return {};
      st.sel = i; st.msg = 'دوس على السلة الصح';
      return { render: true, sfx: 'tap' };
    }
    const b = +k.slice(1);
    if (st.sel < 0) { st.msg = 'دوس على الحاجة الأول'; return { render: true }; }
    if (st.items[st.sel].c === b) {
      st.items[st.sel].done = true; st.sel = -1; st.right++; st.msg = 'دوس على الحاجة وبعدين على سلتها';
      return { render: true, ok: true, win: st.right >= st.need };
    }
    st.msg = 'مش سلتها — جرّب سلة تانية'; st.sel = -1;
    return { render: true, wrong: true };
  },
};

export const ENGINES = { memory, order, letter, shapes, pattern, changed, food, sounds, sort: sortGame };
export const engineOf = (id) => {
  const g = GAME_CATALOG.find((x) => x.id === id);
  return g ? ENGINES[g.engine] : null;
};
