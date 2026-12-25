/* =====================================================================
   voice.js — الصوت المشترك لكل الشيتات
   ---------------------------------------------------------------------
   مفتاح واحد → باك واحد. الباك بيتحمّل مرة واحدة وبيتخزن، والصوت
   بيتشغّل بمقطع واحد بس في نفس الوقت في البيت كله، وبيحترم زرار
   «الصوت» اللي في الشريط السفلي (لو مقفول ما بيشتغلش).

   مفاتيح الصوت نفسها من اللعبة الحية (audio/*.json) — مفيش مقطع
   واحد متولّد أو متغيّر هنا.
   ===================================================================== */

const PACK_OF = { free: 'free', fam: 'fam', obj: 'obj', info: 'info', reading: 'reading', core: 'core', cons: 'cons', sits: 'sits', env: 'env', adhan: 'adhan', arkan_a: 'arkan_a', arkan_b: 'arkan_b', quiz: 'quiz', sadaqah: 'sadaqah', shop: 'shop', door: 'door', fs: 'fs', cs: 'cs', math: 'math', games: 'games', sounds: 'sounds', acts: 'acts', ui3d: 'ui3d', ui3d_hdr: 'ui3d_hdr', ui3d_tab: 'ui3d_tab', ui3d_games: 'ui3d_games', ui3d_room1: 'ui3d_room1', ui3d_room2: 'ui3d_room2', ui3d_room3: 'ui3d_room3', ui3d_room4: 'ui3d_room4', ui3d_room5: 'ui3d_room5', ui3d_room6: 'ui3d_room6', ui3d_room7: 'ui3d_room7', ui3d_room8: 'ui3d_room8', ui3d_room9: 'ui3d_room9', ui3d_room10: 'ui3d_room10', ui3d_room11: 'ui3d_room11', ui3d_room12: 'ui3d_room12', ui3d_room13: 'ui3d_room13', ui3d_room14: 'ui3d_room14', ui3d_room15: 'ui3d_room15', ui3d_room16: 'ui3d_room16', ui3d_room17: 'ui3d_room17', sits1: 'sits1', sits2: 'sits2', sits3: 'sits3', sits4: 'sits4', sits5: 'sits5', sits6: 'sits6', sits7: 'sits7', sits8: 'sits8', sits9: 'sits9', sits10: 'sits10', sits11: 'sits11', sits12: 'sits12', sits13: 'sits13', sits14: 'sits14', sits15: 'sits15', sits16: 'sits16', sits17: 'sits17', sits18: 'sits18', sits19: 'sits19', sits20: 'sits20'};
/* مشاهد العائلة: أي مفتاح fs_/cs_ بيروح لباكه من غير ما نعدّده هنا */
/* مشاهد العيلة: كل مشهد ليه باكه — fs_f01_salad_mama_open → audio/fs_f01_salad_mama.json
   ومفاتيح cs في باك واحد audio/cs.json */
const FS_SUFFIX = /_(open|o\d+|t\d+|rk|ru|rh|rs|rr)$/;
/* حزمة اللعب الحر والهدية: free_on/find_get/gift_open/music_off … كلها في audio/free.json */
const FREE_RE = /^(free_|find_|gift_|music_)/;
/* باكات أصوات الواجهة المقسمة (ui3d_*) اتحطت فى جذر bayti-v19 جنب voice.js،
   والباقى فى audio/ — المسار بيتحدد هنا فى مكان واحد. */
const packUrl = (p) => new URL((p.indexOf('ui3d_') === 0 ? './' : './audio/') + p + '.json', import.meta.url).href;
const packOfKey = (key) => {
  if (!key) return null;
  if (key.indexOf('fs_') === 0) return 'fs_' + key.slice(3).replace(FS_SUFFIX, '');
  if (key.indexOf('cs_') === 0) return 'cs';
  if (FREE_RE.test(key)) return 'free';
  return KEYS[key];
};

/* كل مفتاح وباكه — مأخوذ من ملفات الصوت نفسها */
const KEYS = {
  fam_mother_1: 'fam', fam_father_1: 'fam', fam_sister_1: 'fam', fam_anas_1: 'fam', fam_salam: 'fam',
  /* أسماء الحاجات: كل مفتاح ليه كليب في audio/obj.json */
  obj_ball: 'obj', obj_bathtub: 'obj', obj_bed: 'obj', obj_bookshelf: 'obj', obj_chair: 'obj', obj_desk: 'obj', obj_door: 'obj', obj_dryer: 'obj', obj_fountain: 'obj', obj_fridge: 'obj', obj_fruitbowl: 'obj', obj_kitchensink: 'obj', obj_lamp: 'obj', obj_lounger: 'obj', obj_piano: 'obj', obj_pot: 'obj', obj_quranshelf: 'obj', obj_shower: 'obj', obj_sink: 'obj', obj_sofa: 'obj', obj_stove: 'obj', obj_table: 'obj', obj_terrace: 'obj', obj_toilet: 'obj', obj_tree: 'obj', obj_tv: 'obj', obj_wardrobe: 'obj', obj_washer: 'obj', obj_wudubasin: 'obj', obj_prayer: 'obj', obj_toys: 'obj', obj_blocks: 'obj', obj_swing: 'obj', obj_cup: 'obj',
  m_count: 'math', m_howmany: 'math', m_add: 'math', m_sub: 'math', m_mul: 'math',
  m_div: 'math', m_correct: 'math', m_retry: 'math',
  /* أصوات الألعاب الصغيرة: نفس مفاتيح اللعبة الحية (group house/sounds) */
  game_pairs: 'games', game_match: 'games', game_count: 'games', game_sort: 'games',
  game_place: 'games', game_bubbles: 'games',
  prog_new: 'games', mission: 'games', sticker: 'games', album: 'games', tomorrow: 'games',
  s_cat: 'sounds', s_dog: 'sounds', s_rooster: 'sounds', s_duck: 'sounds',
  s_sheep: 'sounds', s_cow: 'sounds',
  /* أفعال البيت: النتيجة والخطوة */
  act_wash_done: 'acts', act_water_done: 'acts', act_tidy_done: 'acts', act_eat_done: 'acts',
  act_wash_hint: 'acts', act_water_hint: 'acts', act_tidy_hint: 'acts', act_eat_hint: 'acts',
  sh_open: 'shop',
  sh_ok: 'shop',
  sh_no: 'shop',
  dz_knock: 'door',
  dz_hi: 'door',
  dz_ask: 'door',
  dz_reply: 'door',
  sd_01: 'sadaqah',
  sd_02: 'sadaqah',
  sd_03: 'sadaqah',
  sd_04: 'sadaqah',
  sd_05: 'sadaqah',
  sd_06: 'sadaqah',
  opt_a10: 'quiz',
  opt_a4: 'quiz',
  opt_a5: 'quiz',
  opt_a6: 'quiz',
  opt_a7: 'quiz',
  opt_a8: 'quiz',
  opt_a9: 'quiz',
  opt_ask_owner: 'quiz',
  opt_b10: 'quiz',
  opt_b4: 'quiz',
  opt_b5: 'quiz',
  opt_b6: 'quiz',
  opt_b7: 'quiz',
  opt_b8: 'quiz',
  opt_b9: 'quiz',
  opt_basket: 'quiz',
  opt_calm: 'quiz',
  opt_close_tap: 'quiz',
  opt_collect: 'quiz',
  opt_eat_now: 'quiz',
  opt_go: 'quiz',
  opt_help: 'quiz',
  opt_hide: 'quiz',
  opt_ignore: 'quiz',
  opt_keep: 'quiz',
  opt_laugh: 'quiz',
  opt_leave: 'quiz',
  opt_leave_open: 'quiz',
  opt_light_off: 'quiz',
  opt_light_on: 'quiz',
  opt_listen: 'quiz',
  opt_open_water: 'quiz',
  opt_pass: 'quiz',
  opt_prepare: 'quiz',
  opt_read_book: 'quiz',
  opt_return_sorry: 'quiz',
  opt_reuse_bag: 'quiz',
  opt_shout: 'quiz',
  opt_sorry: 'quiz',
  opt_street: 'quiz',
  opt_take_less: 'quiz',
  opt_tap: 'quiz',
  opt_tell_mama: 'quiz',
  opt_throw_food: 'quiz',
  opt_tidy: 'quiz',
  opt_trash: 'quiz',
  opt_truth: 'quiz',
  opt_wait_mama: 'quiz',
  opt_wait_turn: 'quiz',
  opt_wash: 'quiz',
  opt_water_plant: 'quiz',
  qz_env_1: 'quiz',
  qz_env_10: 'quiz',
  qz_env_11: 'quiz',
  qz_env_12: 'quiz',
  qz_env_2: 'quiz',
  qz_env_3: 'quiz',
  qz_env_4: 'quiz',
  qz_env_5: 'quiz',
  qz_env_6: 'quiz',
  qz_env_7: 'quiz',
  qz_env_8: 'quiz',
  qz_env_9: 'quiz',
  qz_health_1: 'quiz',
  qz_health_10: 'quiz',
  qz_health_2: 'quiz',
  qz_health_3: 'quiz',
  qz_health_4: 'quiz',
  qz_health_5: 'quiz',
  qz_health_6: 'quiz',
  qz_health_7: 'quiz',
  qz_health_8: 'quiz',
  qz_health_9: 'quiz',
  qz_values_1: 'quiz',
  qz_values_10: 'quiz',
  qz_values_11: 'quiz',
  qz_values_12: 'quiz',
  qz_values_2: 'quiz',
  qz_values_3: 'quiz',
  qz_values_4: 'quiz',
  qz_values_5: 'quiz',
  qz_values_6: 'quiz',
  qz_values_7: 'quiz',
  qz_values_8: 'quiz',
  qz_values_9: 'quiz',
  why_env_1: 'quiz',
  why_env_10: 'quiz',
  why_env_11: 'quiz',
  why_env_12: 'quiz',
  why_env_2: 'quiz',
  why_env_3: 'quiz',
  why_env_4: 'quiz',
  why_env_5: 'quiz',
  why_env_6: 'quiz',
  why_env_7: 'quiz',
  why_env_8: 'quiz',
  why_env_9: 'quiz',
  why_health_1: 'quiz',
  why_health_10: 'quiz',
  why_health_2: 'quiz',
  why_health_3: 'quiz',
  why_health_4: 'quiz',
  why_health_5: 'quiz',
  why_health_6: 'quiz',
  why_health_7: 'quiz',
  why_health_8: 'quiz',
  why_health_9: 'quiz',
  why_values_1: 'quiz',
  why_values_10: 'quiz',
  why_values_11: 'quiz',
  why_values_12: 'quiz',
  why_values_2: 'quiz',
  why_values_3: 'quiz',
  why_values_4: 'quiz',
  why_values_5: 'quiz',
  why_values_6: 'quiz',
  why_values_7: 'quiz',
  why_values_8: 'quiz',
  why_values_9: 'quiz',
  adhan: 'adhan',
  ar_open: 'arkan_b',
  ar_close: 'arkan_b',
  ar_voc_baba: 'arkan_b',
  ar_voc_mama: 'arkan_b',
  ar_q_more: 'arkan_a',
  ar_p1: 'arkan_a',
  ar_p2: 'arkan_a',
  ar_p3: 'arkan_a',
  ar_p4: 'arkan_a',
  ar_p5: 'arkan_a',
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
  s1_scene: 'sits1',
  s1_opt1: 'sits1',
  s1_opt2: 'sits1',
  s1_react1: 'sits1',
  s1_react2: 'sits1',
  s1_why: 'sits1',
  s2_scene: 'sits2',
  s2_opt1: 'sits2',
  s2_opt2: 'sits2',
  s2_react1: 'sits2',
  s2_react2: 'sits2',
  s2_why: 'sits2',
  s3_scene: 'sits3',
  s3_opt1: 'sits3',
  s3_opt2: 'sits3',
  s3_react1: 'sits3',
  s3_react2: 'sits3',
  s3_why: 'sits3',
  s4_scene: 'sits4',
  s4_opt1: 'sits4',
  s4_opt2: 'sits4',
  s4_react1: 'sits4',
  s4_react2: 'sits4',
  s4_why: 'sits4',
  s5_scene: 'sits5',
  s5_opt1: 'sits5',
  s5_opt2: 'sits5',
  s5_react1: 'sits5',
  s5_react2: 'sits5',
  s5_why: 'sits5',
  s6_scene: 'sits6',
  s6_opt1: 'sits6',
  s6_opt2: 'sits6',
  s6_react1: 'sits6',
  s6_react2: 'sits6',
  s6_why: 'sits6',
  s7_scene: 'sits7',
  s7_opt1: 'sits7',
  s7_opt2: 'sits7',
  s7_react1: 'sits7',
  s7_react2: 'sits7',
  s7_why: 'sits7',
  s8_scene: 'sits8',
  s8_opt1: 'sits8',
  s8_opt2: 'sits8',
  s8_react1: 'sits8',
  s8_react2: 'sits8',
  s8_why: 'sits8',
  s9_scene: 'sits9',
  s9_opt1: 'sits9',
  s9_opt2: 'sits9',
  s9_react1: 'sits9',
  s9_react2: 'sits9',
  s9_why: 'sits9',
  s10_scene: 'sits10',
  s10_opt1: 'sits10',
  s10_opt2: 'sits10',
  s10_react1: 'sits10',
  s10_react2: 'sits10',
  s10_why: 'sits10',
  s11_scene: 'sits11',
  s11_opt1: 'sits11',
  s11_opt2: 'sits11',
  s11_react1: 'sits11',
  s11_react2: 'sits11',
  s11_why: 'sits11',
  s12_scene: 'sits12',
  s12_opt1: 'sits12',
  s12_opt2: 'sits12',
  s12_react1: 'sits12',
  s12_react2: 'sits12',
  s12_why: 'sits12',
  s13_scene: 'sits13',
  s13_opt1: 'sits13',
  s13_opt2: 'sits13',
  s13_react1: 'sits13',
  s13_react2: 'sits13',
  s13_why: 'sits13',
  s14_scene: 'sits14',
  s14_opt1: 'sits14',
  s14_opt2: 'sits14',
  s14_react1: 'sits14',
  s14_react2: 'sits14',
  s14_why: 'sits14',
  s15_scene: 'sits15',
  s15_opt1: 'sits15',
  s15_opt2: 'sits15',
  s15_react1: 'sits15',
  s15_react2: 'sits15',
  s15_why: 'sits15',
  s16_scene: 'sits16',
  s16_opt1: 'sits16',
  s16_opt2: 'sits16',
  s16_react1: 'sits16',
  s16_react2: 'sits16',
  s16_why: 'sits16',
  s17_scene: 'sits17',
  s17_opt1: 'sits17',
  s17_opt2: 'sits17',
  s17_react1: 'sits17',
  s17_react2: 'sits17',
  s17_why: 'sits17',
  s18_scene: 'sits18',
  s18_opt1: 'sits18',
  s18_opt2: 'sits18',
  s18_react1: 'sits18',
  s18_react2: 'sits18',
  s18_why: 'sits18',
  s19_scene: 'sits19',
  s19_opt1: 'sits19',
  s19_opt2: 'sits19',
  s19_react1: 'sits19',
  s19_react2: 'sits19',
  s19_why: 'sits19',
  s20_scene: 'sits20',
  s20_opt1: 'sits20',
  s20_opt2: 'sits20',
  s20_react1: 'sits20',
  s20_react2: 'sits20',
  s20_why: 'sits20',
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

  /* أصوات الواجهة 3D: أسماء الأوض والأزرار والألعاب والصلوات */
  room_dining: 'ui3d_room9',
  room_laundry: 'ui3d_room4',
  room_stairs: 'ui3d_room13',
  room_balcony: 'ui3d_room3',
  room_parents: 'ui3d_room15',
  room_parentsBalcony: 'ui3d_room6',
  room_bath: 'ui3d_room15',
  room_bath2: 'ui3d_room9',
  room_office: 'ui3d_room16',
  room_guest: 'ui3d_room14',
  room_guestRoom: 'ui3d_room14',
  room_playRoom: 'ui3d_room12',
  room_terrace: 'ui3d_room7',
  room_roof: 'ui3d_room13',
  room_pool: 'ui3d_room2',
  room_mosque: 'ui3d_room10',
  room_school: 'ui3d_room5',
  room_park: 'ui3d_room11',
  room_market: 'ui3d_room12',
  room_farm: 'ui3d_room10',
  room_beach: 'ui3d_room8',
  room_hospital: 'ui3d_room11',
  room_airport: 'ui3d_room1',
  room_outside: 'ui3d_room16',
  room_living: 'ui3d_room17',
  room_kitchen: 'ui3d_room17',
  room_bedroom: 'ui3d_room16',
  room_prayer: 'ui3d_room17',
  hdr_rooms: 'ui3d_hdr',
  hdr_shop: 'ui3d_hdr',
  hdr_prayer: 'ui3d_hdr',
  hdr_stories: 'ui3d_hdr',
  hdr_games: 'ui3d_hdr',
  hdr_more: 'ui3d_hdr',
  gname_01: 'ui3d_games',
  gname_02: 'ui3d_games',
  gname_03: 'ui3d_games',
  gname_04: 'ui3d_games',
  gname_05: 'ui3d_games',
  gname_06: 'ui3d_games',
  gname_07: 'ui3d_games',
  gname_08: 'ui3d_games',
  gname_09: 'ui3d_games',
  gname_10: 'ui3d_games',
  tab_prayer: 'ui3d_tab',
  tab_wudu: 'ui3d_tab',
  tab_quran: 'ui3d_tab',
  tab_islam: 'ui3d_tab',
  tab_arkan: 'ui3d_tab',
  mq_title: 'ui3d_hdr',
};

const packs = new Map();       // باك → { مفتاح: dataURL }
let el = null;                 // عنصر الصوت الوحيد
let curKey = null;
let seq = 0;                  // حارس ضد دوسة ورا دوسة: آخر طلب هو اللي يكسب
const subs = new Set();

const isMuted = () => {
  const b = (typeof document !== 'undefined') && document.querySelector('[data-act="sound"]');
  return !!(b && /مقفول/.test(b.textContent || ''));
};
const notify = () => subs.forEach((f) => { try { f(curKey); } catch (e) {} });

export function hasVoice(key) { return !!(key && (KEYS[key] || FREE_RE.test(key) || key.indexOf('fs_') === 0 || key.indexOf('cs_') === 0)); }
/* هل الباك موجود على السيرفر؟ (عشان ما نعرضش زرار صوت فاضي) */
const packOk = new Map();
export async function packAvailable(pack) {
  if (packOk.has(pack)) return packOk.get(pack);
  try {
    const res = await fetch(packUrl(pack), { method: 'GET' });
    const ok = res.ok; packOk.set(pack, ok); return ok;
  } catch (e) { packOk.set(pack, false); return false; }
}
/* تحميل باك فى الخلفية قبل ما يحتاجه الطفل (نفس المخزن، فمش بيتحمّل مرتين) */
const warming = new Set();
export async function warmPack(pack) {
  const p = PACK_OF[pack] || pack;
  if (!p || packs.has(p) || warming.has(p)) return false;
  warming.add(p);
  try {
    const res = await fetch(packUrl(p));
    if (!res.ok) return false;
    packs.set(p, await res.json());
    return true;
  } catch (e) { return false; }
}
export function currentKey() { return curKey; }
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }

export function stopVoice() {
  seq++;
  if (el) { try { el.pause(); } catch (e) {} try { el.remove(); } catch (e) {} }
  el = null;
  if (curKey) { curKey = null; notify(); }
}

async function load(key) {
  const pk = packOfKey(key);
  const pack = PACK_OF[pk] || pk;
  if (!pack) throw new Error('no pack');
  let data = packs.get(pack);
  if (!data) {
    const url = packUrl(pack);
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
  const my = ++seq;
  let src;
  try { src = await load(key); } catch (e) { return false; }   // الباك لسه مش موجود: ما نكسرش الشيت
  if (my !== seq) return false;                                // اتطلب مقطع تاني وهو بيتحمّل
  const a = new Audio();
  a.src = src;
  a.preload = 'auto';
  a.setAttribute('data-bayti-voice', key);
  a.style.display = 'none';
  document.body.appendChild(a);      // عشان زرار الكتم العام يلاقيه
  a.onended = () => { if (el === a) { try { a.remove(); } catch (e) {} el = null; curKey = null; notify(); } };
  a.onerror = () => { if (el === a) { try { a.remove(); } catch (e) {} el = null; curKey = null; notify(); } };
  try { await a.play(); } catch (e) { try { a.remove(); } catch (e2) {} return false; }
  if (my !== seq) { try { a.pause(); a.remove(); } catch (e) {} return false; }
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

/* فهرس الصوت: ملف صغير (audio/voiceindex.json) فيه كل المفاتيح اللي لها صوت.
   بيتجاب مرة واحدة بس — وقت أول فتح لشيت الحكايات، مش وقت فتح اللعبة. */
let vIndex = null;
export async function voiceIndex() {
  if (vIndex) return vIndex;
  try {
    const res = await fetch(new URL('./audio/voiceindex.json', import.meta.url).href);
    if (!res.ok) { vIndex = new Set(); return vIndex; }
    const data = await res.json();
    const arr = Array.isArray(data) ? data : (data && (data.keys || data.voice)) || [];
    vIndex = new Set(arr);
    return vIndex;
  } catch (e) { vIndex = new Set(); return vIndex; }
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
