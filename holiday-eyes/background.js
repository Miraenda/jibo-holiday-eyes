'use strict';
/*
 * Holiday Eyes — background script (package.json "jibo.background").
 *
 * v1.3.0: THE CONFIGURATION-DRIVEN SWITCH. This is the finished
 * version of the automatic part. The background reads the
 * owner's saved setup (config.js — holidays they selected,
 * birthdays, custom events) and, when a configured day arrives,
 * puts that day's eyes on SILENTLY: eyes only, no screen ever
 * opens (the pattern v1.1.4 proved on Miraenda's Jibo at the
 * 6:05 PM test). What is on for a date is config.js's
 * resolveForDate() — a configured day whose eyes are not
 * installed resolves to nothing, and nothing changes.
 *
 * It checks shortly after start, every 10 minutes, and once
 * just after each midnight (so New Year's eyes land at
 * midnight, the moment the day turns — Miraenda's call). Each
 * configured day's eyes are applied ONCE: what was applied is
 * remembered in the config (auto.lastDate / auto.themeId), so
 * the background never fights the owner over the eyes later
 * the same day. If the setup changes for today, the new eyes
 * are applied at the next check.
 *
 * v1.8.4: before resolving, each check also asks BEacon
 * for the robot's own birthday (the robot member of his
 * loop carries it — see beacon-theme.js) and caches it
 * in the setup, so the Jibo's Birthday holiday falls on
 * THIS Jibo's birthday, not a hardcoded date. Detection
 * is best-effort: a Jibo BEacon has no birthday for
 * keeps the last detected date, or the January 31
 * fallback in config.js.
 *
 * v1.10.1: HANUKKAH RUNS ALL EIGHT DAYS (Miraenda,
 * Dec 29, 2026 — her call, open since the evening
 * starts landed in v1.6.5). The resolver change is
 * in config.js (hanukkahState): the eyes come on at
 * 6:00pm on the first day as before and stay on
 * through the eighth day. For this script the whole
 * of Hanukkah is one special stretch, like Eid: the
 * current eye noted before the first evening goes
 * back on only after the eighth day ends. Christmas
 * takes priority over Hanukkah on an overlap day
 * (her ruling the same day — in 2027, Dec 25), also
 * in config.js; a Christmas Day in the middle of
 * Hanukkah's run is simply another special day hard
 * on the heels of the last, and the stretch — and
 * the noted current eye — carries through it.
 *
 * v1.10.0: THE CURRENT EYE GOES BACK ON. Before the
 * special-day eyes go on, the check notes the current
 * eye — the eye on at that moment, stock included —
 * in the setup (config.js currentEye), and on the
 * first ordinary day after the special day it puts
 * that current eye back on, once. See noteCurrentEye
 * and putCurrentEyeBack below for the exact rules,
 * including never fighting an eye the owner put on
 * themselves in between.
 *
 * History: v1 was a hardcoded timer that applied the Christmas
 * Wreath at TARGET_TIME — a test that was never finished, and
 * with the target time already past it fired ~1.5 s after every
 * start, undoing whatever eyes Miraenda had picked. v1.2.5
 * turned that timer off entirely. Nothing of it remains: no
 * theme name and no time is hardcoded here any more.
 */
const beaconTheme = require('./beacon-theme');
const config = require('./config');

let apiRef = null;
let timers = [];
let checking = false;
/* Tests substitute a fixed clock; on Jibo this is the real one. */
let clockFn = function () { return new Date(); };

function log(msg) {
  if (apiRef && apiRef.log && apiRef.log.info) {
    try { apiRef.log.info(msg); } catch (e) { /* logging is best-effort */ }
  }
}

function anythingConfigured(cfg) {
  return Object.keys(cfg.holidays || {}).length > 0 ||
    (cfg.birthdays || []).length > 0 ||
    (cfg.events || []).length > 0;
}

/*
 * v1.8.4: keep the cached Jibo's Birthday honest before
 * resolving today. BEacon knows the robot's own
 * birthday (beacon-theme.js detectJiboBirthday — the
 * robot member of his loop carries it); ask, and when
 * the answer is a date that differs from the one in
 * the setup, save the new one first, so the eyes land
 * on the right day. Any failure — BEacon unreachable,
 * no robot in the loop, no birthday on him — leaves
 * the setup exactly as it was: the last detected date,
 * or config.js's January 31 fallback when none was
 * ever detected. Calls back with the (possibly
 * updated) setup either way.
 */
function refreshJiboBirthday(cb) {
  const cfg = config.load();
  beaconTheme.detectJiboBirthday(function (err, found) {
    if (!err && found && !config.sameJiboBirthday(cfg.jiboBirthday, found)) {
      cfg.jiboBirthday = found;
      config.save(cfg);
      log('Holiday Eyes: Jibo\u2019s birthday, from BEacon, is ' +
        config.formatDay(found.month, found.day) +
        (found.year ? ', ' + found.year : '') + '.');
    }
    cb(cfg);
  });
}

/*
 * One check: does today have eyes in the setup, and are they
 * already on (by us)? If they belong on and are not on yet, put
 * them on — silently, through BEacon, exactly like a picker tap
 * but with no screen involved. cb(err, target|null) when given.
 */
function checkNow(cb) {
  const done = function (err, target) { if (cb) cb(err, target || null); };
  if (checking) { done(null, null); return; }
  checking = true;
  refreshJiboBirthday(function (cfg) {
  if (!anythingConfigured(cfg)) { checking = false; done(null, null); return; }
  beaconTheme.listThemesStable(function (err, inventory) {
    if (err) {
      checking = false;
      log('Holiday Eyes: could not ask BEacon about themes — ' + err.message);
      done(err, null);
      return;
    }
    const entries = beaconTheme.pickerEntries(inventory);
    const now = clockFn();
    const target = config.resolveForDate(cfg, entries, now);
    if (!target) { putCurrentEyeBack(cfg, inventory, entries, now, done); return; }
    const todayKey = config.dateKey(now);
    if (cfg.auto && cfg.auto.lastDate === todayKey && cfg.auto.themeId === target.themeId) {
      checking = false;
      done(null, null); /* already put on today — leave the eyes alone */
      return;
    }
    /* v1.10.0: note the current eye before the special-day
       eyes replace it — unless the eye on is one of our own
       special-day eyes already (a later rotation window, a
       multi-day holiday's later day, another special day
       hard on the heels of the last): then the current eye
       noted before the whole stretch stands, and is never
       overwritten with a special-day eye. */
    const activeId = inventory.active || null;
    const oursOn = activeId !== null && cfg.auto && cfg.auto.themeId === activeId;
    beaconTheme.applyThemeById(target.themeId, target.themeName, function (result) {
      checking = false;
      if (result.ok) {
        const fresh = config.load();
        fresh.auto = { lastDate: todayKey, themeId: target.themeId };
        if (!oursOn) {
          fresh.currentEye = { themeId: activeId };
          log('Holiday Eyes: the current eye is "' +
            nameOfEntry(entries, activeId) + '" — it goes back on after ' +
            target.label + '.');
        }
        config.save(fresh);
        log('Holiday Eyes put on "' + target.themeName + '" for ' +
          target.label + ' (' + target.kind + ').');
        done(null, target);
      } else {
        log('Holiday Eyes could not put on "' + target.themeName + '" for ' +
          target.label + '; will try again at the next check.');
        done(null, null);
      }
    });
  });
  });
}

/* The picker's name for an eye id (null = the stock look). */
function nameOfEntry(entries, id) {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].id === id) return entries[i].name;
  }
  return id === null ? 'None (stock)' : String(id);
}

/*
 * v1.10.0: an ordinary day — nothing resolves — with a
 * current eye noted from before a special day. Is it
 * time to put the current eye back on?
 *
 * Only when the special-day eyes are still the ones on
 * (the eye active now is the one the background last
 * put on, cfg.auto): then the current eye goes back
 * on, once, and the note is forgotten.
 *
 * If the eyes on are NOT the special-day eyes, the
 * owner has been at the eyes themselves since — they
 * put a different eye on, or they already put the
 * current eye back with their own hands. Either way
 * the noted eye is stale: the eye they have on now IS
 * their current eye. The note is forgotten and the
 * eyes are left alone — the background never fights a
 * hand change, and the next special day notes the eye
 * on then, afresh.
 *
 * If the noted current eye has been uninstalled since
 * it was noted, there is nothing to put back: the note
 * is forgotten, the special-day eyes simply stay, and
 * it is logged.
 *
 * One more wait: a check can resolve to nothing in the
 * middle of a special day — a rotation window whose
 * theme is not installed does nothing, by the usual
 * rule, but the special day is not over. So before
 * putting the current eye back, today is probed hour
 * by hour: if any hour of today still resolves to
 * special-day eyes, the day is still a special day
 * and nothing changes. The current eye goes back
 * once, after the whole stretch — rotations and
 * multi-day holidays included — has ended.
 */
function putCurrentEyeBack(cfg, inventory, entries, now, done) {
  const noted = cfg.currentEye;
  if (!noted) { checking = false; done(null, null); return; }
  const activeId = inventory.active || null;
  const specialId = cfg.auto ? cfg.auto.themeId : null;
  if (!specialId || activeId !== specialId) {
    const fresh = config.load();
    fresh.currentEye = null;
    config.save(fresh);
    checking = false;
    done(null, null);
    return;
  }
  for (let h = 0; h < 24; h++) {
    const probe = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, 30, 0);
    if (config.resolveForDate(cfg, entries, probe)) {
      checking = false;
      done(null, null); /* still a special day — the current eye waits */
      return;
    }
  }
  const backId = noted.themeId;
  let backEntry = null;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].id === backId) { backEntry = entries[i]; break; }
  }
  if (!backEntry) {
    const fresh = config.load();
    fresh.currentEye = null;
    config.save(fresh);
    log('Holiday Eyes: the current eye noted before the special day is ' +
      'no longer installed — leaving the eyes as they are.');
    checking = false;
    done(null, null);
    return;
  }
  beaconTheme.applyThemeById(backId, backEntry.name, function (result) {
    checking = false;
    if (result.ok) {
      const fresh = config.load();
      fresh.currentEye = null;
      fresh.auto = {
        lastDate: fresh.auto ? fresh.auto.lastDate : null,
        themeId: backId
      };
      config.save(fresh);
      log('Holiday Eyes put the current eye back on ("' + backEntry.name + '").');
      done(null, null);
    } else {
      log('Holiday Eyes could not put the current eye back on ("' +
        backEntry.name + '"); will try again at the next check.');
      done(null, null);
    }
  });
}

function msUntilAfterMidnight(now) {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5, 0);
  const ms = t.getTime() - now.getTime();
  return ms > 1000 ? ms : 1000;
}

function armMidnight() {
  const id = setTimeout(function () {
    checkNow();
    armMidnight();
  }, msUntilAfterMidnight(clockFn()));
  timers.push(id);
}

function clearTimers() {
  timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
  timers = [];
}

function start(api) {
  apiRef = api || null;
  clearTimers();
  timers.push(setTimeout(function () { checkNow(); }, 4000));
  timers.push(setInterval(function () { checkNow(); }, 10 * 60 * 1000));
  armMidnight();
  log('Holiday Eyes v1.10.1: automatic switching is on, following the saved configuration.');
}

function stop() {
  clearTimers();
}

module.exports = {
  start: start,
  stop: stop,
  /* For the offline harness only — not used on Jibo. */
  _checkNow: checkNow,
  _setClock: function (fn) { clockFn = fn || function () { return new Date(); }; }
};
