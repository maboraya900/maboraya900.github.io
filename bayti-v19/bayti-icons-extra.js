/* بليه — ٣ أيقونات جديدة بنفس ستايل الطقم (خط + نور ذهبي)
   لعب حر (بالون) · هدية الأسبوع · موسيقى (+ نسخة مطفية)
   ده ملف الإضافة: بيتحمّل بعد bayti-icons.js وبيكمّل اللي ناقص. */
(function () {
  var NS = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="ic ic-';
  var INK = '"><g class="ink">';
  var LIGHT = '</g><g class="light">';
  var END = '</g></svg>';

  function ic(name, ink, light) {
    return NS + name + INK + ink + LIGHT + light + END;
  }

  var ADD = {

    /* ---- أوجه الأطفال التلاتة (شاشة «مين بيلعب؟») ---- */
    /* يوسف: ولد، شعر قصير بخط قصّة */
    boy: ic('boy',
      '<circle cx="12" cy="8.8" r="3.5" pathLength="100"/>' +
      '<path d="M8.6 7.5h6.8" pathLength="100"/>' +
      '<path d="M8.6 7.5v1.3" pathLength="100"/>' +
      '<path d="M15.4 7.5v1.3" pathLength="100"/>' +
      '<path d="M5 20.8a7 7 0 0 1 14 0" pathLength="100"/>',
      '<circle cx="12" cy="8.8" r="3.5" pathLength="100"/>'),

    /* أنس: أصغر — راس أصغر وجسم أضيق وشعر شوك */
    kid: ic('kid',
      '<circle cx="12" cy="8.8" r="3.2" pathLength="100"/>' +
      '<path d="M9.6 6.2l.6-1.3" pathLength="100"/>' +
      '<path d="M12 5.7V4.2" pathLength="100"/>' +
      '<path d="M14.4 6.2l-.6-1.3" pathLength="100"/>' +
      '<path d="M5.9 20.8a6.1 6.1 0 0 1 12.2 0" pathLength="100"/>',
      '<circle cx="12" cy="8.8" r="3.2" pathLength="100"/>'),

    /* ليان: بنت، شعر طويل حوالين الوش */
    girl: ic('girl',
      '<circle cx="12" cy="9.4" r="2.9" pathLength="100"/>' +
      '<path d="M7.8 11.2c0-3.6 1.8-5.8 4.2-5.8s4.2 2.2 4.2 5.8" pathLength="100"/>' +
      '<path d="M7.8 11.2v2.3" pathLength="100"/>' +
      '<path d="M16.2 11.2v2.3" pathLength="100"/>' +
      '<path d="M5 20.8a7 7 0 0 1 14 0" pathLength="100"/>',
      '<circle cx="12" cy="9.4" r="2.9" pathLength="100"/>'),

    musicoff: ic('musicoff',
      '<path d="M14.6 5.2v11.2" pathLength="100"/>' +
      '<path d="M14.6 16.4a2.7 2.2 0 0 1-5.4 0 2.7 2.2 0 0 1 5.4 0z" pathLength="100"/>' +
      '<path d="M14.6 5.2c3.1.5 4.7 2 4.9 4.6" pathLength="100"/>' +
      '<path d="M11.2 13.6L20.8 4" pathLength="100"/>',
      '<path d="M14.6 16.4a2.7 2.2 0 0 1-5.4 0 2.7 2.2 0 0 1 5.4 0z" pathLength="100"/>'),

    /* ---- بالون «لعب حر» ---- */
    balloon: ic('balloon',
      '<circle cx="12" cy="9.2" r="5.2" pathLength="100"/>' +
      '<path d="M12 14.4l-1.3 1.8h2.6z" pathLength="100"/>' +
      '<path d="M12 16.2c1.3 1.2-1.3 2.2 0 3.6" pathLength="100"/>',
      '<path d="M9.1 5.9c.6-.8 1.5-1.3 2.5-1.4" pathLength="100"/>'),

    /* ---- شنطة «حاجاتي» (بدل الشنطة المدرسية اللي كانت بتتقرا قفل) ---- */
    bag: ic('bag',
      '<rect x="6.8" y="7.2" width="10.4" height="12" rx="3.4" pathLength="100"/>' +
      '<path d="M6.8 11h10.4" pathLength="100"/>' +
      '<path d="M9.4 14.6h5.2v3h-5.2z" pathLength="100"/>',
      '<path d="M6.8 9.6c-1.8 1.1-2.4 3.2-2.4 5.6v4M17.2 9.6c1.8 1.1 2.4 3.2 2.4 5.6v4" pathLength="100"/>'),

    /* ---- «زيادة» (٣ نقط) ---- */
    more: ic('more',
      '<circle cx="5.4" cy="12" r="1.5" pathLength="100"/>' +
      '<circle cx="12" cy="12" r="1.5" pathLength="100"/>' +
      '<circle cx="18.6" cy="12" r="1.5" pathLength="100"/>',
      ''),

    /* ---- هدية الأسبوع ---- */
    gift: ic('gift',
      '<path d="M4.4 9.8h15.2v9.6a1.4 1.4 0 0 1-1.4 1.4H5.8a1.4 1.4 0 0 1-1.4-1.4z" pathLength="100"/>' +
      '<path d="M3.2 9.8h17.6" pathLength="100"/>' +
      '<path d="M12 9.8v11" pathLength="100"/>' +
      '<path d="M12 9.6c-1.5-3.5-5.7-3-5.2-.8.4 1.6 3.1 1 5.2.8z" pathLength="100"/>' +
      '<path d="M12 9.6c1.5-3.5 5.7-3 5.2-.8-.4 1.6-3.1 1-5.2.8z" pathLength="100"/>',
      '<path d="M12 9.8v11" pathLength="100"/>'),

    /* ---- الموسيقى (من غير الشرطة) ---- */
    music: ic('music',
      '<path d="M14.6 5.2v11.2" pathLength="100"/>' +
      '<path d="M14.6 16.4a2.7 2.2 0 0 1-5.4 0 2.7 2.2 0 0 1 5.4 0z" pathLength="100"/>' +
      '<path d="M14.6 5.2c3.1.5 4.7 2 4.9 4.6" pathLength="100"/>',
      '<path d="M14.6 16.4a2.7 2.2 0 0 1-5.4 0 2.7 2.2 0 0 1 5.4 0z" pathLength="100"/>')
  };

  /* أوجه الأطفال في شاشة «مين يلعب؟» — بتاخد أيقونة الشخص الموجودة أصلاً في الطقم */
  var ADDMAP = { '🎈': 'balloon', '🎁': 'gift', '🎵': 'music', '🎶': 'music', '⋯': 'more', '🎒': 'bag',
                 '👦': 'boy', '🧒': 'kid', '👧': 'girl' };

  var B = window.BAYTI_ICON;
  if (!B) { window.__baytiIconsExtra = ADD; return; }
  for (var k in ADD) B.ICONS[k] = ADD[k];
  for (var m in ADDMAP) B.MAP[m] = ADDMAP[m];
  try { B.scan(document.body); } catch (e) {}
  window.__baytiIconsExtra = ADD;
})();
