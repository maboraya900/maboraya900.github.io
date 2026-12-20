/* =====================================================================
   prayerTimes.js — مواقيت الصلاة الخمسة بدون إنترنت
   ---------------------------------------------------------------------
   حساب فلكي محلي (نفس معادلات PrayTimes) بلا أي طلب شبكة، عشان يشتغل
   وهو أوفلاين. الطريقة: الهيئة المصرية العامة للمساحة
   (الفجر ١٩.٥° — العشاء ١٧.٥° — العصر قياسي).

   كل الدوال بترجّع كائنات Date بالتوقيت المحلي للجهاز، فالتوقيت
   الصيفي والشتوي بيتحلّوا لوحدهم من غير أي جدول.
   ===================================================================== */

const DEG = Math.PI / 180;
const sin = (d) => Math.sin(d * DEG);
const cos = (d) => Math.cos(d * DEG);
const tan = (d) => Math.tan(d * DEG);
const asin = (x) => Math.asin(x) / DEG;
const acos = (x) => Math.acos(x) / DEG;
const atan2 = (y, x) => Math.atan2(y, x) / DEG;
const arccot = (x) => atan2(1, x);
const fixAngle = (a) => ((a % 360) + 360) % 360;
const fixHour = (h) => ((h % 24) + 24) % 24;

export const CITIES = [
  { id: 'sohag', name: 'سوهاج', lat: 26.5591, lng: 31.6948 },
  { id: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
  { id: 'alex', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
  { id: 'asyut', name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
  { id: 'luxor', name: 'الأقصر', lat: 25.6872, lng: 32.6396 },
  { id: 'tanta', name: 'طنطا', lat: 30.7865, lng: 31.0004 },
];

/* الهيئة المصرية العامة للمساحة */
export const METHOD = { fajr: 19.5, isha: 17.5, asr: 1, elv: 0, dhuhrMinutes: 1 };

export const PRAYERS = [
  { id: 'fajr', name: 'الفجر', icon: '🌙' },
  { id: 'sunrise', name: 'الشروق', icon: '🌅' },
  { id: 'dhuhr', name: 'الظهر', icon: '☀️' },
  { id: 'asr', name: 'العصر', icon: '🌤️' },
  { id: 'maghrib', name: 'المغرب', icon: '🌇' },
  { id: 'isha', name: 'العشاء', icon: '🌙' },
];

/* الأذان للصلوات الخمس بس (مش الشروق) */
export const ADHAN_AT = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = fixHour(atan2(cos(e) * sin(L), cos(L)) / 15);
  const eqt = q / 15 - RA;
  const decl = asin(sin(e) * sin(L));
  return { decl, eqt };
}

/* كل الحساب بالساعات UTC لليوم الميلادي المعطى */
function rawTimes(date, lat, lng, p) {
  const y = date.getUTCFullYear(), m = date.getUTCMonth() + 1, d = date.getUTCDate();
  const jDate = julian(y, m, d) - lng / (15 * 24);

  const midDay = (t) => fixHour(12 - sunPos(jDate + t).eqt);

  const angleTime = (angle, t, ccw) => {
    const decl = sunPos(jDate + t).decl;
    const noon = midDay(t);
    const c = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
    if (c > 1 || c < -1) return NaN;         // مناطق القطب: اليوم كله ليل أو نهار
    const dt = (1 / 15) * acos(c);
    return noon + (ccw ? -dt : dt);
  };

  const asrTime = (factor, t) => {
    const decl = sunPos(jDate + t).decl;
    const angle = -arccot(factor + tan(Math.abs(lat - decl)));
    return angleTime(angle, t, false);
  };

  const riseSet = 0.833 + 0.0347 * Math.sqrt(p.elv || 0);

  let fajr = angleTime(p.fajr, 5 / 24, true);
  let sunrise = angleTime(riseSet, 6 / 24, true);
  let dhuhr = midDay(12 / 24) + (p.dhuhrMinutes || 0) / 60;
  let asr = asrTime(p.asr, 13 / 24);
  let sunset = angleTime(riseSet, 18 / 24, false);
  let maghrib = sunset;
  let isha = angleTime(p.isha, 18 / 24, false);

  // تحويل من الظهر الشمسي لـUTC: نطرح خط الطول
  const shift = lng / 15;
  const toUTC = (h) => fixHour(h - shift);
  return {
    fajr: toUTC(fajr), sunrise: toUTC(sunrise), dhuhr: toUTC(dhuhr),
    asr: toUTC(asr), maghrib: toUTC(maghrib), isha: toUTC(isha), sunset: toUTC(sunset),
  };
}

function toDate(date, hoursUTC) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setTime(d.getTime() + Math.round(hoursUTC * 3600 * 1000));
  return d;
}

/* مواقيت يوم معيّن (كائنات Date بالتوقيت المحلي) */
export function timesFor(date, city, method = METHOD) {
  const r = rawTimes(date, city.lat, city.lng, method);
  const out = {};
  for (const k of Object.keys(r)) out[k] = Number.isNaN(r[k]) ? null : toDate(date, r[k]);
  return out;
}

/* الصلاة الجاية من دلوقتي — لو فاضل على الفجر بتاع بكرة يرجّعه */
export function nextPrayer(now, city, method = METHOD) {
  const today = timesFor(now, city, method);
  for (const p of PRAYERS) {
    const at = today[p.id];
    if (at && at.getTime() > now.getTime() + 1000) {
      return { id: p.id, name: p.name, icon: p.icon, at, today: true };
    }
  }
  const tomorrow = new Date(now.getTime() + 86400000);
  const t = timesFor(tomorrow, city, method);
  return { id: 'fajr', name: 'الفجر', icon: '🌙', at: t.fajr, today: false };
}

/* ٥:١٢ ص */
export function formatTime(d) {
  if (!d) return '—';
  let h = d.getHours();
  const m = d.getMinutes();
  const pm = h >= 12;
  h = h % 12; if (h === 0) h = 12;
  return h + ':' + String(m).padStart(2, '0') + ' ' + (pm ? 'م' : 'ص');
}

/* «باقي ٢ ساعة و١٠ دقايق» */
export function untilText(ms) {
  if (ms < 0) ms = 0;
  const total = Math.round(ms / 60000);
  const h = Math.floor(total / 60), m = total % 60;
  if (h <= 0) return 'باقي ' + m + ' دقيقة';
  if (m === 0) return 'باقي ' + h + ' ساعة';
  return 'باقي ' + h + ' ساعة و' + m + ' دقيقة';
}
