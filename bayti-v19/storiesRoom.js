/* =====================================================================
   storiesRoom.js — حكايات الأنبيا جوّه أوضة القعدة
   ---------------------------------------------------------------------
   شيت المحتوى اللي بيظهر للولد وهو واقف جوّه أوضة القعدة، بنفس نمط
   أوضة الصلاة (prayerRoom.js): نفس الشكل ونفس ألوان البيت.

   النصوص: من storiesData.js المحمّل كسكريبت عادي (var STORIES) —
   منقول حرفيًا من اللعبة الحية، معتمد من صاحب اللعبة 17/12.
   مفيش نص ديني واحد مكتوب هنا. اللي في الملف ده هو العناوين والأزرار بس:
   «حكايات الأنبيا»، «التالي»، «السابق»، «كل القصص»، «اقفل».
   ===================================================================== */

const NAVY = '#22304f';

const esc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const getStories = () => (typeof window !== 'undefined' && Array.isArray(window.STORIES)) ? window.STORIES : [];

export function createStoriesRoomUI(host, opts = {}) {
  const doc = host.ownerDocument || document;
  const STORIES = getStories();

  const root = doc.createElement('div');
  root.className = 'sr-root';
  root.setAttribute('dir', 'rtl');
  root.innerHTML = `
    <style>
      .sr-root{position:absolute;inset:0;z-index:30;pointer-events:none;
        font-family:system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;display:none}
      .sr-root.sr-on{display:block}
      .sr-sheet{position:absolute;left:8px;right:8px;bottom:8px;max-height:52%;
        display:flex;flex-direction:column;pointer-events:auto;
        background:rgba(255,251,242,.975);border:2px solid rgba(255,194,60,.9);
        border-radius:22px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);
        transform:translateY(14px);opacity:0;transition:transform .22s ease,opacity .22s ease}
      .sr-root.sr-on .sr-sheet{transform:none;opacity:1}
      .sr-head{background:linear-gradient(180deg,#2e3a59,#22304f);padding:9px 10px 8px;
        display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .sr-title{flex:1 1 auto;color:#fff;font-weight:900;font-size:15.5px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sr-title small{font-weight:700;font-size:11.5px;color:#ffe9b0;margin-right:6px}
      .sr-iconbtn{border:0;border-radius:999px;width:31px;height:31px;flex:0 0 auto;
        font-size:15px;font-weight:900;cursor:pointer;background:#ffc23c;color:#22304f;
        display:flex;align-items:center;justify-content:center;line-height:1}
      .sr-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 10px 12px;
        -webkit-overflow-scrolling:touch}
      .sr-foot{flex:0 0 auto;display:flex;gap:8px;padding:8px 10px;
        background:#f6ead3;border-top:1px solid rgba(34,48,79,.12)}
      .sr-foot button{flex:1 1 0;border:0;border-radius:999px;padding:10px 6px;
        font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;
        background:#22304f;color:#fff}
      .sr-foot button.alt{background:#fff;color:#22304f;border:2px solid #d8c9a6}
      .sr-foot button:disabled{opacity:.4;cursor:default}
      .sr-card{width:100%;display:flex;align-items:center;gap:10px;text-align:right;
        background:#fff;border:2px solid #f0e2c4;border-radius:16px;padding:9px 11px;
        margin-bottom:8px;cursor:pointer;font-family:inherit;
        box-shadow:0 3px 10px rgba(34,48,79,.07)}
      .sr-card:active{transform:scale(.99)}
      .sr-card .ic{flex:0 0 auto;width:38px;height:38px;border-radius:12px;
        background:#fff7e4;display:flex;align-items:center;justify-content:center;font-size:20px}
      .sr-card .tx{flex:1 1 auto;min-width:0}
      .sr-card .t1{font-size:14.5px;font-weight:900;color:#22304f;line-height:1.35}
      .sr-card .t2{font-size:11.5px;font-weight:700;color:#6b7a99;margin-top:2px}
      .sr-card .go{flex:0 0 auto;color:#c9a24b;font-weight:900;font-size:16px}
      .sr-prog{display:flex;align-items:center;gap:8px;margin:0 2px 8px}
      .sr-prog .bar{flex:1 1 auto;height:7px;border-radius:999px;background:#eadfc6;overflow:hidden}
      .sr-prog .bar i{display:block;height:100%;border-radius:999px;
        background:linear-gradient(90deg,#ffc23c,#e0a11b)}
      .sr-prog .num{font-size:11.5px;font-weight:900;color:#6b7a99;white-space:nowrap}
      .sr-name{font-size:19px;font-weight:900;color:${NAVY};margin:2px 2px 8px;line-height:1.35}
      .sr-text{background:linear-gradient(180deg,#fffdf7,#fdf3dd);border:2px solid #e9d6a8;
        border-radius:16px;padding:13px 14px;margin-bottom:8px;text-align:center}
      .sr-text p{margin:0;font-size:19px;line-height:2.05;font-weight:700;color:${NAVY}}
      .sr-snd{display:flex;justify-content:center;margin-top:10px}
      .sr-play{border:2px solid #d8c9a6;border-radius:999px;background:#fff;color:${NAVY};
        font-size:16px;font-weight:900;cursor:pointer;padding:7px 20px;line-height:1;
        font-family:inherit}
      .sr-play:active{transform:scale(.97)}
      .sr-ref{display:inline-block;margin-top:9px;font-size:12px;font-weight:900;
        color:#9a6a12;background:#ffeec4;border-radius:999px;padding:3px 11px}
    </style>
    <div class="sr-sheet">
      <div class="sr-head">
        <div class="sr-title">📖 حكايات الأنبيا<small class="sr-sub"></small></div>
        <button class="sr-iconbtn" data-a="close" title="اقفل">✕</button>
      </div>
      <div class="sr-body" data-role="body"></div>
      <div class="sr-foot" data-role="foot"></div>
    </div>`;
  host.appendChild(root);

  const body = root.querySelector('[data-role="body"]');
  const foot = root.querySelector('[data-role="foot"]');
  const sub = root.querySelector('.sr-sub');

  const S = { open: false, story: 0, page: 0, view: 'list' };

  /* ---------------- الصوت ----------------
     ملف لكل قصة في audio/stories_<story>.json — نفس نمط audio/*.json
     بتاع أوضة الصلاة: مفتاح الصفحة → data URI base64.
     مفيش أي تحميل قبل ما الطفل يدوس تشغيل، والملف بيتحمّل مرة واحدة. */
  const AUDIO_GROUP = { adam: 'stories_adam', nuh: 'stories_nuh', ibrahim: 'stories_ibrahim',
    yusuf: 'stories_yusuf', mousa: 'stories_mousa', muhammad: 'stories_muhammad' };
  const audioCache = new Map();   // group -> {key: dataURI}
  const loading = new Set();
  let audioEl = null, playingKey = null, audioError = null;

  function getAudio() {
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'none'; window.__storiesAudio = audioEl; }
    return audioEl;
  }
  function stopAudio() {
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    playingKey = null;
  }
  async function loadGroup(group) {
    if (audioCache.has(group)) return audioCache.get(group);
    if (loading.has(group)) return null;
    loading.add(group);
    try {
      const r = await fetch(`audio/${group}.json`, { cache: 'force-cache' });
      const j = await r.json();
      audioCache.set(group, j);
      return j;
    } catch (e) { audioError = String(e && e.message || e); return null; }
    finally { loading.delete(group); }
  }
  async function playPage() {
    const st = STORIES[S.story]; if (!st) return;
    const pg = (st.pages || [])[S.page]; if (!pg || !pg.k) return;
    const group = AUDIO_GROUP[st.id]; if (!group) return;
    if (playingKey === pg.k) { stopAudio(); render(); return; }
    stopAudio();
    const map = await loadGroup(group);
    const uri = map && map[pg.k];
    if (!uri) { audioError = 'missing:' + pg.k; render(); return; }
    const el = getAudio();
    el.src = uri;
    playingKey = pg.k; render();          // الزر يبقى ⏹ على طول
    try { await el.play(); }
    catch (e) { audioError = String(e && e.message || e); playingKey = null; render(); }
    el.onended = () => { if (playingKey === pg.k) { playingKey = null; render(); } };
    render();
  }

  const storyPages = (st) => (st && Array.isArray(st.pages)) ? st.pages : [];

  function render() {
    if (!S.open) return;
    sub.textContent = S.view === 'list' ? `(${STORIES.length} قصص)` : '';
    if (S.view === 'list') {
      body.innerHTML = STORIES.map((st, i) => `
        <button class="sr-card" data-story="${i}">
          <span class="ic">📗</span>
          <span class="tx">
            <span class="t1">${esc(st.title)}</span>
            <span class="t2">${storyPages(st).length} صفحة</span>
          </span>
          <span class="go">›</span>
        </button>`).join('');
      foot.innerHTML = '';
      return;
    }
    const st = STORIES[S.story] || { pages: [] };
    const pages = storyPages(st);
    const pg = pages[S.page] || { t: '', ref: '' };
    const pct = pages.length ? Math.round((S.page + 1) / pages.length * 100) : 0;
    body.innerHTML = `
      <div class="sr-prog">
        <span class="num" dir="ltr" style="unicode-bidi:isolate">${S.page + 1} / ${pages.length}</span>
        <span class="bar"><i style="width:${pct}%"></i></span>
      </div>
      <div class="sr-name">${esc(st.title)}</div>
      <div class="sr-text">
        <p>${esc(pg.t)}</p>
        ${pg.ref ? `<span class="sr-ref">${esc(pg.ref)}</span>` : ''}
        <div class="sr-snd">
          <button class="sr-play" data-a="play" aria-label="اسمع">${playingKey === pg.k ? '⏹' : '▶'}</button>
        </div>
      </div>`;
    foot.innerHTML = `
      <button class="alt" data-a="prev" ${S.page === 0 ? 'disabled' : ''}>السابق</button>
      <button data-a="next" ${S.page >= pages.length - 1 ? 'disabled' : ''}>التالي</button>
      <button class="alt" data-a="list">كل القصص</button>`;
  }

  root.addEventListener('click', (e) => {
    const card = e.target.closest('[data-story]');
    if (card) { stopAudio(); S.story = +card.getAttribute('data-story'); S.page = 0; S.view = 'story'; render(); playPage(); return; }
    const btn = e.target.closest('[data-a]');
    if (!btn) return;
    const a = btn.getAttribute('data-a');
    if (a === 'close') { api.close(); return; }
    if (a === 'list') { stopAudio(); S.view = 'list'; render(); return; }
    if (a === 'play') { playPage(); return; }
    if (a === 'prev' && S.page > 0) { stopAudio(); S.page--; render(); playPage(); return; }
    if (a === 'next') {
      const pages = storyPages(STORIES[S.story]);
      if (S.page < pages.length - 1) { stopAudio(); S.page++; render(); playPage(); }
    }
  });

  const api = {
    el: root,
    open(view) {
      S.open = true;
      if (view === 'list') { S.view = 'list'; }
      root.classList.add('sr-on');
      render();
      if (opts.onOpen) opts.onOpen(S.view);
    },
    close() {
      stopAudio();
      S.open = false;
      root.classList.remove('sr-on');
      if (opts.onClose) opts.onClose();
    },
    toggle() { S.open ? api.close() : api.open(); },
    isOpen() { return S.open; },
    goto(storyIdx, pageIdx) {
      S.story = storyIdx; S.page = pageIdx || 0; S.view = 'story';
      if (S.open) render();
    },
    state() {
      const pages = storyPages(STORIES[S.story]);
      return { open: S.open, view: S.view, story: (STORIES[S.story] || {}).id || null,
        page: S.page, total: pages.length, stories: STORIES.length,
        key: ((STORIES[S.story] || {}).pages || [])[S.page]?.k || null,
        playing: playingKey, loading: [...loading], groups: [...audioCache.keys()], audioError };
    },
    data: { STORIES },
  };
  return api;
}
