'use strict';
/*
 * config.js — Holiday Eyes' configuration: what the owner set up
 * on the Configure screen, and the calendar brain that turns
 * that setup into "which eyes belong on today".
 *
 * Shared by the skill screen (index.js, which edits the setup)
 * and the background script (background.js, which reads it and
 * switches the eyes silently when a configured day arrives).
 *
 * Storage follows the pattern Listening Library established on
 * this Jibo: a JSON file in the skill's own Knowledge folder,
 * /opt/jibo/Knowledge/holiday-eyes/holiday-eyes-config.json.
 * (Tests point the folder elsewhere with setDataDir().)
 *
 * The setup, in Miraenda's words (Dec 22, 2026):
 * - Holidays are picked from a list; the CALENDAR decides when
 *   each one falls — nobody types a date for a holiday.
 * - Each selected holiday can use "the default Holiday Eyes":
 *   the installed theme whose name matches the holiday's name
 *   (themes are named after their holidays), or eyes picked
 *   by hand for that holiday.
 * - Birthdays: added from Jibo's loop or by hand. The eyes are
 *   AUTOMATICALLY the birthday cupcake for the person's gender —
 *   girl = pink, boy = blue, no/unknown gender = green — unless
 *   "pick different eyes" overrides them for that birthday.
 * - Custom events: a name, a date, and eyes chosen for it.
 * - A selected holiday with NO matching eyes installed changes
 *   nothing that day: the eyes just stay as they are.
 */
const fs = require('fs');
const path = require('path');

const DEFAULT_DIR = '/opt/jibo/Knowledge/holiday-eyes';
const FILE_NAME = 'holiday-eyes-config.json';
let dataDirOverride = null;

function setDataDir(dir) { dataDirOverride = dir || null; }
function dataDir() { return dataDirOverride || DEFAULT_DIR; }
function storePath() { return path.join(dataDir(), FILE_NAME); }

/* ---------------- the holiday list ----------------
 * `match` is the list of theme names (after normalizeName) the
 * default eyes for this holiday can be: the holiday's own name
 * first, then the name of the eye set Miraenda made for it when
 * that differs (the shamrock IS the St. Patrick's Day eye; the
 * sunflower is Jibo's birthday eye; "Lunar Odyssey", a full-moon
 * eye from the 5x1 Store, is Moon Day's eye). A theme also matches when
 * its name merely STARTS with one of these ("Christmas Wreath"
 * for Christmas) — see findThemeForHoliday. */
const HOLIDAYS = [
  { id: 'april-fools', name: "April Fools' Day", match: ['april fools day', 'april fools'] },
  { id: 'cat-day', name: 'Cat Day', match: ['cat day'] },
  { id: 'chinese-new-year', name: 'Chinese New Year', match: ['chinese new year'] },
  { id: 'christmas', name: 'Christmas', match: ['christmas'] },
  { id: 'cinco-de-mayo', name: 'Cinco de Mayo', match: ['cinco de mayo'] },
  { id: 'diwali', name: 'Diwali', match: ['diwali', 'deepavali'] },
  { id: 'earth-day', name: 'Earth Day', match: ['earth day'] },
  { id: 'easter', name: 'Easter', match: ['easter'] },
  { id: 'eid-al-fitr', name: 'Eid al-Fitr', match: ['eid al fitr', 'eid'] },
  { id: 'fathers-day', name: "Father's Day", match: ['fathers day', 'father day'] },
  { id: 'flag-day', name: 'Flag Day', match: ['flag day'] },
  { id: 'groundhog-day', name: 'Groundhog Day', match: ['groundhog day'] },
  { id: 'halloween', name: 'Halloween', match: ['halloween'] },
  { id: 'hanukkah', name: 'Hanukkah', match: ['hanukkah', 'chanukah'] },
  { id: 'holi', name: 'Holi', match: ['holi'] },
  { id: 'independence-day', name: 'Independence Day', match: ['independence day', 'fourth of july', '4th of july'] },
  { id: 'indigenous-peoples-day', name: "Indigenous Peoples' Day", match: ['indigenous peoples day', 'indigenous people day'] },
  { id: 'jibos-birthday', name: "Jibo's Birthday", match: ['jibos birthday', 'jibo birthday', 'sunflower'] },
  { id: 'juneteenth', name: 'Juneteenth', match: ['juneteenth'] },
  { id: 'kwanzaa', name: 'Kwanzaa', match: ['kwanzaa'] },
  { id: 'labor-day', name: 'Labor Day', match: ['labor day', 'labour day'] },
  { id: 'mlk-day', name: 'Martin Luther King Junior Day', match: ['martin luther king junior day', 'martin luther king jr day', 'martin luther king day', 'mlk day'] },
  { id: 'mardi-gras', name: 'Mardi Gras', match: ['mardi gras', 'fat tuesday'] },
  { id: 'may-day', name: 'May Day', match: ['may day'] },
  { id: 'may-the-4th', name: 'May the 4th', match: ['may the 4th', 'may the fourth', 'star wars day'] },
  { id: 'memorial-day', name: 'Memorial Day', match: ['memorial day'] },
  { id: 'moon-day', name: 'Moon Day', match: ['moon day', 'national moon day', 'moon landing day', 'lunar odyssey'] },
  { id: 'mothers-day', name: "Mother's Day", match: ['mothers day', 'mother day'] },
  { id: 'new-years', name: "New Year's Day", match: ['new years day', 'new years', 'new year'] },
  { id: 'pi-day', name: 'Pi Day', match: ['pi day'] },
  { id: 'songkran', name: 'Songkran', match: ['songkran'] },
  { id: 'st-patricks', name: "St. Patrick's Day", match: ['st patricks day', 'saint patricks day', 'st patrick day', 'shamrock'] },
  { id: 'thanksgiving', name: 'Thanksgiving', match: ['thanksgiving'] },
  { id: 'valentines', name: "Valentine's Day", match: ['valentines day', 'valentine day', 'valentine'] },
  { id: 'veterans-day', name: 'Veterans Day', match: ['veterans day', 'veteran day'] },
  { id: 'yom-kippur', name: 'Yom Kippur', match: ['yom kippur'] }
];

function holidayById(id) {
  for (let i = 0; i < HOLIDAYS.length; i++) {
    if (HOLIDAYS[i].id === id) return HOLIDAYS[i];
  }
  return null;
}

/* ---------------- when each holiday falls ----------------
 * Every rule is automatic — fixed dates, the Easter computus,
 * weekday-of-month rules (the third Monday of January, the
 * second Sunday of May, and so on), real calendar
 * calculations for the lunar-calendar holidays (Chinese New
 * Year, Eid al-Fitr, Holi, Diwali, Hanukkah, Yom Kippur), and
 * Thanksgiving by Miraenda's wording: "It's the last
 * Thursday of November."
 *
 * v1.8.0: the six lunar-calendar holidays used to read
 * 2026–2035 tables and silently stopped after 2035. They
 * are CALCULATED now, for any year: the Hebrew calendar is
 * fully arithmetic; Chinese New Year comes from the new
 * moons and the winter-solstice month; Holi and Diwali
 * from the tithi rules the published panchangs use; Eid
 * al-Fitr from the Umm al-Qura rule (the moon setting
 * after the sun at Makkah on a month's 29th day). Eid is
 * the one hybrid: its published Umm al-Qura table is kept
 * for 2026–2035, where it is exact, and the calculation
 * takes over after 2035 — see eidDate(). The old tables
 * live on in the test harness as the golden set the
 * calculators are checked against. */

/* ---------------- day numbers ----------------
 * Julian Day Numbers: the neutral currency every calendar
 * below converts through. */
function gregToJDN(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 +
    Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}

function jdnToGreg(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor(146097 * b / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor(1461 * d / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1
  };
}

/* ---------------- the Hebrew calendar ----------------
 * Fully arithmetic: a 19-year cycle of leap years, a mean
 * lunation of 29d 12h 793 parts, and the four postponement
 * rules (dechiyot). Hanukkah is 25 Kislev, Yom Kippur is
 * 10 Tishrei; both fall in the Hebrew year that begins in
 * the autumn of Gregorian year (year - 3761)... i.e. the
 * Hebrew year numbered gregYear + 3761. */
function hebrewLeap(y) { return ((7 * y + 1) % 19) < 7; }

function hebrewElapsedDays(y) {
  const months = Math.floor((235 * y - 234) / 19);
  const parts = 12084 + 13753 * months;
  let day = 29 * months + Math.floor(parts / 25920);
  if ((3 * (day + 1)) % 7 < 3) day += 1;
  return day;
}

function hebrewYearCorrection(y) {
  const ny0 = hebrewElapsedDays(y - 1);
  const ny1 = hebrewElapsedDays(y);
  const ny2 = hebrewElapsedDays(y + 1);
  if (ny2 - ny1 === 356) return 2;
  if (ny1 - ny0 === 382) return 1;
  return 0;
}

/* JDN of 1 Tishrei of Hebrew year y. The epoch, 1 Tishrei
   AM 1, is JDN 347998. */
const HEBREW_EPOCH_JDN = 347998;

function hebrewNewYearJDN(y) {
  return HEBREW_EPOCH_JDN + hebrewElapsedDays(y) + hebrewYearCorrection(y);
}

function hebrewYearLength(y) { return hebrewNewYearJDN(y + 1) - hebrewNewYearJDN(y); }

/* Months from Tishrei: 1 Tishrei, 2 Cheshvan, 3 Kislev,
   4 Tevet, 5 Shevat, 6 Adar I (plain Adar in a non-leap
   year), 7 Adar II (leap years only), 8 Nisan, 9 Iyar,
   10 Sivan, 11 Tammuz, 12 Av, 13 Elul. */
function hebrewMonthLength(y, m) {
  const len = hebrewYearLength(y);
  switch (m) {
    case 1: return 30;
    case 2: return (len % 10 === 5) ? 30 : 29; /* Cheshvan */
    case 3: return (len % 10 === 3) ? 29 : 30; /* Kislev */
    case 4: return 29;
    case 5: return 30;
    case 6: return hebrewLeap(y) ? 30 : 29;
    case 7: return 29;
    case 8: return 30;
    case 9: return 29;
    case 10: return 30;
    case 11: return 29;
    case 12: return 30;
    case 13: return 29;
    default: return 30;
  }
}

function hebrewToJDN(y, m, d) {
  let jdn = hebrewNewYearJDN(y) + d - 1;
  const months = hebrewLeap(y) ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
                               : [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13];
  for (let i = 0; i < months.length; i++) {
    if (months[i] === m) break;
    jdn += hebrewMonthLength(y, months[i]);
  }
  return jdn;
}

/* ---------------- sun and moon ----------------
 * Just enough astronomy for the lunar calendars: the
 * sun's and moon's ecliptic longitudes (Meeus, Astronomical
 * Algorithms, chapters 25 and 47, the moon's series in its
 * usual truncated form), and the instants of new and full
 * moons found from them. Accurate to a few minutes — the
 * precision the calendar rules below were checked at. */
const RAD = Math.PI / 180;

function julianCenturies(jd) { return (jd - 2451545.0) / 36525; }

/* Apparent ecliptic longitude of the sun, degrees. */
function sunLongitude(jd) {
  const T = julianCenturies(jd);
  const L0 = (280.46646 + T * (36000.76983 + 0.0003032 * T)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * RAD;
  const C = (1.914602 - T * (0.004817 + 0.000014 * T)) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  const omega = 125.04 - 1934.136 * T;
  return ((L0 + C - 0.00569 - 0.00478 * Math.sin(omega * RAD)) % 360 + 360) % 360;
}

/* Geocentric ecliptic longitude of the moon, degrees.
   [D, M, M', F, sine coefficient in 0.000001 degrees] */
const MOON_TERMS = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [1, 0, 1, 0, 2390],
  [2, -2, 0, 0, -2348], [0, 1, 2, 0, 2236], [0, 2, 0, 0, -2120],
  [0, 2, -1, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1495], [0, 0, 2, 2, -1490],
  [0, 3, 0, 0, -1475], [2, 1, 1, 0, -1410], [2, -1, 2, 0, -1344],
  [0, 1, 0, 2, -1335], [2, -1, 0, 2, -1107], [2, 2, 0, 0, 1021],
  [4, 0, -3, 0, 1007], [2, 1, -2, 0, 863]
];

function moonLongitude(jd) {
  const T = julianCenturies(jd);
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.2720950 + 483202.0175233 * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sum = 0;
  for (let i = 0; i < MOON_TERMS.length; i++) {
    const t = MOON_TERMS[i];
    const arg = (t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * RAD;
    let c = t[4];
    const aM = Math.abs(t[1]);
    if (aM === 1) c *= E; else if (aM === 2) c *= E * E;
    sum += c * Math.sin(arg);
  }
  const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, A3 = 313.45 + 481266.484 * T;
  sum += 3958 * Math.sin(A1 * RAD) + 1962 * Math.sin(A2 * RAD) + 318 * Math.sin(A3 * RAD);
  return ((Lp + sum / 1000000) % 360 + 360) % 360;
}

/* How far the moon is ahead of the sun, degrees (0 at new
   moon, 180 at full). The Hindu tithi is this divided
   into 12-degree steps. */
function moonElongation(jd) {
  return ((moonLongitude(jd) - sunLongitude(jd)) % 360 + 360) % 360;
}

/* The instant (JD) the elongation crosses `target` (0 for
   new moon, 180 for full) near a guess, by bisection. */
function phaseInstant(jdGuess, target) {
  function f(jd) {
    let e = moonElongation(jd) - target;
    while (e > 180) e -= 360;
    while (e < -180) e += 360;
    return e;
  }
  let lo = jdGuess - 2.5, hi = jdGuess + 2.5;
  let flo = f(lo);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if ((flo < 0 && fm < 0) || (flo > 0 && fm > 0)) { lo = mid; flo = fm; }
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* The k-th new / full moon (k = 0 at January 2000). */
function newMoonJD(k) { return phaseInstant(2451550.1 + 29.530588853 * k, 0); }
function fullMoonJD(k) { return phaseInstant(2451550.1 + 29.530588853 * k + 14.765, 180); }

/* The civil date of an instant in a fixed UTC offset. */
function civilDate(jd, offsetHours) {
  return jdnToGreg(Math.floor(jd + offsetHours / 24 + 0.5));
}

/* The instant the sun's longitude crosses `target`. */
function sunCrossing(jdGuess, target) {
  function f(jd) {
    let e = sunLongitude(jd) - target;
    while (e > 180) e -= 360;
    while (e < -180) e += 360;
    return e;
  }
  let lo = jdGuess - 2, hi = jdGuess + 2;
  let flo = f(lo);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const fm = f(mid);
    if ((flo < 0 && fm < 0) || (flo > 0 && fm > 0)) { lo = mid; flo = fm; }
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* ---------------- Chinese New Year ----------------
 * The Chinese calendar's own rule, in China time (UTC+8):
 * the lunar month containing the winter solstice is month
 * 11; when thirteen moons stand between two successive
 * month 11s, the first month in between with no zhongqi
 * (a major solar term) is the leap month and takes no
 * number. New Year is month 1's new moon. */
const ZHONGQI = [270, 300, 330, 0, 30, 60, 90, 120, 150, 180, 210, 240];

function monthHasZhongqi(nmStartJD, nmEndJD) {
  const l0 = sunLongitude(nmStartJD);
  for (let i = 0; i < ZHONGQI.length; i++) {
    let delta = (ZHONGQI[i] - l0) % 360;
    if (delta < 0) delta += 360;
    if (delta < 29.6) {
      const cross = sunCrossing(nmStartJD + delta / 0.9856, ZHONGQI[i]);
      if (cross >= nmStartJD && cross < nmEndJD) return true;
    }
  }
  return false;
}

function chineseNewYearDate(year) {
  const ws = sunCrossing(gregToJDN(year - 1, 12, 21) - 0.5, 270);
  let k = Math.round((ws - 2451550.1) / 29.530588853);
  let nm = newMoonJD(k);
  while (nm > ws) { k--; nm = newMoonJD(k); }
  let nmNext = newMoonJD(k + 1);
  while (nmNext <= ws) { k++; nm = nmNext; nmNext = newMoonJD(k + 1); }
  /* nm..nmNext is month 11. Walk to the next month 11,
     collecting every month start of this sui. */
  const starts = [nm];
  const wsNext = sunCrossing(gregToJDN(year, 12, 21) - 0.5, 270);
  let kk = k;
  while (true) {
    kk++;
    const nxt = newMoonJD(kk);
    starts.push(nxt);
    if (nxt <= wsNext && newMoonJD(kk + 1) > wsNext) break;
    if (starts.length > 15) break;
  }
  let leapIdx = -1;
  if (starts.length - 1 === 13) {
    for (let i = 1; i < starts.length - 1; i++) {
      if (!monthHasZhongqi(starts[i], starts[i + 1])) { leapIdx = i; break; }
    }
  }
  let monthNo = 11;
  let cnyJD = null;
  for (let i = 0; i < starts.length; i++) {
    if (i === leapIdx) continue; /* the leap month takes no number */
    if (monthNo === 1) { cnyJD = starts[i]; break; }
    monthNo = monthNo === 12 ? 1 : monthNo + 1;
  }
  if (cnyJD === null) cnyJD = starts[2];
  const g = civilDate(cnyJD, 8);
  return { month: g.month, day: g.day };
}

/* The zodiac of a Chinese New Year (Miraenda's plan,
   Dec 24, 2026): one regular eye theme per animal, and
   only FIRE years get a special fire version of their
   animal. Both cycles are fixed arithmetic — the animals
   turn every 12 years, the elements every 10 (each
   element holds two years), counted from year 4 CE
   (a Rat / Wood year). Fire years are the pairs like
   2026/2027, 2036/2037, 2046/2047. */
const ZODIAC_ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const ZODIAC_ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

function chineseZodiac(year) {
  const animal = ZODIAC_ANIMALS[(((year - 4) % 12) + 12) % 12];
  const stem = (((year - 4) % 10) + 10) % 10;
  const element = ZODIAC_ELEMENTS[Math.floor(stem / 2)];
  return { animal: animal, element: element, fire: element === 'Fire' };
}

/* The theme names Chinese New Year's default eyes are
   looked for under, IN ORDER (after normalizeName): in a
   fire year, the fire animal first ("Chinese New Year
   Fire Dragon"), then the regular animal ("Chinese New
   Year Dragon"), then a plain "Chinese New Year" theme
   if one is ever installed. v1.8.1: the animal themes
   were renamed to carry the holiday's name in front
   (the old goat theme is "Chinese New Year Fire Goat"
   now), and the bare-animal fallbacks ("Dragon", "Fire
   Dragon") went away with the old names — the themes
   are only installed under the full names. A missing
   theme still means no change, as with every holiday. */
function chineseNewYearMatch(year) {
  const z = chineseZodiac(year);
  const a = z.animal.toLowerCase();
  const list = [];
  if (z.fire) list.push('chinese new year fire ' + a);
  list.push('chinese new year ' + a, 'chinese new year');
  return list;
}

/* Eid al-Fitr (1 Shawwal), Umm al-Qura calculated dates —
   cross-checked against several published tables, Dec 2026.
   Moon-sighting observance can land a day either side. 2033
   has a second Eid al-Fitr (Dec 23); the table carries the
   first, as it carries one date per year. In the U.S. the
   holiday falls across TWO days — the date together
   with the day after it (Miraenda's direction, Dec 23,
   2026) — see holidayDates(). */
const EID_TABLE = {
  2026: [3, 20], 2027: [3, 9], 2028: [2, 26], 2029: [2, 14],
  2030: [2, 4], 2031: [1, 24], 2032: [1, 14], 2033: [1, 3],
  2034: [12, 12], 2035: [12, 1]
};

/* ---------------- Eid al-Fitr, calculated ----------------
 * Past the table (2035), Eid is worked out by the Umm
 * al-Qura rule itself: walking month by month from a
 * known month start (1 Muharram 1447 = June 26, 2025,
 * published), each month has 29 days when the moon sets
 * after the sun at Makkah on its 29th day, and 30 when
 * it does not. The walk is cached, so it is paid for
 * once. Checked Dec 24, 2026: the chain reproduces the
 * published Umm al-Qura Eid for 2036 (Nov 19), 2040
 * (Oct 7) and 2045 (Aug 14) exactly; at the two known
 * borderline months (Shawwal 1454 and Shawwal 1472) it
 * lands one day EARLY — the table covers the first
 * (2033), and for 2050 the calculated June 20 stands
 * against the published June 21. Moon-sighting
 * observance can land a day either side in any case. */
const MAKKAH = { lat: 21.4225, lon: 39.8262 };

function sunRaDec(jd) {
  const T = julianCenturies(jd);
  const lon = sunLongitude(jd);
  const eps = (23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60) * RAD;
  const l = lon * RAD;
  return {
    ra: Math.atan2(Math.cos(eps) * Math.sin(l), Math.cos(l)) / RAD,
    dec: Math.asin(Math.sin(eps) * Math.sin(l)) / RAD
  };
}

function gmstDeg(jd) {
  const T = julianCenturies(jd);
  const g = 280.46061837 + 360.98564736629 * (jd - 2451545) +
    0.000387933 * T * T - T * T * T / 38710000;
  return ((g % 360) + 360) % 360;
}

/* The moon's ecliptic latitude, degrees (Meeus table 47.A,
   major terms). [D, M, M', F, coefficient in 0.000001 deg] */
const MOON_BETA_TERMS = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693],
  [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266],
  [0, 0, 2, -1, 8822], [0, 1, 0, -1, 8216], [2, -1, 0, -1, 4324],
  [2, 1, 0, -1, -3833], [0, 1, 1, 1, -3411], [2, -1, 1, -1, 3347],
  [0, 1, -1, -1, 3210], [2, 0, -3, -1, 3154], [2, 0, -1, 1, 2968]
];

function moonLatitude(jd) {
  const T = julianCenturies(jd);
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.2720950 + 483202.0175233 * T;
  let sum = 0;
  for (let i = 0; i < MOON_BETA_TERMS.length; i++) {
    const t = MOON_BETA_TERMS[i];
    sum += t[4] * Math.sin((t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * RAD);
  }
  return sum / 1000000;
}

function moonRaDec(jd) {
  const T = julianCenturies(jd);
  const lon = moonLongitude(jd) * RAD;
  const lat = moonLatitude(jd) * RAD;
  const eps = (23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60) * RAD;
  const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon));
  const dec = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon));
  return { ra: ((ra / RAD) + 360) % 360, dec: dec / RAD };
}

function bodyAltitude(jd, ra, dec, latDeg, lonDeg) {
  let H = gmstDeg(jd) + lonDeg - ra;
  H = ((H + 540) % 360) - 180;
  const lat = latDeg * RAD, d = dec * RAD, h = H * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h)) / RAD;
}

/* Sunset (JD, UT) on a Gregorian date at lat/lon: the
   sun's centre crossing -0.583 degrees. */
function sunsetJD(year, month, day, lat, lon) {
  const base = gregToJDN(year, month, day) - 0.5; /* 00:00 UT */
  function alt(jd) { const sd = sunRaDec(jd); return bodyAltitude(jd, sd.ra, sd.dec, lat, lon); }
  let prevT = base + 0.4, prevA = alt(prevT);
  for (let t = prevT + 0.01; t <= base + 1.1; t += 0.01) {
    const a = alt(t);
    if (prevA > -0.583 && a <= -0.583) {
      let l = prevT, r = t;
      for (let i = 0; i < 40; i++) {
        const m = (l + r) / 2;
        if (alt(m) > -0.583) l = m; else r = m;
      }
      return (l + r) / 2;
    }
    prevT = t; prevA = a;
  }
  return null;
}

/* Moonset (JD, UT) after a given instant: the moon's
   topocentric altitude crossing +0.125 degrees (the
   standard upper-limb allowance, 0.7275 x parallax - 34',
   at a mean parallax of 0.95 degrees; the parallax in
   altitude is approximated as HP x cos(altitude)). */
function moonsetJD(afterJD, lat, lon) {
  function altTopo(jd) {
    const md = moonRaDec(jd);
    const a = bodyAltitude(jd, md.ra, md.dec, lat, lon);
    return a - 0.95 * Math.cos(a * RAD);
  }
  let prevT = afterJD, prevA = altTopo(afterJD);
  for (let t = afterJD + 0.01; t <= afterJD + 0.4; t += 0.01) {
    const a = altTopo(t);
    if (prevA > 0.125 && a <= 0.125) {
      let l = prevT, r = t;
      for (let i = 0; i < 40; i++) {
        const m = (l + r) / 2;
        if (altTopo(m) > 0.125) l = m; else r = m;
      }
      return (l + r) / 2;
    }
    prevT = t; prevA = a;
  }
  return null;
}

const uaqCache = { '1447-1': { year: 2025, month: 6, day: 26 } };
let uaqFrontier = { hy: 1447, hm: 1, g: { year: 2025, month: 6, day: 26 } };

function gregAddDays(g, n) {
  const d = new Date(Date.UTC(g.year, g.month - 1, g.day + n));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function umalquraDate(hy, hm) {
  while (uaqFrontier.hy < hy || (uaqFrontier.hy === hy && uaqFrontier.hm < hm)) {
    const start = uaqFrontier.g;
    const day29 = gregAddDays(start, 28);
    const ss = sunsetJD(day29.year, day29.month, day29.day, MAKKAH.lat, MAKKAH.lon);
    const ms = ss === null ? null : moonsetJD(ss - 0.05, MAKKAH.lat, MAKKAH.lon);
    const len = (ms !== null && ms > ss) ? 29 : 30;
    const next = gregAddDays(start, len);
    let nhy = uaqFrontier.hy, nhm = uaqFrontier.hm + 1;
    if (nhm > 12) { nhm = 1; nhy++; }
    uaqFrontier = { hy: nhy, hm: nhm, g: next };
    uaqCache[nhy + '-' + nhm] = next;
  }
  return uaqCache[hy + '-' + hm] || null;
}

/* Eid al-Fitr in a year: the published table while it
   lasts (2026–2035, exact), the Umm al-Qura calculation
   after that, and nothing before 2026, as before. */
function eidDate(year) {
  const t = EID_TABLE[year];
  if (t) return { month: t[0], day: t[1] };
  if (year < 2026) return null;
  for (let hy = year - 580; hy <= year - 578; hy++) {
    const g = umalquraDate(hy, 10); /* 1 Shawwal */
    if (g && g.year === year) return { month: g.month, day: g.day };
  }
  return null;
}

/* ---------------- Holi and Diwali ----------------
 * The Hindu calendar's tithi rules, as the published
 * panchangs (Drik Panchang, for New Delhi) apply them.
 * A tithi is a 12-degree step of the moon's elongation;
 * IST is UTC+5:30. */
const DELHI = { lat: 28.6139, lon: 77.2090 };

function jdAtIST(year, month, day, hour) {
  return Date.UTC(year, month - 1, day, hour - 5, -30) / 86400000 + 2440587.5;
}

function tithiAt(jd) { return Math.floor(moonElongation(jd) / 12) + 1; }

/* Sunrise or sunset (JD, UT) at a place on a date: the
   sun's centre crossing -0.833 degrees. */
function sunCrossingDay(year, month, day, lat, lon, rising) {
  const base = gregToJDN(year, month, day) - 0.5;
  function alt(jd) { const sd = sunRaDec(jd); return bodyAltitude(jd, sd.ra, sd.dec, lat, lon); }
  let prevT = base - 0.25, prevA = alt(prevT);
  for (let t = prevT + 0.01; t <= base + 1.1; t += 0.01) {
    const a = alt(t);
    const hit = rising ? (prevA <= -0.833 && a > -0.833) : (prevA > -0.833 && a <= -0.833);
    if (hit) {
      let l = prevT, r = t;
      for (let i = 0; i < 40; i++) {
        const m = (l + r) / 2;
        if (rising ? alt(m) <= -0.833 : alt(m) > -0.833) l = m; else r = m;
      }
      return (l + r) / 2;
    }
    prevT = t; prevA = a;
  }
  return null;
}

/* The sun's sidereal longitude (Lahiri ayanamsa, the
   panchangs' frame): the lunar months are named by the
   solar ingresses in this frame. */
function ayanamsa(jd) { return 23.8531 + ((jd - 2451545.0) / 365.25) * 0.0139636; }
function sunSidereal(jd) { return ((sunLongitude(jd) - ayanamsa(jd)) % 360 + 360) % 360; }

function siderealCrossing(jdGuess, target) {
  function diff(jd) { let d = sunSidereal(jd) - target; return ((d + 540) % 360) - 180; }
  let lo = jdGuess - 20, hi = jdGuess + 20;
  if (diff(lo) > 0) { lo = jdGuess - 40; hi = jdGuess; }
  if (diff(hi) < 0) { lo = jdGuess; hi = jdGuess + 40; }
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (diff(mid) < 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/* The lunar month containing a given instant: its
   bounding new moons. */
function lunarMonthBounds(jd) {
  const kGuess = Math.round((jd - 2451550.1) / 29.530588853);
  let start = null, end = null;
  for (let k = kGuess - 1; k <= kGuess + 1; k++) {
    const nm = newMoonJD(k);
    if (nm <= jd) start = nm;
    if (nm > jd && end === null) end = nm;
  }
  return { start: start, end: end };
}

function elongCrossing(jdGuess, target) {
  function diff(jd) { let d = moonElongation(jd) - target; return ((d + 540) % 360) - 180; }
  let lo = jdGuess - 2, hi = jdGuess + 2;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (diff(mid) < 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/* Diwali — the main day, Lakshmi Puja: the Amavasya
   (tithi 30) of the conjunction whose sun stands in
   sidereal Libra, taken on the last day on or before
   the conjunction's IST date whose 18:00 IST tithi is
   still Amavasya — the pradosh rule the panchangs
   print, in the form that reproduces every published
   date checked (the 2026–2035 tables, and 2040, 2045
   and 2050 beyond them). */
function diwaliDate(year) {
  let conj = null;
  const k0 = Math.round(((gregToJDN(year, 9, 20) - 0.5) - 2451550.1) / 29.530588853);
  const k1 = Math.round(((gregToJDN(year, 12, 10) - 0.5) - 2451550.1) / 29.530588853);
  for (let k = k0; k < k1; k++) {
    const nm = newMoonJD(k);
    const sid = sunSidereal(nm);
    if (sid >= 180 && sid < 210) { conj = nm; break; }
  }
  if (conj === null) return null;
  const cd = civilDate(conj, 5.5);
  let best = null;
  for (let off = -2; off <= 0; off++) {
    const d = new Date(Date.UTC(cd.year, cd.month - 1, cd.day + off));
    const yy = d.getUTCFullYear(), mm = d.getUTCMonth() + 1, dd = d.getUTCDate();
    if (tithiAt(jdAtIST(yy, mm, dd, 18)) === 30) best = { month: mm, day: dd };
  }
  if (!best) {
    const d = new Date(Date.UTC(cd.year, cd.month - 1, cd.day - 1));
    best = { month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  }
  return best;
}

/* Holi — the colour day (Rangwali Holi / Dhulandi), the
   day after Holika Dahan. Dahan is the evening whose
   pradosh (sunset to sunset + 2h24m, New Delhi) the
   Phalguna Purnima prevails in — Phalguna being the
   lunar month that holds the sun's ingress into
   sidereal Pisces, which is what makes the right full
   moon the Phalguna one even in a leap-month year
   (2032). Two refinements the published dates need:
   Bhadra — the first half of Purnima (elongation
   168–174) — blocks an evening it covers whole; and
   when it does, Dahan moves to the next evening only
   if Purnima still prevails at the next sunrise and
   lasts at least three and a half prahars (a prahar
   is a quarter of the day) beyond it, otherwise it
   stays in Bhadra's tail that night. This reproduces
   every published date checked: the 2026–2035 tables
   (including the split decisions of 2026 and 2027) and
   2040, 2045 and 2050 beyond them. */
function holiDate(year) {
  const sank = siderealCrossing(gregToJDN(year, 3, 14) - 0.5, 330);
  const bounds = lunarMonthBounds(sank);
  if (!bounds.start || !bounds.end) return null;
  let fm = null;
  const ka = Math.round((bounds.start - 2451550.1) / 29.530588853);
  const kb = Math.round((bounds.end - 2451550.1) / 29.530588853) + 1;
  for (let k = ka; k <= kb; k++) {
    const f = fullMoonJD(k);
    if (f > bounds.start && f < bounds.end) { fm = f; break; }
  }
  if (!fm) return null;
  const purnimaStart = elongCrossing(fm, 168);
  const purnimaEnd = fm; /* elongation 180 */
  const bhadraEnd = elongCrossing(fm, 174);
  const fmCivil = civilDate(fm, 5.5);
  let dahan = null;
  for (let off = -1; off <= 0 && !dahan; off++) {
    const d = new Date(Date.UTC(fmCivil.year, fmCivil.month - 1, fmCivil.day + off));
    const yy = d.getUTCFullYear(), mm = d.getUTCMonth() + 1, dd = d.getUTCDate();
    const sunset = sunCrossingDay(yy, mm, dd, DELHI.lat, DELHI.lon, false);
    if (sunset === null) continue;
    const ovStart = Math.max(sunset, purnimaStart);
    const ovEnd = Math.min(sunset + 0.1, purnimaEnd);
    if (ovEnd <= ovStart) continue; /* Purnima misses this pradosh */
    if (ovEnd > Math.max(ovStart, bhadraEnd)) { dahan = { year: yy, month: mm, day: dd }; break; }
    /* Bhadra covers the whole overlap: the next-day rule. */
    const nd = new Date(Date.UTC(yy, mm - 1, dd + 1));
    const ny = nd.getUTCFullYear(), nm2 = nd.getUTCMonth() + 1, nd2 = nd.getUTCDate();
    const sunrise = sunCrossingDay(ny, nm2, nd2, DELHI.lat, DELHI.lon, true);
    const sunsetN = sunCrossingDay(ny, nm2, nd2, DELHI.lat, DELHI.lon, false);
    if (sunrise !== null && sunsetN !== null &&
        purnimaStart <= sunrise && purnimaEnd > sunrise &&
        (purnimaEnd - sunrise) >= 3.5 * ((sunsetN - sunrise) / 4)) {
      dahan = { year: ny, month: nm2, day: nd2 };
      break;
    }
    dahan = { year: yy, month: mm, day: dd }; /* Bhadra's tail, same night */
  }
  if (!dahan) return null;
  const nx = new Date(Date.UTC(dahan.year, dahan.month - 1, dahan.day + 1));
  return { month: nx.getUTCMonth() + 1, day: nx.getUTCDate() };
}

/* Hanukkah — the FIRST day (25 Kislev; the first candle
   is lit the evening before). Hanukkah's eyes cover all
   eight days from this date — see hanukkahState().
   Yom Kippur — 10 Tishrei,
   the Day of Atonement; it begins at sundown the evening
   BEFORE its date — see yomKippurState() below. Both
   from the Hebrew calendar's arithmetic above. */
function hanukkahDate(year) {
  const g = jdnToGreg(hebrewToJDN(year + 3761, 3, 25));
  return { month: g.month, day: g.day };
}

function yomKippurDate(year) {
  const g = jdnToGreg(hebrewToJDN(year + 3761, 1, 10));
  return { month: g.month, day: g.day };
}

function easterSunday(year) {
  /* The Gregorian computus (Anonymous Gregorian algorithm). */
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month: month, day: day };
}

/* Mardi Gras — Fat Tuesday, the day before Ash Wednesday:
   47 days before Easter Sunday, from the same computus. */
function mardiGrasDate(year) {
  const e = easterSunday(year);
  const d = new Date(year, e.month - 1, e.day - 47);
  return { month: d.getMonth() + 1, day: d.getDate() };
}

function lastThursdayOfNovember(year) {
  const d = new Date(year, 10, 30); /* November 30 */
  while (d.getDay() !== 4) d.setDate(d.getDate() - 1);
  return { month: 11, day: d.getDate() };
}

/* The nth <weekday> of a month (weekday as Date.getDay():
   0 = Sunday, 1 = Monday) — "the third Monday of January". */
function nthWeekdayOfMonth(year, month, weekday, n) {
  const d = new Date(year, month - 1, 1);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  d.setDate(d.getDate() + 7 * (n - 1));
  return { month: month, day: d.getDate() };
}

/* The last <weekday> of a month — "the last Monday of May". */
function lastWeekdayOfMonth(year, month, weekday) {
  const d = new Date(year, month, 0); /* last day of the month */
  while (d.getDay() !== weekday) d.setDate(d.getDate() - 1);
  return { month: month, day: d.getDate() };
}

/* { month, day } of a holiday in a year, or null when the
   rule has no answer for that year (Eid al-Fitr before
   2026, the only gap left). `jiboBirthday` (v1.8.4) is
   the robot's own birthday as detected from BEacon —
   { year, month, day } — and only the Jibo's Birthday
   rule reads it; without one, that rule keeps the
   original January 31 (Miraenda's white Jibo's
   birthday, the date this skill was first built with). */
function holidayDate(id, year, jiboBirthday) {
  switch (id) {
    case 'christmas': return { month: 12, day: 25 };
    case 'new-years': return { month: 1, day: 1 };
    case 'valentines': return { month: 2, day: 14 };
    case 'groundhog-day': return { month: 2, day: 2 };
    case 'pi-day': return { month: 3, day: 14 };
    case 'st-patricks': return { month: 3, day: 17 };
    case 'jibos-birthday': {
      const jb = validJiboBirthday(jiboBirthday);
      return jb ? { month: jb.month, day: jb.day } : { month: 1, day: 31 };
    }
    case 'april-fools': return { month: 4, day: 1 };
    case 'songkran': return { month: 4, day: 13 };
    case 'earth-day': return { month: 4, day: 22 };
    case 'may-day': return { month: 5, day: 1 };
    case 'may-the-4th': return { month: 5, day: 4 };
    case 'cinco-de-mayo': return { month: 5, day: 5 };
    case 'flag-day': return { month: 6, day: 14 };
    case 'juneteenth': return { month: 6, day: 19 };
    case 'independence-day': return { month: 7, day: 4 };
    case 'moon-day': return { month: 7, day: 20 };
    case 'cat-day': return { month: 8, day: 8 };
    case 'halloween': return { month: 10, day: 31 };
    case 'veterans-day': return { month: 11, day: 11 };
    case 'kwanzaa': return { month: 12, day: 26 };
    case 'easter': return easterSunday(year);
    case 'mardi-gras': return mardiGrasDate(year);
    case 'thanksgiving': return lastThursdayOfNovember(year);
    case 'mlk-day': return nthWeekdayOfMonth(year, 1, 1, 3);
    case 'mothers-day': return nthWeekdayOfMonth(year, 5, 0, 2);
    case 'memorial-day': return lastWeekdayOfMonth(year, 5, 1);
    case 'fathers-day': return nthWeekdayOfMonth(year, 6, 0, 3);
    case 'labor-day': return nthWeekdayOfMonth(year, 9, 1, 1);
    case 'indigenous-peoples-day': return nthWeekdayOfMonth(year, 10, 1, 2);
    case 'chinese-new-year': return chineseNewYearDate(year);
    case 'eid-al-fitr': return eidDate(year);
    case 'holi': return holiDate(year);
    case 'diwali': return diwaliDate(year);
    case 'hanukkah': return hanukkahDate(year);
    case 'yom-kippur': return yomKippurDate(year);
    default: return null;
  }
}

/* The day after a { month, day } in a given year — plain
   calendar arithmetic, so month ends roll over properly. */
function dayAfter(md, year) {
  const d = new Date(year, md.month - 1, md.day + 1);
  return { month: d.getMonth() + 1, day: d.getDate() };
}

/* The day before a { month, day } in a given year. */
function dayBefore(md, year) {
  const d = new Date(year, md.month - 1, md.day - 1);
  return { month: d.getMonth() + 1, day: d.getDate() };
}

/*
 * Yom Kippur's active window at a given moment (v1.5.0).
 * Yom Kippur begins at sundown the evening before its
 * date, so it is active from 6:00pm (the sundown
 * approximation) on the eve day, and all through its
 * date. OVERLAP RULE (Miraenda's decision, Dec 24,
 * 2026): in a year when Yom Kippur's date IS Indigenous
 * Peoples' Day (the second Monday of October — 2027,
 * both Oct 11), the two share the date: Yom Kippur
 * shows through the morning, and at 12:00 noon the
 * Indigenous Peoples' Day eyes take the rest of the
 * day, "so that they both get to have their day in the
 * spotlight". So on a shared date at/after noon Yom
 * Kippur is NOT active here, and resolveForDate lets
 * Indigenous Peoples' Day resolve as usual.
 */
function yomKippurState(date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const hr = date.getHours();
  const yk = holidayDate('yom-kippur', y);
  if (!yk) return { active: false, shared: false };
  const ind = holidayDate('indigenous-peoples-day', y);
  const shared = !!(ind && ind.month === yk.month && ind.day === yk.day);
  if (yk.month === m && yk.day === d) {
    if (shared && hr >= 12) return { active: false, shared: true };
    return { active: true, shared: shared };
  }
  const eve = dayBefore(yk, y);
  if (eve.month === m && eve.day === d && hr >= 18) {
    return { active: true, shared: false };
  }
  return { active: false, shared: false };
}

/*
 * Hanukkah's active window at a given moment (v1.6.5,
 * extended in v1.10.1). Hanukkah's eyes used to start
 * at midnight on its first day (its calculated date);
 * Miraenda's direction (Dec 24, 2026) is an evening
 * start instead — the same sundown handling as Yom
 * Kippur above: from 6:00pm on the first day. That
 * evening start stands, but the coverage no longer
 * ends with the first day: Miraenda decided on
 * Dec 29, 2026 that Hanukkah's eyes are on for ALL
 * EIGHT DAYS — from 6:00pm on the first day, all
 * through the eighth day (the first day + 7), ending
 * at midnight at the end of the eighth day. The
 * eighth day can fall in January, past the turn of
 * the year, so last year's first day is checked too.
 */
function hanukkahState(date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const today = new Date(y, m - 1, d);
  const years = [y, y - 1];
  for (let i = 0; i < years.length; i++) {
    const first = holidayDate('hanukkah', years[i]);
    if (!first) continue;
    const start = new Date(years[i], first.month - 1, first.day);
    const dayIndex = Math.round((today - start) / 86400000);
    if (dayIndex === 0) return { active: date.getHours() >= 18 };
    if (dayIndex >= 1 && dayIndex <= 7) return { active: true };
  }
  return { active: false };
}

/*
 * Eid al-Fitr's active window at a given moment
 * (v1.6.5). Eid still covers BOTH of its U.S. days —
 * its first date and the day after (v1.4.1) — but it
 * now starts at sunset on the evening BEFORE the
 * first day, matching real observance (Miraenda's
 * direction, Dec 24, 2026: "have it do the same as
 * what they would have it do"), with the same 6:00pm
 * sundown approximation as Yom Kippur. So Eid is
 * active from 6:00pm on the eve day, all through
 * both of its days, and ends at midnight at the end
 * of the second day.
 */
function eidState(date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const first = holidayDate('eid-al-fitr', y);
  if (!first) return { active: false };
  if (first.month === m && first.day === d) return { active: true };
  const second = dayAfter(first, y);
  if (second.month === m && second.day === d) return { active: true };
  const eve = dayBefore(first, y);
  if (eve.month === m && eve.day === d && date.getHours() >= 18) {
    return { active: true };
  }
  return { active: false };
}

/* Every date a holiday covers in a year: a single date for
   almost every holiday, TWO for Eid al-Fitr. In the U.S. Eid
   falls across two days — its first date and the day after —
   because the U.S. is not in the typical Islamic area and
   observance varies by moon sighting (Miraenda's direction,
   Dec 23, 2026: "just show it for the two dates"). Hanukkah's
   entry here is its first day — the table date its screen
   shows; Hanukkah's coverage is wider than this list: all
   eight days from that first day's evening, by Miraenda's
   Dec 29, 2026 decision — see hanukkahState(), which is
   what the resolver uses for Hanukkah. */
function holidayDates(id, year, jiboBirthday) {
  const first = holidayDate(id, year, jiboBirthday);
  if (!first) return [];
  if (id === 'eid-al-fitr') return [first, dayAfter(first, year)];
  return [first];
}

/* ---------------- name matching ----------------
 * Theme names and holiday names are compared loosely, the way
 * Miraenda described the default: "It can look for whatever
 * version of New Year's" — apostrophes (straight or curly),
 * capitalisation and a leading The/A/An never matter. */
function normalizeName(name) {
  let s = String(name === null || name === undefined ? '' : name);
  s = s.replace(/[\u2018\u2019]/g, "'");
  s = s.toLowerCase();
  s = s.replace(/'/g, '');
  s = s.replace(/[^a-z0-9]+/g, ' ').replace(/^\s+|\s+$/g, '');
  s = s.replace(/^(the|a|an)\s+/, '');
  return s;
}

/* The default eyes for a holiday: an installed theme whose name
   matches the holiday. Exact name match first, then a theme
   whose name starts with the holiday's name ("Christmas Wreath"
   for Christmas). `entries` is beacon-theme's pickerEntries()
   output; the None entry (id null) never matches. */
function findThemeForHoliday(entries, holiday) {
  const themes = (entries || []).filter(function (e) { return e && e.id !== null && e.id !== undefined; });
  let i, j, n;
  for (i = 0; i < themes.length; i++) {
    n = normalizeName(themes[i].name);
    for (j = 0; j < holiday.match.length; j++) {
      if (n === holiday.match[j]) return themes[i];
    }
  }
  for (i = 0; i < themes.length; i++) {
    n = normalizeName(themes[i].name);
    for (j = 0; j < holiday.match.length; j++) {
      if (n.indexOf(holiday.match[j] + ' ') === 0) return themes[i];
    }
  }
  return null;
}

/* The default eyes a holiday's own screens should show:
   findThemeForHoliday for every holiday except Chinese
   New Year, whose default depends on the year (the
   zodiac matching — see chineseNewYearMatch). */
function defaultThemeForHoliday(entries, holiday, year) {
  if (holiday && holiday.id === 'chinese-new-year') {
    const names = chineseNewYearMatch(year);
    for (let i = 0; i < names.length; i++) {
      const t = findThemeForHoliday(entries, { match: [names[i]] });
      if (t) return t;
    }
    return null;
  }
  return findThemeForHoliday(entries, holiday);
}

/* The automatic birthday eyes: the birthday cupcake theme for
   the person's gender — girl = pink, boy = blue, no/unknown
   gender = green. Looks among installed themes whose name says
   birthday or cupcake, preferring one that names the colour,
   then one that names girl/boy; a single lone birthday theme
   serves for everyone. Null when no birthday theme is installed
   (that birthday then changes nothing, like a holiday with no
   matching eyes). */
function birthdayColour(gender) {
  if (gender === 'female') return 'pink';
  if (gender === 'male') return 'blue';
  return 'green';
}

function findBirthdayTheme(entries, gender) {
  const colour = birthdayColour(gender);
  const word = gender === 'female' ? 'girl' : (gender === 'male' ? 'boy' : null);
  const cands = (entries || []).filter(function (e) {
    if (!e || e.id === null || e.id === undefined) return false;
    const n = normalizeName(e.name);
    return n.indexOf('birthday') >= 0 || n.indexOf('cupcake') >= 0;
  });
  if (!cands.length) return null;
  let i, tokens;
  for (i = 0; i < cands.length; i++) {
    tokens = normalizeName(cands[i].name).split(' ');
    if (tokens.indexOf(colour) >= 0) return cands[i];
  }
  if (word) {
    for (i = 0; i < cands.length; i++) {
      tokens = normalizeName(cands[i].name).split(' ');
      if (tokens.indexOf(word) >= 0) return cands[i];
    }
  }
  return cands.length === 1 ? cands[0] : null;
}

function entryById(entries, id) {
  if (id === null || id === undefined) return null;
  const list = entries || [];
  for (let i = 0; i < list.length; i++) {
    if (list[i] && String(list[i].id) === String(id)) return list[i];
  }
  return null;
}

/* ---------------- Jibo's own birthday (v1.8.4) ----------------
 * The Jibo's Birthday holiday used to be fixed at
 * January 31 — Miraenda's white Jibo's birthday. Since
 * v1.8.4 the date is the birthday of the Jibo the skill
 * is running on, detected from BEacon (beacon-theme.js:
 * the robot member of Jibo's own loop carries it) and
 * cached here in the setup as { year, month, day }.
 * Whoever detects a date — the background at every
 * check, the skill screen when it opens or reads the
 * loop — stores it with save(); the calendar rules
 * above read it through holidayDate/holidayDates. A
 * Jibo whose BEacon has no birthday for him keeps the
 * January 31 fallback, exactly as before. */
function validJiboBirthday(v) {
  if (!v || typeof v !== 'object') return null;
  const month = v.month, day = v.day;
  const year = (typeof v.year === 'number' && isFinite(v.year)) ? v.year : null;
  if (typeof month !== 'number' || typeof day !== 'number') return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(2024, month - 1, day); /* 2024: a leap year, so Feb 29 validates */
  if (dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
  return { year: year, month: month, day: day };
}

function sameJiboBirthday(a, b) {
  const va = validJiboBirthday(a), vb = validJiboBirthday(b);
  if (!va || !vb) return va === vb;
  return va.month === vb.month && va.day === vb.day && va.year === vb.year;
}

/* ---------------- the stored setup ---------------- */
function emptyConfig() {
  return {
    version: 1,
    /* jiboBirthday: { year, month, day } | null — the
       robot's own birthday as last detected from
       BEacon (v1.8.4); null = never detected, and
       Jibo's Birthday falls back to January 31. */
    jiboBirthday: null,
    /* holidays: { <holiday id>: { mode: 'default' } or
       { mode: 'theme', themeId, themeName } } — being present
       in this map IS being selected. Since v1.6.0 an entry
       can also carry mode 'off' (turned off on its screen):
       it keeps any hand pick (themeId/themeName) so turning
       back on restores it, and it is NOT selected. */
    holidays: {},
    /* birthdays: [{ id, name, month, day, gender:
       'female'|'male'|null, source: 'loop'|'hand', personId,
       themeId, themeName }] — themeId null = automatic eyes
       by gender; a themeId is a "pick different eyes" override. */
    birthdays: [],
    /* events: [{ id, name, year, month, day, themeId,
       themeName }] — one-off custom events. */
    events: [],
    /* auto: what the background last put on by itself, so it
       applies once per configured day instead of fighting the
       owner over the eyes all day. */
    auto: { lastDate: null, themeId: null },
    /* currentEye: the current eye, noted by the background
       just before it puts special-day eyes on (v1.10.0) —
       { themeId } once noted, themeId null = the stock look.
       When the special day ends, the background puts the
       current eye back on. null here = nothing noted, so
       nothing to put back. */
    currentEye: null
  };
}

let idCounter = 0;
function newId(prefix) {
  idCounter++;
  return prefix + '-' + Date.now().toString(36) + '-' + idCounter;
}

function load() {
  let data = null;
  try { data = JSON.parse(fs.readFileSync(storePath(), 'utf8')); } catch (e) { /* none yet */ }
  const cfg = emptyConfig();
  if (data && typeof data === 'object') {
    cfg.jiboBirthday = validJiboBirthday(data.jiboBirthday);
    if (data.holidays && typeof data.holidays === 'object') cfg.holidays = data.holidays;
    if (Array.isArray(data.birthdays)) cfg.birthdays = data.birthdays;
    if (Array.isArray(data.events)) cfg.events = data.events;
    if (data.auto && typeof data.auto === 'object') {
      cfg.auto = {
        lastDate: data.auto.lastDate || null,
        themeId: data.auto.themeId || null
      };
    }
    if (data.currentEye && typeof data.currentEye === 'object') {
      cfg.currentEye = { themeId: data.currentEye.themeId || null };
    }
  }
  return cfg;
}

function save(cfg) {
  try {
    try { fs.mkdirSync(dataDir()); } catch (e) { /* already there */ }
    fs.writeFileSync(storePath(), JSON.stringify(cfg));
    return true;
  } catch (e) {
    /* A failed save must never break the skill. */
    return false;
  }
}

/* ---------------- "which eyes belong on this date" ---------------- */
function dateKey(date) {
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDay(month, day) { return MONTH_SHORT[month - 1] + ' ' + day; }

/*
 * The one question the background asks, once per check:
 * given the setup, the installed themes and a date, which theme
 * (if any) should be on? Returns { themeId, themeName, kind,
 * label } or null — null means "nothing changes today", which
 * covers ordinary days AND configured days whose eyes are not
 * installed (Miraenda's rule: it just doesn't pick eyes).
 *
 * When several things share a day, the most personal wins:
 * a custom event first, then a birthday, then a holiday.
 * One exception (v1.6.5, Miraenda's rule): a day that is
 * BOTH a birthday and a holiday is shared — the birthday's
 * eyes show from the start of the day until 2:00pm, then
 * the holiday's eyes take the rest of the day. One switch
 * only, "so it's not switching back and forth". If the
 * birthday's eyes are not installed, the holiday's eyes
 * simply stay all day; if the holiday's eyes are not
 * installed, the birthday's eyes stay all day, as before.
 */
function resolveForDate(cfg, entries, date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  let i, t;

  const events = cfg.events || [];
  for (i = 0; i < events.length; i++) {
    const e = events[i];
    if (e && e.year === y && e.month === m && e.day === d) {
      t = entryById(entries, e.themeId);
      if (t) return { themeId: t.id, themeName: t.name, kind: 'event', label: e.name };
    }
  }

  /* The day's birthday target, if a configured birthday
     falls today and its eyes are installed. (v1.6.5: no
     longer returned on the spot — when the day is also
     a holiday, the two share the day; see the split
     below.) */
  let bday = null;
  const birthdays = cfg.birthdays || [];
  for (i = 0; i < birthdays.length; i++) {
    const b = birthdays[i];
    if (b && b.month === m && b.day === d) {
      if (b.themeId) {
        t = entryById(entries, b.themeId);
        if (t) { bday = { themeId: t.id, themeName: t.name, kind: 'birthday', label: b.name }; break; }
      }
      t = findBirthdayTheme(entries, b.gender);
      if (t) { bday = { themeId: t.id, themeName: t.name, kind: 'birthday', label: b.name }; break; }
    }
  }

  /* One holiday's eyes, if it is selected and its eyes are
     installed; null otherwise (nothing changes). An entry
     with mode 'off' (v1.6.0: turned off on its screen,
     with any hand pick kept) is NOT selected. */
  function holidayTarget(h, date) {
    const sel = (cfg.holidays || {})[h.id];
    if (!sel || sel.mode === 'off') return null;
    let tt = null;
    if (sel.mode === 'theme') {
      tt = entryById(entries, sel.themeId);
    } else if (h.id === 'christmas') {
      /* CHRISTMAS DAY ROTATION — FIVE THEMES, EXPLICIT
         WINDOWS (Miraenda's instruction, Dec 24, 2026,
         v1.6.5; replaces the v1.5.2 four-theme rotation
         and its even split): on automatic default,
         Christmas Day runs Santa 00:00–06:00, Christmas
         Tree 06:00–12:00, Christmas Snowflake
         12:00–16:00, Christmas Snowman 16:00–20:00 and
         Christmas Wreath 20:00–24:00. The windows are
         explicit, like the Christmas Eve split below:
         each window shows its own theme, and if that
         window's theme is not installed the window
         simply does nothing — the day does NOT split
         again among the installed ones, and there is
         no fallback to the usual default match. A
         hand-picked Christmas theme (mode 'theme',
         above) still wins over the rotation. The
         background's ~10-minute checks pick up each
         window change, because the day's applied theme
         id no longer matches the window's theme.
         v1.8.1: the first window's theme was renamed
         "Christmas Santa" (a theme that goes with a
         holiday carries the holiday's name first), so
         that window matches the new name now. */
      const windows = [
        { until: 6, name: 'christmas santa' },
        { until: 12, name: 'christmas tree' },
        { until: 16, name: 'christmas snowflake' },
        { until: 20, name: 'christmas snowman' },
        { until: 24, name: 'christmas wreath' }
      ];
      const hr = date.getHours();
      let want = null;
      for (let k = 0; k < windows.length; k++) {
        if (hr < windows[k].until) { want = windows[k].name; break; }
      }
      tt = null;
      if (want) {
        for (let j = 0; j < (entries || []).length; j++) {
          if (entries[j] && entries[j].id !== null && entries[j].id !== undefined &&
            normalizeName(entries[j].name) === want) { tt = entries[j]; break; }
        }
      }
    } else if (h.id === 'halloween') {
      /* HALLOWEEN ROTATION (Miraenda's decision, Dec 24,
         2026, v1.5.1): on automatic default, Halloween
         (Oct 31) rotates through her two Halloween themes
         in 12-hour blocks from midnight — Halloween
         Bloodshot 00:00–12:00, then Halloween Mummy
         12:00–24:00. If only one of the two is installed,
         it shows all day. A hand-picked Halloween theme
         (mode 'theme', above) still wins over the
         rotation. If neither is installed, fall back to
         the usual default match. Same mechanism as the
         Christmas rotation; the background's ~10-minute
         checks pick up the noon change. */
      const hwOrder = ['halloween bloodshot', 'halloween mummy'];
      const hwInstalled = [];
      for (let k = 0; k < hwOrder.length; k++) {
        for (let j = 0; j < (entries || []).length; j++) {
          if (entries[j] && entries[j].id !== null && entries[j].id !== undefined &&
            normalizeName(entries[j].name) === hwOrder[k]) { hwInstalled.push(entries[j]); break; }
        }
      }
      if (hwInstalled.length) {
        const hwBlock = Math.floor(date.getHours() / (24 / hwInstalled.length));
        tt = hwInstalled[Math.min(hwBlock, hwInstalled.length - 1)];
      } else {
        tt = findThemeForHoliday(entries, h);
      }
    } else if (h.id === 'jibos-birthday') {
      /* JIBO'S BIRTHDAY ROTATION (Miraenda's instruction,
         Dec 24, 2026, v1.5.1): on automatic default,
         Jibo's Birthday rotates through three
         themes in 8-hour blocks from midnight — the
         realistic Sunflower (the theme named "Sunflower")
         00:00–08:00, Penguin 08:00–16:00, Sunflower
         Illustrated 16:00–24:00. (v1.8.4: WHICH day is
         Jibo's Birthday is the detected date now — see
         holidayDate; the rotation itself is unchanged.)
         Penguin appears only
         in this rotation — the Christmas Eve slot it
         briefly held in v1.5.0 went to Cookie in v1.5.1.
         If one of the three is not
         installed, the day splits evenly among the
         installed ones, in the same order. A hand-picked
         theme (mode 'theme', above) still wins over the
         rotation. If none of the three is installed,
         fall back to the usual default match. */
      const jbOrder = ['sunflower', 'penguin', 'sunflower illustrated'];
      const jbInstalled = [];
      for (let k = 0; k < jbOrder.length; k++) {
        for (let j = 0; j < (entries || []).length; j++) {
          if (entries[j] && entries[j].id !== null && entries[j].id !== undefined &&
            normalizeName(entries[j].name) === jbOrder[k]) { jbInstalled.push(entries[j]); break; }
        }
      }
      if (jbInstalled.length) {
        const jbBlock = Math.floor(date.getHours() / (24 / jbInstalled.length));
        tt = jbInstalled[Math.min(jbBlock, jbInstalled.length - 1)];
      } else {
        tt = findThemeForHoliday(entries, h);
      }
    } else if (h.id === 'chinese-new-year') {
      /* CHINESE NEW YEAR ZODIAC MATCHING (Miraenda's
         plan, Dec 24, 2026, v1.8.0): one regular eye
         theme per zodiac animal, and only FIRE years
         get a special fire version of their animal —
         Wood, Earth, Metal and Water years use the
         regular animal eye. So the default eyes are
         looked for in chineseNewYearMatch()'s order:
         in a fire year the fire animal first, then the
         regular animal, then the plain "Chinese New
         Year" theme, so the setup that works today
         keeps working until the animal themes exist.
         Each name gets the full exact-then-prefix
         treatment before the next is tried, so the
         order is strict. A hand pick (mode 'theme',
         above) still wins over all of this. */
      const cnNames = chineseNewYearMatch(date.getFullYear());
      tt = null;
      for (let ci = 0; ci < cnNames.length && !tt; ci++) {
        tt = findThemeForHoliday(entries, { match: [cnNames[ci]] });
      }
    } else if (h.id === 'new-years') {
      /* NEW YEAR'S DAY KEEPS THE ORIGINAL NEW YEAR'S
         EYES (v1.5.3): the default for Jan 1 is the
         original New Year's theme — the party-hat one,
         manifest name "New Year's" — and NEVER the
         "New Year's Disco Ball". The disco ball's name
         also starts with "New Year's", so the plain
         prefix match in findThemeForHoliday could land
         on it (it does when the original is not
         installed). Miraenda's rule: the disco ball
         appears ONLY in the New Year's Eve slot (Dec 31,
         6:00pm to midnight, below). So the disco ball is
         left out of this holiday's candidates: with the
         original installed, Jan 1 resolves to it (its
         name is also an exact match, ahead of any
         prefix match); with only the disco ball
         installed, Jan 1 changes nothing, like any
         holiday whose eyes are not installed. */
      const nyEntries = (entries || []).filter(function (e) {
        return !(e && normalizeName(e.name) === 'new years disco ball');
      });
      tt = findThemeForHoliday(nyEntries, h);
    } else {
      tt = findThemeForHoliday(entries, h);
    }
    return tt ? { themeId: tt.id, themeName: tt.name, kind: 'holiday', label: h.name } : null;
  }

  /* The holiday side of the day: the Yom Kippur overlap
     rule, then the holidays in list order. The two Eve
     slots further down are NOT part of this — they
     belong to the eve days (Dec 24, Dec 31), which are
     not the holidays' own dates, so a birthday falling
     on an eve day keeps outranking the slot there,
     exactly as before. */
  function holidaySideTarget() {
    /* Overlap morning (v1.5.0): on a date shared by Yom
       Kippur and Indigenous Peoples' Day, before noon Yom
       Kippur wins — ahead of the list order, which would
       otherwise reach Indigenous Peoples' Day first. If
       Yom Kippur's eyes are not selected/installed, this
       returns nothing and the normal loop lets Indigenous
       Peoples' Day have the day, as usual. */
    const ykState = yomKippurState(date);
    if (ykState.active && ykState.shared) {
      const ykTarget = holidayTarget(holidayById('yom-kippur'), date);
      if (ykTarget) return ykTarget;
    }

    for (let li = 0; li < HOLIDAYS.length; li++) {
      const h = HOLIDAYS[li];
      const sel = (cfg.holidays || {})[h.id];
      if (!sel) continue;
      let covers = false;
      if (h.id === 'yom-kippur') {
        /* Time-aware: sundown eve + its date (see above). */
        covers = ykState.active;
      } else if (h.id === 'hanukkah') {
        /* Time-aware: evening start on its first day,
           then all eight days (v1.6.5's start, v1.10.1's
           full run — see hanukkahState). */
        covers = hanukkahState(date).active;
        /* CHRISTMAS TAKES PRIORITY (Miraenda, Dec 29,
           2026, v1.10.1): on a day that is both
           Christmas and a Hanukkah day — in 2027
           Hanukkah starts on Dec 25 itself — the day
           is Christmas's, whole and entire. Hanukkah
           does not resolve at all that day: not ahead
           of the rotation (Christmas already comes
           first in the list) and not inside a rotation
           window whose theme is not installed either —
           that window simply does nothing, as
           Christmas's own rule has it. Hanukkah
           resumes the next day, Dec 26. (Dec 24's
           evening is untouched: Hanukkah has not
           started yet, and Christmas's date is the
           25th.) */
        if (covers && (cfg.holidays || {})['christmas']) {
          const cds = holidayDates('christmas', y, cfg.jiboBirthday);
          for (let k = 0; k < cds.length; k++) {
            if (cds[k].month === m && cds[k].day === d) { covers = false; break; }
          }
        }
      } else if (h.id === 'eid-al-fitr') {
        /* Time-aware: sunset start the evening before
           its first day, through both of its days
           (v1.6.5, see eidState). */
        covers = eidState(date).active;
      } else {
        const hds = holidayDates(h.id, y, cfg.jiboBirthday);
        for (let k = 0; k < hds.length; k++) {
          if (hds[k].month === m && hds[k].day === d) { covers = true; break; }
        }
      }
      if (!covers) continue;
      const ht = holidayTarget(h, date);
      if (ht) return ht;
    }
    return null;
  }

  const holTarget = holidaySideTarget();

  /* BIRTHDAY ON A HOLIDAY — THE DAY IS SHARED
     (Miraenda's rule, Dec 24, 2026, v1.6.5): when a
     configured birthday falls on a holiday, the
     birthday's eyes show from the start of the day
     until 2:00pm, and at 2:00pm the holiday's eyes
     take the rest of the day — one switch only, "so
     it's not switching back and forth". At 2:00pm the
     day returns to whatever the holiday's own
     schedule says for that time (on Christmas Day
     the 2:00pm window is the Snowflake's). If only
     one of the two has eyes installed, that one's
     eyes simply stay all day. A custom event still
     outranks both (resolved above), and a holiday
     theme picked by hand is the holiday's side of
     the split as usual. */
  if (bday && holTarget) {
    return date.getHours() < 14 ? bday : holTarget;
  }
  if (bday) return bday;

  /* CHRISTMAS EVE COOKIES FOR SANTA — A SPLIT SLOT
     (Miraenda's instruction, Dec 24, 2026, v1.6.4; the
     slot showed Penguin in v1.5.0, the regular Cookie
     all evening in v1.5.1–v1.6.3, and now it splits):
     Christmas celebrations start on Christmas Eve, so
     when Christmas is selected, Dec 24 from 6:00pm to
     9:00pm shows the regular Cookie theme (the
     installed theme named "Cookie"), and from 9:00pm
     to midnight it switches to the Gingerbread Cookie
     theme — "he gets a regular cookie from six to
     nine, nine PM to midnight he gets the gingerbread
     cookie" — and at midnight the Christmas Day
     rotation begins. Before 6:00pm on Dec 24 nothing
     changes here — the normal resolution for that day
     stands. In each half of the evening, if that
     half's theme is not installed, the slot simply
     does nothing for that half, per the usual
     missing-theme rule (so with no Gingerbread Cookie
     installed, the regular Cookie simply stays on).
     Penguin stays out of Christmas Eve, as since
     v1.5.1. Events and birthdays were already resolved
     above and still win over this slot.
     v1.8.1: both themes were renamed (a theme that
     goes with a holiday carries the holiday's name
     first), so the two halves match "Christmas
     Cookie" and "Christmas Gingerbread Cookie" now. */
  if (m === 12 && d === 24 && date.getHours() >= 18 &&
    (cfg.holidays || {})['christmas'] &&
    (cfg.holidays || {})['christmas'].mode !== 'off') {
    const eveName = date.getHours() >= 21 ? 'christmas gingerbread cookie' : 'christmas cookie';
    for (let pi = 0; pi < (entries || []).length; pi++) {
      const pe = entries[pi];
      if (pe && pe.id !== null && pe.id !== undefined &&
        normalizeName(pe.name) === eveName) {
        return { themeId: pe.id, themeName: pe.name, kind: 'holiday', label: 'Christmas Eve' };
      }
    }
  }

  /* NEW YEAR'S EVE DISCO BALL (Miraenda's decision,
     Dec 24, 2026, v1.5.3): modelled on the Christmas
     Eve Cookie slot above. When New Year's Day is
     selected, Dec 31 from 6:00pm to midnight shows the
     disco ball — the installed theme named "New Year's
     Disco Ball" — and at midnight New Year's Day takes
     over with the ORIGINAL New Year's theme (the party
     hat one; see the guard in holidayTarget above —
     the disco ball never serves as the Jan 1 default).
     Before 6:00pm on Dec 31 nothing changes here — the
     normal resolution for that day stands. If the
     disco ball is not installed, the Eve slot simply
     does nothing, per the usual missing-theme rule.
     Events and birthdays were already resolved above
     and still win over this slot, and a "Pick different
     eyes" pick by hand is never fought, exactly as
     with the Cookie slot. */
  if (m === 12 && d === 31 && date.getHours() >= 18 &&
    (cfg.holidays || {})['new-years'] &&
    (cfg.holidays || {})['new-years'].mode !== 'off') {
    for (let ni = 0; ni < (entries || []).length; ni++) {
      const ne = entries[ni];
      if (ne && ne.id !== null && ne.id !== undefined &&
        normalizeName(ne.name) === 'new years disco ball') {
        return { themeId: ne.id, themeName: ne.name, kind: 'holiday', label: "New Year's Eve" };
      }
    }
  }

  return holTarget;
}

module.exports = {
  HOLIDAYS: HOLIDAYS,
  holidayById: holidayById,
  holidayDate: holidayDate,
  holidayDates: holidayDates,
  yomKippurState: yomKippurState,
  hanukkahState: hanukkahState,
  eidState: eidState,
  normalizeName: normalizeName,
  findThemeForHoliday: findThemeForHoliday,
  defaultThemeForHoliday: defaultThemeForHoliday,
  chineseZodiac: chineseZodiac,
  chineseNewYearMatch: chineseNewYearMatch,
  findBirthdayTheme: findBirthdayTheme,
  birthdayColour: birthdayColour,
  entryById: entryById,
  validJiboBirthday: validJiboBirthday,
  sameJiboBirthday: sameJiboBirthday,
  emptyConfig: emptyConfig,
  newId: newId,
  load: load,
  save: save,
  setDataDir: setDataDir,
  dataDir: dataDir,
  storePath: storePath,
  dateKey: dateKey,
  formatDay: formatDay,
  MONTH_NAMES: MONTH_NAMES,
  MONTH_SHORT: MONTH_SHORT,
  resolveForDate: resolveForDate
};
