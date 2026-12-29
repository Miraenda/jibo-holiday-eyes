'use strict';
/*
 * beacon-theme.js — the one shared piece of Holiday Eyes: talking to
 * BEacon (Jibo's own control panel, which runs on Jibo himself at
 * http://127.0.0.1:8123) to change his theme.
 *
 * Used by both the skill screen (index.js) and the background timer
 * (background.js), so the BEacon calls exist exactly once.
 *
 * The endpoints are BEacon's own, taken from the BEam source
 * (github.com/Jibo-Revival-Group/BEam, @be/be/beacon/server.js):
 *   GET  /api/themes         -> { active, live, themes: [{ id,
 *                                manifest: { name, ... }, active }] }
 *   POST /api/themes/apply   -> body { "id": "<theme id>" } applies
 *                                that theme; { "id": null } is None
 *                                (the stock look). Answers with the
 *                                same inventory as GET /api/themes.
 *   GET  /api/themes/asset?id=<id>&name=<file> -> a theme's own
 *                                PNG (face/eye.png, banner.png, …),
 *                                used for the picker's icons.
 * A theme's id is a 24-character hex string BEacon assigns when the
 * theme is installed; it is NOT the theme's name, which is why this
 * module first reads the inventory and matches the target by the
 * name in the theme's manifest.
 *
 * BEacon lets a skill do this only with the "jibo-apis" permission
 * (declared in manifest.json): BEam's skill-permissions layer treats
 * any connection to 127.0.0.1 / localhost as "Jibo's own services"
 * and blocks it unless the owner agreed to that permission when the
 * skill was installed.
 */
const http = require('http');

/* ================================================================
 * History: in v1.2.5 nothing in the skill applied a theme on
 * its own — the background timer that used TARGET_THEME_NAME /
 * TARGET_TIME was disabled, because the timed Christmas Wreath
 * test was never finished and, with TARGET_TIME already past,
 * msUntilTarget() made it fire ~1.5 seconds after every start,
 * putting the wreath back on over whatever Miraenda had picked.
 * The two constants and msUntilTarget() are kept only so older
 * code that reads them does not break; no live code path uses
 * them.
 *
 * v1.3.0 is the finished version of that automatic part: the
 * background now switches eyes ONLY from the owner's saved
 * configuration (config.js) — a selected holiday, a birthday,
 * or a custom event whose day has arrived — silently, the way
 * v1.1.4 proved. Nothing is hardcoded any more.
 * ================================================================ */
const TARGET_THEME_NAME = 'Christmas Wreath';
const TARGET_TIME = '18:05';

const BEACON_HOST = '127.0.0.1';
const BEACON_PORT = 8123;
const REQUEST_TIMEOUT_MS = 10000;

/* One HTTP call to BEacon. cb(err, statusCode, parsedJson, rawText). */
function request(method, pathName, body, cb) {
  let data = null;
  if (body !== null && body !== undefined) {
    try { data = JSON.stringify(body); } catch (e) { data = null; }
  }
  const options = {
    host: BEACON_HOST,
    port: BEACON_PORT,
    path: pathName,
    method: method,
    headers: { 'Accept': 'application/json' }
  };
  if (data !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.headers['Content-Length'] = Buffer.byteLength(data);
  }
  let finished = false;
  function done(err, status, json, raw) {
    if (finished) return;
    finished = true;
    cb(err, status, json, raw);
  }
  let req;
  try {
    req = http.request(options, function (res) {
      const chunks = [];
      res.on('data', function (chunk) { chunks.push(chunk); });
      res.on('end', function () {
        const raw = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(raw); } catch (e) { /* not JSON */ }
        done(null, res.statusCode, json, raw);
      });
    });
  } catch (e) {
    done(e);
    return;
  }
  req.on('error', function (err) { done(err); });
  req.setTimeout(REQUEST_TIMEOUT_MS, function () {
    req.abort();
    done(new Error('BEacon did not answer within ' + (REQUEST_TIMEOUT_MS / 1000) + ' seconds'));
  });
  if (data !== null) req.write(data);
  req.end();
}

/*
 * GET /api/people — Jibo's loop (v1.3.0, for the Birthdays
 * setup). BEacon returns the people in Jibo's loop; each person
 * carries a birthday as "YYYY-MM-DD" or null (BEacon's own
 * add-person flow does not set one, so nulls are common) and a
 * gender. Each person comes back as { id, name, gender,
 * birthday, isJibo } with gender 'female' | 'male' | null and
 * birthday { year, month, day } | null.
 *
 * v1.3.1 — THE ANSWER'S REAL SHAPE. On Miraenda's Jibo the
 * answer is HTTP 200 but NOT a bare array and NOT a
 * { people: [...] } / { loop: [...] } wrapper: it is an object
 * whose top-level keys name the loop's roles — "owner",
 * "robot", and bookkeeping fields (a last-will/sync entry) —
 * with each person an object value under a key. v1.3.0 only
 * accepted the array shapes, so "Add from loop" failed with a
 * raw JSON dump that ran off the error screen. The people are
 * now GATHERED from whatever shape arrives (collectPeople):
 * any array found under any key contributes its people, and
 * any object value that itself looks like a person counts as
 * one — the owner/robot-keyed layout included.
 */
function normalizeGender(g) {
  if (g === null || g === undefined) return null;
  const s = String(g).toLowerCase();
  if (s.charAt(0) === 'f') return 'female';
  if (s.charAt(0) === 'm') return 'male';
  return null;
}

function normalizePerson(p) {
  p = p || {};
  let name = '';
  if (typeof p.name === 'string' && p.name) name = p.name;
  if (!name) {
    const parts = [];
    if (p.firstName) parts.push(String(p.firstName));
    if (p.lastName) parts.push(String(p.lastName));
    name = parts.join(' ');
  }
  if (!name && p.displayName) name = String(p.displayName);
  if (!name && p.writtenName) name = String(p.writtenName);
  if (!name) name = 'Unnamed';
  let birthday = null;
  if (typeof p.birthday === 'string') {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(p.birthday);
    if (m) birthday = { year: parseInt(m[1], 10), month: parseInt(m[2], 10), day: parseInt(m[3], 10) };
  } else if (typeof p.birthday === 'number' && isFinite(p.birthday) && p.birthday > 0) {
    /* A raw loop node carries its birthday as epoch
       milliseconds (BEacon's mapped members stringify
       it before answering — see below — but a raw
       shape costs nothing to accept). Read as a UTC
       date, the way BEacon itself stringifies it. */
    const bd = new Date(p.birthday);
    birthday = { year: bd.getUTCFullYear(), month: bd.getUTCMonth() + 1, day: bd.getUTCDate() };
  }
  /* v1.8.4: the member's creation time, as epoch
     milliseconds. BEacon's mapped members carry it as
     `created`; for the ROBOT member it is Jibo's own
     birthday (see jiboBirthdayFromPeople). */
  let createdMs = null;
  if (typeof p.created === 'number' && isFinite(p.created) && p.created > 0) {
    createdMs = p.created;
  } else if (typeof p.created === 'string' && p.created) {
    const cms = Date.parse(p.created);
    if (isFinite(cms) && cms > 0) createdMs = cms;
  } else if (p.created instanceof Date && isFinite(p.created.getTime()) && p.created.getTime() > 0) {
    createdMs = p.created.getTime();
  }
  return {
    id: (p.id !== undefined && p.id !== null) ? p.id : null,
    name: name,
    gender: normalizeGender(p.gender),
    birthday: birthday,
    createdMs: createdMs,
    isJibo: !!p.isJibo ||
      (typeof p.type === 'string' && p.type.toLowerCase() === 'robot')
  };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/* Does this object itself look like one person? A name (or the
   parts of one), a birthday, a gender, or an id together with
   a type / isJibo marker. Bookkeeping values (timestamps, sync
   state, nested settings) have none of these and are skipped. */
function looksLikePerson(v) {
  if (!isPlainObject(v)) return false;
  if (typeof v.name === 'string' && v.name) return true;
  if (v.firstName || v.lastName || v.displayName) return true;
  if (v.birthday !== undefined || v.gender !== undefined) return true;
  if (v.id !== undefined && v.id !== null &&
      (v.type !== undefined || v.isJibo !== undefined)) return true;
  return false;
}

/*
 * Gather every person hiding in a GET /api/people answer,
 * whatever shape BEacon used. Returns { people, recognized }:
 * `people` holds the raw person objects found — from a bare
 * array, from an array under any key (people, loop, or any
 * other), from person-shaped object values under keys (the
 * owner/robot layout), or nested one level inside wrapper
 * objects. `recognized` is true when the answer used a known
 * container (a bare array or a people/loop array): an EMPTY
 * loop in a known shape is a valid answer, while an answer in
 * no known shape with nobody in it is a failure worth
 * reporting. The same person appearing twice (e.g. as "owner"
 * and again in a list) is gathered once.
 */
function collectPeople(json) {
  const people = [];
  const recognized = Array.isArray(json) ||
    (isPlainObject(json) && (Array.isArray(json.people) || Array.isArray(json.loop)));
  function walk(v, depth) {
    if (v === null || v === undefined || depth > 4) return;
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) walk(v[i], depth + 1);
      return;
    }
    if (!isPlainObject(v)) return;
    if (looksLikePerson(v)) {
      if (people.indexOf(v) < 0) people.push(v);
      return; /* a person is a leaf: don't dig inside them */
    }
    const keys = Object.keys(v);
    for (let i = 0; i < keys.length; i++) walk(v[keys[i]], depth + 1);
  }
  walk(json, 0);
  return { people: people, recognized: recognized };
}

function dedupePeople(people) {
  const seen = {};
  const out = [];
  people.forEach(function (p) {
    if (p.id !== null && p.id !== undefined) {
      const k = 'id:' + String(p.id);
      if (seen[k]) return;
      seen[k] = true;
    }
    out.push(p);
  });
  return out;
}

/* A short, screen-sized description of what a /api/people
   answer looked like, for the error screen: the top-level
   keys BEacon sent, in one short line — instead of v1.3.0's
   raw JSON dump, which wrapped past the panel and was cut
   off before it said anything useful. */
function describeAnswer(json) {
  if (json === null || json === undefined) return 'it sent no JSON';
  if (Array.isArray(json)) return 'it sent a list of ' + json.length;
  if (typeof json === 'object') {
    const keys = Object.keys(json).map(function (k) {
      return k.length > 24 ? k.slice(0, 24) + '\u2026' : k;
    });
    if (!keys.length) return 'it sent an empty object';
    let s = 'it sent: ' + keys.slice(0, 5).join(', ');
    if (keys.length > 5) s += ', \u2026';
    return s;
  }
  return 'it sent ' + typeof json;
}

function listPeople(cb) {
  request('GET', '/api/people', null, function (err, status, json, raw) {
    if (err) { cb(err); return; }
    if (status !== 200) {
      cb(new Error('Listing the loop failed — ' + errText(null, status, json, raw)));
      return;
    }
    const found = collectPeople(json);
    if (!found.people.length && !found.recognized) {
      cb(new Error('Listing the loop failed — BEacon answered, but no people ' +
        'could be found in its answer (' + describeAnswer(json) + ').'));
      return;
    }
    cb(null, dedupePeople(found.people.map(normalizePerson)));
  });
}

/*
 * v1.8.4 — JIBO'S OWN BIRTHDAY, FROM BEACON. The robot
 * is a member of his own loop, and BEacon DOES keep his
 * birthday: in BEacon's own source (BEam,
 * @be/be/beacon/lib/people.js — the same source the
 * endpoints at the top of this file came from) the
 * robot member's birthday is his loop node's creation
 * time. BEacon's People panel sets it through
 * POST /api/people/robot-birthday, which stores the
 * owner's chosen date as the robot node's `created`
 * ("Jibo says his birthday from his own loop member's
 * created time"), and GET /api/people reports every
 * member — the robot included — with both a `birthday`
 * string ("YYYY-MM-DD", from a birthday stored on the
 * node itself) and `created` as epoch milliseconds.
 *
 * So the robot's birthday is read from the SAME
 * /api/people answer the loop screen already reads —
 * no new endpoint, no new permission: the robot
 * member's own `birthday` when one is stored, else
 * his `created` date. Dates are read as UTC, the way
 * BEacon itself stringifies them (it saves birthdays
 * at noon UTC so the day is the same everywhere).
 * Returns { year, month, day }, or null when the loop
 * has no robot in it or he carries no usable date —
 * the caller then keeps whatever date it already had
 * (config.js falls back to January 31, Miraenda's
 * Jibo's birthday, when nothing was ever detected).
 */
function plausibleYMD(year, month, day) {
  if (!year || !month || !day) return false;
  if (year < 2014 || year > new Date().getFullYear()) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day;
}

function jiboBirthdayFromPeople(people) {
  const list = people || [];
  let robot = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i].isJibo) { robot = list[i]; break; }
  }
  if (!robot) return null;
  if (robot.birthday &&
      plausibleYMD(robot.birthday.year, robot.birthday.month, robot.birthday.day)) {
    return { year: robot.birthday.year, month: robot.birthday.month, day: robot.birthday.day };
  }
  if (robot.createdMs) {
    const cd = new Date(robot.createdMs);
    const ymd = { year: cd.getUTCFullYear(), month: cd.getUTCMonth() + 1, day: cd.getUTCDate() };
    if (plausibleYMD(ymd.year, ymd.month, ymd.day)) return ymd;
  }
  return null;
}

/* Ask BEacon for the loop and pick the robot's own
   birthday out of it. cb(err, { year, month, day } | null)
   — null is a successful "BEacon has no birthday for
   him", not an error. */
function detectJiboBirthday(cb) {
  listPeople(function (err, people) {
    if (err) { cb(err); return; }
    cb(null, jiboBirthdayFromPeople(people));
  });
}

function errText(err, status, json, raw) {
  if (err) return String(err && err.message ? err.message : err);
  if (json && json.error) return String(json.error);
  if (json && json.message) return String(json.message);
  if (raw) return 'HTTP ' + status + ': ' + raw.slice(0, 160);
  return 'HTTP ' + status;
}

/* GET /api/themes. cb(err, inventory). */
function listThemes(cb) {
  request('GET', '/api/themes', null, function (err, status, json, raw) {
    if (err) { cb(err); return; }
    if (status !== 200 || !json || !Array.isArray(json.themes)) {
      cb(new Error('Listing themes failed — ' + errText(null, status, json, raw)));
      return;
    }
    cb(null, json);
  });
}

/*
 * The picker's inventory fetch (v1.2.5). One GET /api/themes is
 * NOT trusted as the complete list: BEacon builds its answer by
 * scanning the themes it has on disk, and a scan that is still
 * under way (Jibo just started, themes just installed, BEacon
 * busy) can answer with only PART of the installed themes. The
 * v1.2.4 picker took that first answer as final, computed its
 * page count from it, and every theme past the cut-off point
 * (Miraenda saw the list end at "Peppermint") was unreachable —
 * Next simply greyed out. It only happened some of the time
 * because the short answer only happens some of the time.
 *
 * This fetch asks again: it keeps the LONGEST answer it gets,
 * and stops once two answers in a row name exactly the same set
 * of theme ids (the list has settled), or after 3 fetches. The
 * picker therefore pages through every installed theme, however
 * many there are, even if the first answer came back short.
 */
function themeIdSet(inventory) {
  const ids = {};
  (inventory.themes || []).forEach(function (t) {
    if (t && t.id !== undefined && t.id !== null) ids[String(t.id)] = true;
  });
  return ids;
}

function sameIdSet(a, b) {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  for (let i = 0; i < ka.length; i++) { if (!b[ka[i]]) return false; }
  return true;
}

function listThemesStable(cb) {
  const MAX_FETCHES = 3;
  const RETRY_DELAY_MS = 350;
  let best = null;
  let prevIds = null;
  let fetches = 0;
  let finished = false;
  function finish(err, inv) {
    if (finished) return;
    finished = true;
    cb(err, inv);
  }
  function attempt() {
    listThemes(function (err, inventory) {
      if (finished) return;
      fetches++;
      if (err) {
        if (best) { finish(null, best); return; }
        if (fetches >= MAX_FETCHES) { finish(err); return; }
        setTimeout(attempt, RETRY_DELAY_MS);
        return;
      }
      if (!best || (inventory.themes || []).length > (best.themes || []).length) {
        best = inventory;
      }
      const ids = themeIdSet(inventory);
      if (prevIds && sameIdSet(prevIds, ids)) { finish(null, best); return; }
      prevIds = ids;
      if (fetches >= MAX_FETCHES) { finish(null, best); return; }
      setTimeout(attempt, RETRY_DELAY_MS);
    });
  }
  attempt();
}

/*
 * Apply a theme by its manifest name ('None' = stock look).
 * cb(result) with result = { ok, lines } — lines are plain-English
 * step-by-step notes meant to be shown on Jibo's screen as the test
 * evidence: what was tried and what BEacon answered.
 */
function applyThemeByName(name, cb) {
  const lines = [];
  const stamp = new Date().toLocaleTimeString();
  lines.push('[' + stamp + '] Holiday Eyes test starting.');
  if (String(name).toLowerCase() === 'none') {
    lines.push('Target: None (the stock look).');
    lines.push('Sending POST /api/themes/apply with id null…');
    request('POST', '/api/themes/apply', { id: null }, function (err, status, json, raw) {
      if (err || status !== 200) {
        lines.push('FAILED — ' + errText(err, status, json, raw));
        cb({ ok: false, lines: lines });
        return;
      }
      lines.push('BEacon answered HTTP ' + status + '.');
      lines.push('Active theme is now: None (stock).');
      lines.push(json && json.live && json.live.live
        ? 'BEacon says the change is LIVE on his face now.'
        : 'BEacon saved it for his next start (not live yet).');
      lines.push('TEST RESULT: the skill CAN change the theme.');
      cb({ ok: true, lines: lines });
    });
    return;
  }
  lines.push('Target theme: "' + name + '"');
  lines.push('Asking BEacon what themes are installed (GET /api/themes)…');
  listThemes(function (err, inventory) {
    if (err) {
      lines.push('FAILED — ' + err.message);
      cb({ ok: false, lines: lines });
      return;
    }
    const names = inventory.themes.map(function (t) {
      return (t.manifest && t.manifest.name) || '(unnamed)';
    });
    lines.push('BEacon answered: ' + inventory.themes.length + ' theme(s) installed' +
      (names.length ? ' — ' + names.join(', ') : '') + '.');
    lines.push('Theme active right now: ' +
      (inventory.active ? nameOf(inventory, inventory.active) : 'None (stock)') + '.');
    let match = null;
    inventory.themes.forEach(function (t) {
      const n = (t.manifest && t.manifest.name) || '';
      if (n.toLowerCase() === String(name).toLowerCase()) match = t;
    });
    if (!match) {
      lines.push('FAILED — no installed theme is named "' + name + '".');
      lines.push('Install it in BEacon first (Store, or upload its ZIP),');
      lines.push('or fix TARGET_THEME_NAME in beacon-theme.js.');
      cb({ ok: false, lines: lines });
      return;
    }
    lines.push('Found it: id ' + match.id + '.');
    lines.push('Sending POST /api/themes/apply with that id…');
    request('POST', '/api/themes/apply', { id: match.id }, function (err2, status, json, raw) {
      if (err2 || status !== 200) {
        lines.push('FAILED — ' + errText(err2, status, json, raw));
        cb({ ok: false, lines: lines });
        return;
      }
      lines.push('BEacon answered HTTP ' + status + '.');
      lines.push('Active theme is now: ' + (json.active ? nameOf(json, json.active) : 'None (stock)') + '.');
      lines.push(json.live && json.live.live
        ? 'BEacon says the change is LIVE on his face now.'
        : 'BEacon saved it for his next start (not live yet).');
      lines.push('TEST RESULT: the skill CAN change the theme.');
      cb({ ok: true, lines: lines });
    });
  });
}

function nameOf(inventory, id) {
  let found = null;
  (inventory.themes || []).forEach(function (t) { if (t.id === id) found = t; });
  return found ? ((found.manifest && found.manifest.name) || id) : id;
}

/*
 * The picker's list, built from a GET /api/themes inventory:
 * the stock look first (id null, "None (stock)" — v1.6.0;
 * it was "None (stock eyes)" before), then one
 * entry per installed theme, each marked active when it is the
 * theme BEacon says is on now. The themes are SORTED A–Z by name
 * (v1.2.0, Miraenda's call), ignoring a leading "The", "A" or "An"
 * so e.g. "The Christmas Wreath" files under C. Pure data —
 * index.js turns these entries into round icons.
 */
function sortKey(name) {
  return String(name).replace(/^(the|a|an)\s+/i, '').toLowerCase();
}

function pickerEntries(inventory) {
  const entries = [{ id: null, name: 'None (stock)', active: !inventory.active }];
  /* v1.2.5 hardening: skip entries that are not objects or have
     no id, drop duplicate ids (first one wins), and coerce the
     name to a string — one malformed entry in BEacon's answer
     must never break the whole list. */
  const seen = {};
  const themes = [];
  (inventory.themes || []).forEach(function (t) {
    if (!t || t.id === undefined || t.id === null) return;
    const key = String(t.id);
    if (seen[key]) return;
    seen[key] = true;
    let name = '';
    if (t.manifest && t.manifest.name !== undefined && t.manifest.name !== null) {
      name = String(t.manifest.name);
    }
    if (!name) name = '(unnamed theme)';
    themes.push({
      id: t.id,
      name: name,
      active: !!t.active || (!!inventory.active && t.id === inventory.active)
    });
  });
  themes.sort(function (a, b) {
    const ka = sortKey(a.name), kb = sortKey(b.name);
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });
  return entries.concat(themes);
}

/*
 * Apply one theme by its BEacon id (null = None, the stock look).
 * `label` is the name shown on screen for it. cb(result) with
 * result = { ok, lines, activeId } — lines are the same kind of
 * plain-English step-by-step readout applyThemeByName produces,
 * and activeId is the id BEacon reports active afterwards (null
 * when the stock look is active, undefined when unknown).
 */
function applyThemeById(id, label, cb) {
  const lines = [];
  const stamp = new Date().toLocaleTimeString();
  lines.push('[' + stamp + '] Putting on: ' + label);
  lines.push(id === null
    ? 'Sending POST /api/themes/apply with id null (None)…'
    : 'Sending POST /api/themes/apply with id ' + id + '…');
  request('POST', '/api/themes/apply', { id: id }, function (err, status, json, raw) {
    if (err || status !== 200 || !json) {
      lines.push('BEacon could not do it — ' + errText(err, status, json, raw));
      lines.push('Nothing was changed. Tap "Pick eyes" to try again.');
      cb({ ok: false, lines: lines, activeId: undefined });
      return;
    }
    lines.push('BEacon answered HTTP ' + status + '.');
    lines.push('Active theme is now: ' + (json.active ? nameOf(json, json.active) : 'None (stock)') + '.');
    lines.push(json.live && json.live.live
      ? 'BEacon says the change is LIVE on his face now.'
      : 'BEacon saved it for his next start (not live yet).');
    lines.push('Done — "' + label + '" is on.');
    cb({ ok: true, lines: lines, activeId: json.active || null });
  });
}

/* One HTTP GET to BEacon expecting a binary (image) answer.
   cb(err, statusCode, buffer). */
function requestBinary(pathName, cb) {
  const options = {
    host: BEACON_HOST,
    port: BEACON_PORT,
    path: pathName,
    method: 'GET',
    headers: { 'Accept': 'image/png' }
  };
  let finished = false;
  function done(err, status, buf) {
    if (finished) return;
    finished = true;
    cb(err, status, buf);
  }
  let req;
  try {
    req = http.request(options, function (res) {
      const chunks = [];
      res.on('data', function (chunk) { chunks.push(chunk); });
      res.on('end', function () { done(null, res.statusCode, Buffer.concat(chunks)); });
    });
  } catch (e) {
    done(e);
    return;
  }
  req.on('error', function (err) { done(err); });
  req.setTimeout(REQUEST_TIMEOUT_MS, function () {
    req.abort();
    done(new Error('BEacon did not answer within ' + (REQUEST_TIMEOUT_MS / 1000) + ' seconds'));
  });
  req.end();
}

/*
 * A theme's picture for the picker's round icons (v1.2.0).
 * BEacon serves a theme's own files at GET /api/themes/asset
 * (BEam server.js; lib/themes.js asset() only accepts the names
 * in lib/theme-package.js FILES, which include both of these):
 *   ?id=<theme id>&name=face/eye.png  — the theme's eye itself
 *   ?id=<theme id>&name=banner.png   — the theme's banner (the
 *     eye as a 620x620 square at (330, 50) in a 1280x720 frame;
 *     index.js crops that square out for the icon)
 * cb(err, { dataUri, banner }) — the PNG as a data URI, so
 * index.js can build a PIXI texture from it without any
 * cross-origin trouble (the bytes came through this module's own
 * permitted connection, not the renderer's). Tries the eye
 * first, then the banner; a theme with neither (e.g. a 3D-eye
 * theme with no banner) gets an error and the picker keeps its
 * placeholder icon.
 */
function themeIcon(id, cb) {
  if (id === null || id === undefined) {
    cb(new Error('The stock look has no theme picture'));
    return;
  }
  function asset(name, isBanner) {
    const pathName = '/api/themes/asset?id=' + encodeURIComponent(id) +
      '&name=' + encodeURIComponent(name);
    requestBinary(pathName, function (err, status, buf) {
      if (!err && status === 200 && buf && buf.length > 0) {
        cb(null, { dataUri: 'data:image/png;base64,' + buf.toString('base64'), banner: isBanner });
        return;
      }
      if (!isBanner) { asset('banner.png', true); return; }
      cb(new Error('BEacon has no picture for this theme'));
    });
  }
  asset('face/eye.png', false);
}

/* Milliseconds from now until TARGET_TIME on Jibo's local clock.
   If that time has already passed today, returns a small delay so
   the test fires right away instead of waiting until tomorrow. */
function msUntilTarget() {
  const parts = String(TARGET_TIME).split(':');
  const hh = parseInt(parts[0], 10) || 0;
  const mm = parseInt(parts[1], 10) || 0;
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
  const ms = target.getTime() - now.getTime();
  return ms > 0 ? ms : 1500;
}

module.exports = {
  TARGET_THEME_NAME: TARGET_THEME_NAME,
  TARGET_TIME: TARGET_TIME,
  listThemes: listThemes,
  listThemesStable: listThemesStable,
  listPeople: listPeople,
  jiboBirthdayFromPeople: jiboBirthdayFromPeople,
  detectJiboBirthday: detectJiboBirthday,
  collectPeople: collectPeople,
  describeAnswer: describeAnswer,
  normalizeGender: normalizeGender,
  pickerEntries: pickerEntries,
  themeIcon: themeIcon,
  applyThemeByName: applyThemeByName,
  applyThemeById: applyThemeById,
  msUntilTarget: msUntilTarget
};
