/* Resort Marketer portal (Booking App update 51; drag to reorder photos, 3 uploads at once, photo crop, quick sign-in with
 * biometrics + PIN keypad, and the RD Marketer app since 2026-12-11). Sign in: activateLicense(key) then verifyPin(pin, key).
 * Calls: mkGet, mkCheckSlug, mkSaveProfile, mkSaveCard (update 57), mkUpload, mkSaveResort, mkDeleteResort, mkOrder, mkPhotos.
 * Update 57: the public link is created once in its own card (then only the address shows), the link preview card has its
 *   own save, up to 3 more mobile numbers, resort address / map link / rates. */
(function () {
  'use strict';
  var API = String(window.RD_API_URL || '').trim();
  var $ = function (id) { return document.getElementById(id); };
  var TOKEN = '', KEY = '', D = null, BASE = 'https://rdbookingms.com/', LIM = { resorts: 10, sections: 1, photos: 50, total: 50, batch: 3 };      // Code 64: 50 photos (the server says)
  // 2026-12-11 (update 63): one photo folder per resort, 30 photos at most, 3 per pick
  var PH_DIR = 'Resort Gallery';
  /* 2026-12-11 (Code 64): the phone keyboard never opens by itself. TOUCH = a touch screen (no fine pointer); fx(el) focuses
   * a text box only on a computer, else scrolls to it and outlines it for a moment; noKb() leaves a text box (view or pop-up change). */
  var TOUCH = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
  function isTxt(el) { return !!el && (/^(TEXTAREA|SELECT)$/.test(el.tagName) || (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|file|range|color)$/i.test(el.type || ''))); }
  function fx(el, sel) {
    if (!el) return;
    if (!TOUCH || !isTxt(el)) { el.focus(); if (sel && el.select) el.select(); return; }
    noKb(); try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
    el.classList.remove('tap-me'); void el.offsetWidth; el.classList.add('tap-me'); setTimeout(function () { el.classList.remove('tap-me'); }, 2200);
  }
  function noKb() { var a = document.activeElement; if (isTxt(a)) a.blur(); }
  function phMax() { return (LIM && LIM.total) || 50; }
  function phBatch() { return phMax(); }      // update 66: no batch limit any more; the picked photos queue up to the resort limit
  var SUGGEST = ['Dining Area', 'Living Room', 'Pool Area', 'Bedrooms', 'Kitchen', 'Bathrooms', 'Outdoor Area', 'Amenities'];
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  try { TOKEN = sessionStorage.getItem('rd_mk_tok') || ''; KEY = localStorage.getItem('rd_mk_key') || ''; } catch (e) {}
  /* 2026-12-17 (Index 87): "Open dashboard" in the License Admin hands a provider session to this tab (sessionStorage rd_mk_prov
   * {t, k, n}). Provider view: nothing is remembered on this device (key, quick sign-in, biometrics, language), and a strip says so. */
  var PROV = null;
  try { PROV = JSON.parse(sessionStorage.getItem('rd_mk_prov') || 'null'); } catch (e) { PROV = null; }
  if (PROV && PROV.t) {
    TOKEN = PROV.t; KEY = PROV.k || '';
    (function () {
      var bar = document.createElement('div'); bar.id = 'provBar'; bar.setAttribute('role', 'status');
      bar.textContent = 'Provider view: ' + (PROV.n || 'marketer') + ' - opened without the marketer\'s PIN. Close this tab when you are done.';
      bar.style.cssText = 'position:sticky;top:0;z-index:9000;background:#7c2d12;color:#fff;font:600 13px/1.4 Inter,system-ui,sans-serif;padding:8px 14px;text-align:center';
      function put() { document.body.insertBefore(bar, document.body.firstChild); }
      if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
      document.documentElement.classList.add('mk-prov');
    })();
  } else PROV = null;

  /* 2026-12-12 (speed): round-trip timings. Each call's time here and the server's own time (o.ms) are queued; 5 or more ride
   * along with the next call (ct) and the rest go when the page is hidden. showPerfLog lists them under "SEEN BY THE APP"
   * as mk:<call>, moments as @mk:<moment>. Add ?perf=1 to the address to see them in the console too. */
  var CT = [], T0 = (window.performance && performance.now) ? 0 : Date.now(), PERF = /[?&]perf=1/.test(location.search);
  function now() { return window.performance && performance.now ? performance.now() : Date.now() - T0; }
  function ctAdd(n, rt, sv) { CT.push([n, Math.round(rt), sv >= 0 ? Math.round(sv) : -1]); if (CT.length > 60) CT.splice(0, CT.length - 60); if (PERF && window.console) console.log('[timing]', n, Math.round(rt) + ' ms', sv >= 0 ? '(server ' + Math.round(sv) + ' ms)' : ''); }
  function mark(m) { ctAdd('@mk:' + m, now(), -1); }
  function ctTake(all) { return CT.length && (all || CT.length >= 5) ? CT.splice(0, 30) : null; }
  try { document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden') return; var ct = ctTake(true);
    if (ct && /^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) try { fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, keepalive: true, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: 'noteTimings', args: [], ct: ct }) }).catch(function () {}); } catch (e) {}
  }); } catch (e) {}
  /* 2026-12-12 (speed): small pictures kept on this device (IndexedDB rd_mk_img). Picture ids never change (a new photo gets a
   * new id), so a kept copy is always right; repeat visits show photos without asking the server. Only copies under
   * IMG_KEEP_MAX characters are kept (the small ones), at most IMG_KEEP_N, the oldest dropped first. */
  var KEEPIMG = (function () {
    var IMG_KEEP_MAX = 700000, IMG_KEEP_N = 400, db = null, opening = null;
    function open() {
      if (db) return Promise.resolve(db);
      if (opening) return opening;
      var real = new Promise(function (ok) {
        try {
          var rq = indexedDB.open('rd_mk_img');      // no version: whatever version is there (a new store starts at 1)
          rq.onupgradeneeded = function () { var d = rq.result; if (!d.objectStoreNames.contains('p')) d.createObjectStore('p'); if (!d.objectStoreNames.contains('m')) d.createObjectStore('m'); };
          rq.onsuccess = function () { var d = rq.result;
            if (d.objectStoreNames.contains('p') && d.objectStoreNames.contains('m')) { db = d; ok(db); return; }
            var v = d.version + 1; d.close();      // made without its stores (e.g. by another script): add them
            var r2 = indexedDB.open('rd_mk_img', v);
            r2.onupgradeneeded = function () { var x = r2.result; if (!x.objectStoreNames.contains('p')) x.createObjectStore('p'); if (!x.objectStoreNames.contains('m')) x.createObjectStore('m'); };
            r2.onsuccess = function () { db = r2.result; ok(db); }; r2.onerror = r2.onblocked = function () { ok(null); };
          };
          rq.onerror = rq.onblocked = function () { ok(null); };
        } catch (e) { ok(null); }
      });
      opening = Promise.race([real, new Promise(function (ok) { setTimeout(function () { ok(null); }, 1500); })]);      // a blocked store never holds up the photos
      return opening;
    }
    function get(id) {
      return open().then(function (d) {
        if (!d) return null;
        return new Promise(function (ok) { try { var r = d.transaction('p').objectStore('p').get(id); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } });
      });
    }
    var adds = 0;
    function put(id, data) {
      if (!data || data.length > IMG_KEEP_MAX) return;
      open().then(function (d) {
        if (!d) return;
        try { var t = d.transaction(['p', 'm'], 'readwrite'); t.objectStore('p').put(data, id); t.objectStore('m').put(Date.now(), id); } catch (e) { return; }
        if (++adds === 20) setTimeout(prune, 4000);
      });
    }
    function prune() {
      open().then(function (d) {
        if (!d) return;
        try {
          var all = [], t = d.transaction('m'), c = t.objectStore('m').openCursor();
          c.onsuccess = function () { var cur = c.result; if (cur) { all.push([cur.key, cur.value]); cur.continue(); return; }
            if (all.length <= IMG_KEEP_N) return;
            all.sort(function (a, b) { return a[1] - b[1]; });
            var w = d.transaction(['p', 'm'], 'readwrite');
            all.slice(0, all.length - IMG_KEEP_N).forEach(function (x) { w.objectStore('p').delete(x[0]); w.objectStore('m').delete(x[0]); });
          };
        } catch (e) {}
      });
    }
    return { get: get, put: put };
  })();
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function slugify(v) { return String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function msg(id, t, cls) { var e = $(id); e.textContent = t || ''; e.className = 'msg' + (cls ? ' ' + cls : ''); }
  /* ---------- 2026-12-11 (loader): full-screen resort loader with an interaction lock ----------
   * busy(text[, part 0..1]) shows it with that label, busy('') ends that step. Every server call also holds it (api, LD.hold),
   * except the quiet ones (typing checks, background photo fetches, biometric prompts). While it shows, the overlay takes every
   * tap, keys are blocked and the page doesn't scroll. The emoji is picked at random from the pool and changes every second;
   * the bar creeps toward 92% (or follows the real part done) and fills when the last step ends. */
  var LD = (function () {
    var POOL = ['\uD83C\uDFD6\uFE0F', '\uD83C\uDFCA', '\uD83C\uDF34', '\uD83C\uDF0A', '\uD83C\uDF79', '\u2600\uFE0F', '\uD83C\uDFDD\uFE0F', '\uD83D\uDC1A'];
    var LABEL = { activateLicense: 'Checking your account...', verifyPin: 'Signing in...', bioLogin: 'Signing in...', mkGet: 'Loading resort portfolio...',
      mkSaveProfile: 'Saving changes...', mkSaveCard: 'Saving your preview card...', mkUpload: 'Uploading photos...', mkSaveResort: 'Saving the resort...',
      mkDeleteResort: 'Deleting...', mkOrder: 'Saving the order...', mkRequestResort: 'Sending your request...', getPayInfo: 'Loading plans...',
      submitPaymentReceipt: 'Sending your receipt...', changePin: 'Changing your PIN...', bioRegister: 'Turning on biometrics...', bioRemove: 'Removing the device...' };
    var QUIET = { mkCheckSlug: 1, mkPhotos: 1, bioList: 1, bioLoginBegin: 1, bioRegisterBegin: 1, mkSaveLang: 1, mkKick: 1, noteTimings: 1 };      // 2026-12-12: + mkKick (speed)      // 2026-12-12: mkSaveLang
    var calls = 0, text = '', part = -1, w = 0, on = false, emoT = null, barT = null, offT = null, last = -1, was = null;
    function emo() {
      var i; do { i = Math.floor(Math.random() * POOL.length); } while (i === last && POOL.length > 1); last = i;
      var e = $('busyE'); e.classList.add('out'); setTimeout(function () { e.textContent = POOL[i]; e.classList.remove('out'); }, 250);
    }
    function bar() { var goal = part >= 0 ? Math.max(w, Math.min(96, 8 + part * 88)) : w + (92 - w) * 0.1; w = Math.min(96, goal); $('busyB').style.width = w.toFixed(1) + '%'; }
    function paint(label) {
      var show = !!(text || calls);
      if (show) {
        clearTimeout(offT); $('busyT').textContent = text || label || 'Working...';
        $('busyS').textContent = /upload/i.test($('busyT').textContent) ? 'Please keep this page open.' : 'Please wait, this takes a few seconds.';
        if (!on) {
          on = true; w = 4; last = -1; $('busyE').textContent = POOL[Math.floor(Math.random() * POOL.length)];
          $('busyB').style.transition = 'none'; $('busyB').style.width = '4%'; void $('busyB').offsetWidth; $('busyB').style.transition = '';
          was = document.activeElement; if (was && was.blur) was.blur();
          document.documentElement.classList.add('mk-busy'); $('busy').hidden = false; try { $('busy').focus({ preventScroll: true }); } catch (e) {}
          emoT = setInterval(emo, 1000); barT = setInterval(bar, 400);
        }
        bar();
      } else if (on) {
        on = false; clearInterval(emoT); clearInterval(barT); $('busyB').style.width = '100%';
        offT = setTimeout(function () { if (on) return; $('busy').hidden = true; document.documentElement.classList.remove('mk-busy'); part = -1; }, 180);
      }
    }
    // the lock: keys never reach the page while it shows (Enter / Space submits, Tab to a button behind it, ...)
    document.addEventListener('keydown', function (e) { if (on) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    ['click', 'submit', 'touchmove', 'wheel'].forEach(function (t) { document.addEventListener(t, function (e) { if (on && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, passive: false }); });      // real taps only; the page's own clicks still run
    return {
      set: function (t, p) { text = t || ''; if (!text) part = -1; else if (typeof p === 'number') part = Math.max(0, Math.min(1, p)); paint(''); },
      hold: function (fn) { if (QUIET[fn]) return function () {}; calls++; paint(LABEL[fn]); var done = false; return function () { if (done) return; done = true; calls = Math.max(0, calls - 1); paint(''); }; },
      on: function () { return on; },
      reset: function () { calls = 0; text = ''; paint(''); }
    };
  })();
  function busy(t, p) { LD.set(t, p); }
  var toastT = null;
  function toast(t) { var e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 2600); }
  function api(fn, args, quiet) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) return Promise.reject(new Error('The server link is not set.'));
    var free = quiet ? function () {} : LD.hold(fn);      // 2026-12-11 (loader); 2026-12-12: quiet = a background refresh
    var t = now(), ct = ctTake(false);      // 2026-12-12: timings
    var call = fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: fn, args: args, ct: ct || undefined }) });
    call.then(free, free);
    return call
      .then(function (r) { return r.json(); })
      .then(function (o) {
        ctAdd('mk:' + fn, now() - t, o && typeof o.ms === 'number' ? o.ms : -1);
        if (!o || !o.ok) {
          var m = (o && o.error) || 'The server did not answer.';
          if (/SESSION_EXPIRED|LICENSE_BLOCKED|NOT_MARKETER/.test(m)) signOut(m === 'NOT_MARKETER' ? 'This key is not a Resort Marketer account.' : /LICENSE/.test(m) ? 'Your plan is not active. Sign in again to see why.' : 'Please sign in again.');
          throw new Error(m);
        }
        return o.result;
      });
  }

  /* ---------- sign in ---------- */
  function renewHtml(r, left) {
    if (!r) return '';
    var h = [r.url ? '<a class="btn sm" href="' + esc(r.url) + '" target="_blank" rel="noopener">Renew online</a>' : '',
             r.phone ? '<a class="btn sm" href="tel:' + esc(String(r.phone).replace(/[^\d+]/g, '')) + '">Call ' + esc(r.phone) + '</a>' : '',
             r.email ? '<a class="btn sm" href="mailto:' + esc(r.email) + '">Email us</a>' : ''].filter(Boolean).join(' ');
    return (r.note ? '<p class="hint">' + esc(r.note) + '</p>' : '') + (h ? '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;justify-content:' + (left ? 'flex-start' : 'center') + '">' + h + '</div>' : '');
  }
  var BLOCK = { expired: 'Your plan has ended. Your page is hidden until you renew.', disabled: 'Access has been turned off. Please contact us.', invalid: 'That license key is not recognised.',
                unreachable: 'The subscription server could not be reached. Try again in a few minutes.', nosheet: 'Your account could not be opened. Please contact us.' };
  $('siKey').value = KEY;
  var FROM_PIN = false;      // signed in with the PIN just now (then the page offers biometric login once)
  // the key + PIN check, used by the full form and by the keypad of the quick sign-in
  function signIn(k, pin, msgId, renewId) {
    $(renewId).innerHTML = ''; msg(msgId, 'Checking...');
    return api('activateLicense', [k]).then(function (a) {
      if (!a.ok) throw new Error(a.message || 'That key could not be checked.');
      var st = a.state || {};
      if (st.role !== 'Marketer') throw new Error(st.reason === 'invalid' ? BLOCK.invalid : 'This is a Resort Owner key. Sign in at rdbookingms.com instead.');
      if (!st.allowed) {
        var canPay = st.reason === 'expired' && /^\d{6}$/.test(String(pin || ''));      // update 56: renew by QR with the key and PIN just typed
        if (canPay) RN.pinAuth = { k: k, pin: pin };
        $(renewId).innerHTML = (canPay ? '<button class="btn pri" type="button" data-rnopen="pin" style="width:100%;margin-top:10px">Renew now \u2014 pay by QR</button>' : '') + renewHtml(st.renewal);
        throw new Error(BLOCK[st.reason] || 'Your account is not ready yet. Please contact us.');
      }
      return api('verifyPin', [pin, k]);
    }).then(function (v) {
      if (!v || !v.ok) { var e = new Error((v && v.message) || 'Wrong PIN.'); e.pin = true; throw e; }
      signedIn(v.token, k, true); msg(msgId, '');
      return load();
    });
  }
  function signedIn(tok, k, pin) {
    TOKEN = tok; KEY = k; FROM_PIN = !!pin;
    try { sessionStorage.setItem('rd_mk_tok', TOKEN); localStorage.setItem('rd_mk_key', KEY); } catch (e2) {}
  }
  /* 2026-12-12: a new device signs in with the registered email + PIN (emailSignIn); the license key stays as a fallback */
  var SI_KEY = false;
  function siMode(key) {
    SI_KEY = !!key; $('siKeyW').hidden = !SI_KEY; $('siEmW').hidden = SI_KEY; $('siPick').hidden = true;
    $('siUseKey').textContent = SI_KEY ? 'Sign in with your email and PIN instead' : 'Sign in with a license key instead';
  }
  $('siUseKey').onclick = function () { siMode(!SI_KEY); msg('siMsg', ''); fx($(SI_KEY ? 'siKey' : 'siEmail')); };
  function emailDone(r, pin) {
    if (!r || !r.ok) { var e = new Error((r && r.message) || 'That email and PIN do not match.'); e.pin = r && r.field !== 'email'; throw e; }
    if (r.pick) { pickShow(r, pin); return 'pick'; }
    var st = r.state || {};
    if (!r.token) {      // the plan ended: show how to renew (the same as the key sign-in)
      KEY = r.key || KEY; try { localStorage.setItem('rd_mk_key', KEY); } catch (e2) {}
      var canPay = st.reason === 'expired';
      if (canPay) RN.pinAuth = { k: KEY, pin: pin };
      $('siRenew').innerHTML = (canPay ? '<button class="btn pri" type="button" data-rnopen="pin" style="width:100%;margin-top:10px">Renew now \u2014 pay by QR</button>' : '') + renewHtml(st.renewal);
      throw new Error(BLOCK[st.reason] || 'Your account is not ready yet. Please contact us.');
    }
    signedIn(r.token, r.key, true); msg('siMsg', ''); $('siPick').hidden = true;
    return load(r.mk);      // 2026-12-12: Code 68 sends the page data with the sign-in (one call instead of two)
  }
  function pickShow(r, pin) {
    var box = $('siPick'); msg('siMsg', '');
    box.innerHTML = '<b>This email has ' + r.pick.length + ' accounts. Which one?</b>' + r.pick.map(function (p) {
      return '<button type="button" data-pk="' + p.i + '"><span>' + esc(p.n || 'Account ' + (p.i + 1)) + '</span><small>' + esc(p.r || '') + '</small></button>';
    }).join('');
    box.hidden = false;
    box.onclick = function (e) {
      var b = e.target.closest('[data-pk]'); if (!b) return;
      box.hidden = true;
      api('emailSignInPick', [r.ticket, Number(b.getAttribute('data-pk')), false, { mk: 1 }]).then(function (x) {
        if (x && x.expired) siMode(false);
        return emailDone(x, pin);
      }).catch(function (err) { msg('siMsg', err.message, 'err'); });
    };
  }
  $('siForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var k = $('siKey').value.trim().toUpperCase(), em = $('siEmail').value.trim().toLowerCase(), pin = $('siPin').value.trim();
    $('siRenew').innerHTML = ''; $('siPick').hidden = true;
    if (SI_KEY && !/^[A-Z0-9-]{8,40}$/.test(k)) { msg('siMsg', 'Enter the license key from your email, for example BK-1A2B-3C4D-5E6F.', 'err'); fx($('siKey')); return; }
    if (!SI_KEY && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(em)) { msg('siMsg', 'Enter the email address you registered with.', 'err'); fx($('siEmail')); return; }
    if (!/^\d{6}$/.test(pin)) { msg('siMsg', 'Enter your 6-digit PIN.', 'err'); fx($('siPin')); return; }
    $('siGo').disabled = true;
    var go = SI_KEY ? signIn(k, pin, 'siMsg', 'siRenew') :
      (msg('siMsg', 'Checking...'), api('emailSignIn', [em, pin, 'marketer', false, { mk: 1 }]).then(function (r) { return emailDone(r, pin); }));
    go.then(function () { $('siPin').value = ''; }, function (err) { msg('siMsg', err.message, 'err'); if (err.pin) $('siPin').value = ''; }).then(function () { $('siGo').disabled = false; });
  });
  function signOut(why) {
    if (PROV) { try { sessionStorage.removeItem('rd_mk_prov'); } catch (e) {} PROV = null; TOKEN = ''; KEY = ''; try { KEY = localStorage.getItem('rd_mk_key') || ''; } catch (e) {} var pb = document.getElementById('provBar'); if (pb) pb.remove(); why = why || 'Provider view ended. You can close this tab.'; }      // 2026-12-17
    TOKEN = ''; D = null; ED = null; try { sessionStorage.removeItem('rd_mk_tok'); sessionStorage.removeItem('rd_mk_last'); } catch (e) {}
    $('app').hidden = true; $('edBg').hidden = true; $('crBg').hidden = true; $('baBg').hidden = true; $('instCard').hidden = true;
    $('siScreen').hidden = false; LD.reset(); Nav.disarm(); document.body.style.overflow = '';
    if (!quickShow(why)) { formShow(); msg('siMsg', why || '', why ? 'err' : ''); }
  }
  function formShow() { $('siQuick').hidden = true; $('siForm').hidden = false; }

  /* ---------- 2026-12-11: quick sign-in on a device that remembers the key ----------
   * localStorage rd_mk_me = {k, n (name), s (page name), av (small picture)}; the PIN keypad, and biometrics when on. */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function meGet() { try { var m = JSON.parse(ls('rd_mk_me') || 'null'); return m && m.k && m.k === KEY ? m : null; } catch (e) { return null; } }
  function meSave() {
    if (!D || !KEY || PROV) return;
    var m = meGet() || {}, P = D.profile;
    m.k = KEY; m.n = P.name || ''; m.s = P.slug || '';
    if (!P.photo) delete m.av;
    ls('rd_mk_me', JSON.stringify(m));
    if (P.photo) want(P.photo.t, function (d) {      // a small copy of the profile photo for the welcome screen
      var i = new Image(); i.onload = function () {
        var c = document.createElement('canvas'); c.width = c.height = 120; var x = c.getContext('2d'), s = Math.min(i.naturalWidth, i.naturalHeight);
        x.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 120, 120);
        var mm = meGet(); if (!mm) return; try { mm.av = c.toDataURL('image/jpeg', 0.8); } catch (e) { return; } ls('rd_mk_me', JSON.stringify(mm));
      }; i.src = d;
    });
  }
  var QPIN = '', QBUSY = false;
  function quickShow(why) {
    var m = meGet(); if (!m) return false;
    $('siForm').hidden = true; $('siQuick').hidden = false;
    $('qHi').textContent = m.n ? 'Welcome back, ' + String(m.n).split(/\s+/)[0] : 'Welcome back';
    $('qSub').textContent = (m.s ? m.s + ' · ' : '') + 'Marketer page';
    $('qAv').innerHTML = m.av && /^data:image\/jpeg;base64,/.test(m.av) ? '<img alt="" src="' + m.av + '">' : esc(initials(m.n));
    qReset(); $('qRenew').innerHTML = ''; msg('qMsg', why || '', why ? 'err' : '');
    Bio.quick();
    return true;
  }
  $('qPad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-k="' + n + '">' + n + '</button>'; }).join('') +
    '<button type="button" class="k0" data-k="0">0</button><button type="button" class="del" data-k="x" aria-label="Delete">&#9003;</button>';
  function qDots() {
    Array.prototype.forEach.call($('qDots').children, function (i, k) { i.className = k < QPIN.length ? 'f' : ''; });
    $('qDots').setAttribute('aria-label', 'PIN, ' + QPIN.length + ' of 6 digits');
  }
  function qReset() { QPIN = ''; qDots(); }
  function qPadOn(on) { Array.prototype.forEach.call($('qPad').children, function (b) { b.disabled = !on; }); }
  function qKey(k) {
    if (QBUSY) return;
    if (k === 'x') QPIN = QPIN.slice(0, -1); else if (QPIN.length < 6) QPIN += k;
    qDots();
    if (QPIN.length === 6) {
      QBUSY = true; qPadOn(false);
      signIn(KEY, QPIN, 'qMsg', 'qRenew').catch(function (err) {
        msg('qMsg', err.message, 'err'); qReset();
        var d = $('qDots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake');
      }).then(function () { QBUSY = false; qPadOn(true); });
    }
  }
  $('qPad').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) qKey(b.getAttribute('data-k')); });
  document.addEventListener('keydown', function (e) {
    if ($('siScreen').hidden || $('siQuick').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); qKey(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); qKey('x'); }
  });
  $('qOther').onclick = function () {
    ls('rd_mk_me', null); ls('rd_mk_key', null); KEY = ''; $('siKey').value = ''; $('siPin').value = '';
    formShow(); siMode(false); msg('siMsg', ''); fx($('siEmail'));
  };
  $('btnOut').onclick = function () { signOut(''); };

  /* ---------- pictures ---------- */
  var PICS = {}, WAIT = {}, Q = [], qBusy = 0, qT = null;
  function want(id, cb) {
    if (!id) return; if (PICS[id]) { cb(PICS[id]); return; }
    (WAIT[id] = WAIT[id] || []).push(cb); if (WAIT[id].length > 1) return;
    KEEPIMG.get(id).then(function (d) {      // 2026-12-12: kept on this device
      if (d) { PICS[id] = d; var w = WAIT[id] || []; delete WAIT[id]; w.forEach(function (f) { f(d); }); return; }
      Q.push(id); if (!qT) qT = setTimeout(pump, 20);
    });
  }
  function pump() {
    qT = null;
    while (qBusy < 2 && Q.length) {
      var ids = Q.splice(0, 10); qBusy++;
      api('mkPhotos', [TOKEN, ids]).then(function (r) { return r; }, function () { return { pics: {} }; }).then((function (ids) { return function (r) {
        qBusy--; var p = (r && r.pics) || {};
        ids.forEach(function (id) { var d = p[id], w = WAIT[id] || []; delete WAIT[id]; if (d) { PICS[id] = d; KEEPIMG.put(id, d); w.forEach(function (f) { f(d); }); } });
        if (Q.length) pump();
      }; })(ids));
    }
  }
  function fillImgs(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), function (i) { want(i.getAttribute('data-id'), function (d) { i.src = d; }); }); }
  function img(id) { return '<img alt="" data-id="' + esc(id) + '" src="' + (PICS[id] || BLANK) + '">'; }
  // a picture from the device: a full copy (2048 px) and a small one (640 px), made here (sharper since 2026-12-11).
  // WebP where the browser can make it (Chrome, Edge, Android: smaller files at the same sharpness), else JPEG (Safari).
  var WEBP = (function () { try { var c = document.createElement('canvas'); c.width = c.height = 1; return c.toDataURL('image/webp', 0.8).indexOf('data:image/webp') === 0; } catch (e) { return false; } })();
  var FULL_MAX = 5900000;      // the server takes up to 6,000,000 base64 characters (MK_FULL_MAX)
  function decode(file) {      // read the picture once for both copies
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); ok(im); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('"' + file.name + '" could not be read as a picture.')); };
      im.src = u;
    });
  }
  function shrink(im, max, q, type) {
    var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    var d = c.toDataURL(type, q);
    if (d.indexOf('data:' + type) !== 0) d = c.toDataURL('image/jpeg', q);      // the browser could not make that type
    return d;
  }
  // jpeg = true for the profile photo: it is also the link-preview picture, and every app shows JPEG
  function upload(file, jpeg) {
    var type = WEBP && !jpeg ? 'image/webp' : 'image/jpeg';
    return decode(file).then(function (im) {
      var full = shrink(im, 2048, 0.88, type);
      if (full.length > FULL_MAX) full = shrink(im, 2048, 0.75, type);
      if (full.length > FULL_MAX) full = shrink(im, 1600, 0.75, type);
      var t = shrink(im, 640, 0.8, type);
      return api('mkUpload', [TOKEN, full, t]).then(function (r) { if (!r.ok) throw new Error(r.message); PICS[r.t] = t; KEEPIMG.put(r.t, t); return { f: r.f, t: r.t }; });
    });
  }
  // several photos: 3 upload at the same time; they are added in the order they were picked
  var UP_AT_ONCE = 3;
  function uploadMany(files, room, each) {
    files = Array.prototype.slice.call(files || [], 0, room);
    var n = files.length, next = 0, done = 0, out = new Array(n), errs = [];
    if (!n) return Promise.resolve(errs);
    function show() { busy('Uploading photos (' + (done + 1 > n ? n : done + 1) + ' of ' + n + ')...', n ? done / n : 0); }
    function worker() {
      if (next >= n) return Promise.resolve();
      var i = next++;
      return upload(files[i]).then(function (p) { out[i] = p; }, function (e) { errs.push(e.message); })
        .then(function () { done++; show(); return worker(); });
    }
    show();
    var w = []; for (var k = 0; k < Math.min(UP_AT_ONCE, n); k++) w.push(worker());
    return Promise.all(w).then(function () { busy(''); out.forEach(function (p) { if (p) each(p); }); return errs; });
  }

  /* ---------- load + profile ---------- */
  /* 2026-12-12 (speed): load(pre) uses page data that came with the sign-in; a reload of a signed-in tab shows the copy kept
   * for this tab (sessionStorage rd_mk_last) at once and refreshes it quietly (drawn again only when it changed and nothing
   * is open). */
  var LAST = 'rd_mk_last';
  function lastGet() { try { var o = JSON.parse(sessionStorage.getItem(LAST) || 'null'); return o && o.k === KEY && o.r && o.r.data ? o.r : null; } catch (e) { return null; } }
  function lastPut(r) { try { sessionStorage.setItem(LAST, JSON.stringify({ k: KEY, r: r })); } catch (e) { try { sessionStorage.removeItem(LAST); } catch (e2) {} } }
  function popOpen() { return Array.prototype.some.call(document.querySelectorAll('[id$=Bg]'), function (e) { return !e.hidden; }) || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)); }
  function load(pre) {
    var kept = !pre && D === null ? lastGet() : null;
    if (kept) { shown(kept); mark('open-kept');
      return api('mkGet', [TOKEN], true).then(function (r) { lastPut(r); var same = JSON.stringify(r) === JSON.stringify(kept); INFO = r; if (!same && !popOpen()) shown(r, true); else if (!same) { D = r.data; LIM = r.limits || LIM; } }, function () {});
    }
    if (pre && pre.ok && pre.data) { shown(pre); lastPut(pre); mark('open-signin'); return Promise.resolve(); }
    busy('Loading resort portfolio...');
    return api('mkGet', [TOKEN]).then(function (r) { busy(''); lastPut(r); shown(r); mark('open'); }, function (e) { busy(''); if (TOKEN) msg('siMsg', 'Could not open your page: ' + e.message, 'err'); });
  }

  /* announcement from the provider (Code 71): {t, to: all|owners|marketers, end, id}; closed ones stay closed on this device */
  function annShow_(a) {
    var bar = document.getElementById('annBar'); if (!bar) return;
    var x = ''; try { x = localStorage.getItem('rd_mk_ann_x') || ''; } catch (e) {}
    var ok = a && a.t && a.id && (a.to === 'all' || a.to === 'marketers') && x !== a.id;
    bar.hidden = !ok; if (!ok) return;
    document.getElementById('annT').textContent = a.t;
    document.getElementById('annX').onclick = function () { try { localStorage.setItem('rd_mk_ann_x', a.id); } catch (e) {} bar.hidden = true; };
  }
  function shown(r, again) {
    if (r && 'ann' in r) annShow_(r.ann);      // 2026-12-12 (Code 71): announcement
    (function () {
      D = r.data; BASE = r.base || BASE; LIM = r.limits || LIM; INFO = r;
      langSync(r);      // 2026-12-12: English / Filipino follows the account
      linkFind(r);      // 2026-12-11 (update 58): a link saved before, under any field, counts as created
      $('siScreen').hidden = true; $('app').hidden = false;
      plan(r); VER = r.ver || null; fillProfile(); verPaint(); emPaint(r.acctEmail); renderResorts(); tabStart();      // update 73: emPaint      // 2026-12-11 (tabs); 2026-12-12: verification
      Nav.arm();      // 2026-12-11 (back button)
      meSave();
      if (again) return;      // a quiet refresh: no pop-ups again
      if (PROV) { flBg.hidden = true; }      // 2026-12-17: provider view - no link step, biometric offer or install card
      else if (!hasLink()) { FL_PIN = FROM_PIN; flOpen(); }      // 2026-12-12: the public link is required first
      else { flBg.hidden = true; Bio.afterLoad(FROM_PIN); Install.later(); }
      FROM_PIN = false;
    })();
  }
  /* ---------- 2026-12-12: English / Filipino (i18n.js does the words; this keeps the choice with the account) ----------
   * The newer choice wins: one made on this device later than the saved one is sent with mkSaveLang; a newer saved one
   * (another device) is shown here. Older servers (before Code update 67) send no lang and refuse mkSaveLang: nothing breaks. */
  function langSave(l, t) {
    if (!TOKEN || !window.MKL || PROV) return;
    api('mkSaveLang', [TOKEN, l, t]).then(function (r) {
      if (r && r.kept && r.lang && r.lang !== MKL.lang()) MKL.set(r.lang, r.langAt, false);
    }, function () {});
  }
  function langSync(r) {
    if (!window.MKL || PROV) return;
    var loc = MKL.saved(), sl = r && (r.lang === 'en' || r.lang === 'fil') ? r.lang : '', st = (r && Number(r.langAt)) || 0;
    if (sl && (!loc || st > loc.t)) MKL.set(sl, st, false);
    else if (loc && loc.t && (!sl || loc.t > st || (loc.t === st && loc.l !== sl))) langSave(loc.l, loc.t);
  }
  addEventListener('mk-lang', function (e) {
    var d = e.detail || {};
    langSave(d.l, d.t);
    var m = $('lgMsg');
    if (m && !$('pn_set').hidden) msg('lgMsg', d.l === 'fil' ? 'Na-save ang wika. Filipino na ang page mo.' : 'Language saved. Your page is now in English.', 'ok');
  });
  /* ---------- 2026-12-11 (tabs): one workspace at a time ----------
   * Profile & Link, My Resorts, Subscription, Security & Settings. Top tabs on computers, a bottom bar on phones (CSS).
   * The open tab is kept per device (localStorage rd_mk_tab); a page with no public name yet opens on Profile & Link. */
  var TABS = ['prof', 'res', 'sub', 'set'];
  function tab(t, focus) {
    if (TABS.indexOf(t) < 0) t = 'res';
    ls('rd_mk_tab', t); noKb();
    TABS.forEach(function (x) { var b = $('tb_' + x), on = x === t; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; $('pn_' + x).hidden = !on; });
    if (focus) $('tb_' + t).focus();
    window.scrollTo(0, 0);
  }
  function tabStart() {
    var s = ls('rd_mk_tab');
    $('acKey').textContent = KEY ? KEY.replace(/^(.{3}).*(.{4})$/, '$1••••••••$2') : '';
    tab(!(D && D.profile && D.profile.slug) ? 'prof' : TABS.indexOf(s) >= 0 ? s : 'res');
  }
  function curTab() { for (var i = 0; i < TABS.length; i++) if (!$('pn_' + TABS[i]).hidden) return TABS[i]; return ''; }
  function goTab(t, focus) {      // 2026-12-11 (back button): a tab the user opens is one Back step
    var prev = curTab(); if (TABS.indexOf(t) < 0 || t === prev) { tab(t, focus); return; }
    tab(t, focus); if (prev) Nav.step(function () { tab(prev); });
  }
  $('mkTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) goTab(b.getAttribute('data-tab')); });
  $('mkTabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf((document.activeElement && document.activeElement.getAttribute('data-tab')) || ''), n = -1;
    if (i < 0) return;
    if (e.key === 'ArrowRight') n = (i + 1) % 4; else if (e.key === 'ArrowLeft') n = (i + 3) % 4; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = 3;
    if (n >= 0) { e.preventDefault(); goTab(TABS[n], true); }
  });
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-goto]'); if (g) { e.preventDefault(); goTab(g.getAttribute('data-goto')); } });
  // Subscription: how many resort slots the plan has and how many are used
  function subUse() {
    var box = $('subUse'), used = D && D.resorts ? D.resorts.length : 0, lim = (LIM && LIM.resorts) || 0;
    if (!lim) { box.hidden = true; return; }
    var left = Math.max(0, lim - used), pct = Math.min(100, Math.round(used / lim * 100));
    box.hidden = false;
    box.innerHTML = '<h2 style="margin:0">Resort slots</h2><div class="use-n"><b>' + used + '</b>of ' + lim + ' used</div>' +
      '<div class="meter' + (left ? '' : ' full') + '" role="img" aria-label="' + used + ' of ' + lim + ' resort slots used"><b style="width:' + pct + '%"></b></div>' +
      '<p class="hint">' + (left ? left + ' slot' + (left === 1 ? '' : 's') + ' left on your plan.' : 'All slots are used. Add extra resorts when you renew, or choose a plan with more.') + '</p>' +
      '<button class="btn sm" type="button" data-goto="res">Manage my resorts</button>';
  }
  // Security & Settings: change the 6-digit PIN (Booking App changePin; it turns biometric login off)
  $('pnGo').onclick = function () {
    var o = $('pnOld').value.trim(), n = $('pnNew').value.trim(), n2 = $('pnNew2').value.trim();
    if (!/^\d{6}$/.test(o)) { msg('pnMsg', 'Enter your current 6-digit PIN.', 'err'); fx($('pnOld')); return; }
    if (!/^\d{6}$/.test(n)) { msg('pnMsg', 'The new PIN must be exactly 6 digits.', 'err'); fx($('pnNew')); return; }
    if (n !== n2) { msg('pnMsg', 'The two new PINs do not match.', 'err'); fx($('pnNew2')); return; }
    if (n === o) { msg('pnMsg', 'The new PIN is the same as the current one.', 'err'); fx($('pnNew')); return; }
    $('pnGo').disabled = true; msg('pnMsg', 'Changing your PIN...');
    api('changePin', [o, n, KEY]).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.message) || 'Your PIN was not changed.');
      $('pnOld').value = $('pnNew').value = $('pnNew2').value = '';
      var had = Bio.reset();
      msg('pnMsg', 'Your PIN was changed. Use the new PIN the next time you sign in.' + (had ? ' Biometric login was turned off; turn it on again above.' : ''), 'ok');
      toast('PIN changed');
    }).catch(function (e) { msg('pnMsg', e.message, 'err'); }).then(function () { $('pnGo').disabled = false; });
  };
  $('acOut').onclick = function () { signOut(''); };
  function plan(r) {
    var c = $('planCard'), left = r.daysLeft;
    $('tPlan').textContent = r.lifetime ? 'Lifetime' : (r.tier || '') + (left != null ? ' · ' + (left <= 0 ? 'last day today' : left + ' day' + (left === 1 ? '' : 's') + ' left') : '');
    var soon = !r.lifetime && left != null && left <= 7;
    c.hidden = false; c.className = 'card plan' + (soon ? (left <= 2 ? ' bad' : ' warn') : '');
    $('tb_sub').classList.toggle('due', soon);      // 2026-12-11 (tabs): a dot on Subscription when the plan ends soon
    var used = D && D.resorts ? D.resorts.length : 0, lim = r.limits && r.limits.resorts;
    // update 56: Subscription & Renewal, always shown; pay by QR from here
    c.innerHTML = '<div class="sub-row"><div class="sub-ic" aria-hidden="true">&#9733;</div><div class="sub-t"><h2 style="margin:0">' + (soon ? (r.tier === 'Demo' ? 'Your free demo ends soon' : 'Your plan ends soon') : 'Subscription') + '</h2>' +
      '<p class="hint" style="margin:2px 0 0">' + esc(r.lifetime ? 'Lifetime plan' : (r.tier || '') + ' plan' + (r.expiry ? ' \u00b7 ends ' + r.expiry : '') + (left != null ? ' \u00b7 ' + (left <= 0 ? 'last day today' : left + ' day' + (left === 1 ? '' : 's') + ' left') : '')) +
      (lim ? ' \u00b7 ' + used + ' of ' + lim + ' resorts used' : '') + '</p></div></div>' +
      (soon ? '<p class="hint">Your page is hidden when the plan ends.</p>' : '') +
      (r.lifetime ? '' : '<button class="btn pri" type="button" data-rnopen="tok" style="width:100%;margin-top:12px">' + (r.tier === 'Demo' ? 'Choose a plan \u2014 pay by QR' : 'Renew or upgrade \u2014 pay by QR') + '</button>') + renewHtml(r.renewal, true);
  }
  /* ---------- update 56: Subscription & Renewal (pay by QR, like Resort Owners) ----------
   * getPayInfo(key, auth) -> {qr, note, hours, contact, amount, pending, mk: {tier, extra, currency, plans [{tier, base, x, inc, period, xper}], used}}
   * submitPaymentReceipt(key, auth, picture, amount, reference, note, {tier, extra}) -> the License Admin's Receipts queue.
   * auth = {token} when signed in, {pin} from the sign-in form when the plan has ended (the portal can't open then). */
  var RN = { auth: null, info: null, tier: '', extra: 0, file: '', sent: null };
  function rnMoney(n) { var c = (RN.info && RN.info.mk && RN.info.mk.currency) || '₱'; n = Math.round((Number(n) || 0) * 100) / 100; var p = (n % 1 === 0 ? String(n) : n.toFixed(2)).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return c + p.join('.'); }
  function rnPlan() { var m = RN.info && RN.info.mk; return m && m.plans ? m.plans.filter(function (p) { return p.tier === RN.tier; })[0] || null : null; }
  function rnTotal() { var p = rnPlan(); return p ? p.base + RN.extra * p.x : 0; }
  function rnOpen(auth) {
    RN.auth = auth || { token: TOKEN }; RN.info = null; RN.file = ''; RN.sent = null;
    $('rnBg').hidden = false; document.body.style.overflow = 'hidden';
    $('rnBody').innerHTML = '<p class="hint" style="text-align:center;padding:24px 0">Loading the payment details...</p>';
    api('getPayInfo', [KEY, RN.auth]).then(function (r) {
      if (!r || !r.ok) { $('rnBody').innerHTML = '<div class="msg err">' + esc((r && r.message) || 'The payment details could not be loaded.') + '</div>'; return; }
      RN.info = r; var m = r.mk || {}, plans = m.plans || [];
      RN.tier = plans.some(function (p) { return p.tier === m.tier; }) ? m.tier : plans.length ? plans[0].tier : '';
      var p = rnPlan(), need = p && m.used != null ? Math.max(0, m.used - p.inc) : 0;
      RN.extra = Math.max(Number(m.extra) || 0, need);
      rnDraw();
    }, function (e) { $('rnBody').innerHTML = '<div class="msg err">Could not load the payment details: ' + esc(e.message) + '</div>'; });
  }
  function rnClose() { $('rnBg').hidden = true; document.body.style.overflow = ''; }
  function rnDraw() {
    var r = RN.info, m = r.mk || {}, plans = m.plans || [], h = '';
    if (r.pending || RN.sent) {
      var at = RN.sent ? RN.sent.at : r.pending.at;
      $('rnBody').innerHTML = '<div class="rn-ok"><b>' + (RN.sent ? 'Receipt sent.' : 'Your receipt is being checked.') + '</b><br>' + (RN.sent ? esc(RN.sent.what) + '. ' : 'Sent ' + esc(at) + '. ') +
        'It is checked within ' + esc(r.hours || 48) + ' hours, and your plan is extended as soon as the payment is confirmed. We’ll email you.</div><button class="btn pri" type="button" data-rnx style="width:100%;margin-top:14px">Done</button>';
      return;
    }
    if (plans.length) {
      h += '<p class="rn-st">1. Choose your Resort Marketer plan</p><div class="rn-plans">' + plans.map(function (p) {
        return '<button type="button" class="rn-plan' + (p.tier === RN.tier ? ' on' : '') + '" data-rntier="' + esc(p.tier) + '" aria-pressed="' + (p.tier === RN.tier) + '">' + (p.tier === m.tier ? '<span class="rn-cur">CURRENT</span>' : '') +
          '<b>' + esc(p.tier) + '</b><span class="rn-pr">' + rnMoney(p.base) + '</span><small>' + esc(p.period) + '</small><small>' + p.inc + ' resort' + (p.inc === 1 ? '' : 's') + ' included</small></button>';
      }).join('') + '</div>';
      var p = rnPlan();
      if (p && p.x > 0) h += '<div class="rn-step"><div><b>Extra resorts</b><br><span>' + rnMoney(p.x) + ' each, ' + esc(p.xper) + (m.used != null ? ' · you have ' + m.used + ' resort' + (m.used === 1 ? '' : 's') : '') + '</span></div>' +
        '<button type="button" class="rn-pm" data-rnx2="-1" aria-label="Fewer extra resorts">&minus;</button><output id="rnN">' + RN.extra + '</output><button type="button" class="rn-pm" data-rnx2="1" aria-label="More extra resorts">+</button></div>';
      if (p) h += '<div class="rn-sum"><div><span>' + esc(p.tier) + ' plan (' + p.inc + ' resorts)</span><span>' + rnMoney(p.base) + '</span></div>' +
        (RN.extra && p.x > 0 ? '<div><span>' + RN.extra + ' extra resort' + (RN.extra === 1 ? '' : 's') + ' &times; ' + rnMoney(p.x) + '</span><span>' + rnMoney(RN.extra * p.x) + '</span></div>' : '') +
        '<div class="rn-tot"><span>Total to pay</span><span>' + rnMoney(rnTotal()) + '</span></div></div>' +
        (p && m.used != null && m.used > p.inc + RN.extra ? '<p class="hint" style="color:var(--warn)">You show ' + m.used + ' resorts; this plan covers ' + (p.inc + RN.extra) + '. Add extra resorts or remove some later.</p>' : '');
    } else if (r.amount) h += '<p class="hint" style="font-size:15px">Amount due: <b>' + esc(r.amount) + '</b></p>';
    else h += '<p class="hint">Choose a plan with us, then pay and upload the receipt here.</p>';
    h += '<p class="rn-st">' + (plans.length ? '2. ' : '') + 'Scan and pay</p>' + (r.qr ? '<img class="rn-qr" src="' + r.qr + '" alt="Payment QR code">' : '<p class="hint">No QR code has been set up yet. Pay using the contact details below, then upload your receipt here.</p>');
    if (r.note) h += '<p class="hint" style="text-align:center">' + esc(r.note) + '</p>';
    var c = r.contact || {}, cl = [];
    if (c.phone) cl.push(esc(c.phone)); if (c.email) cl.push(esc(c.email));
    if (cl.length) h += '<p class="hint" style="text-align:center">' + cl.join(' · ') + '</p>';
    h += '<p class="rn-st">' + (plans.length ? '3. ' : '') + 'Upload your receipt</p><label class="rn-drop" for="rnFile">' + (RN.file ? '<img src="' + RN.file + '" alt="Your receipt"><span>Tap to change</span>' : '<b>Tap to add the receipt screenshot</b><span>JPG or PNG</span>') + '</label><input type="file" id="rnFile" accept="image/*" hidden>' +
      '<div class="grid2"><div><label for="rnAmt">Amount paid</label><input type="text" id="rnAmt" inputmode="decimal" maxlength="20" value="' + (rnTotal() ? String(rnTotal()) : '') + '"></div>' +
      '<div><label for="rnRef">Reference no.</label><input type="text" id="rnRef" maxlength="80" placeholder="e.g. 1029 384 7561"></div></div>' +
      '<div class="msg" id="rnMsg" role="status" aria-live="polite"></div><button class="btn pri" type="button" id="rnSend" style="width:100%;margin-top:6px">Send for checking</button>' +
      '<p class="hint" style="text-align:center">Receipts are checked within ' + esc(r.hours || 48) + ' hours. Your plan is extended as soon as it’s confirmed.</p>';
    var keepRef = $('rnRef') ? $('rnRef').value : '';
    $('rnBody').innerHTML = h; if (keepRef) $('rnRef').value = keepRef;
  }
  function rnShrink(f) {      // the receipt as a JPEG under about 1.4 MB
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        URL.revokeObjectURL(u);
        var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
        cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
        var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
        var q = .85, d = cv.toDataURL('image/jpeg', q); while (d.length > 1800000 && q > .4) { q -= .15; d = cv.toDataURL('image/jpeg', q); }
        ok(d);
      };
      im.onerror = function () { URL.revokeObjectURL(u); bad(new Error('That file is not a picture.')); };
      im.src = u;
    });
  }
  function rnSend() {
    if (!RN.file) { msg('rnMsg', 'Add a picture of your receipt first.', 'err'); return; }
    var amt = $('rnAmt').value.replace(/[^\d.]/g, ''), ref = $('rnRef').value.trim(), p = rnPlan();
    if (!amt) { msg('rnMsg', 'Enter the amount you paid.', 'err'); return; }
    var b = $('rnSend'); b.disabled = true; msg('rnMsg', 'Sending...');
    api('submitPaymentReceipt', [KEY, RN.auth, RN.file, amt, ref, '', p ? { tier: p.tier, extra: RN.extra } : null]).then(function (r) {
      b.disabled = false;
      if (!r.ok) { msg('rnMsg', r.message || 'The receipt could not be sent.', 'err'); if (r.pending) { RN.info.pending = r.pending; rnDraw(); } return; }
      RN.info.hours = r.hours || RN.info.hours;
      RN.sent = { at: r.at, what: (p ? p.tier + ' plan' + (RN.extra ? ' + ' + RN.extra + ' extra resort' + (RN.extra === 1 ? '' : 's') : '') + ', ' : '') + rnMoney(amt) };
      rnDraw();
    }, function (e) { b.disabled = false; msg('rnMsg', 'Could not send: ' + e.message, 'err'); });
  }
  $('rnBg').addEventListener('click', function (e) {
    var t = e.target;
    if (t === $('rnBg') || t.closest('[data-rnx]')) { rnClose(); return; }
    var pb = t.closest('[data-rntier]');
    if (pb) { RN.tier = pb.getAttribute('data-rntier'); var p = rnPlan(), m = RN.info.mk || {}; RN.extra = p && p.x ? Math.max(Number(m.extra) || 0, m.used != null ? m.used - p.inc : 0, 0) : 0; rnDraw(); return; }      // what this plan needs
    var pm = t.closest('[data-rnx2]');
    if (pm) { RN.extra = Math.min(50, Math.max(0, RN.extra + Number(pm.getAttribute('data-rnx2')))); rnDraw(); return; }
    if (t.closest('#rnSend')) rnSend();
  });
  $('rnBg').addEventListener('change', function (e) {
    if (e.target.id !== 'rnFile' || !e.target.files[0]) return;
    rnShrink(e.target.files[0]).then(function (d) { RN.file = d; var a = $('rnAmt').value, r = $('rnRef').value; rnDraw(); $('rnAmt').value = a; $('rnRef').value = r; }, function (err) { msg('rnMsg', err.message, 'err'); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('rnBg').hidden) rnClose(); });
  document.addEventListener('click', function (e) {      // "Renew" buttons on the plan card and on the sign-in screen
    var b = e.target.closest ? e.target.closest('[data-rnopen]') : null; if (!b) return;
    if (b.getAttribute('data-rnopen') === 'pin') { if (RN.pinAuth) { KEY = RN.pinAuth.k; rnOpen({ pin: RN.pinAuth.pin }); } }
    else rnOpen({ token: TOKEN });
  });
  function avatar(el, photo, name) { el.innerHTML = photo ? img(photo.t) : esc(initials(name)); fillImgs(el); }
  var PHOTO = null;      // the profile photo being edited ({f,t}; null = none)
  /* 2026-12-11: the guest details template (after the down payment). Empty on the server = this default
   * (the same text is in showcase.js), so a later change of the default reaches everyone who never edited it. */
  var TPL_DEF = ["Please fill out this information:","------------------------------","Resort:","Name:","Contact #:","Address:","Date:","Time In-Out:","# of pax:","DP:","Bank:","Balance:"].join('\n');
  function tplCount() { $('pTplN').textContent = $('pTpl').value.length + ' / 1000'; }
  $('pTpl').addEventListener('input', tplCount);
  $('pTplReset').onclick = function () { $('pTpl').value = TPL_DEF; tplCount(); fx($('pTpl')); };
  function fillProfile() {
    var P = D.profile; PHOTO = P.photo || null;
    $('pName').value = P.name || ''; $('pSlug').value = P.slug || ''; $('pBio').value = P.bio || ''; $('pArea').value = P.area || ''; $('pFb').value = P.fb || '';
    $('pPhone').value = P.phone || ''; $('pEmail').value = P.email || ''; $('pOn').checked = P.on !== false;
    suFill(P);      // 2026-12-13: empty phone / email boxes take the sign-up details once
    $('pTpl').value = P.dpTpl || TPL_DEF; $('pDpOn').checked = P.dpOn !== false; tplCount();      // 2026-12-11
    xphFill(P.xph || []); cardFill();      // update 73
    $('tName').textContent = P.name || 'Your marketer name';
    avatar($('tAv'), PHOTO, P.name); avatar($('pPhoto'), PHOTO, P.name);
    $('pPhotoX').hidden = !PHOTO;
    linkSync(P.slug); slugLock(); pendPaint();
  }
  /* 2026-12-13: an account saved before Code 76 may have no phone or email in its profile: fill the empty boxes from the
   * sign-up details once per account and device (rd_mk_su_<key>), with a note; they are kept when Save profile is pressed. */
  function suFill(P) {
    var su = SU(), done = '', k = 'rd_mk_su_' + (KEY || '').slice(-12), any = false;
    try { done = localStorage.getItem(k) || ''; } catch (e) {}
    if (P.slug && !done) {
      if (!P.phone && su.ph && !$('pPhone').value) { $('pPhone').value = su.ph; any = true; }
      if (!P.email && su.em && !$('pEmail').value) { $('pEmail').value = su.em; any = true; }
      if (any) { try { localStorage.setItem(k, '1'); } catch (e2) {} }
    }
    $('pSuNote').hidden = !any;
  }
  /* 2026-12-11 (Booking App update 58): find an existing public link: the server's publicSlug / hasPublicLink, then
   * profile.slug, then older fields (marketerSlug, publicSlug, publicLink, url, link) or a stored .../<name>/resorts address. */
  function slugFrom(v) {
    v = String(v || '').trim().toLowerCase(); if (!v) return '';
    var m = /^(?:https?:\/\/)?(?:www\.)?rdbookingms\.com\/([a-z0-9-]+)(?:\/resorts)?\/?(?:[?#].*)?$/.exec(v);
    if (m) v = m[1]; else if (/[\/:]/.test(v)) return '';
    return slugify(v);
  }
  function linkFind(r) {
    if (!D || !D.profile) return;
    var P = D.profile, list = [r && r.publicSlug, P.slug, P.marketerSlug, P.publicSlug, P.publicLink, P.url, P.link, r && r.publicUrl];
    for (var i = 0; i < list.length; i++) { var s = slugFrom(list[i]); if (s) { P.slug = s; break; } }
  }
  function hasLink() { return !!(D && D.profile && D.profile.slug); }
  /* ---------- 2026-12-12: the required first-time public link step ----------
   * Shown on every sign-in while the page has no public name. It has no close button, Escape and the backdrop do nothing
   * (the card shakes), and nothing behind it can be used. Save asks for a final confirmation (the name is locked once
   * saved), then saves the profile with that name and opens Profile & Link. */
  var flBg = $('flBg'), FL_PIN = false, flT = null, flN = 0, FL_OK = '';
  /* 2026-12-13 (Code 76): the details typed at sign-up {n, ph, em}: the server's answer, else the copy the sign-up page kept for this visit. */
  function SU() {
    var s = (INFO && INFO.signup) || {}, r = null;
    try { r = JSON.parse(sessionStorage.getItem('rd_mk_reg') || 'null'); } catch (e) { r = null; }
    if (!r || typeof r !== 'object' || (r.k && KEY && r.k !== KEY) || Date.now() - (Number(r.at) || 0) > 86400000) r = {};
    return { n: String(s.n || r.n || '').trim(), ph: String(s.ph || r.ph || '').trim(), em: String(s.em || r.em || '').trim() };
  }
  function flLockN() { return !!(VER && VER.s === 'v' && D.profile.name); }      // a Verified name stays locked
  var FL_OWN = false;      // the link name was typed by the marketer: the name no longer changes it
  function flOpen() {
    var P = D.profile, su = SU(), nm = P.name || su.n || (INFO && INFO.business) || '';
    $('flNameW').hidden = flLockN(); $('flName').value = nm;      // 2026-12-13: always shown, filled from the sign-up and editable
    var ph = P.phone || su.ph, em = P.email || su.em;
    $('flSu').hidden = !(ph || em); $('flSuV').textContent = [ph, em].filter(Boolean).join(' \u00b7 ');
    $('flMain').hidden = false; $('flConf').hidden = true; msg('flMsg', '');
    if (!$('flSlug').value) { $('flSlug').value = slugify(nm); FL_OWN = false; }
    flBg.hidden = false; document.body.style.overflow = 'hidden'; noKb(); flCheck();
  }
  function flCheck() {
    var s = slugify($('flSlug').value), st = $('flSt'); clearTimeout(flT); FL_OK = '';
    $('flGo').disabled = true;
    if (s.length < 3) { st.className = 'slugst' + (s ? ' err' : ''); st.textContent = s ? 'Use at least 3 letters or numbers.' : 'Type the name you want, like your own name.'; return; }
    st.className = 'slugst'; st.textContent = 'Checking ' + s + '...';
    var n = ++flN;
    flT = setTimeout(function () {
      api('mkCheckSlug', [TOKEN, s]).then(function (r) {
        if (n !== flN) return;
        st.className = 'slugst ' + (r.free ? 'ok' : 'err'); st.textContent = r.free ? '\u2713 ' + (r.slug || s) + ' is free.' : '\u2717 ' + (r.message || 'That name is taken. Try another.');
        if (r.free) { FL_OK = r.slug || s; $('flGo').disabled = false; }
      }, function () { if (n === flN) { st.className = 'slugst err'; st.textContent = 'Could not check the name. Try again.'; } });
    }, 400);
  }
  $('flSlug').addEventListener('input', function () { FL_OWN = true; flCheck(); });
  $('flName').addEventListener('input', function () { if (!FL_OWN) { $('flSlug').value = slugify(this.value); flCheck(); } });      // 2026-12-13: the suggestion follows the name until edited
  $('flSlug').addEventListener('blur', function () { if (this.value) this.value = slugify(this.value); });
  $('flSlug').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!$('flGo').disabled) $('flGo').onclick(); } });
  $('flGo').onclick = function () {
    var nm = flLockN() ? D.profile.name : $('flName').value.trim();
    if (!nm) { msg('flMsg', 'Please enter your marketer name.', 'err'); fx($('flName')); return; }
    if (!FL_OK || FL_OK !== slugify($('flSlug').value)) { flCheck(); return; }
    $('flUrl').textContent = pageUrl(FL_OK).replace(/^https:\/\//, '');
    $('flMain').hidden = true; $('flConf').hidden = false; setTimeout(function () { $('flNo').focus(); }, 30);
  };
  $('flNo').onclick = function () { $('flConf').hidden = true; $('flMain').hidden = false; fx($('flSlug')); };
  $('flYes').onclick = function () {
    var P = D.profile, su = SU(), nm = flLockN() ? P.name : $('flName').value.trim(), slug = FL_OK;
    var p = { name: nm, slug: slug, bio: P.bio || '', area: P.area || '', fb: P.fb || '', phone: P.phone || su.ph, email: P.email || su.em, on: P.on !== false };      // 2026-12-13: sign-up phone and email saved with the link      // photo, numbers and template left out = kept
    $('flYes').disabled = true; busy('Saving your link...'); p.kl = 1;
    api('mkSaveProfile', [TOKEN, p]).then(function (r) {
      busy(''); $('flYes').disabled = false; if (r.kick === 'later') kickNow();
      if (!r.ok) {
        $('flConf').hidden = true; $('flMain').hidden = false; msg('flMsg', r.message, 'err');
        if (r.field === 'name') { $('flNameW').hidden = false; fx($('flName')); } else { flCheck(); fx($('flSlug')); }
        return;
      }
      D = r.data; flBg.hidden = true; document.body.style.overflow = ''; $('flSlug').value = ''; FL_OWN = false;
      try { sessionStorage.removeItem('rd_mk_reg'); } catch (x) {}
      fillProfile(); renderResorts(); meSave(); tab('prof');
      msg('pMsg', (p.phone || p.email) ? 'Your link is saved. Your name, mobile number and email from sign-up are filled in. Next: add your profile photo, then press Save profile.' : 'Your link is saved. Next: add your profile photo and contact details, then press Save profile.', 'ok');
      toast('Link saved: ' + pageUrl(slug).replace(/^https:\/\//, ''));
      Bio.afterLoad(FL_PIN); FL_PIN = false; Install.later();
    }, function (e) { busy(''); $('flYes').disabled = false; $('flConf').hidden = true; $('flMain').hidden = false; msg('flMsg', 'Could not save: ' + e.message, 'err'); });
  };
  $('flOut').onclick = function () { flBg.hidden = true; document.body.style.overflow = ''; signOut(''); };
  flBg.addEventListener('click', function (e) {
    if (e.target !== flBg) return;
    var c = $('flConf').hidden ? $('flMain') : $('flConf'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
  });
  document.addEventListener('keydown', function (e) {      // keyboard users stay inside the step
    if (flBg.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.key !== 'Tab') return;
    var card = $('flConf').hidden ? $('flMain') : $('flConf');
    var f = Array.prototype.filter.call(card.querySelectorAll('button, input'), function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return;
    if (!card.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); }
    else if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }, true);
  function slugLock() {      // update 53: the public link is set once; update 73: after that the input is gone, only the address shows
    var on = hasLink();
    $('pSlugNew').hidden = on; $('pSlugDone').hidden = !on; $('pSlug').disabled = on;
    $('rNeedLink').hidden = on;
    if (!on) { $('pSlugSt').className = 'slugst'; }
    if (!on && D && D.profile.name && !$('pSlug').value && !$('pSlug').dataset.touched) { $('pSlug').value = slugify(D.profile.name); $('pSlug').dispatchEvent(new Event('input')); }      // a first suggestion from the name
  }
  /* ---------- update 73: more mobile numbers (up to 3 besides the main one) ---------- */
  var XPH_MAX = 3;
  function xphRow(v) {
    var d = document.createElement('div'); d.className = 'xph';
    d.innerHTML = '<input type="tel" maxlength="40" placeholder="0918 765 4321" aria-label="Another mobile number"><button class="xbtn" type="button" aria-label="Remove this number">&times;</button>';
    d.querySelector('input').value = v || ''; d.querySelector('button').onclick = function () { d.remove(); xphBtn(); };
    $('pXph').appendChild(d); xphBtn(); return d;
  }
  function xphBtn() { $('pXphAdd').hidden = $('pXph').children.length >= XPH_MAX; }
  function xphFill(list) { $('pXph').innerHTML = ''; (list || []).slice(0, XPH_MAX).forEach(function (v) { xphRow(v); }); xphBtn(); }
  function xphGet() { return Array.prototype.map.call($('pXph').querySelectorAll('input'), function (i) { return i.value.trim(); }).filter(Boolean); }
  $('pXphAdd').onclick = function () { fx(xphRow('').querySelector('input')); };

  /* ---------- update 73: Public Link Preview Card (its own save: mkSaveCard) ----------
   * A 1200 x 630 JPEG framed with the crop tool. Only "Save Preview Card" changes it, so profile and resort saves never
   * touch the link preview. Without a card, the profile photo is used. */
  /* update 59: the card is a composite: the banner full size (1200 x 630) with the profile photo in a circle in the middle.
   * CBASE = the saved banner {f,t} (an older card without one is its own banner); NEWB = a banner just cropped {full, thumb};
   * COMP = the composite to save {full, thumb} (the banner itself when there is no profile photo). A new profile photo redraws
   * the card from the banner (cardRegen). Saving starts the link preview update on the server (about 2 minutes).
   * update 60: OV = the "Overlay Profile Picture in Center" switch (OV0 = as saved: a card that is its own banner has no
   * overlay). COMP.same = the saved banner as it is (switch turned off on a saved card: nothing to upload). */
  var CARD = null, CBASE = null, NEWB = null, COMP = null, CARD_DIRTY = false, OV = true, OV0 = true, REDO = 0;
  /* 2026-12-11 (Code 64): POS = where the profile photo sits {x, y} (its center, 0-1 of the card; POS0 = as saved, profile.cardPos);
   * it is dragged on the card (cardEdit) and sent with mkSaveCard. CBUSY: while the card is drawn, uploaded or saved, the overlay
   * switch, Center and dragging are locked (cardLock). */
  var POS = { x: 0.5, y: 0.5 }, POS0 = { x: 0.5, y: 0.5 }, CBUSY = 0, PRX = 164 / 1200, PRY = 164 / 630;
  function posFix(p) { p = p || {}; var x = +p.x, y = +p.y; return { x: Math.min(1 - PRX, Math.max(PRX, isFinite(x) ? x : 0.5)), y: Math.min(1 - PRY, Math.max(PRY, isFinite(y) ? y : 0.5)) }; }
  function posSame(a, b) { return Math.abs(a.x - b.x) < 0.001 && Math.abs(a.y - b.y) < 0.001; }
  function posOut(p) { return { x: Math.round(p.x * 1000) / 1000, y: Math.round(p.y * 1000) / 1000 }; }
  function cardLock(on, text) {
    CBUSY = Math.max(0, CBUSY + (on ? 1 : -1)); var b = CBUSY > 0;
    $('cardOv').disabled = b; $('cardOvW').classList.toggle('lock', b); $('cardOvW').setAttribute('aria-busy', b ? 'true' : 'false');
    $('cardCtr').disabled = b || posSame(POS, { x: 0.5, y: 0.5 }); $('cardImg').classList.toggle('busy', b);
    $('cardOvSt').hidden = !b; if (b) $('cardOvSt').textContent = text || 'Working on your card...';
  }
  function cardFill() {
    var P = (D && D.profile) || {}; CARD = P.card || null; CBASE = P.cardBase || P.card || null; NEWB = null; COMP = null; CARD_DIRTY = false;
    OV0 = CARD ? !!(P.cardBase && P.cardBase.f !== CARD.f) : true; OV = OV0; $('cardOv').checked = OV;
    POS0 = posFix(P.cardPos); POS = { x: POS0.x, y: POS0.y };
    cardDraw();
  }
  function cardRedo() {      // update 60: the card drawn again for the switch and the banner (shown at once, saved with Save Preview Card)
    var src = NEWB ? Promise.resolve(NEWB.full) : CBASE ? picData(CBASE.f) : null, seq = ++REDO, on = OV && !!PHOTO;
    if (!src) { cardDraw(); return; }
    if (!NEWB && on === OV0 && (!on || posSame(POS, POS0))) { COMP = null; CARD_DIRTY = false; cardDraw(); return; }      // back to the saved card
    $('cardSave').disabled = true; cardLock(true, 'Drawing your card...');
    var pos = { x: POS.x, y: POS.y };
    src.then(function (s) { return (on ? composeFrom(s, PHOTO.f, pos) : Promise.resolve(null)).then(function (m) { return m || NEWB || { full: s, same: true }; }); })
      .then(function (m) { cardLock(false); if (seq !== REDO) return; COMP = m; CARD_DIRTY = true; $('cardLive').hidden = true; cardDraw(); },
        function (e) { cardLock(false); if (seq !== REDO) return; cardDraw(); msg('cardMsg', e.message, 'err'); });
  }
  $('cardOv').addEventListener('change', function () { if (CBUSY) { this.checked = OV; return; } OV = this.checked; msg('cardMsg', ''); cardRedo(); });
  function cardDraw() {
    var P = (D && D.profile) || {}, box = $('cardImg'), n = D && D.resorts ? D.resorts.length : 0;
    $('cardTitle').textContent = ($('pName').value.trim() || P.name || 'Your name') + ' \u00b7 Resorts';
    $('cardDesc').textContent = 'Resort Marketer \u00b7 ' + n + ' resort' + (n === 1 ? '' : 's');
    box.className = 'lp-img';
    var bsrc = OV && PHOTO ? (NEWB ? NEWB.full : CBASE ? null : '') : '';      // Code 64: the banner with a draggable photo on top
    if (bsrc !== '') { box.className = 'lp-img ovedit'; box.innerHTML = (bsrc ? '<img alt="" src="' + bsrc + '">' : img(CBASE.f)) +
      '<span class="ovh" id="cardOvH" role="slider" tabindex="0" aria-label="Profile photo position on the card. Drag it, or use the arrow keys." aria-valuetext="' + posText() + '" style="left:' + POS.x * 100 + '%;top:' + POS.y * 100 + '%">' + img(PHOTO.t) + '</span>' +
      '<span class="ovhint">Drag the photo to place it</span>'; }
    else if (COMP) box.innerHTML = '<img alt="" src="' + COMP.full + '">';
    else if (CARD) box.innerHTML = img(CARD.f);
    else if (PHOTO) { box.className = 'lp-img round'; box.innerHTML = img(PHOTO.t); }
    else box.textContent = initials(P.name || '');
    fillImgs(box);
    $('cardX').hidden = !(CARD || COMP); $('cardSave').disabled = !CARD_DIRTY;
    $('cardOvW').hidden = !PHOTO; $('cardOvNo').hidden = !!PHOTO || !(CARD || COMP);
    $('cardCtrW').hidden = !(OV && PHOTO && (NEWB || CBASE)); $('cardCtr').disabled = !!CBUSY || posSame(POS, { x: 0.5, y: 0.5 });      // update 60: the switch only with a profile photo
    $('cardSt').textContent = CARD_DIRTY ? 'Not saved yet. Press Save Preview Card.' : CARD ? 'Your preview card is saved.' : PHOTO ? 'No preview card saved: your profile photo is used.' : 'No preview card or profile photo yet: the first photo of your resorts is used.';
  }
  function picData(id) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error('A picture could not be loaded. Please try again.')); }, 20000); want(id, function (d) { clearTimeout(t); ok(d); }); }); }
  function loadImg(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('A picture could not be read.')); }; i.src = src; }); }
  function posText() { var h = POS.x < 0.4 ? 'left' : POS.x > 0.6 ? 'right' : 'center', v = POS.y < 0.43 ? 'top' : POS.y > 0.57 ? 'bottom' : 'middle'; return v === 'middle' && h === 'center' ? 'Center' : v + ' ' + h; }
  function compose(bg, pic, pos) {      // -> {full: 1200 x 630 JPEG, thumb: 600 x 315}; Code 64: pos = where the photo's center goes
    var c = document.createElement('canvas'); c.width = 1200; c.height = 630; var x = c.getContext('2d');
    var s = Math.max(1200 / bg.width, 630 / bg.height), w = bg.width * s, h = bg.height * s;
    x.drawImage(bg, (1200 - w) / 2, (630 - h) / 2, w, h);
    if (pic) {
      var pp = posFix(pos), cx = Math.round(pp.x * 1200), cy = Math.round(pp.y * 630), R = 150;
      x.save(); x.shadowColor = 'rgba(15,23,42,.45)'; x.shadowBlur = 30; x.shadowOffsetY = 10;
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R + 14, 0, Math.PI * 2); x.fill(); x.restore();      // white ring with a soft shadow
      x.fillStyle = '#0F766E'; x.beginPath(); x.arc(cx, cy, R + 7, 0, Math.PI * 2); x.fill();      // teal ring
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip();
      var ps = Math.max(2 * R / pic.width, 2 * R / pic.height); x.drawImage(pic, cx - pic.width * ps / 2, cy - pic.height * ps / 2, pic.width * ps, pic.height * ps); x.restore();
    }
    var t = document.createElement('canvas'); t.width = 600; t.height = 315; t.getContext('2d').drawImage(c, 0, 0, 600, 315);
    return { full: c.toDataURL('image/jpeg', 0.88), thumb: t.toDataURL('image/jpeg', 0.8) };
  }
  function composeFrom(bannerSrc, photoId, pos) {      // null when there is no profile photo (the banner is used as it is)
    if (!photoId) return Promise.resolve(null);
    return Promise.all([loadImg(bannerSrc), picData(photoId).then(loadImg)]).then(function (a) { return compose(a[0], a[1], pos); });
  }
  function up(p) { return api('mkUpload', [TOKEN, p.full, p.thumb]).then(function (r) { if (!r.ok) throw new Error(r.message); PICS[r.f] = p.full; PICS[r.t] = p.thumb; return { f: r.f, t: r.t }; }); }
  function cardPut(card, base, label, pos) {
    busy(label || 'Saving your preview card...');
    return api('mkSaveCard', [TOKEN, card, base, pos === undefined ? null : pos, 1]).then(function (r) { busy(''); if (!r.ok) throw new Error(r.message); D = r.data; cardFill();
      if (r.kick === 'later') { cardLive(true); kickNow(function (k) { if (!k) cardLive(false); }); } else cardLive(r.kick); return r; });
  }
  function kickNow(cb) { api('mkKick', [TOKEN]).then(function (x) { if (cb) cb(!!(x && x.kick)); }, function () { if (cb) cb(false); }); }      // 2026-12-12 (Code 68)
  function cardLive(kick) {      // the link as it will look, with Refresh Facebook preview and Copy share link
    var P = (D && D.profile) || {}, box = $('cardLiveImg');
    if (!P.slug) { $('cardLive').hidden = true; return; }
    box.className = 'lp-img';
    if (P.card) box.innerHTML = img(P.card.f); else if (P.photo) { box.className = 'lp-img round'; box.innerHTML = img(P.photo.t); } else box.textContent = initials(P.name || '');
    fillImgs(box);
    $('cardLiveT').textContent = $('cardTitle').textContent; $('cardLiveD').textContent = $('cardDesc').textContent;
    $('cardLiveSt').textContent = kick ? '\u2713 Saved. Your link preview updates in about 2 minutes.' : '\u2713 Saved. Your link preview updates within the hour.';
    $('cardFb').href = 'https://developers.facebook.com/tools/debug/?q=' + encodeURIComponent(pageUrl(P.slug));
    $('cardLive').hidden = false;
  }
  $('cardCopy').onclick = function () { copyLink(); };
  (function () {      // Code 64: drag the profile photo on the card (mouse, touch, pen) or move it with the arrow keys; dropping redraws the card
    var box = $('cardImg'), DG = null;
    function place(h) { h.style.left = POS.x * 100 + '%'; h.style.top = POS.y * 100 + '%'; h.setAttribute('aria-valuetext', posText()); }
    function done() { $('cardCtr').disabled = posSame(POS, { x: 0.5, y: 0.5 }); cardRedo(); }
    box.addEventListener('pointerdown', function (e) {
      var h = e.target.closest('.ovh'); if (!h || CBUSY || e.button > 0) return;
      e.preventDefault(); var b = box.getBoundingClientRect();
      DG = { h: h, id: e.pointerId, dx: e.clientX - (b.left + POS.x * b.width), dy: e.clientY - (b.top + POS.y * b.height), moved: false };
      try { h.setPointerCapture(e.pointerId); } catch (x) {} h.classList.add('drag'); box.classList.add('moved');
    });
    box.addEventListener('pointermove', function (e) {
      if (!DG || e.pointerId !== DG.id) return;
      var b = box.getBoundingClientRect(); POS = posFix({ x: (e.clientX - DG.dx - b.left) / b.width, y: (e.clientY - DG.dy - b.top) / b.height }); DG.moved = true; place(DG.h);
    });
    function up(e) { if (!DG || (e && e.pointerId !== DG.id)) return; var m = DG.moved; DG.h.classList.remove('drag'); DG = null; if (m) done(); }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    var kt = null;
    box.addEventListener('keydown', function (e) {
      var h = e.target.closest('.ovh'); if (!h || CBUSY) return;
      var st = e.shiftKey ? 0.05 : 0.01, mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st * 1200 / 630], ArrowDown: [0, st * 1200 / 630] }[e.key];
      if (!mv) return; e.preventDefault(); POS = posFix({ x: POS.x + mv[0], y: POS.y + mv[1] }); place(h);
      clearTimeout(kt); kt = setTimeout(done, 450);
    });
    $('cardCtr').onclick = function () { if (CBUSY) return; POS = { x: 0.5, y: 0.5 }; var h = $('cardOvH'); if (h) place(h); done(); };
  })();
  $('cardIn').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    msg('cardMsg', '');
    Crop.open(f, { ratio: 630 / 1200, out: 1200, small: 600, rect: true, title: 'Position your banner' }).then(function (c) {
      if (!c) return;
      NEWB = { full: c.full, thumb: c.thumb };
      cardRedo();      // update 60: with or without the overlay, as the switch says
    }).catch(function (e) { busy(''); msg('cardMsg', e.message, 'err'); });
  });
  $('cardX').onclick = function () { CARD = null; CBASE = null; NEWB = null; COMP = null; CARD_DIRTY = true; $('cardLive').hidden = true; cardDraw(); };
  $('cardSave').onclick = function () {
    msg('cardMsg', '');
    if (CBUSY) return;
    var fail = function (e) { busy(''); cardLock(false); msg('cardMsg', 'Could not save: ' + e.message, 'err'); };
    cardLock(true, 'Saving your preview card...');
    if (!COMP) { cardPut(null, null).then(function () { cardLock(false); msg('cardMsg', 'Preview card removed. Your profile photo is used.', 'ok'); toast('Preview card removed'); }, fail); return; }
    busy('Uploading your preview card...');
    (NEWB ? up(NEWB) : Promise.resolve(CBASE)).then(function (b) { return COMP === NEWB || COMP.same ? [b, b] : up(COMP).then(function (m) { return [m, b]; }); })      // update 60: a saved banner is not uploaded again
      .then(function (a) { return cardPut(a[0], a[1], undefined, COMP.same || COMP === NEWB ? null : posOut(POS)); })
      .then(function () { cardLock(false); msg('cardMsg', 'Preview card saved.', 'ok'); toast('Preview card saved'); }, fail);
  };
  function cardRegen(kick) {      // a new (or no) profile photo: the card is drawn again from the saved banner
    var b = CBASE; if (!b || !OV0) return;      // update 60: not when the overlay is switched off
    var make = PHOTO ? picData(b.f).then(function (src) { return composeFrom(src, PHOTO.f, POS0); }) : Promise.resolve(null);
    busy('Updating your preview card...'); cardLock(true, 'Updating your preview card...');
    make.then(function (m) { return m ? up(m) : b; }).then(function (card) { return cardPut(card, b, 'Updating your preview card...', PHOTO ? posOut(POS0) : null); })
      .then(function () { cardLock(false); toast('Preview card updated'); }, function (e) { busy(''); cardLock(false); cardLive(kick); msg('cardMsg', 'Your preview card could not be updated: ' + e.message, 'err'); });
  }
  $('pName').addEventListener('input', function () { if (D) cardDraw(); });
  function pageUrl(s) { return BASE + s + '/resorts'; }
  function linkSync(s) {
    var saved = !!(D && D.profile.slug && D.profile.slug === s);
    if (saved) { $('pUrl').textContent = pageUrl(s).replace(/^https:\/\//, ''); $('pOpen').href = pageUrl(s); }
  }
  var slugT = null, slugN = 0;
  $('pSlug').addEventListener('input', function () {
    if (this.disabled) return;
    var s = slugify(this.value), st = $('pSlugSt'); clearTimeout(slugT); linkSync(s);
    if (!s) { st.textContent = ''; return; }
    if (D && s === D.profile.slug) { st.className = 'slugst ok'; st.textContent = 'This is your page address.'; return; }
    st.className = 'slugst'; st.textContent = 'Checking ' + s + '...';
    var n = ++slugN;
    slugT = setTimeout(function () {
      api('mkCheckSlug', [TOKEN, s]).then(function (r) {
        if (n !== slugN) return;
        st.className = 'slugst ' + (r.free ? 'ok' : 'err'); st.textContent = r.free ? r.slug + ' is free.' : (r.message || 'That name is taken.');
      }, function () {});
    }, 450);
  });
  $('pSlug').addEventListener('blur', function () { if (this.value && !this.disabled) this.value = slugify(this.value); });
  $('pSlugGo').onclick = function () { $('pSave').onclick(); };      // update 73: the same save, with the lock prompt
  $('pSlug').addEventListener('keydown', function () { this.dataset.touched = '1'; });
  $('pName').addEventListener('input', function () {
    if (D && !D.profile.slug && !$('pSlug').dataset.touched) { $('pSlug').value = slugify(this.value); $('pSlug').dispatchEvent(new Event('input')); }
  });
  $('pPhotoIn').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    msg('pMsg', '');
    // 2026-12-11: the marketer frames the photo first (crop + zoom); a square 1080 px JPEG and a 640 px copy upload.
    // JPEG because the profile photo is also the link-preview picture (Messenger, Facebook, Viber, WhatsApp).
    Crop.open(f).then(function (c) {
      if (!c) return;
      busy('Uploading your photo...');
      return api('mkUpload', [TOKEN, c.full, c.thumb]).then(function (r) {
        busy(''); if (!r.ok) throw new Error(r.message);
        PICS[r.t] = c.thumb; PICS[r.f] = c.full; var p = { f: r.f, t: r.t };
        PHOTO = p; avatar($('pPhoto'), p, $('pName').value); $('pPhotoX').hidden = false; cardDraw();
        msg('pMsg', VER && VER.s === 'v' ? 'Photo ready. Press Save profile to send it for approval. Your current photo stays until it is approved.' : 'Photo ready. Press Save profile to keep it.', 'ok');
      });
    }).catch(function (e) { busy(''); msg('pMsg', e.message, 'err'); });
  });
  $('pPhotoX').onclick = function () { PHOTO = null; avatar($('pPhoto'), null, $('pName').value); this.hidden = true; cardDraw(); msg('pMsg', 'Press Save profile to remove the photo.'); };
  $('pSave').onclick = function () {
    var p = { name: $('pName').value.trim(), slug: D && D.profile.slug ? D.profile.slug : slugify($('pSlug').value), bio: $('pBio').value.trim(), area: $('pArea').value.trim(), fb: $('pFb').value.trim(), phone: $('pPhone').value.trim(),
              email: $('pEmail').value.trim(), on: $('pOn').checked, photo: PHOTO, xph: xphGet(),
              dpTpl: $('pTpl').value.replace(/\r/g, '').trim() === TPL_DEF ? '' : $('pTpl').value.replace(/\r/g, '').trim(), dpOn: $('pDpOn').checked };      // 2026-12-11
    if (!p.name) { msg('pMsg', 'Please enter your marketer name.', 'err'); fx($('pName')); return; }
    if (!p.slug) { msg('pMsg', 'Create your public link first (at the top).', 'err'); fx($('pSlug')); return; }
    if (!(D && D.profile.slug)) {      // update 53: first save, so the link gets locked: ask first
      $('lkUrl').textContent = pageUrl(p.slug).replace(/^https:\/\//, ''); $('lkBg').hidden = false; LK_P = p;
      setTimeout(function () { $('lkNo').focus(); }, 30); return;
    }
    saveProfile(p);
  };
  var LK_P = null;
  $('lkNo').onclick = function () { $('lkBg').hidden = true; LK_P = null; fx($('pSlug')); };
  $('lkYes').onclick = function () { $('lkBg').hidden = true; var p = LK_P; LK_P = null; if (p) saveProfile(p); };
  $('lkBg').onclick = function (e) { if (e.target === this) $('lkNo').onclick(); };
  function saveProfile(p) {
    busy('Saving your profile...'); msg('pMsg', '');
    p.kl = 1;      // 2026-12-12: the link-preview job is started right after (kickNow), so Saved shows about 1 s sooner
    api('mkSaveProfile', [TOKEN, p]).then(function (r) {
      busy(''); if (r.kick === 'later') kickNow();
      if (r.code === 'locked') { msg('pMsg', r.message, 'err'); load(); return; }
      if (!r.ok) { msg('pMsg', r.message, 'err'); var f = { name: 'pName', slug: 'pSlug', fb: 'pFb', email: 'pEmail' }[r.field]; if (f) fx($(f)); return; }
      var ph0 = (D && D.profile.photo && D.profile.photo.f) || '';      // update 59: a new profile photo redraws the preview card
      if (r.ver) VER = r.ver;      // 2026-12-12 (update 70)
      D = r.data; fillProfile(); verPaint(); meSave();
      if (r.pending) { msg('pMsg', 'Saved. Your new photo is waiting for approval; your current photo stays on your page until then.', 'ok'); toast('Photo sent for approval'); }
      else if (r.photoError) msg('pMsg', 'Saved, but ' + r.photoError.charAt(0).toLowerCase() + r.photoError.slice(1), 'err');
      else { msg('pMsg', D.profile.on ? 'Saved. Your page is live.' : 'Saved. Your page is hidden for now.', 'ok'); toast('Profile saved'); }
      if (((D.profile.photo && D.profile.photo.f) || '') !== ph0 && CBASE) cardRegen(r.kick);
    }, function (e) { busy(''); msg('pMsg', 'Could not save: ' + e.message, 'err'); });
  }
  /* ---------- 2026-12-12 (Booking App update 70): verification and the held profile photo ----------
   * VER (from mkGet / mkSaveProfile / mkVerSubmit): {s 'u' | 'p' | 'v', at, why, due, pend {t, f, at}, pr {at, why}}.
   * An older server sends none: nothing shows. The selfie goes through Crop (square, like the profile photo) because it
   * becomes the profile photo when approved; the ID is made smaller on the phone (1600 px JPEG). */
  var VER = null, VF = { id: '', sf: null };
  var SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  var CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/></svg>';
  function dayTxt(ms) { try { return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return ''; } }
  function verPaint() {
    var b = $('vb'), c = $('tVer'), V = VER;
    var lk = !!(V && V.s === 'v');      // update 73: a Verified marketer's name comes from their ID and is locked
    $('pName').disabled = lk; $('pNameLock').hidden = !lk; $('pNameLockH').hidden = !lk;
    if (lk) $('pName').title = 'Your verified name is locked. Contact RD Booking to correct it.'; else $('pName').removeAttribute('title');
    if (!V || !V.s) { b.hidden = true; c.hidden = true; return; }
    c.hidden = false; c.className = 'vchip ' + V.s; c.textContent = V.s === 'v' ? '\u2713 Verified' : V.s === 'p' ? 'In review' : 'Unverified';
    $('pPhotoHint').textContent = V.s === 'v' ? 'You are Verified: a new photo is checked by RD Booking before it shows (within 7 days). Your current photo stays until then.' : 'A clear face or logo, shown at the top of your page.';
    if (V.s === 'v') { b.hidden = true; pendPaint(); return; }
    b.hidden = false;
    if (V.s === 'p') { b.className = 'vb p'; b.innerHTML = '<span class="vb-ic">' + CLOCK + '</span><div><b>Verification in Progress</b><span>We received your ID and selfie' + (V.at ? ' on ' + esc(dayTxt(V.at)) : '') + '. You will get a reply by email' + (V.due ? ' by ' + esc(dayTxt(V.due)) : ' within 7 days') + '.</span></div>'; }
    else if (V.why) { b.className = 'vb r'; b.innerHTML = '<span class="vb-ic">' + WARN + '</span><div><b>Your verification was not approved</b><span>Reason: ' + esc(V.why) + '</span></div><button class="btn sm" type="button" data-vfopen>Try again</button>'; }
    else { b.className = 'vb u'; b.innerHTML = '<span class="vb-ic">' + SHIELD + '</span><div><b>Click here to Get Verified</b><span>Your account is Unverified. Send your ID and a selfie to get the Verified badge on your page and in the Marketers List.</span></div><button class="btn sm" type="button" data-vfopen>Get Verified</button>'; }
    pendPaint();
  }
  function pendPaint() {
    var e = $('pPend'), V = VER; if (!e) return;
    if (V && V.pend) {
      e.className = 'pend'; e.hidden = false;
      e.innerHTML = '<span class="pthumb">' + img(V.pend.t) + '</span><div><b>New photo pending approval.</b> Your current photo stays on your page until RD Booking approves it (within 7 days).</div>' +
        '<button class="btn sm" type="button" id="pPendNew">Choose another</button><button class="btn sm bad" type="button" id="pPendX">Cancel request</button>';
      fillImgs(e);
    } else if (V && V.pr && V.pr.why && V.s === 'v') {
      e.className = 'pend r'; e.hidden = false;
      e.innerHTML = '<div><b>Your new photo was not approved.</b> Reason: ' + esc(V.pr.why) + '. Your current photo stays.</div><button class="btn sm" type="button" id="pPendNew">Choose another</button>';
    } else { e.hidden = true; e.innerHTML = ''; }
  }
  $('pPend').addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.id === 'pPendNew') { $('pPhotoIn').click(); return; }
    if (t.id === 'pPendX') {
      if (!confirm('Cancel the photo request? Your current photo stays.')) return;
      busy('Cancelling the request...');
      api('mkPhotoCancel', [TOKEN]).then(function (r) { busy(''); if (r.ver) VER = r.ver; pendPaint(); toast('Photo request cancelled'); }, function (e2) { busy(''); msg('pMsg', e2.message, 'err'); });
    }
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-vfopen], #vb.u') : null;
    if (t) vfOpen();
  });

  /* ---------- update 73: the account (sign-in) email ---------- */
  var ACCT_EMAIL = '';
  function emPaint(e) { if (e !== undefined) ACCT_EMAIL = String(e || ''); $('emCur').textContent = ACCT_EMAIL || '\u2014'; }
  $('emGo').onclick = function () {
    var e = $('emNew').value.trim().toLowerCase(), p = $('emPin').value.trim();
    msg('emMsg', '');
    if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(e)) { msg('emMsg', 'Please enter a valid email address.', 'err'); fx($('emNew')); return; }
    if (ACCT_EMAIL && e === ACCT_EMAIL.toLowerCase()) { msg('emMsg', 'That is already your email address.', 'err'); fx($('emNew')); return; }
    if (!/^\d{6}$/.test(p)) { msg('emMsg', 'Enter your 6-digit PIN.', 'err'); fx($('emPin')); return; }
    busy('Updating your email...');
    api('mkSetEmail', [TOKEN, e, p]).then(function (r) {
      busy('');
      if (!r.ok) { msg('emMsg', r.message || 'Your email could not be changed.', 'err'); fx($(r.field === 'pin' ? 'emPin' : 'emNew')); if (r.field === 'pin') $('emPin').value = ''; return; }
      $('emNew').value = ''; $('emPin').value = ''; emPaint(r.email);
      msg('emMsg', 'Email updated to ' + r.email + '. A notice was sent to your old address.', 'ok'); toast('Email updated');
    }, function (x) { busy(''); msg('emMsg', x.message, 'err'); });
  };
  function vfCheck() { $('vfGo').disabled = !(VF.id && VF.sf && $('vfOk').checked); }
  function vfOpen() {
    if (!VER || VER.s === 'v' || VER.s === 'p') return;
    if (!(D && D.profile && D.profile.slug)) { toast('Create your public link first'); tab('prof'); return; }
    VF = { id: '', sf: null }; $('vfOk').checked = false; msg('vfMsg', '');
    $('vfId').classList.remove('ok'); $('vfSf').classList.remove('ok');
    $('vfId').innerHTML = '<span aria-hidden="true" style="font-size:30px">&#129706;</span><b>Valid Government / Company ID</b><small>The whole card, readable, no glare</small>';
    $('vfSf').innerHTML = '<span aria-hidden="true" style="font-size:30px">&#129331;</span><b>Selfie</b><small>Your face, clear and well lit. It becomes your profile photo when approved.</small>';
    vfCheck(); $('vfBg').hidden = false; setTimeout(function () { fx($('vfId')); }, 30);
  }
  function vfClose() { $('vfBg').hidden = true; VF = { id: '', sf: null }; }
  $('vfNo').onclick = vfClose;
  $('vfBg').onclick = function (e) { if (e.target === this) vfClose(); };
  $('vfId').onclick = function () { $('vfIdIn').click(); };
  $('vfSf').onclick = function () { $('vfSfGalIn').click(); };
  $('vfIdCam').onclick = function () { $('vfIdCamIn').click(); };      // update 73: Take a Picture / Select an Image
  $('vfIdGal').onclick = function () { $('vfIdIn').click(); };
  $('vfSfCam').onclick = function () { $('vfSfIn').click(); };
  $('vfSfGal').onclick = function () { $('vfSfGalIn').click(); };
  $('vfOk').onchange = vfCheck;
  function vfIdChange() {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    msg('vfMsg', '');
    decode(f).then(function (im) {
      var d = shrink(im, 1600, 0.85, 'image/jpeg'); if (d.length > 2900000) d = shrink(im, 1200, 0.8, 'image/jpeg');
      VF.id = d; $('vfId').classList.add('ok'); $('vfId').innerHTML = '<img alt="Your ID" src="' + d + '"><small>Tap to change</small>'; vfCheck();
    }).catch(function () { msg('vfMsg', 'That picture could not be opened. Please choose another.', 'err'); });
  }
  $('vfIdIn').addEventListener('change', vfIdChange);
  $('vfIdCamIn').addEventListener('change', vfIdChange);
  function vfSfChange() {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    msg('vfMsg', '');
    Crop.open(f).then(function (c) {
      if (!c) return;
      VF.sf = c; $('vfSf').classList.add('ok'); $('vfSf').innerHTML = '<img alt="Your selfie" src="' + c.thumb + '"><small>Tap to change</small>'; vfCheck();
    }).catch(function (e) { msg('vfMsg', e.message, 'err'); });
  }
  $('vfSfIn').addEventListener('change', vfSfChange);
  $('vfSfGalIn').addEventListener('change', vfSfChange);
  $('vfGo').onclick = function () {
    if ($('vfGo').disabled) return;
    busy('Sending your verification request...');
    api('mkVerSubmit', [TOKEN, VF.id, VF.sf.full, VF.sf.thumb]).then(function (r) {
      busy('');
      if (!r.ok) { msg('vfMsg', r.message || 'Could not send. Please try again.', 'err'); return; }
      if (r.ver) VER = r.ver; vfClose(); verPaint(); toast(r.message || 'Sent. Verification in Progress');
    }, function (e) { busy(''); msg('vfMsg', 'Could not send: ' + e.message, 'err'); });
  };
  function copyLink() {
    var u = pageUrl(D.profile.slug);
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Link copied'); }, function () { prompt('Copy your page link:', u); });
  }
  $('pCopy').onclick = copyLink;
  $('pShare').onclick = function () {
    var u = pageUrl(D.profile.slug);
    if (navigator.share) navigator.share({ title: D.profile.name + ' · Resorts', text: 'See the resorts I promote:', url: u }).catch(function () {});
    else copyLink();
  };
  var qrData = '';
  $('pQr').onclick = function () {
    var u = pageUrl(D.profile.slug);
    function draw() {
      var q = window.qrcode(0, 'M'); q.addData(u); q.make();
      var n = q.getModuleCount(), cell = 10, m = 4, c = document.createElement('canvas'); c.width = c.height = (n + m * 2) * cell;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#0F172A';
      for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
      qrData = c.toDataURL('image/png'); $('qrBox').innerHTML = '<img alt="QR code for ' + esc(u) + '" src="' + qrData + '">'; $('qrBg').hidden = false;
    }
    if (window.qrcode) { draw(); return; }
    var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = draw; s.onerror = function () { toast('The QR code could not load. Check your connection.'); }; document.head.appendChild(s);
  };
  $('qrX').onclick = function () { $('qrBg').hidden = true; };
  $('qrBg').onclick = function (e) { if (e.target === this) this.hidden = true; };
  /* 2027-01-01: the same download loading screen as the Booking App */
  var dlBusy = false;
  $('qrDl').onclick = function () {
    if (dlBusy) return; dlBusy = true;
    $('dlOvS').textContent = 'QR code'; $('dlOv').classList.add('on'); try { $('dlOv').focus({ preventScroll: true }); } catch (e) {}
    setTimeout(function () {
      var ok = true;
      try { var a = document.createElement('a'); a.href = qrData; a.download = 'QR - ' + D.profile.slug + '.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { ok = false; }
      dlBusy = false; $('dlOv').classList.remove('on'); toast(ok ? 'QR code downloaded.' : 'The download did not finish. Please try again.');
    }, 500);
  };
  document.addEventListener('keydown', function (e) { if (dlBusy) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---------- resorts list ---------- */
  function count(r) { var n = 0; (r.sec || []).forEach(function (s) { n += (s.p || []).length; }); return n; }
  /* update 52: the plan's resort limit, Ask for 1 more resort and the plans */
  var INFO = {}, SHOWPLANS = false;
  function limitBox(n) {
    var b = $('rLimit'), rs = INFO.resorts, at = n >= LIM.resorts;
    b.hidden = !at; if (!at) return;
    var tier = INFO.tier || 'Your', plans = (INFO.pricing && INFO.pricing.plans) || [];
    var h = '<b>Your ' + esc(tier === 'Your' ? '' : tier + ' ') + 'plan lets you show ' + LIM.resorts + ' resort' + (LIM.resorts === 1 ? '' : 's') + '.</b> ';
    if (!rs) h += 'Please contact us to show more.';
    else if (rs.requested) h += 'Your request for ' + rs.requested + ' more resort' + (rs.requested === 1 ? ' is' : 's is') + ' waiting for approval.';
    else if (INFO.tier === 'Demo') h += 'Choose a plan to show more resorts.';
    else h += (rs.feeText ? 'Extra resorts cost ' + esc(rs.feeText) + '. ' : '') + 'Ask for more and the extra resorts are added after payment.';
    h += '<div class="acts">' + (rs && !rs.requested && INFO.tier !== 'Demo' && LIM.resorts < 50 ? '<button class="btn sm" type="button" id="rAsk">Ask for 1 more resort</button>' : '') +
         (plans.length ? '<button class="btn sm" type="button" id="rPlans" aria-expanded="' + SHOWPLANS + '">' + (SHOWPLANS ? 'Hide plans' : 'See plans') + '</button>' : '') + '</div>';
    if (SHOWPLANS && plans.length) h += '<div class="plans">' + plans.map(function (p) {
      return '<div class="pl"><b>' + esc(p.tier) + ' · ' + esc(p.text) + '</b>' + esc(p.period || '') + (p.resorts ? '<br>' + p.resorts + ' resort' + (p.resorts === 1 ? '' : 's') + ' included' : '') +
             (p.extraText ? '<br>+' + esc(p.extraText) : '') + '</div>';
    }).join('') + '</div>' + renewHtml(INFO.renewal, true);
    b.innerHTML = h;
  }
  $('rLimit').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'rPlans') { SHOWPLANS = !SHOWPLANS; limitBox(D.resorts.length); return; }
    if (b.id !== 'rAsk') return;
    busy('Sending your request...');
    api('mkRequestResort', [TOKEN]).then(function (x) {
      busy(''); if (x.limit) LIM.resorts = x.limit; if (x.resorts) INFO.resorts = x.resorts;
      if (x.allowed) { renderResorts(); toast('You can add another resort'); return; }
      renderResorts(); toast(x.already ? 'Your request is already waiting' : 'Request sent. We will let you know by email.');
    }, function (e2) { busy(''); msg('rMsg', e2.message, 'err'); });
  });
  function renderResorts() {
    var L = D.resorts;
    $('rCount').textContent = L.length + ' of ' + LIM.resorts;
    $('rAdd').hidden = L.length >= LIM.resorts;
    limitBox(L.length); subUse();
    if (!L.length) { $('rList').innerHTML = '<div class="empty">No resorts yet. Add the first resort you promote, with its logo and photos.</div>'; return; }
    $('rList').innerHTML = L.map(function (r, i) {
      var cv = r.sec && r.sec[0] && r.sec[0].p[0] ? r.sec[0].p[0].t : r.logo ? r.logo.t : '', n = count(r), ns = (r.sec || []).length;
      return '<div class="row-r"><div class="rthumb">' + (cv ? img(cv) : esc(initials(r.name))) + '</div>' +
        '<div class="rinfo"><b>' + esc(r.name) + '</b><span>' + (r.loc ? esc(r.loc) + ' · ' : '') + n + ' photo' + (n === 1 ? '' : 's') + '</span></div>' +
        '<div class="racts"><button class="btn sm" type="button" data-up="' + i + '" aria-label="Move ' + esc(r.name) + ' up"' + (i ? '' : ' disabled') + '>&uarr;</button>' +
        '<button class="btn sm" type="button" data-dn="' + i + '" aria-label="Move ' + esc(r.name) + ' down"' + (i < L.length - 1 ? '' : ' disabled') + '>&darr;</button>' +
        '<button class="btn sm" type="button" data-ed="' + i + '">Edit</button><button class="btn sm bad" type="button" data-del="' + i + '">Delete</button></div></div>';
    }).join('');
    fillImgs($('rList'));
  }
  $('rList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var L = D.resorts;
    if (b.hasAttribute('data-ed')) { edOpen(L[+b.getAttribute('data-ed')]); return; }
    if (b.hasAttribute('data-del')) {
      var r = L[+b.getAttribute('data-del')];
      if (!confirm('Delete "' + r.name + '" and its ' + count(r) + ' photos from your page?')) return;
      busy('Deleting...');
      api('mkDeleteResort', [TOKEN, r.id]).then(function (x) { busy(''); D = x.data; renderResorts(); toast('Resort deleted'); }, function (e2) { busy(''); msg('rMsg', e2.message, 'err'); });
      return;
    }
    var up = b.getAttribute('data-up'), dn = b.getAttribute('data-dn');
    if (up === null && dn === null) return;
    var i = +(up !== null ? up : dn), j = up !== null ? i - 1 : i + 1, ids = L.map(function (x) { return x.id; }), t = ids[i]; ids[i] = ids[j]; ids[j] = t;
    api('mkOrder', [TOKEN, ids]).then(function (x) { D = x.data; renderResorts(); }, function (e3) { msg('rMsg', e3.message, 'err'); });
  });
  $('rAdd').onclick = function () { edOpen(null); };

  /* ---------- resort editor ---------- */
  var ED = null, DIRTY = false;
  function edOpen(r) {
    ED = r ? JSON.parse(JSON.stringify(r)) : { id: '', name: '', desc: '', loc: '', hi: '', guests: 0, beds: 0, amen: [], addr: '', map: '', rates: [], logo: null, lm: 'b', sec: [] };
    // update 63: every older section goes into the one folder, in order
    var allP = []; (ED.sec || []).forEach(function (s) { (s && s.p || []).forEach(function (p) { allP.push(p); }); });
    ED.sec = [{ n: PH_DIR, p: allP }]; ED.lm = /^[badn]$/.test(ED.lm || '') ? ED.lm : 'b'; lmSync();
    DIRTY = false;
    $('edT').textContent = r ? 'Edit resort' : 'Add a resort';
    $('eName').value = ED.name; $('eLoc').value = ED.loc || ''; $('eDesc').value = ED.desc || ''; msg('eMsg', '');
    $('eHi').value = ED.hi || ''; $('eGuests').value = ED.guests || ''; $('eBeds').value = ED.beds || ''; $('eAmIn').value = '';
    ED.amen = Array.isArray(ED.amen) ? ED.amen.slice() : []; amRender();
    $('eAddr').value = ED.addr || ''; $('eMap').value = ED.map || ''; rtFill(ED.rates || []);      // update 73
    edLogo(); edSecs();
    $('edBg').hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { fx($('eName')); }, 50);
  }
  function edClose(force) {
    if (!force && DIRTY && !confirm('Leave without saving? Photos you added here are not kept.')) return;
    $('edBg').hidden = true; document.body.style.overflow = ''; ED = null;
  }
  ['eName', 'eLoc', 'eDesc', 'eHi', 'eGuests', 'eBeds', 'eAddr', 'eMap'].forEach(function (id) { $(id).addEventListener('input', function () { DIRTY = true; }); });
  /* ---------- update 73: rates by number of guests and day of the week (at most 12) ---------- */
  var RT_MAX = 12, RT_DAYS = ['Weekdays (Mon\u2013Thu)', 'Weekends (Fri\u2013Sun) & Holidays', 'Any day', 'Holidays only', 'Mon\u2013Fri', 'Sat\u2013Sun'];
  function mapOk(v) { return /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(v) || /^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(v); }
  function rtRow(x) {
    x = x || {}; var d = document.createElement('div'), custom = x.d && RT_DAYS.indexOf(x.d) < 0;
    d.className = 'rt';
    d.innerHTML = '<div class="rguests"><label>Guests</label><div class="pair"><input type="number" min="1" max="999" inputmode="numeric" class="g1" placeholder="1" aria-label="Guests from"><span>\u2013</span><input type="number" min="1" max="999" inputmode="numeric" class="g2" placeholder="15" aria-label="Guests up to"></div></div>' +
      '<div class="rday"><label>Day of the week</label><select class="dsel">' + RT_DAYS.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '<option value="*">Other (type it)\u2026</option></select><input type="text" class="dtxt rday-c" maxlength="40" placeholder="e.g. Christmas week" hidden></div>' +
      '<div class="rprice"><label>Price (\u20b1)</label><div class="pair"><input type="number" min="0" max="9999999" inputmode="numeric" class="p1" placeholder="8,000" aria-label="Lowest price"><span>\u2013</span><input type="number" min="0" max="9999999" inputmode="numeric" class="p2" placeholder="12,000" aria-label="Highest price (optional)"></div></div>' +
      '<button class="xbtn" type="button" aria-label="Remove this rate">&times;</button>';
    var q = function (c) { return d.querySelector('.' + c); };
    q('g1').value = x.g1 || ''; q('g2').value = x.g2 || ''; q('p1').value = x.lo || ''; q('p2').value = x.hi || '';
    q('dsel').value = custom ? '*' : (x.d || RT_DAYS[0]); q('dtxt').hidden = !custom; q('dtxt').value = custom ? x.d : '';
    q('dsel').onchange = function () { q('dtxt').hidden = this.value !== '*'; if (this.value === '*') fx(q('dtxt')); DIRTY = true; };
    d.addEventListener('input', function () { DIRTY = true; });
    d.querySelector('.xbtn').onclick = function () { d.remove(); DIRTY = true; rtBtn(); };
    $('eRates').appendChild(d); rtBtn(); return d;
  }
  function rtBtn() { $('eRateAdd').hidden = $('eRates').children.length >= RT_MAX; }
  function rtFill(list) { $('eRates').innerHTML = ''; (list || []).slice(0, RT_MAX).forEach(rtRow); rtBtn(); }
  $('eRateAdd').onclick = function () { var last = $('eRates').lastElementChild, x = {};
    if (last) { var g2 = +last.querySelector('.g2').value; if (g2) x.g1 = g2 + 1; }
    fx(rtRow(x).querySelector(x.g1 ? '.g2' : '.g1')); DIRTY = true; };
  function rtGet() {
    var list = [], err = '';
    Array.prototype.forEach.call($('eRates').children, function (d, i) {
      if (err) return;
      var v = function (c) { return d.querySelector('.' + c).value.trim(); }, n = function (c) { return Math.floor(+v(c) || 0); };
      var g1 = n('g1'), g2 = n('g2'), lo = n('p1'), hi = n('p2'), day = v('dsel') === '*' ? v('dtxt') : v('dsel');
      if (!g1 && !g2 && !lo && !hi) return;      // an empty row is left out
      if (!lo) { err = 'Rate ' + (i + 1) + ': enter the price.'; return; }
      if (hi && hi < lo) { err = 'Rate ' + (i + 1) + ': the highest price is lower than the lowest.'; return; }
      if (g1 && g2 && g2 < g1) { err = 'Rate ' + (i + 1) + ': the guest numbers are the wrong way round.'; return; }
      if (!day) { err = 'Rate ' + (i + 1) + ': type the days.'; return; }
      list.push({ g1: g1, g2: g2, d: day, lo: lo, hi: hi > lo ? hi : 0 });
    });
    return { list: list, err: err };
  }
  /* 2026-12-11: amenities as chips (at most 16, no repeats), with common ones to tap */
  var AM_MAX = 16, AM_SUG = ['Swimming pool', 'Kiddie pool', 'Hot spring pool', 'Videoke', 'Billiards', 'Kitchen', 'Wi-Fi', 'Air-conditioned rooms', 'Grill area', 'Parking', 'Beach access', 'Function hall'];
  function amHas(a) { a = a.toLowerCase(); return ED.amen.some(function (x) { return x.toLowerCase() === a; }); }
  function amRender() {
    $('eAm').innerHTML = ED.amen.map(function (a, i) { return '<span>' + esc(a) + '<button type="button" data-amx="' + i + '" aria-label="Remove ' + esc(a) + '">&times;</button></span>'; }).join('');
    var full = ED.amen.length >= AM_MAX;
    $('eAmSug').innerHTML = full ? '' : AM_SUG.filter(function (a) { return !amHas(a); }).map(function (a) { return '<button type="button" data-ams="' + esc(a) + '">+ ' + esc(a) + '</button>'; }).join('');
    $('eAmIn').disabled = $('eAmAdd').disabled = full;
  }
  function amAdd(v) {
    String(v || '').split(',').forEach(function (a) { a = a.replace(/\s+/g, ' ').trim().slice(0, 30); if (a && !amHas(a) && ED.amen.length < AM_MAX) ED.amen.push(a); });
    DIRTY = true; amRender();
  }
  $('eAmAdd').onclick = function () { amAdd($('eAmIn').value); $('eAmIn').value = ''; fx($('eAmIn')); };
  $('eAmIn').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); $('eAmAdd').onclick(); } });
  $('eAm').addEventListener('click', function (e) { var b = e.target.closest('[data-amx]'); if (b) { ED.amen.splice(+b.getAttribute('data-amx'), 1); DIRTY = true; amRender(); } });
  $('eAmSug').addEventListener('click', function (e) { var b = e.target.closest('[data-ams]'); if (b) amAdd(b.getAttribute('data-ams')); });
  function edLogo() { $('eLogo').innerHTML = ED.logo ? img(ED.logo.t) : 'No logo'; $('eLogo').classList.toggle('sq', ED.ls === 's'); fillImgs($('eLogo')); $('eLogoX').hidden = !ED.logo; }
  function lmSync() { Array.prototype.forEach.call($('eLm').querySelectorAll('[data-lm]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-lm') === ED.lm)); b.tabIndex = b.getAttribute('data-lm') === ED.lm ? 0 : -1; }); }
  $('eLm').addEventListener('click', function (e) { var b = e.target.closest('[data-lm]'); if (!b || !ED) return; ED.lm = b.getAttribute('data-lm'); DIRTY = true; lmSync(); });
  $('eLm').addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!d || !ED) return; e.preventDefault(); var L = ['b', 'a', 'd', 'n'], i = (L.indexOf(ED.lm) + d + 4) % 4; ED.lm = L[i]; DIRTY = true; lmSync(); $('eLm').querySelector('[data-lm="' + ED.lm + '"]').focus(); });
  function phMeter() {
    var n = ED.sec[0].p.length, M = phMax();
    $('ePhT').textContent = n + ' / ' + M + ' photos used'; $('ePhB').style.width = Math.min(100, n / M * 100) + '%';
    $('ePhM').className = 'ph-meter' + (n >= M ? ' full' : n >= M - 5 ? ' near' : '');
  }
  function edSecs() {
    if (!ED.sec.length) ED.sec = [{ n: PH_DIR, p: [] }];
    $('eSecN').textContent = ''; phMeter(); $('eChips').innerHTML = '';
    $('eSecs').innerHTML = '<div class="fold1">\ud83d\udcc2 <b>' + PH_DIR + '</b><span>One folder for all of this resort\'s photos. Drag photos to change their order (on a phone, hold a photo or use its grip). The first photo is the cover.</span></div>' +
      '<div class="thumbs" data-ts="0">' + thumbsHtml(0) + '</div>';
    fillImgs($('eSecs'));
  }
  function edSecsOld() {
    var tot = 0; ED.sec.forEach(function (s) { tot += s.p.length; });
    $('eSecN').textContent = ED.sec.length + ' of ' + LIM.sections + ' · ' + tot + ' photo' + (tot === 1 ? '' : 's');
    $('eSecs').innerHTML = ED.sec.map(function (s, si) {
      return '<div class="sec"><div class="sec-h"><input type="text" maxlength="40" value="' + esc(s.n) + '" data-sn="' + si + '" aria-label="Section name">' +
        '<span>' + s.p.length + ' / ' + LIM.photos + '</span><button class="xbtn" type="button" data-sx="' + si + '" aria-label="Remove section ' + esc(s.n) + '">&times;</button></div>' +
        '<div class="thumbs" data-ts="' + si + '">' + thumbsHtml(si) + '</div></div>';
    }).join('') || '<div class="empty">No photo sections yet.</div>';
    fillImgs($('eSecs'));
    var used = ED.sec.map(function (s) { return String(s.n).toLowerCase(); });
    $('eChips').innerHTML = ED.sec.length >= LIM.sections ? '' : SUGGEST.filter(function (n) { return used.indexOf(n.toLowerCase()) < 0; }).map(function (n) { return '<button class="chip" type="button" data-add="' + esc(n) + '">+ ' + esc(n) + '</button>'; }).join('') +
      '<button class="chip" type="button" data-add="">+ Another section</button>';
  }
  $('eSecs').addEventListener('input', function (e) { var i = e.target.getAttribute('data-sn'); if (i !== null) { ED.sec[+i].n = e.target.value; DIRTY = true; } });
  $('eSecs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var sx = b.getAttribute('data-sx'), px = b.getAttribute('data-px');
    if (sx !== null) { var s = ED.sec[+sx]; if (s.p.length && !confirm('Remove the section "' + s.n + '" and its ' + s.p.length + ' photos?')) return; ED.sec.splice(+sx, 1); DIRTY = true; edSecs(); }
    else if (px !== null) { var a = px.split(':'); ED.sec[+a[0]].p.splice(+a[1], 1); DIRTY = true; edSecs(); }
  });

  /* ---------- 2026-12-11: drag photos to change their order ----------
   * Computer: drag a photo. Phone: drag the grip, or press and hold a photo (a quick swipe still scrolls).
   * Keyboard: focus a photo, then the left / right arrows. The order is saved with Save resort (mkSaveResort keeps it). */
  var GRIP = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="3" r="1.5"/><circle cx="11" cy="3" r="1.5"/><circle cx="5" cy="8" r="1.5"/><circle cx="11" cy="8" r="1.5"/><circle cx="5" cy="13" r="1.5"/><circle cx="11" cy="13" r="1.5"/></svg>';
  function thumbsHtml(si) {
    var s = ED.sec[si];
    return s.p.map(function (p, pi) {
      return '<div class="th' + (pi ? '' : ' first') + '" tabindex="0" data-th="' + si + ':' + pi + '" data-k="' + esc(p.t) + '" aria-label="Photo ' + (pi + 1) + ' of ' + s.p.length +
        (pi ? '' : ', cover') + '. Drag, or press the left and right arrows, to move it.">' + img(p.t) +
        '<span class="grip">' + GRIP + '</span><span class="num" aria-hidden="true">' + (pi + 1) + '</span>' +
        '<button class="tx" type="button" data-px="' + si + ':' + pi + '" aria-label="Remove photo ' + (pi + 1) + '">&times;</button></div>';
    }).join('') + (s.p.length < phMax() ? '<label class="addph"><input type="file" accept="image/*" multiple data-pa="' + si + '">+ Add photos<small>Pick as many as you like \u00b7 ' + (phMax() - s.p.length) + ' left</small></label>'
      : '<div class="addph off" aria-disabled="true">' + phMax() + ' / ' + phMax() + '<small>Limit reached. Remove a photo to add another.</small></div>');      // update 63
  }
  // redraws one section's photos; the others slide to their new places (FLIP)
  function thumbsRedraw(si, ghostAt, focusAt) {
    var box = $('eSecs').querySelector('[data-ts="' + si + '"]'); if (!box) return;
    var before = {};
    Array.prototype.forEach.call(box.querySelectorAll('.th'), function (el) { before[el.getAttribute('data-k')] = el.getBoundingClientRect(); });
    box.innerHTML = thumbsHtml(si); fillImgs(box);
    var list = box.querySelectorAll('.th');
    Array.prototype.forEach.call(list, function (el, i) {
      if (i === ghostAt) el.classList.add('ghost');
      var b = before[el.getAttribute('data-k')], a = el.getBoundingClientRect();
      if (!b || (b.left === a.left && b.top === a.top)) return;
      el.style.transition = 'none'; el.style.transform = 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px)';
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transition = ''; el.style.transform = ''; }); });
    });
    if (focusAt != null && list[focusAt]) list[focusAt].focus();
  }
  function movePhoto(si, from, to) {
    var L = ED.sec[si].p; if (to < 0 || to >= L.length || to === from) return false;
    L.splice(to, 0, L.splice(from, 1)[0]); DIRTY = true; return true;
  }
  var DR = null;
  function dragStart(x, y) {
    var th = DR.th, r = th.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'drag-float'; f.style.width = r.width + 'px'; f.style.height = r.height + 'px';
    var im = th.querySelector('img'); if (im) f.innerHTML = '<img alt="" src="' + im.src + '">';
    document.body.appendChild(f); document.body.classList.add('dragging');
    DR.float = f; DR.dx = x - r.left; DR.dy = y - r.top; DR.on = true; th.classList.add('ghost');
    if (DR.touch && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    dragMove(x, y);
  }
  function dragMove(x, y) {
    DR.float.style.left = (x - DR.dx) + 'px'; DR.float.style.top = (y - DR.dy) + 'px';
    var box = $('eSecs').querySelector('[data-ts="' + DR.si + '"]'), best = -1, bd = 1e9;
    Array.prototype.forEach.call(box.querySelectorAll('.th'), function (el, i) {
      var r = el.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
      if (d < bd) { bd = d; best = i; }
    });
    if (best >= 0 && best !== DR.i && bd < 160 && movePhoto(DR.si, DR.i, best)) { DR.i = best; thumbsRedraw(DR.si, best); }
    // near the top or bottom of the editor: scroll it
    var sc = $('edBg').querySelector('.ed-b'), sr = sc.getBoundingClientRect();
    DR.scroll = y < sr.top + 50 ? -1 : y > sr.bottom - 50 ? 1 : 0;
    if (DR.scroll && !DR.sT) DR.sT = setInterval(function () { if (!DR || !DR.scroll) { clearInterval(DR && DR.sT); if (DR) DR.sT = null; return; } sc.scrollTop += DR.scroll * 10; }, 16);
  }
  function dragEnd() {
    if (!DR) return;
    var d = DR; DR = null; clearTimeout(d.t); clearInterval(d.sT);
    if (!d.on) return;
    d.float.remove(); document.body.classList.remove('dragging');
    thumbsRedraw(d.si, -1); msg('eMsg', 'New photo order. Press Save resort to keep it.', 'ok');
  }
  $('eSecs').addEventListener('pointerdown', function (e) {
    var th = e.target.closest('.th'); if (!th || e.target.closest('.tx') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var a = th.getAttribute('data-th').split(':').map(Number), grip = !!e.target.closest('.grip');
    DR = { th: th, si: a[0], i: a[1], x: e.clientX, y: e.clientY, on: false, touch: e.pointerType !== 'mouse' };
    if (grip) { e.preventDefault(); dragStart(e.clientX, e.clientY); }
    else if (DR.touch) DR.t = setTimeout(function () { if (DR && !DR.on) { th.classList.add('hold'); dragStart(DR.x, DR.y); } }, 320);      // press and hold
  });
  document.addEventListener('pointermove', function (e) {
    if (!DR) return;
    if (!DR.on) {
      var d = Math.hypot(e.clientX - DR.x, e.clientY - DR.y);
      if (DR.touch) { if (d > 8) { clearTimeout(DR.t); DR = null; } return; }      // moved before the hold: normal scrolling
      if (d < 5) return;
      dragStart(e.clientX, e.clientY); return;
    }
    e.preventDefault(); dragMove(e.clientX, e.clientY);
  }, { passive: false });
  document.addEventListener('touchmove', function (e) { if (DR && DR.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointerup', dragEnd); document.addEventListener('pointercancel', dragEnd);
  $('eSecs').addEventListener('contextmenu', function (e) { if (e.target.closest('.th')) e.preventDefault(); });      // no long-press menu on phones
  $('eSecs').addEventListener('keydown', function (e) {
    var th = e.target.classList && e.target.classList.contains('th') ? e.target : null; if (!th) return;
    var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return;
    e.preventDefault();
    var a = th.getAttribute('data-th').split(':').map(Number);
    if (movePhoto(a[0], a[1], a[1] + d)) { thumbsRedraw(a[0], -1, a[1] + d); msg('eMsg', 'New photo order. Press Save resort to keep it.', 'ok'); }
  });
  $('eSecs').addEventListener('change', function (e) {
    var si = e.target.getAttribute('data-pa'); if (si === null) return;
    var s = ED.sec[+si], files = Array.prototype.slice.call(e.target.files || []), left = phMax() - s.p.length, room = left, note = '';      // update 66: all of them, up to the limit
    e.target.value = '';
    if (left <= 0) { msg('eMsg', 'This resort already has ' + phMax() + ' photos. Remove one to add another.', 'err'); return; }      // update 63
    if (files.length > room) note = 'Only ' + room + ' more photo' + (room === 1 ? '' : 's') + ' fit (' + phMax() + ' per resort). The other ' + (files.length - room) + ' were not added.';
    var nUp = Math.min(files.length, room);
    uploadMany(files, room, function (p) { s.p.push(p); DIRTY = true; }).then(function (errs) {
      if (ED) edSecs();
      var good = nUp - errs.length, head = good > 0 ? good + ' photo' + (good === 1 ? '' : 's') + ' added. Press Save resort to keep ' + (good === 1 ? 'it' : 'them') + '. ' : '';
      msg('eMsg', errs.length ? head + errs.length + ' could not be added: ' + errs.join(' ') + (note ? ' ' + note : '') : head + note, errs.length ? 'err' : 'ok');
    });
  });
  $('eChips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b || ED.sec.length >= LIM.sections) return;
    ED.sec.push({ n: b.getAttribute('data-add') || 'Photos', p: [] }); DIRTY = true; edSecs();
    var ins = $('eSecs').querySelectorAll('input[data-sn]'), last = ins[ins.length - 1]; if (last) fx(last, !b.getAttribute('data-add'));
  });
  /* update 66: the logo is framed first (zoom out to fit a wide logo, circle or square, a background colour) and
   * uploads as a 512 px square (PNG when the background is clear, else JPEG) with a 384 px copy. */
  $('eLogoIn').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    msg('eMsg', '');
    Crop.open(f, { logo: true, out: 512, small: 384, shape: ED && ED.ls === 's' ? 's' : 'c', title: 'Position your resort logo' }).then(function (c) {
      if (!c || !ED) return;
      busy('Uploading the logo...');
      return api('mkUpload', [TOKEN, c.full, c.thumb]).then(function (r) {
        busy(''); if (!r.ok) throw new Error(r.message);
        PICS[r.t] = c.thumb; PICS[r.f] = c.full;
        if (!ED) return;
        ED.logo = { f: r.f, t: r.t }; ED.ls = c.shape === 's' ? 's' : ''; DIRTY = true; edLogo(); msg('eMsg', 'Logo ready. Press Save resort to keep it.', 'ok');
      });
    }).catch(function (e) { busy(''); msg('eMsg', e.message, 'err'); });
  });
  $('eLogoX').onclick = function () { ED.logo = null; DIRTY = true; edLogo(); };
  $('edX').onclick = function () { edClose(false); }; $('edCancel').onclick = function () { edClose(false); };
  $('edBg').addEventListener('click', function (e) { if (e.target === this) edClose(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('crBg').hidden) $('crNo').onclick(); else if (!$('baBg').hidden) $('baNo').onclick(); else if (!$('instBg').hidden) $('instOk').onclick();
    else if (!$('lkBg').hidden) $('lkNo').onclick(); else if (!$('qrBg').hidden) $('qrBg').hidden = true; else if (!$('edBg').hidden) edClose(false);
  });
  $('edSave').onclick = function () {
    ED.name = $('eName').value.trim(); ED.loc = $('eLoc').value.trim(); ED.desc = $('eDesc').value.trim();
    if ($('eAmIn').value.trim()) { amAdd($('eAmIn').value); $('eAmIn').value = ''; }      // typed but not added yet
    ED.hi = $('eHi').value.trim(); ED.guests = Math.max(0, Math.min(999, Math.floor(+$('eGuests').value || 0))); ED.beds = Math.max(0, Math.min(99, Math.floor(+$('eBeds').value || 0)));
    if (!ED.name) { msg('eMsg', 'Please enter the resort name.', 'err'); fx($('eName')); return; }
    ED.addr = $('eAddr').value.trim(); ED.map = $('eMap').value.trim();      // update 73
    if (ED.map && !mapOk(ED.map)) { msg('eMsg', 'The map must be a Google Maps link or coordinates like 14.1913, 121.1626.', 'err'); fx($('eMap')); return; }
    var rr = rtGet(); if (rr.err) { msg('eMsg', rr.err, 'err'); return; } ED.rates = rr.list;
    busy('Saving the resort...');
    api('mkSaveResort', [TOKEN, ED]).then(function (r) {
      busy('');
      if (!r.ok) { msg('eMsg', r.message, 'err'); return; }
      D = r.data; edClose(true); renderResorts(); toast('Resort saved');
      if (!D.profile.slug) msg('rMsg', 'Saved. Choose your public name in the Profile above to share your page.', 'ok');
    }, function (e) { busy(''); msg('eMsg', 'Could not save: ' + e.message, 'err'); });
  };
  window.addEventListener('beforeunload', function (e) { if (ED && DIRTY) { e.preventDefault(); e.returnValue = ''; } });

  var UA = navigator.userAgent || '';
  var IPAD = /iPad/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), IPHONE = /iPhone|iPod/.test(UA), ANDROID = /Android/i.test(UA);
  var INAPP = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|MessengerLite|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/.test(UA);

  /* ---------- 2026-12-11: profile photo crop and zoom ----------
   * Drag to move, pinch / wheel / slider / + - keys to zoom, ⟲ turns it. The circle is what is kept: a square 1080 px JPEG
   * (0.88) and a 640 px copy (0.8). The photo always covers the circle (no empty corners). */
  var Crop = (function () {
    var st = $('crStage'), im = $('crImg'), zr = $('crZoom'), M = 10, OUT = 1080, SMALL = 640, RATIO = 1;      // update 73: RATIO = height / width
    var S = { base: 1, z: 1, x: 0, y: 0, rot: 0 }, W = 0, H = 0, url = '', done = null, P = {}, pinch = null;
    var LOGO = false, MINZ = 1, SHAPE = 'c', BG = '#ffffff';      // update 66: logo mode (zoom below 1x, frame shape, background)
    function dims() { var r = S.rot % 180; return { w: r ? im.naturalHeight : im.naturalWidth, h: r ? im.naturalWidth : im.naturalHeight }; }
    function layout() { W = st.clientWidth; H = st.clientHeight; var d = dims(); S.base = Math.max((W - 2 * M) / d.w, (H - 2 * M) / d.h); }
    function clamp() {      // update 66: a picture smaller than the frame (zoomed out) stays inside it
      var d = dims(), k = S.base * S.z, ex = W - M - d.w * k, ey = H - M - d.h * k;
      S.x = Math.min(Math.max(M, ex), Math.max(Math.min(M, ex), S.x)); S.y = Math.min(Math.max(M, ey), Math.max(Math.min(M, ey), S.y));
    }
    function fitZ() {      // the whole picture inside the frame (inside the circle for a round logo)
      var d = dims(), fw = W - 2 * M, fh = H - 2 * M;
      return (LOGO && SHAPE === 'c' ? fw / Math.hypot(d.w, d.h) : Math.min(fw / d.w, fh / d.h)) / S.base;
    }
    function offs(k) { var w = im.naturalWidth * k, h = im.naturalHeight * k, r = S.rot; return { x: r === 90 ? h : r === 180 ? w : 0, y: r === 180 ? h : r === 270 ? w : 0 }; }
    function draw() {
      clamp(); var k = S.base * S.z, o = offs(k);
      im.style.width = im.naturalWidth + 'px'; im.style.height = im.naturalHeight + 'px';
      im.style.transform = 'translate(' + (S.x + o.x) + 'px,' + (S.y + o.y) + 'px) rotate(' + S.rot + 'deg) scale(' + k + ')';
    }
    function center() { var d = dims(), k = S.base * S.z; S.x = (W - d.w * k) / 2; S.y = (H - d.h * k) / 2; }
    function init() {
      layout();
      if (LOGO) { var fz = fitZ(); MINZ = Math.max(0.1, Math.min(0.4, fz)); zr.min = MINZ.toFixed(2); S.z = Math.max(MINZ, Math.min(1, fz)); }      // a logo starts whole
      else { MINZ = 1; zr.min = '1'; S.z = 1; }
      zr.value = S.z; center(); draw();
    }
    function zoomTo(z, cx, cy) {
      z = Math.max(MINZ, Math.min(4, z)); if (cx == null) { cx = W / 2; cy = H / 2; }
      var f = z / S.z; S.x = cx - (cx - S.x) * f; S.y = cy - (cy - S.y) * f; S.z = z; zr.value = z; draw();
    }
    function close(res) {
      $('crBg').hidden = true; document.body.style.overflow = ''; P = {}; pinch = null;
      if (url) { URL.revokeObjectURL(url); url = ''; }
      var d = done; done = null; if (d) d(res || null);
    }
    function open(file, opt) {
      opt = opt || {}; RATIO = opt.ratio || 1; OUT = opt.out || 1080; SMALL = opt.small || 640;      // update 73
      LOGO = !!opt.logo; SHAPE = opt.shape === 's' ? 's' : 'c'; if (!LOGO) BG = '#ffffff';      // update 66
      $('crLogo').hidden = !LOGO; $('crFit').hidden = !LOGO; $('crUse').textContent = LOGO ? 'Use logo' : 'Use photo';
      st.style.aspectRatio = String(1 / RATIO); st.classList.toggle('rect', !!opt.rect || (LOGO && SHAPE === 's')); logoUi();
      $('crT').textContent = opt.title || 'Position your photo';
      return new Promise(function (ok, no) {
        if (done) close(null);
        url = URL.createObjectURL(file);
        im.onload = function () {
          done = ok; S.rot = 0; $('crBg').hidden = false; document.body.style.overflow = 'hidden';
          W = 0; requestAnimationFrame(function () { init(); st.focus(); });
        };
        im.onerror = function () { URL.revokeObjectURL(url); url = ''; no(new Error('"' + file.name + '" could not be read as a picture. Try a JPEG or PNG photo.')); };
        im.src = url;
      });
    }
    function result() {
      if (!W || W !== st.clientWidth) init();      // the first layout had not run yet (or the window changed size)
      if (W <= 2 * M) throw new Error('the photo window is not ready');
      var c = document.createElement('canvas'), OH = Math.round(OUT * RATIO); c.width = OUT; c.height = OH;
      var x = c.getContext('2d'), sc = OUT / (W - 2 * M), k = S.base * S.z, o = offs(k), clear = LOGO && BG === 'clear';
      if (!clear) { x.fillStyle = LOGO ? BG : '#fff'; x.fillRect(0, 0, OUT, OH); } x.imageSmoothingQuality = 'high';      // update 66: the logo background
      x.setTransform(sc, 0, 0, sc, (S.x - M) * sc, (S.y - M) * sc);
      x.translate(o.x, o.y); x.rotate(S.rot * Math.PI / 180); x.scale(k, k);
      x.drawImage(im, 0, 0);
      var s = document.createElement('canvas'), SH = Math.round(SMALL * RATIO); s.width = SMALL; s.height = SH;
      var y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, SMALL, SH);
      if (clear) return { full: c.toDataURL('image/png'), thumb: s.toDataURL('image/png'), shape: SHAPE };
      return { full: c.toDataURL('image/jpeg', LOGO ? 0.92 : 0.88), thumb: s.toDataURL('image/jpeg', LOGO ? 0.88 : 0.8), shape: SHAPE };
    }
    zr.addEventListener('input', function () { zoomTo(+zr.value); });
    st.addEventListener('pointerdown', function (e) { st.setPointerCapture(e.pointerId); P[e.pointerId] = { x: e.clientX, y: e.clientY }; st.classList.add('moving'); pinch = null; });
    st.addEventListener('pointermove', function (e) {
      if (!P[e.pointerId]) return;
      var prev = P[e.pointerId]; P[e.pointerId] = { x: e.clientX, y: e.clientY };
      var k = Object.keys(P);
      if (k.length >= 2) {
        var a = P[k[0]], b = P[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = st.getBoundingClientRect();
        if (pinch) zoomTo(S.z * d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        pinch = d; return;
      }
      S.x += e.clientX - prev.x; S.y += e.clientY - prev.y; draw();
    });
    function up(e) { delete P[e.pointerId]; pinch = null; if (!Object.keys(P).length) st.classList.remove('moving'); }
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', function (e) { e.preventDefault(); var r = st.getBoundingClientRect(); zoomTo(S.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    st.addEventListener('keydown', function (e) {
      var m = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
      if (m) { e.preventDefault(); S.x += m[0]; S.y += m[1]; draw(); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(S.z * 1.1); }
      else if (e.key === '-') { e.preventDefault(); zoomTo(S.z / 1.1); }
      else if (e.key === 'Enter') { e.preventDefault(); $('crUse').onclick(); }
    });
    window.addEventListener('resize', function () { if (!$('crBg').hidden) init(); });
    $('crRot').onclick = function () { S.rot = (S.rot + 270) % 360; init(); };
    /* update 66: logo tools */
    function logoUi() {
      st.classList.toggle('logo', LOGO); st.classList.toggle('clear', LOGO && BG === 'clear');
      st.style.background = LOGO && BG !== 'clear' ? BG : '';
      Array.prototype.forEach.call(document.querySelectorAll('[data-crsh]'), function (b) { var on = b.getAttribute('data-crsh') === SHAPE; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-crbg]'), function (b) { var on = b.getAttribute('data-crbg') === BG; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    }
    $('crLogo').addEventListener('click', function (e) {
      var sh = e.target.closest('[data-crsh]'), bg = e.target.closest('[data-crbg]');
      if (sh) { SHAPE = sh.getAttribute('data-crsh'); st.classList.toggle('rect', SHAPE === 's'); var fz = fitZ(); if (fz < MINZ) { MINZ = Math.max(0.1, fz); zr.min = MINZ.toFixed(2); } logoUi(); }
      if (bg) { BG = bg.getAttribute('data-crbg'); logoUi(); }
    });
    $('crFit').onclick = function () { if (!W) init(); var z = fitZ(); MINZ = Math.max(0.1, Math.min(MINZ, z)); zr.min = MINZ.toFixed(2); S.z = Math.max(MINZ, Math.min(4, z)); zr.value = S.z; center(); draw(); };
    $('crReset').onclick = function () { S.rot = 0; init(); };
    $('crNo').onclick = function () { close(null); };
    $('crBg').addEventListener('click', function (e) { if (e.target === this) close(null); });
    $('crUse').onclick = function () { var r; try { r = result(); } catch (err) { msg('pMsg', 'This photo could not be prepared (' + err.message + ').', 'err'); close(null); return; } close(r); };
    return { open: open, _s: S };
  })();

  /* ---------- 2026-12-11: biometric login (Face ID / Touch ID / fingerprint), like the Resort Owner app ----------
   * Server calls (Booking App update 43): bioLoginBegin, bioLogin, bioRegisterBegin, bioRegister, bioList, bioRemove.
   * localStorage rd_mk_bio = {k, id, at}; rd_mk_bio_no = the key that said Not now. When it is on, opening /marketer
   * brings the prompt up at once; the PIN keypad stays on the screen for when it is canceled or fails. */
  var Bio = (function () {
    var mobile = (IPAD || IPHONE || ANDROID) && !INAPP;
    var webauthn = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.isSecureContext !== false);
    var tall = Math.max(screen.width || 0, screen.height || 0) >= 812;
    var NAME = IPHONE ? (tall ? 'Face ID' : 'Touch ID') : IPAD ? 'Face ID or Touch ID' : 'fingerprint';
    var TITLE = ANDROID ? 'Fingerprint login' : IPAD ? 'Biometric login' : NAME;
    var FACE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1.2M15 9.5v1.2M12 9.5v3.8h-1"/><path d="M9.3 16c1.5 1.1 3.9 1.1 5.4 0"/></svg>';
    var FINGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 11c0 3.5-1 6.5-3 9"/><path d="M8.5 8.6A4.5 4.5 0 0 1 16.5 11c0 2.5-.4 5-1.3 7.3"/><path d="M6 12.5c0-1.6.4-3.1 1.2-4.4"/><path d="M5 17c.7-1.3 1-2.8 1-4.5"/><path d="M18.9 15c.1-1.3.1-2.6.1-4A7 7 0 0 0 9.5 4.5"/><path d="M12.6 14.5c-.1 1.6-.5 3.2-1.1 4.7"/></svg>';
    var ICON = ANDROID ? FINGER : FACE;
    var canP = null, chal = null, regChal = null, going = false, autoAt = 0, askFromPin = false;
    function rec() { try { var r = JSON.parse(ls('rd_mk_bio') || 'null'); return r && r.id && r.k && r.k === KEY ? r : null; } catch (e) { return null; } }
    function forget() { ls('rd_mk_bio', null); }
    function b2u(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function u2b(t) { t = String(t).replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
    function devName() { return IPHONE ? 'iPhone' : IPAD ? 'iPad' : /Mobile/.test(UA) ? 'Android phone' : 'Android tablet'; }
    function can() {
      if (!canP) canP = (mobile && webauthn && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable)
        ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (v) { return !!v; }, function () { return false; }) : Promise.resolve(false);
      return canP;
    }
    function quickOn() { return !$('siScreen').hidden && !$('siQuick').hidden; }

    /* ----- the sign-in screen ----- */
    function btn(label, en) { $('qBio').disabled = !en; $('qBioT').textContent = label; }
    function showBtn(on) { $('qBio').hidden = !on; $('qOr').hidden = !on; $('qPinT').hidden = on; }
    function quick() {
      showBtn(false); chal = null;
      if (!rec()) return;
      can().then(function (ok) {
        if (!ok || !quickOn() || !rec()) return;
        $('qBioIco').innerHTML = ICON; showBtn(true);
        getChal(function () { autoAt = Date.now(); go(); });      // brings the prompt up at once
      });
    }
    function getChal(then) {
      var r = rec(); if (!r) { showBtn(false); return; }
      chal = null; btn('Getting ready...', false);
      api('bioLoginBegin', [KEY, r.id]).then(function (res) {
        if (!quickOn()) return;
        if (!res || !res.ok) { msg('qMsg', (res && res.message) || 'Could not reach the server.', 'err'); btn('Try again', true); return; }
        if (!res.known) { forget(); showBtn(false); msg('qMsg', 'Biometric login was turned off for this device. Enter your PIN.', 'err'); return; }
        chal = { ch: res.challenge, rpId: res.rpId, at: Date.now(), sec: Number(res.seconds) || 180 };
        btn('Login with ' + NAME, true);
        if (then) then();
      }, function (e) { if (!quickOn()) return; msg('qMsg', 'Could not reach the server. Check your connection, then try again or use your PIN.', 'err'); btn('Try again', true); });
    }
    function go() {
      var r = rec(); if (!r || going) return;
      if (!chal || Date.now() - chal.at > (chal.sec - 20) * 1000) { getChal(go); return; }
      var c = chal, started = Date.now(); chal = null; going = true; btn('Waiting for ' + NAME + '...', false); msg('qMsg', '');
      navigator.credentials.get({ publicKey: { challenge: u2b(c.ch), rpId: c.rpId, timeout: 60000, userVerification: 'required',
        allowCredentials: [{ type: 'public-key', id: u2b(r.id), transports: ['internal'] }] } })
        .then(function (a) {
          if (!a || !a.response) throw new Error('none');
          var data = { id: b2u(a.rawId), ad: b2u(a.response.authenticatorData), cdj: b2u(a.response.clientDataJSON), sig: b2u(a.response.signature) };
          btn('Signing in...', false);
          return api('bioLogin', [KEY, data, false]).then(function (res) {
            going = false;
            if (res && res.ok) { signedIn(res.token, KEY, false); msg('qMsg', ''); return load(); }
            if (res && res.gone) { forget(); showBtn(false); msg('qMsg', res.message, 'err'); return; }
            msg('qMsg', (res && res.message) || 'Biometric sign-in could not be confirmed. Try again or use your PIN.', 'err'); getChal();
          }, function (e) { going = false; msg('qMsg', 'Could not sign in: ' + e.message, 'err'); getChal(); });
        }, function (err) {
          going = false;
          var quickFail = autoAt && Date.now() - started < 700; autoAt = 0;
          if (quickFail) msg('qMsg', 'Tap “Login with ' + NAME + '”, or enter your PIN.');      // the browser wanted a tap first (some iPhones)
          else if (err && err.name === 'InvalidStateError') msg('qMsg', 'This device’s key is missing. Use your PIN, then turn ' + TITLE.toLowerCase() + ' on again.', 'err');
          else msg('qMsg', NAME.charAt(0).toUpperCase() + NAME.slice(1) + ' was canceled or did not match. Try again, or enter your PIN.');
          getChal();
        });
    }
    $('qBio').addEventListener('click', function () { autoAt = 0; if (!chal) getChal(go); else go(); });

    /* ----- This device card and the Turn on sheet ----- */
    function panel() {
      $('bioRowIco').innerHTML = ICON;
      can().then(function (ok) {
        $('bioRowT').textContent = ok ? TITLE : 'Biometric login';
        if (!ok) {
          $('bioRowBtn').hidden = true;
          $('bioRowS').textContent = INAPP ? 'Open this page in Safari or Chrome to use biometric login.' : 'Works on iPhone, iPad and Android phones with Face ID, Touch ID or a fingerprint.';
          return;
        }
        $('bioRowS').textContent = rec() ? 'On for this ' + devName().toLowerCase().replace('android ', '') + '. Your PIN still works.' : 'Sign in without typing your PIN.';
        $('bioRowBtn').hidden = false; $('bioRowBtn').textContent = rec() ? 'Turn off' : 'Turn on';
      });
      api('bioList', [TOKEN]).then(function (res) { paint((res && res.devices) || []); }, function () {});
    }
    function paint(list) {
      var mine = rec();
      if (mine && !list.some(function (d) { return d.id === mine.id; })) { forget(); panel(); return; }      // removed on another device
      $('bioDevs').innerHTML = list.length ? '<div style="font-weight:700;font-size:13px;color:var(--muted)">Devices with biometric login</div>' + list.map(function (d) {
        return '<div><span>' + esc(d.name || 'Phone') + '<small>Added ' + esc(d.at || '') + (mine && mine.id === d.id ? ' · this device' : '') + '</small></span>' +
          '<button class="btn sm" type="button" data-rm="' + esc(d.id) + '">Remove</button></div>';
      }).join('') : '';
    }
    $('bioDevs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      var id = b.getAttribute('data-rm');
      if (!confirm('Remove biometric login from this device? It will sign in with the PIN.')) return;
      b.disabled = true;
      api('bioRemove', [TOKEN, id]).then(function (res) { var m = rec(); if (m && m.id === id) forget(); paint((res && res.devices) || []); panel(); toast('Removed'); },
        function (e2) { b.disabled = false; toast('Could not remove it: ' + e2.message); });
    });
    function fetchReg() {
      regChal = null; $('baYes').disabled = true;
      api('bioRegisterBegin', [TOKEN]).then(function (c) {
        if (c && c.ok) { regChal = c; regChal.at = Date.now(); $('baYes').disabled = false; } else msg('baMsg', (c && c.message) || 'Could not get ready. Close this and try again.', 'err');
      }, function () { msg('baMsg', 'Could not reach the server. Close this and try again.', 'err'); });
    }
    function ask(fromPin) {
      askFromPin = !!fromPin; msg('baMsg', '');
      $('baIco').innerHTML = ICON;
      $('baT').textContent = 'Sign in with ' + (ANDROID ? 'your fingerprint' : NAME) + '?';
      $('baP').textContent = 'Next time you open your Marketer page, ' + (ANDROID ? 'your fingerprint' : NAME) + ' comes up straight away instead of the PIN. Your PIN still works.';
      $('baYes').textContent = 'Turn on ' + (ANDROID ? 'fingerprint login' : NAME);
      $('baBg').hidden = false; fetchReg();
    }
    $('baYes').onclick = function () {
      var c = regChal, b = this;
      if (!c || Date.now() - c.at > (Number(c.seconds) - 20) * 1000) { msg('baMsg', 'Getting ready again. Tap the button once more.'); fetchReg(); return; }
      regChal = null; b.disabled = true; msg('baMsg', '');
      var who = (D && D.profile.name ? D.profile.name : 'Resort Marketer').slice(0, 60);
      navigator.credentials.create({ publicKey: { challenge: u2b(c.challenge), rp: { id: c.rpId, name: 'RD Marketer' },
          user: { id: u2b(c.userId), name: who, displayName: who }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged', requireResidentKey: false },
          timeout: 60000, attestation: 'none' } })
        .then(function (cred) {
          if (!cred || !cred.response) throw new Error('none');
          return api('bioRegister', [TOKEN, { id: b2u(cred.rawId), att: b2u(cred.response.attestationObject), cdj: b2u(cred.response.clientDataJSON), name: devName() }]).then(function (res) {
            if (!res || !res.ok) { msg('baMsg', (res && res.message) || 'Could not turn it on.', 'err'); fetchReg(); return; }
            ls('rd_mk_bio', JSON.stringify({ k: KEY, id: res.id, at: Date.now() })); ls('rd_mk_bio_no', null);
            $('baBg').hidden = true; paint(res.devices || []); panel();
            toast(TITLE + ' is on. It comes up when you open your Marketer page.');
          }, function (e) { msg('baMsg', 'Could not turn it on: ' + e.message, 'err'); fetchReg(); });
        })
        .catch(function (err) {
          msg('baMsg', err && err.name === 'NotAllowedError' ? 'It was canceled. Tap the button to try again.' : 'This device could not turn it on (' + ((err && (err.name || err.message)) || 'unknown') + ').', 'err');
          fetchReg();
        });
    };
    $('baNo').onclick = function () { $('baBg').hidden = true; regChal = null; if (askFromPin) ls('rd_mk_bio_no', KEY); };
    $('baBg').addEventListener('click', function (e) { if (e.target === this) $('baNo').onclick(); });
    $('bioRowBtn').onclick = function () {
      var r = rec();
      if (!r) { ask(false); return; }
      if (!confirm('Turn off ' + TITLE.toLowerCase() + ' on this device? It will sign in with the PIN.')) return;
      api('bioRemove', [TOKEN, r.id]).then(function (res) { forget(); paint((res && res.devices) || []); panel(); toast(TITLE + ' is off.'); },
        function () { forget(); panel(); });
    };
    function afterLoad(fromPin) {
      panel();
      if (fromPin && !rec() && ls('rd_mk_bio_no') !== KEY) can().then(function (ok) { if (ok) setTimeout(function () { if (!$('app').hidden && $('crBg').hidden) ask(true); }, 700); });
    }
    function reset() { var had = !!rec(); forget(); panel(); return had; }      // 2026-12-11 (tabs): after a PIN change
    return { quick: quick, afterLoad: afterLoad, panel: panel, reset: reset };
  })();

  /* ---------- 2026-12-11: install as the "RD Marketer" app (manifest.webmanifest, sw.js, icons in /marketer/) ----------
   * Chrome / Edge / Android: the browser's install dialog. iPhone / iPad: the Share > Add to Home Screen steps.
   * The card shows once signed in; ✕ and Got it wait 14 days (rd_mk_inst_snooze), Don't show again = rd_mk_inst_never. */
  var Install = (function () {
    var IOS = IPHONE || IPAD, DAY = 86400000;
    var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
    function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
    function kind() { if (standalone() || INAPP || ls('rd_mk_inst_done')) return ''; if (window.__bip) return 'native'; if (IOS) return 'ios'; return ''; }
    function quiet() { return ls('rd_mk_inst_never') || Number(ls('rd_mk_inst_snooze') || 0) > Date.now(); }
    function row() {
      var k = kind(); $('instRow').hidden = !k;
      $('instRowBtn').textContent = k === 'ios' ? 'Show me how' : 'Install';
    }
    function later() { row(); setTimeout(maybe, 2500); }
    function maybe() {
      if ($('app').hidden || !kind() || quiet() || !$('crBg').hidden || !$('baBg').hidden || !$('edBg').hidden || !$('lkBg').hidden || !$('flBg').hidden) return;
      $('instCard').hidden = false;
    }
    function snooze() { ls('rd_mk_inst_snooze', String(Date.now() + 14 * DAY)); }
    function go() {
      var k = kind(); $('instCard').hidden = true;
      if (k === 'native') {
        var p = window.__bip; window.__bip = null;
        p.prompt(); p.userChoice.then(function (c) { if (c && c.outcome === 'accepted') ls('rd_mk_inst_done', '1'); else snooze(); row(); }, function () { row(); });
      } else if (k === 'ios') {
        var safari = !/CriOS|FxiOS|EdgiOS/.test(UA);
        $('instSteps').innerHTML = '<li>Tap ' + SHARE + ' <b>Share</b> ' + (safari ? (IPAD ? 'at the top of Safari' : 'at the bottom of Safari') : 'in the address bar') + '.</li>' +
          '<li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. RD Marketer appears on your Home Screen.</li>';
        $('instBg').hidden = false;
      }
    }
    $('instGo').onclick = go; $('instRowBtn').onclick = go;
    $('instX').onclick = function () { $('instCard').hidden = true; snooze(); };
    $('instOk').onclick = function () { $('instBg').hidden = true; snooze(); };
    $('instNever').onclick = function () { $('instBg').hidden = true; ls('rd_mk_inst_never', '1'); };
    $('instBg').addEventListener('click', function (e) { if (e.target === this) $('instOk').onclick(); });
    addEventListener('rd-bip', function () { if (!$('app').hidden) row(); });
    addEventListener('rd-installed', function () { $('instCard').hidden = true; row(); });
    if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/marketer/sw.js', { scope: '/marketer/' }).catch(function () {});
    return { later: later, row: row };
  })();

  /* ---------- 2026-12-11 (back button): Back steps through the page instead of leaving it ----------
   * History: the page's own entry (mk 0), a guard above it (mk 1) while signed in, then one entry per open step (mk 2, 3, ...):
   * a pop-up or the resort editor (watched through their hidden attribute, so every way of opening them counts) or a tab change.
   * Back closes the top step; a step closed by its own button takes its entry back (history.back). Back on the first screen
   * (landing on mk 0) shows "Exit RD Marketer?": Cancel stays, Exit leaves (installed app closes; in a browser, the page before). */
  var Nav = (function () {
    var STEPS = [], N = 1, armed = false, guard = false, pend = 0, queue = [], pendT = null, exiting = false, silent = false;
    var POPS = { exBg: function () { $('exNo').onclick(); }, crBg: function () { $('crNo').onclick(); }, baBg: function () { $('baNo').onclick(); },
      instBg: function () { $('instOk').onclick(); }, lkBg: function () { $('lkNo').onclick(); }, qrBg: function () { $('qrBg').hidden = true; },
      rnBg: function () { rnClose(); }, edBg: function () { edClose(false); }, vfBg: function () { $('vfNo').onclick(); } };      // 2026-12-12: vfBg
    function push(st) {
      if (pend) { queue.push(st); return; }
      if (!guard) { history.pushState({ mk: 1 }, ''); guard = true; }
      st.id = ++N; STEPS.push(st); history.pushState({ mk: st.id }, '');
    }
    function back() { pend++; clearTimeout(pendT); pendT = setTimeout(settle, 600); history.back(); }
    function settle() { pend = 0; var q = queue; queue = []; q.forEach(function (s) { if (!s.pop || !$(s.pop).hidden) push(s); }); }
    function take(st) {      // a step that closed by itself (its button, Escape, a save): give its entry back
      var i = STEPS.indexOf(st); if (i < 0) return;
      STEPS.splice(i, 1); if (i === STEPS.length && !silent) back();      // only the top entry can be taken back; one lower stays and is skipped later
    }
    function undo(st) { silent = true; try { st.undo(); } finally { silent = false; } if (st.pop && !$(st.pop).hidden) push({ pop: st.pop, undo: st.undo }); }      // still open (e.g. "keep editing"): a new step
    window.addEventListener('popstate', function (e) {
      if (!armed) return;
      var sid = e.state && typeof e.state.mk === 'number' ? e.state.mk : 0;
      if (pend) { pend--; if (!pend) { clearTimeout(pendT); settle(); } return; }
      if (LD.on() || dlBusy) { history.pushState({ mk: STEPS.length ? STEPS[STEPS.length - 1].id : 1 }, ''); return; }      // busy: Back waits
      if (exiting) { if (sid > 0) history.back(); else leave(); return; }      // Exit: walk down to the page's own entry, then leave
      var top; while ((top = STEPS[STEPS.length - 1]) && top.id > sid) { STEPS.pop(); undo(top); }
      if (sid === 0) { guard = false; if (!$('app').hidden) ask(); }
    });
    function leave() {      // on the page's own entry: close the installed app, else go to the page before; still here = nothing before it
      try { window.close(); } catch (e) {}
      setTimeout(function () { history.back(); setTimeout(function () { exiting = false; if (!$('app').hidden) toast('Press Back again to close RD Marketer'); }, 600); }, 60);
    }
    function ask() { $('exBg').hidden = false; setTimeout(function () { $('exNo').focus(); }, 30); }
    $('exNo').onclick = function () { $('exBg').hidden = true; };
    $('exGo').onclick = function () {
      exiting = true; var up = STEPS.length + (guard ? 1 : 0);
      STEPS = []; silent = true; $('exBg').hidden = true; silent = false; guard = false;
      if (up) history.go(-up); else leave();
    };
    // pop-ups and the editor: opening one is a step, closing it gives the step back
    var obs = new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target, id = el.id; if (!el.hidden) noKb(); if (!armed || !POPS[id]) return;
        var st = STEPS.filter(function (s) { return s.pop === id; })[0];
        if (!el.hidden && !st && !(queue.some(function (s) { return s.pop === id; }))) push({ pop: id, undo: POPS[id] });
        else if (el.hidden && st) take(st);
      });
    });
    Object.keys(POPS).forEach(function (id) { if ($(id)) obs.observe($(id), { attributes: true, attributeFilter: ['hidden'] }); });
    return {
      arm: function () { if (armed) return; armed = true; history.replaceState({ mk: 0 }, ''); history.pushState({ mk: 1 }, ''); guard = true; },
      disarm: function () { armed = false; STEPS = []; queue = []; pend = 0; $('exBg').hidden = true; },
      step: function (fn) { if (armed && !silent) push({ undo: fn }); },
      steps: function () { return STEPS.length; }
    };
  })();

  /* ---------- start ---------- */
  if (TOKEN) load().then(function () { if (!D) signOut(''); });
  else if (!quickShow()) { formShow(); siMode(false); fx($('siEmail')); }      // 2026-12-12: email + PIN first      // 2026-12-11: a remembered key opens the quick sign-in
})();
