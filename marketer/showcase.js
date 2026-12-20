/* Resort Marketer showcase: rdbookingms.com/<marketer name>/resorts (Booking App update 51). Loaded by 404.html,
 * which sets window.RD_MK (the marketer name) and has #mk. Calls getMarketerPage and getMarketerPhotos; no sign-in.
 * 2026-12-11: logo tiles and all photos of an opened resort at once.
 * 2026-12-11 (update 3): portfolio layout: sticky marketer header with Verified badge, contact row and Share; search and filter pills;
 *   resort cards (first photo cover, highlight pill, round logo badge, guests / bedrooms / amenities); a footer kept at the
 *   bottom of the screen. The optional resort fields hi, guests, beds, amen and the profile's area come from Code update 55;
 *   with an older server they are simply left out. No calendar or dates on this page.
 * update 56: ratings badge in the header, a Reviews section under the list, Rate Marketer / Report with Sign in with Google.
 * 2026-12-11 (update 4): resort details: Back to All Resorts, a resort card with Inquire About This Resort (a sheet with the
 *   contact choices, or the only one straight away), Things to Know + Amenities & Features cards, photo section tabs, and
 *   slides with a 1/4 badge and a Tap to enlarge cue.
 * 2026-12-12 (speed + phones): the page shows at once from the copy kept on this device (localStorage rd_mkp_<name>) and is
 *   refreshed in the background; small photos are kept in IndexedDB; ratings are asked for together with the page; timings
 *   go to showPerfLog. Phones: only the contact row and the down-payment bar stay pinned when scrolling (stick()).
 * update 57: resort address with Open in Maps, See Rates (price ranges, red disclaimer), several mobile numbers (Call / Text
 *   ask which one). */
(function () {
  'use strict';
  var API = String(window.RD_API_URL || '').trim(), SLUG = String(window.RD_MK || ''), root = document.getElementById('mk');
  if (!root || !SLUG) return;
  var SV = ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    call: '<svg' + SV + '><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    text: '<svg' + SV + '><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    msgr: '<svg' + SV + '><path d="M3 20l1.3-3.9A8.5 8 0 1 1 7.7 19z"/><path d="M8 13l3-3 2 2 3-3"/></svg>',
    fb: '<svg' + SV + '><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
    mail: '<svg' + SV + '><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    pin: '<svg' + SV + '><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    share: '<svg' + SV + '><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    check: '<svg' + SV + ' stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    users: '<svg' + SV + '><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/></svg>',
    bed: '<svg' + SV + '><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/></svg>',
    photo: '<svg' + SV + '><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/></svg>',
    zoom: '<svg' + SV + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg>',
    map: '<svg' + SV + '><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    tag: '<svg' + SV + '><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
    search: '<svg' + SV + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    flag: '<svg' + SV + '><path d="M5 21V4h12l-2 4 2 4H5"/></svg>',      // update 56
    g: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>',
    badge: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.5l2.6 2 3.2-.3 1 3.1 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3.1-3.2-.3-2.6 2-2.6-2-3.2.3-1-3.1L2.5 14.3l1-3.1-1-3.1 2.7-1.8 1-3.1 3.2.3z"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function dial(v) { v = String(v || '').trim(); return (v.charAt(0) === '+' ? '+' : '') + v.replace(/\D/g, ''); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* 2026-12-12 (speed): round-trip timings. Each call's time here and the server's own time (o.ms) are queued; 5 or more ride
   * along with the next call (ct) and the rest go when the page is hidden. showPerfLog lists them under "SEEN BY THE APP"
   * as show:<call>, moments as @show:<moment>. Add ?perf=1 to the address to see them in the console too. */
  var CT = [], T0 = (window.performance && performance.now) ? 0 : Date.now(), PERF = /[?&]perf=1/.test(location.search);
  function now() { return window.performance && performance.now ? performance.now() : Date.now() - T0; }
  function ctAdd(n, rt, sv) { CT.push([n, Math.round(rt), sv >= 0 ? Math.round(sv) : -1]); if (CT.length > 60) CT.splice(0, CT.length - 60); if (PERF && window.console) console.log('[timing]', n, Math.round(rt) + ' ms', sv >= 0 ? '(server ' + Math.round(sv) + ' ms)' : ''); }
  function mark(m) { ctAdd('@show:' + m, now(), -1); }
  function ctTake(all) { return CT.length && (all || CT.length >= 5) ? CT.splice(0, 30) : null; }
  try { document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden') return; var ct = ctTake(true);
    if (ct && /^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) try { fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, keepalive: true, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: 'noteTimings', args: [], ct: ct }) }).catch(function () {}); } catch (e) {}
  }); } catch (e) {}
  function api(fn, args) {
    var t = now(), ct = ctTake(false);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: fn, args: args, ct: ct || undefined }) })
      .then(function (r) { return r.json(); })
      .then(function (o) { ctAdd('show:' + fn, now() - t, o && typeof o.ms === 'number' ? o.ms : -1); if (!o || !o.ok) throw new Error((o && o.error) || 'The server did not answer.'); return o.result; });
  }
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

  /* ---------- pictures: asked for 10 at a time, kept for the visit ---------- */
  var PICS = {}, WAIT = {}, QUEUE = [], busy = 0, tmr = null, TRIES = {};
  function want(id, cb) {
    if (!id) return;
    if (PICS[id]) { cb(PICS[id]); return; }
    (WAIT[id] = WAIT[id] || []).push(cb);
    if (WAIT[id].length > 1) return;
    KEEPIMG.get(id).then(function (d) {      // 2026-12-12: kept on this device
      if (d) { PICS[id] = d; var w = WAIT[id] || []; delete WAIT[id]; w.forEach(function (f) { f(d); }); return; }
      if (QUEUE.indexOf(id) < 0) QUEUE.push(id);
      if (!tmr) tmr = setTimeout(pump, 30);
    });
  }
  function pump() {
    tmr = null;
    while (busy < 3 && QUEUE.length) {
      var ids = QUEUE.splice(0, 10); busy++;
      api('getMarketerPhotos', [SLUG, ids]).then(function (r) { return r; }, function () { return { pics: {} }; }).then((function (ids) { return function (r) {
        busy--; var pics = (r && r.pics) || {};
        var got = Object.keys(pics).length;
        ids.forEach(function (id) {
          var d = pics[id];
          // large photos: the server stops at about 4.5 MB per answer, so ask again for the ones it left out
          if (!d && got && WAIT[id] && (TRIES[id] = (TRIES[id] || 0) + 1) < 4) { QUEUE.push(id); return; }
          if (d) { PICS[id] = d; KEEPIMG.put(id, d); } var w = WAIT[id] || []; delete WAIT[id]; if (d) w.forEach(function (f) { f(d); });
        });
        if (QUEUE.length) pump();
      }; })(ids));
    }
  }
  var IO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { IO.unobserve(e.target); fill(e.target); } });
  }, { rootMargin: '300px 0px' }) : null;
  function fill(img) {
    var id = img.getAttribute('data-id'), full = img.getAttribute('data-full');
    // the small copy shows at once, then the full copy (up to 2048 px) replaces it, so photos are sharp
    want(id, function (d) { if (!img.getAttribute('data-sharp')) img.src = d; img.classList.remove('mk-sk'); if (full) want(full, function (f) { img.src = f; img.setAttribute('data-sharp', '1'); }); });
  }
  function lazy(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), function (i) { if (IO) IO.observe(i); else fill(i); }); }
  // an opened resort: every photo is asked for at once (small copies first, in page order, then the sharp ones), so slides
  // off to the side are ready before they are swiped to. Pictures already here are kept for the visit (PICS).
  function eager(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), fill); }
  /* 2026-12-20 (speed): on a phone the photo grid is swiped a 3 x 3 page at a time, so only the page on screen and the next
   * one are loaded at first (pageFill from pagesWire as pages come into view); everything outside the grid loads as before. */
  var PHONE_PG = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
  function phonePages() { return !!(PHONE_PG && PHONE_PG.matches); }
  function pageFill(g, k) {
    [k, k + 1].forEach(function (j) { var pg = g.querySelectorAll('.mk-pg')[j]; if (pg && !pg.__filled) { pg.__filled = 1; Array.prototype.forEach.call(pg.querySelectorAll('img[data-id]'), fill); } });
  }
  function openFill(box) {
    var g = box.querySelector('.mk-pgrid');
    if (!g || !phonePages()) { eager(box); return; }
    Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), function (i) { if (!(i.closest && i.closest('.mk-pgrid'))) fill(i); });
    pageFill(g, 0);
  }
  function imgTag(id, alt, cls, full) { return '<img class="mk-sk' + (cls ? ' ' + cls : '') + '" data-id="' + esc(id) + '"' + (full ? ' data-full="' + esc(full) + '"' : '') + ' alt="' + esc(alt || '') + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">'; }

  /* ---------- resort facts (the optional fields come from Code update 55) ---------- */
  function count(r) { var n = 0; (r.sec || []).forEach(function (s) { n += s.p.length; }); return n; }
  // first uploaded photo of the resort (the first section that has one): [small, full]
  function firstPhoto(r) { var L = r.sec || []; for (var i = 0; i < L.length; i++) if (L[i].p && L[i].p[0]) return L[i].p[0]; return null; }
  function place(loc) { return String(loc || '').split(',')[0].trim(); }                      // "Pansol, Calamba, Laguna" -> "Pansol"
  function amen(r) { return (Array.isArray(r.amen) ? r.amen : []).map(function (a) { return String(a || '').trim(); }).filter(Boolean); }
  function num(v) { v = Math.floor(Number(v) || 0); return v > 0 && v < 1000 ? v : 0; }
  // the marketer's base: the profile's area (update 55), else the province most of the resorts are in
  function baseArea() {
    if (D.area) return D.area;
    var c = {}, best = '', n = 0;
    D.resorts.forEach(function (r) { var p = String(r.loc || '').split(',').pop().trim(); if (p) c[p] = (c[p] || 0) + 1; });
    Object.keys(c).forEach(function (k) { if (c[k] > n) { n = c[k]; best = k; } });
    return best;
  }
  // filter pills: places, highlights, guest sizes and amenities shared by some (not all) of the resorts
  // tags are matched without regard to capitals ("Hot Spring Pool" = "Hot spring pool"); the first spelling seen is shown
  var LABEL = {};
  function tag(kind, v) { v = String(v || '').trim(); if (!v) return ''; var k = kind + ':' + v.toLowerCase(); if (!LABEL[k]) LABEL[k] = v; return k; }
  function tagsOf(r) {
    var t = [], g = num(r.guests);
    t.push(tag('p', place(r.loc)), tag('f', r.hi));
    if (g) [10, 20, 30, 50].forEach(function (x) { if (g >= x) t.push('g:' + x); });
    amen(r).forEach(function (a) { t.push(tag('f', a)); });
    return t.filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  }
  function tagLabel(k) { return k.charAt(0) === 'g' ? k.slice(2) + '+ guests' : LABEL[k] || k.slice(2); }
  function pillList() {
    var c = {}, total = D.resorts.length;
    D.resorts.forEach(function (r) { tagsOf(r).forEach(function (k) { c[k] = (c[k] || 0) + 1; }); });
    var keys = Object.keys(c).filter(function (k) { return c[k] < total; });
    var rank = { p: 0, g: 1, f: 2 };
    keys.sort(function (a, b) { return rank[a[0]] - rank[b[0]] || (a[0] === 'g' ? +a.slice(2) - +b.slice(2) : c[b] - c[a] || a.localeCompare(b)); });
    var out = [], used = { p: 0, g: 0, f: 0 }, cap = { p: 4, g: 2, f: 4 };
    keys.forEach(function (k) { if (used[k[0]] < cap[k[0]]) { used[k[0]]++; out.push([k, c[k]]); } });
    return out;
  }

  /* ---------- 2026-12-11: resort emoji loader (same look as the Marketer portal). Taps, scrolling and keys are blocked
   * while it shows; it lifts itself after LD_MAX ms so a slow photo never traps the guest. ---------- */
  var LD_POOL = ['\uD83C\uDFD6\uFE0F', '\uD83C\uDFCA', '\uD83C\uDF34', '\uD83C\uDF0A', '\uD83C\uDF79', '\u2600\uFE0F', '\uD83C\uDFDD\uFE0F', '\uD83D\uDC1A'];
  var LD_MAX = 12000;
  var LD = (function () {
    var el = null, on = false, tick = 0, cap = 0, poll = 0, w = 4, last = -1, seq = 0;
    function make() {
      el = document.createElement('div'); el.className = 'mk-busy'; el.id = 'mkBusy'; el.hidden = true;
      el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-busy', 'true'); el.setAttribute('aria-labelledby', 'mkBusyT'); el.tabIndex = -1;
      el.innerHTML = '<div class="ld-box"><div class="ld-emo" aria-hidden="true"><span id="mkBusyE"></span></div><div class="ld-bar" aria-hidden="true"><i id="mkBusyB"></i></div>' +
        '<div class="ld-t" id="mkBusyT"></div><div class="ld-s" id="mkBusyS"></div></div><div class="ld-btm" aria-hidden="true"><i id="mkBusyB2"></i></div>';
      document.body.appendChild(el);
      ['keydown', 'click', 'submit', 'touchmove', 'wheel'].forEach(function (t) {
        document.addEventListener(t, function (e) { if (on && e.isTrusted && !(t === 'click' && e.target === el)) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false });
      });
    }
    function emo() {
      var i; do { i = Math.floor(Math.random() * LD_POOL.length); } while (i === last && LD_POOL.length > 1); last = i;
      var e = document.getElementById('mkBusyE'); e.classList.add('out'); setTimeout(function () { e.textContent = LD_POOL[i]; e.classList.remove('out'); }, 250);
    }
    function bar(v) { w = v; document.getElementById('mkBusyB').style.width = v + '%'; document.getElementById('mkBusyB2').style.width = v + '%'; }
    function show(t, s) {
      if (!el) make();
      document.getElementById('mkBusyT').textContent = t || 'Loading...'; document.getElementById('mkBusyS').textContent = s || '';
      if (!on) { on = true; last = Math.floor(Math.random() * LD_POOL.length); document.getElementById('mkBusyE').textContent = LD_POOL[last]; bar(4); el.hidden = false; document.documentElement.classList.add('mk-busy-on');
        clearInterval(tick); tick = setInterval(function () { emo(); bar(w + (92 - w) * .22); }, 1000); try { el.focus({ preventScroll: true }); } catch (x) {} }
      clearTimeout(cap); cap = setTimeout(hide, LD_MAX);
      return ++seq;
    }
    function hide() {
      clearTimeout(cap); clearInterval(tick); clearInterval(poll); if (!on) return;
      bar(100); on = false;
      setTimeout(function () { if (!on) { el.hidden = true; document.documentElement.classList.remove('mk-busy-on'); } }, 250);
    }
    /* waits for the pictures on screen in box (at most n) to arrive, then hides */
    function until(box, n) {
      var my = seq;
      var imgs = Array.prototype.filter.call(box.querySelectorAll('img[data-id]'), function (i) { var r = i.getBoundingClientRect(); return r.top < (window.innerHeight || 800) && r.bottom > 0; }).slice(0, n || 6);
      clearInterval(poll);
      function done() { return imgs.every(function (i) { return !i.classList.contains('mk-sk') || !i.isConnected; }); }
      if (done()) { hide(); return; }
      var total = imgs.length;
      poll = setInterval(function () {
        if (my !== seq) { clearInterval(poll); return; }
        var left = imgs.filter(function (i) { return i.classList.contains('mk-sk') && i.isConnected; }).length;
        bar(Math.max(w, 30 + 62 * (total - left) / total));
        if (!left) hide();
      }, 150);
    }
    return { show: show, hide: hide, until: until, on: function () { return on; } };
  })();
  /* 2026-12-11: the guest details template (after the down payment). The Marketer sets it in the portal; empty = this
   * default (the same text is in portal.js). A "Resort:" line gets the resort the guest has open. */
  var TPL_DEF = ["Please fill out this information:","------------------------------","Resort:","Name:","Contact #:","Address:","Date:","Time In-Out:","# of pax:","DP:","Bank:","Balance:"].join('\n');
  function dpText() {
    var t = String((D && D.dpTpl) || TPL_DEF);
    if (CUR) t = t.replace(/^([ \t]*Resort[ \t]*:)[ \t]*$/im, '$1 ' + CUR.name);
    return t;
  }
  /* 2026-12-12: one line, the word "form" copies the template. Filipino when this device chose it on the Marketer page
   * (localStorage rd_mk_lang) or, never chosen, when the browser prefers Filipino / Tagalog. */
  function dpFil() {
    try { var k = JSON.parse(localStorage.getItem('rd_mk_lang') || 'null'); if (k && (k.l === 'fil' || k.l === 'en')) return k.l === 'fil'; } catch (e) {}
    return (navigator.languages || [navigator.language || '']).some(function (l) { return /^(fil|tl)\b/i.test(String(l || '')); });
  }
  var DP_COPY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  function dpBar() {
    if (!D || D.dpOn === false) return '';
    var fil = dpFil();
    var link = '<span class="mk-form" role="button" tabindex="0" aria-haspopup="dialog" data-dpform title="' + (fil ? 'Buksan ang guest details form' : 'Open the guest details form') + '" aria-label="' + (fil ? 'form (buksan ang guest details form)' : 'form (open the guest details form)') + '">form' + DP_FORM_SVG + '</span>';      // 2026-12-17
    return '<div class="mk-dp" role="note"' + (fil ? ' lang="fil"' : '') + '><div class="mk-dp-in"><span class="i" aria-hidden="true">\uD83D\uDCDD</span>' +
      '<span class="t">' + (fil ? 'Para sa mas maayos na transaksyon, sagutan ang ' + link + ' na ito.' : 'For a smoother transaction, fill out this ' + link + '.') + '</span></div></div>';
  }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return oldCopy(t); });
    return Promise.resolve(oldCopy(t));
  }
  function oldCopy(t) {
    var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  var dpT = 0;
/* ---------- 2026-12-17: the guest details form ----------
   * The marketer's template (or the default) becomes a form: a line "Label:" (label up to 30 letters) is a field, any other line
   * stays as it is. Send buttons show only for the contacts the marketer added: Messenger / Facebook (copies the filled form,
   * then opens the link: a link cannot type into Messenger), Text (message ready), Email (subject and body ready); Copy is always there. */
  var FV = {}, ZOOM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>';
  var DP_FORM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z"/><rect x="5" y="6" width="14" height="15" rx="2"/><path d="M9 11h6M9 15h4"/></svg>';
  function linkify(t) {
    return esc(t).replace(/\b((?:https?:\/\/|www\.)[^\s<]+?)(?=[.,;:!?)\]'"]*(?:\s|$|<))/gi, function (u) {
      var href = /^www\./i.test(u) ? 'https://' + u : u;
      if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(href.replace(/&amp;/g, '&'))) return u;
      return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + u + '</a>';
    });
  }
  function dpLines() {
    return dpText().split('\n').map(function (ln) {
      var m = /^[ \t]*([^:\n]{1,30}?)[ \t]*:[ \t]*(.*)$/.exec(ln);
      if (!m || !/[A-Za-z0-9#]/.test(m[1]) || /^[-=_\s]+$/.test(m[1])) return { t: ln };
      return { l: m[1], v: m[2] };
    });
  }
  function dpFilled() {
    return dpLines().map(function (x) { return x.l === undefined ? x.t : x.l + ': ' + (FV[x.l] !== undefined ? FV[x.l] : x.v).trim(); }).join('\n').replace(/\s+$/, '');
  }
  function dpSubject() { return 'Guest details' + (CUR ? ': ' + CUR.name : ''); }
  function dpHrefs() {
    var t = dpFilled();
    Array.prototype.forEach.call(document.querySelectorAll('[data-fsms]'), function (a) { a.href = smsHref(a.getAttribute('data-fsms'), t); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-fem]'), function (a) { a.href = 'mailto:' + a.getAttribute('data-fem') + '?subject=' + encodeURIComponent(dpSubject()) + '&body=' + encodeURIComponent(t); });
  }
  function dpForm() {
    if (!D) return;
    var fil = dpFil(), c = D.contacts || {}, nums = phones(c), t = dpFilled(), i = 0, h = '<div class="mk-ff">';
    dpLines().forEach(function (x) {
      if (x.l === undefined) { if (x.t.trim() && !/^[-=_\s]+$/.test(x.t)) h += '<p class="mk-ff-t">' + esc(x.t) + '</p>'; return; }
      var id = 'mkFf' + (i++), v = FV[x.l] !== undefined ? FV[x.l] : x.v;
      h += '<label class="mk-ff-r" for="' + id + '"><span>' + esc(x.l) + '</span><input id="' + id + '" type="text" data-fl="' + esc(x.l) + '" value="' + esc(v) + '" autocomplete="off" enterkeyhint="next"></label>';
    });
    h += '</div><div class="mk-fsend">';
    if (c.fb) { var ms = /m\.me|messenger\.com/i.test(c.fb); h += '<button type="button" class="mk-fs ms" data-fms>' + (ms ? ICON.msgr : ICON.fb) + '<span>' + (ms ? 'Send via Messenger' : 'Send via Facebook') + '</span></button>'; }
    nums.slice(0, 3).forEach(function (n) { h += '<a class="mk-fs sms" data-fsms="' + esc(n) + '" href="' + esc(smsHref(n, t)) + '" target="_top">' + ICON.text + '<span>Send via Text (SMS)' + (nums.length > 1 ? ' \u00b7 ' + esc(n) : '') + '</span></a>'; });
    if (c.email) h += '<a class="mk-fs em" data-fem="' + esc(c.email) + '" href="mailto:' + esc(c.email) + '?subject=' + encodeURIComponent(dpSubject()) + '&amp;body=' + encodeURIComponent(t) + '">' + ICON.mail + '<span>Send via Email</span></a>';
    h += '<button type="button" class="mk-fs cp" data-fcp>' + CP_SVG + '<span>Copy Filled Form</span></button></div>' +
      (c.fb ? '<p class="mk-cfoot">' + (fil ? 'Messenger: kinokopya muna ang form, saka i-paste sa chat.' : 'Messenger: the form is copied first, then paste it in the chat.') + '</p>' : '');
    var l = sheet(fil ? 'Guest details form' : 'Guest details', (fil ? 'Sagutan ito, saka ipadala kay ' : 'Fill this in, then send it to ') + D.name + '.', h);
    l.className = 'mk-ffl';
  }
  document.addEventListener('input', function (e) {
    var f = e.target && e.target.getAttribute && e.target.getAttribute('data-fl'); if (f === null || f === undefined) return;
    FV[f] = e.target.value; dpHrefs();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-fcp],[data-fms]') : null; if (!b) return;
    var t = dpFilled(), fb = (D && D.contacts && D.contacts.fb) || '', fil = dpFil();
    if (b.hasAttribute('data-fms') && fb) { try { window.open(fb, '_blank', 'noopener'); } catch (e2) {} }
    copyText(t).then(function (ok) {
      if (!ok) { window.prompt(fil ? 'Kopyahin ang mga detalyeng ito:' : 'Copy these details:', t); return; }
      toast(b.hasAttribute('data-fms') ? (fil ? 'Nakopya na ang form. I-paste ito sa Messenger at ipadala.' : 'Form copied. Paste it in Messenger and send.') : (fil ? 'Nakopya na ang form.' : 'Filled form copied.'));
    });
  });
  document.addEventListener('click', function (e) {      // 2026-12-17: the profile photo, full size
    var b = e.target.closest ? e.target.closest('[data-avzoom]') : null; if (!b || !D || !D.photo) return;
    e.preventDefault(); lbOpen({ n: D.name, av: 1, p: [[D.photo, D.photoFull || D.photo]] }, 0);
  });
  function dpCopy(b) {
    copyText(dpText()).then(function (ok) {
      if (!ok) { window.prompt(dpFil() ? 'Kopyahin ang mga detalyeng ito:' : 'Copy these details:', dpText()); return; }
      b.classList.add('ok');
      toast(dpFil() ? 'Nakopya na ang guest details template! I-paste at sagutan ito, saka ipadala sa marketer mo.' : 'Guest details template copied! Paste and fill it out to send to your marketer.');
      clearTimeout(dpT); dpT = setTimeout(function () { b.classList.remove('ok'); }, 2000);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-dpform]') : null; if (!b) return;
    e.preventDefault(); dpForm();
  });
  document.addEventListener('keydown', function (e) {      // role=button: Enter and Space copy too
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var b = e.target && e.target.closest ? e.target.closest('[data-dpform]') : null; if (!b) return;
    e.preventDefault(); dpForm();
  });

  /* ---------- page ---------- */
  var D = null, Q = '', TAG = '';
  root.innerHTML = '<div class="mk-top"><div class="mk-top-in"><div class="mk-id"><div class="mk-av mk-sk"></div><div class="mk-who"><div class="mk-sk" style="height:18px;width:60%"></div></div></div></div></div>' +
    '<main class="mk-main"><div class="mk-grid">' + [1, 2, 3].map(function () { return '<div class="mk-sk" style="aspect-ratio:4/5;border-radius:20px"></div>'; }).join('') + '</div></main>';
  function contacts(c, resort) {
    var h = '', nums = phones(c);
    var q = 'Hi ' + D.name + ', I saw ' + (resort ? resort + ' on ' : '') + 'your resorts page and I would like to ask about it.';
    if (c.fb) h += '<a class="pri" href="' + esc(c.fb) + '" target="_blank" rel="noopener">' + (/m\.me|messenger\.com/i.test(c.fb) ? ICON.msgr + '<span>Messenger</span>' : ICON.fb + '<span>Facebook</span>') + '</a>';
    if (nums.length > 1) {      // update 73: several numbers: the guest picks one
      h += '<button type="button" data-pick="call" data-r="' + esc(resort || '') + '">' + ICON.call + '<span>Call</span></button>';
      h += '<button type="button" data-pick="text" data-r="' + esc(resort || '') + '">' + ICON.text + '<span>Text</span></button>';
    } else if (nums.length) {
      h += '<a href="tel:' + esc(dial(nums[0])) + '" target="_top">' + ICON.call + '<span>Call</span></a>';
      h += '<a href="sms:' + esc(dial(nums[0])) + (/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(q) + '" target="_top">' + ICON.text + '<span>Text</span></a>';
    }
    if (c.email) h += '<a href="mailto:' + esc(c.email) + '?subject=' + encodeURIComponent('Resort inquiry' + (resort ? ': ' + resort : '')) + '&body=' + encodeURIComponent(q) + '">' + ICON.mail + '<span>Email</span></a>';
    return h;
  }
  /* update 73: every mobile number: the main field (split on / , ; or) and up to 3 more (xph), no repeats, at most 6 */
  function phones(c) {
    var seen = {}, out = [];
    String(c.phone || '').split(/\s*(?:\/|,|;|\bor\b)\s*/i).concat(Array.isArray(c.xph) ? c.xph : []).forEach(function (x) {
      x = String(x || '').trim(); var k = dial(x).replace('+', ''); if (k.length < 5 || seen[k]) return; seen[k] = 1; out.push(x);
    });
    return out.slice(0, 6);
  }
  function smsHref(n, q) { return 'sms:' + dial(n) + (/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(q); }
  function header() {
    var n = D.resorts.length, area = baseArea();
    return '<header class="mk-top">' + dpBar() + '<div class="mk-top-in">' +      // 2026-12-11: down-payment bar
      '<div class="mk-id">' + (D.photo ? '<button type="button" class="mk-av mk-avz" data-avzoom aria-label="' + esc('Enlarge the profile photo of ' + D.name) + '">' + imgTag(D.photo, D.name) + '<span class="mk-avz-i" aria-hidden="true">' + ZOOM_SVG + '</span></button>' : '<div class="mk-av">' + esc(initials(D.name)) + '</div>') +      // 2026-12-17: tap to enlarge
      '<div class="mk-who">' + (D.ver === 'v' ? '<div class="mk-badges"><span class="mk-ver">' + ICON.badge + 'Verified</span></div>' : '') +      // 2026-12-17: no "Resort Marketer" label
      '<h1>' + esc(D.name) + '</h1><p class="mk-meta">' + (area ? '<span>' + ICON.pin + esc(area) + '</span>' : '') + '<span>' + plural(n, 'resort') + '</span><span id="mkRate"></span></p></div></div>' +      // update 56: rating badge
      '<div class="mk-acts"><nav class="mk-ct" aria-label="Contact ' + esc(D.name) + '">' + contacts(D.contacts || {}) + '</nav>' +
      '<button class="mk-share" type="button" data-share aria-label="Share this page">' + ICON.share + '</button></div>' +
      '</div></header>';
  }
  function tools() {
    var p = pillList(), n = D.resorts.length;
    return (D.bio ? '<p class="mk-bio">' + linkify(D.bio) + '</p>' : '') +      // 2026-12-17: web addresses are links
      (n > 1 ? '<div class="mk-tools"><label class="mk-search">' + ICON.search + '<input id="mkQ" type="search" placeholder="Search resorts..." aria-label="Search resorts" autocomplete="off" value="' + esc(Q) + '"></label>' +
        '<div class="mk-pills" role="group" aria-label="Filter resorts"><button type="button" data-tag=""' + (TAG ? '' : ' class="on" aria-pressed="true"') + '>All (' + n + ')</button>' +
        p.map(function (x) { return '<button type="button" data-tag="' + esc(x[0]) + '"' + (TAG === x[0] ? ' class="on" aria-pressed="true"' : '') + '>' + esc(tagLabel(x[0])) + ' (' + x[1] + ')</button>'; }).join('') + '</div></div>' : '') +
      '<div class="mk-head"><h2 id="mkCount"></h2><p>Select a resort below to view photo galleries, amenities, and property details.</p></div><div id="mkList"></div>' +
      '<section class="mk-revs" id="mkRevs" aria-label="Reviews" hidden></section>';      // update 56
  }
  function matches(r) {
    if (TAG && tagsOf(r).indexOf(TAG) < 0) return false;
    if (!Q) return true;
    var hay = [r.name, r.loc, r.desc, r.hi].concat(amen(r), (r.sec || []).map(function (s) { return s.n; })).join(' ').toLowerCase();
    return Q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function card(r) {
    var f = firstPhoto(r), n = count(r), g = num(r.guests), b = num(r.beds), am = amen(r), pill = [r.hi, place(r.loc)].filter(Boolean).join(' • ');
    var checks = (n ? [plural(n, 'photo')] : []).concat(am.slice(0, 2), b ? [plural(b, 'bedroom')] : []);
    return '<a class="mk-card" href="#' + esc(encodeURIComponent(r.id)) + '" data-r="' + esc(r.id) + '">' +
      '<div class="mk-cover' + (f ? '' : ' none') + '">' + (f ? imgTag(f[0], "", '') :      // 2026-12-20: the small copy only (the sharp one loads when the resort opens)
         '<span class="mk-ini" aria-hidden="true">' + esc(initials(r.name)) + '</span><span class="mk-soon">Photos coming soon</span>') +
        (pill ? '<span class="mk-hi">' + esc(pill) + '</span>' : '') +
        '<span class="mk-logo">' + (r.logo ? imgTag(r.logo, '') : esc(initials(r.name))) + '</span></div>' +
      '<div class="mk-card-b"><h3>' + esc(r.name) + '</h3>' +
        '<p class="mk-meta">' + (r.loc ? '<span>' + ICON.pin + esc(r.loc) + '</span>' : '') + (g ? '<span>' + ICON.users + 'Up to ' + g + ' guests</span>' : '') + '</p>' +
        '<ul class="mk-checks">' + checks.map(function (c) { return '<li>' + ICON.check + esc(c) + '</li>'; }).join('') + '</ul>' +
        '<span class="mk-go">View Details &amp; Photos <b aria-hidden="true">&rarr;</b></span></div></a>';
  }
  function list() {
    var box = document.getElementById('mkList'); if (!box) return;
    var L = D.resorts.filter(matches);
    document.getElementById('mkCount').textContent = L.length + ' resort' + (L.length === 1 ? '' : 's') + ' available';
    box.innerHTML = !D.resorts.length ? '<div class="mk-empty">No resorts are listed yet. Please check back soon.</div>' :
      !L.length ? '<div class="mk-empty">No resorts match your search.<br><button type="button" class="mk-clear" data-clear>Show all resorts</button></div>' :
      '<div class="mk-grid">' + L.map(card).join('') + '</div>';
    lazy(box);
  }
  // "Things to Know": the description's lines as bullets (numbers and bullet marks taken off, empty lines left out)
  function notes(desc) {
    return String(desc || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*(?:\(?\d{1,2}[.)]|[-\u2022*\u2013\u2014\u25CF\u25AA])\s*/, '').trim(); }).filter(Boolean);
  }
  /* 2026-12-11 (update 63): the description with the Marketer's marker: b bullet, a arrow, d dash, n none.
   * Lines with text get the marker; an empty line stays an empty line (no marker); n = the text exactly as typed. */
  function tipsHtml(r) {
    var raw = String(r.desc || '').replace(/\r/g, '').replace(/^\s*\n+|\n+\s*$/g, ''), lm = /^[badn]$/.test(r.lm || '') ? r.lm : 'b';
    if (lm === 'n') return '<p class="mk-p mk-plain">' + esc(raw) + '</p>';
    var lines = raw.split('\n').map(function (l) { return l.replace(/^\s*(?:\(?\d{1,2}[.)]|[-\u2022*\u2013\u2014\u25CF\u25AA\u2192])\s*/, '').trim(); });
    if (lines.filter(Boolean).length === 1) return '<p class="mk-p">' + esc(lines.filter(Boolean)[0]) + '</p>';
    return '<ul class="mk-bul m-' + lm + '">' + lines.map(function (t) { return t ? '<li>' + esc(t) + '</li>' : '<li class="gap" aria-hidden="true"></li>'; }).join('') + '</ul>';
  }
  // every photo of the resort in one list (older pages had several sections), at most PH_MAX on the page
  var PH_MAX = 50;      // 2026-12-11 (Code 64): 50 photos per resort (was 30)
  function allPhotos(r) { var L = []; (r.sec || []).forEach(function (s) { (s.p || []).forEach(function (p) { L.push(p); }); }); return L.slice(0, PH_MAX); }
  /* 2026-12-11 (website): the photos in pages of PG_PER (3 x 3). On a computer the pages are display:contents, so it is one
   * 5-column grid; below 768 px each page is a swipeable 3 x 3 grid with dots and "Page 1 of N" (pagesWire). */
  var PG_PER = 9;
  function pagesHtml(PH) {
    var P = Math.ceil(PH.length / PG_PER), h = '<div class="mk-pgrid" data-pages="' + P + '">';
    for (var k = 0; k < P; k++) {
      h += '<div class="mk-pg" role="group" aria-label="Photos, page ' + (k + 1) + ' of ' + P + '">' + PH.slice(k * PG_PER, (k + 1) * PG_PER).map(function (p, j) {
        var i = k * PG_PER + j;
        return '<button class="mk-gp" type="button" data-gi="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + PH.length + ', tap to enlarge">' + imgTag(p[0], '') + '</button>'; }).join('') + '</div>';
    }
    h += '</div>';
    if (P > 1) h += '<div class="mk-pnav"><button type="button" data-pgo="-1" aria-label="Previous photos" disabled>&lsaquo;</button><span class="mk-ptxt" aria-live="polite">Page 1 of ' + P + '</span>' +
      '<button type="button" data-pgo="1" aria-label="More photos">&rsaquo;</button></div><div class="mk-pdots" aria-hidden="true">' +
      Array.apply(null, Array(P)).map(function (x, k) { return '<i' + (k ? '' : ' class="on"') + '></i>'; }).join('') + '</div><p class="mk-phint">Swipe for more photos \u00b7 tap one to open it full size</p>';
    return h;
  }
  function pagesWire(box) {
    var g = box.querySelector('.mk-pgrid'), nav = box.querySelector('.mk-pnav'); if (!g || !nav) return;
    var P = +g.getAttribute('data-pages'), dots = box.querySelectorAll('.mk-pdots i'), bs = nav.querySelectorAll('[data-pgo]'), txt = nav.querySelector('.mk-ptxt'), at = -1;
    function sync() {
      var k = Math.max(0, Math.min(P - 1, Math.round(g.scrollLeft / Math.max(1, g.clientWidth)))); if (k === at) return; at = k;
      txt.textContent = 'Page ' + (k + 1) + ' of ' + P; bs[0].disabled = k === 0; bs[1].disabled = k === P - 1;
      pageFill(g, k);      // 2026-12-20: this page and the next one
      Array.prototype.forEach.call(dots, function (d, j) { d.className = j === k ? 'on' : ''; });
    }
    g.addEventListener('scroll', sync, { passive: true }); g.__page = function (d) { g.scrollTo({ left: Math.max(0, Math.min(P - 1, at + d)) * g.clientWidth, behavior: 'smooth' }); };
    sync();
  }
  function resortHTML(r) {
    var g = num(r.guests), b = num(r.beds), n = count(r), am = amen(r), f = firstPhoto(r), tips = notes(r.desc), PH = allPhotos(r);
    var meta = [r.loc ? ICON.pin + esc(r.loc) : '', g ? ICON.users + 'Up to ' + g + ' guests' : '', b ? ICON.bed + plural(b, 'bedroom') : ''].filter(Boolean);
    var cards = (tips.length ? '<section class="mk-card2"><h3>Things to Know</h3>' + tipsHtml(r) + '</section>' : '') +      // update 63
      (am.length || r.hi ? '<section class="mk-card2"><h3>Amenities &amp; Features</h3><ul class="mk-amen">' + (r.hi && am.map(function (x) { return x.toLowerCase(); }).indexOf(String(r.hi).toLowerCase()) < 0 ? [r.hi] : []).concat(am)
        .map(function (x) { return '<li>' + ICON.check + esc(x) + '</li>'; }).join('') + '</ul></section>' : '');
    return '<a class="mk-back" href="#" data-back><span aria-hidden="true">&larr;</span> Back to All Resorts</a>' +
      '<div class="mk-rcard"><span class="mk-rlogo' + (r.ls === 's' ? ' sq' : '') + '">' + (r.logo ? imgTag(r.logo, '') : f ? imgTag(f[0], '') : esc(initials(r.name))) + '</span>' +
        '<div class="mk-rtext"><h2>' + esc(r.name) + '</h2>' + (r.hi ? '<span class="mk-rtag">\u2605 ' + esc(r.hi) + '</span>' : '') + (meta.length ? '<p class="mk-meta">' + meta.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>' : '') + addrHtml(r) + '<div class="mk-rsum" id="mkRsum" hidden></div></div>' +      // update 66: rating + Rate This Resort
        '<div class="mk-rbtns">' + (rates(r).length ? '<button class="mk-seer" type="button" data-rates>' + ICON.tag + 'See Rates</button>' : '') +
        (hasContact() ? '<button class="mk-inq" type="button" data-inq>Inquire About This Resort <b aria-hidden="true">&rarr;</b></button>' : '') + '</div></div>' +
      (PH.length ? '<div class="mk-photos mk-ph1"><div class="mk-ph-head"><h3>Photo Gallery</h3><span>' + plural(PH.length, 'photo') + '</span></div>' +      // update 63: 5 x 6 grid
        pagesHtml(PH) + '</div>' : '<div class="mk-empty">Photos are coming soon.</div>') +
      (cards ? '<div class="mk-two mk-two2' + (tips.length && (am.length || r.hi) ? '' : ' one') + '">' + cards + '</div>' : '') +
      '<section class="mk-revs mk-rrv" id="mkRrv" aria-label="Guest reviews of this resort" hidden></section>' +      // update 66
      (hasContact() ? '<div class="mk-ask" id="mkAsk"><div><b>Interested in ' + esc(r.name) + '?</b><span>Message ' + esc(D.name) + ' for rates and details.</span></div><nav class="mk-ct">' + contacts(D.contacts || {}, r.name) + '</nav></div>' : '');
  }
  /* ---------- update 73: resort address with Maps, and rates ---------- */
  function mapUrl(r) {
    var m = String(r.map || '').trim();
    if (/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(m)) return m;
    var q = /^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(m) ? m.replace(/\s+/g, '') : [r.addr || r.loc || '', r.addr ? '' : r.name].filter(Boolean).join(', ');
    return q ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) : '';
  }
  function addrHtml(r) {
    if (!r.addr && !r.map) return '';
    var u = mapUrl(r);
    return '<a class="mk-addr" href="' + esc(u) + '" target="_blank" rel="noopener" aria-label="Open the address in Maps"><span class="mk-addr-ic">' + ICON.pin + '</span><span>' + esc(r.addr || 'See the location on the map') + '</span><b>' + ICON.map + 'Open in Maps</b></a>';
  }
  function rates(r) { return Array.isArray(r.rates) ? r.rates.filter(function (x) { return x && x.lo > 0; }) : []; }
  function peso(n) { return '\u20b1' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function paxText(x) { return x.g1 && x.g2 ? x.g1 + '\u2013' + x.g2 + ' pax' : x.g2 ? 'Up to ' + x.g2 + ' pax' : x.g1 ? x.g1 + '+ pax' : 'Any group size'; }
  function ratesHtml(r) {
    var groups = [], by = {};
    rates(r).forEach(function (x) { var k = paxText(x); if (!by[k]) { by[k] = []; groups.push(k); } by[k].push(x); });
    return groups.map(function (k) {
      return '<section class="mk-rg"><h4>' + ICON.users + esc(k) + '</h4>' + by[k].map(function (x) {
        return '<div class="mk-rrow"><span>' + esc(x.d) + '</span><b>' + peso(x.lo) + (x.hi ? ' \u2013 ' + peso(x.hi) : '') + '</b></div>'; }).join('') + '</section>';
    }).join('') + '<p class="mk-disc">*Prices may change without prior notice.</p>';
  }
  function sheet(title, sub, body) {      // the bottom sheet shared by Inquire, See Rates and the number chooser
    if (!SH) {
      SH = document.createElement('div'); SH.className = 'mk-sheet-bg'; SH.hidden = true;
      SH.innerHTML = '<div class="mk-sheet" role="dialog" aria-modal="true" aria-labelledby="mkShT"><div class="mk-grab"></div><div class="mk-sh-h"><h3 id="mkShT"></h3><button type="button" class="mk-sh-x" aria-label="Close">&times;</button></div><p id="mkShP"></p><div id="mkShL"></div></div>';
      root.appendChild(SH);
      SH.addEventListener('click', function (e) {
        var pk = e.target.closest('[data-pick]'); if (pk) { pick(pk.getAttribute('data-pick'), pk.getAttribute('data-r')); return; }
        if (e.target.closest('[data-inq]')) { inquire(); return; }
        var cp = e.target.closest('[data-cp]');
        if (cp) { copyText(cp.getAttribute('data-cp')).then(function (ok) {
          if (!ok) { window.prompt('Copy this:', cp.getAttribute('data-cp')); return; }
          cp.classList.add('ok'); cp.innerHTML = OK_SVG; toast('Copied: ' + cp.getAttribute('data-cp'));
          setTimeout(function () { cp.classList.remove('ok'); cp.innerHTML = CP_SVG; }, 1600); }); return; }
        if (e.target === SH || e.target.closest('.mk-sh-x') || e.target.closest('#mkShL a')) shClose();
      });
    }
    SH.querySelector('#mkShT').textContent = title; SH.querySelector('#mkShP').textContent = sub || ''; SH.querySelector('#mkShP').hidden = !sub;
    SH.querySelector('#mkShL').className = ''; SH.querySelector('#mkShL').innerHTML = body;
    noKb(); SH.hidden = false; document.body.style.overflow = 'hidden'; SH.querySelector('.mk-sh-x').focus(); shPush();
    return SH.querySelector('#mkShL');
  }
  function seeRates() {
    if (!CUR) return;
    var l = sheet('Rates \u00b7 ' + CUR.name, 'Price ranges by number of guests and day of the week.', ratesHtml(CUR) +
      (hasContact() ? '<button class="mk-inq wide" type="button" data-inq>Inquire About This Resort <b aria-hidden="true">&rarr;</b></button>' : ''));
    l.className = 'mk-rates';
  }
  function pick(kind, resort) {
    var q = 'Hi ' + D.name + ', I saw ' + (resort ? resort + ' on ' : '') + 'your resorts page and I would like to ask about it.';
    var l = sheet(kind === 'text' ? 'Text ' + D.name : 'Call ' + D.name, 'Choose a number.', phones(D.contacts || {}).map(function (n) {
      return '<a class="mk-num" href="' + esc(kind === 'text' ? smsHref(n, q) : 'tel:' + dial(n)) + '" target="_top">' + (kind === 'text' ? ICON.text : ICON.call) + '<span>' + esc(n) + '</span></a>'; }).join(''));
    l.className = 'mk-nums';
  }
  function hasContact() { var c = D.contacts || {}; return !!(c.fb || c.email || phones(c).length); }
  /* Inquire: one way to reach the marketer opens it straight away; several open a small sheet with the choices */
  var SH = null;
  /* 2026-12-11 (website): Inquire = a sheet of links (Facebook / Messenger, Call and Text for every mobile number, Email), each with Copy */
  var CP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    OK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  function inqRow(icon, label, href, text, copy, ext) {
    return '<div class="mk-ci"><span class="mk-ci-ic">' + icon + '</span><div class="mk-ci-t"><small>' + esc(label) + '</small><a href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : ' target="_top"') + '>' + esc(text) + '</a></div>' +
      '<button class="mk-cp" type="button" data-cp="' + esc(copy) + '" aria-label="Copy ' + esc(label) + ': ' + esc(text) + '">' + CP_SVG + '</button></div>';
  }
  function inqHtml(resort) {
    var c = D.contacts || {}, nums = phones(c), many = nums.length > 1, h = '';
    var q = 'Hi ' + D.name + ', I saw ' + (resort ? resort + ' on ' : '') + 'your resorts page and I would like to ask about it.';
    if (c.fb) { var ms = /m\.me|messenger\.com/i.test(c.fb); h += '<h4 class="mk-cg">Message</h4>' + inqRow(ms ? ICON.msgr : ICON.fb, ms ? 'Messenger' : 'Facebook', c.fb, c.fb.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), c.fb, true); }
    if (nums.length) {
      h += '<h4 class="mk-cg">Call</h4>' + nums.map(function (n, i) { return inqRow(ICON.call, many ? 'Mobile ' + (i + 1) : 'Mobile', 'tel:' + dial(n), n, n); }).join('');
      h += '<h4 class="mk-cg">Text</h4>' + nums.map(function (n, i) { return inqRow(ICON.text, (many ? 'Text mobile ' + (i + 1) : 'Text') + ' (message ready)', smsHref(n, q), n, n); }).join('');
    }
    if (c.email) h += '<h4 class="mk-cg">Email</h4>' + inqRow(ICON.mail, 'Email (subject ready)', 'mailto:' + c.email + '?subject=' + encodeURIComponent('Resort inquiry' + (resort ? ': ' + resort : '')) + '&body=' + encodeURIComponent(q), c.email, c.email);
    return '<div class="mk-who2"><span class="mk-who2-av">' + (D.photo ? imgTag(D.photo, '') : esc(initials(D.name))) + '</span><div><b>' + esc(D.name) + '</b><small>' + (D.ver === 'v' ? 'Verified Resort Marketer' : 'Resort Marketer') + (baseArea() ? ' \u00b7 ' + esc(baseArea()) : '') + '</small></div></div>' +
      h + '<p class="mk-cfoot">Only the contact details ' + esc(D.name) + ' filled in are shown.</p>';
  }
  function inquire() {
    if (!CUR) return;
    var l = sheet('Inquire about ' + CUR.name, 'Tap a link to contact ' + D.name + ', or copy it. Calls, texts and emails mention this resort.', inqHtml(CUR.name));
    l.className = 'mk-inqs'; eager(l);
  }
  /* 2026-12-12 (phone audit): an open sheet (See Rates, Inquire, numbers, Rate, Report) adds one history step,
   * so the phone's Back button closes only the sheet and the resort stays; closing it any other way takes the step back. */
  var SH_PUSHED = false;
  function shPush() { if (SH_PUSHED) return; try { history.pushState({ mkSh: 1 }, '', location.href); SH_PUSHED = true; } catch (e) {} }
  function shPop(noHist) { if (!SH_PUSHED) return; SH_PUSHED = false; if (noHist !== true) { try { history.back(); } catch (e) {} } }
  function shOpen() { return !!((SH && !SH.hidden) || (RVM && !RVM.hidden)); }
  function shClose(noHist) { if (SH && !SH.hidden) { SH.hidden = true; document.body.style.overflow = ''; if (!shOpen()) shPop(noHist); } }
  function jump(si) {
    var main = root.querySelector('.mk-main');
    Array.prototype.forEach.call(main.querySelectorAll('[data-jump]'), function (b) { var on = +b.getAttribute('data-jump') === si; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    Array.prototype.forEach.call(main.querySelectorAll('.mk-sec'), function (x) { x.hidden = si >= 0 && +x.getAttribute('data-sec') !== si; });
    Array.prototype.forEach.call(main.querySelectorAll('.mk-track'), function (t) { if (t.__sync) t.__sync(); });
    var p = main.querySelector('.mk-photos'), top = p.getBoundingClientRect().top - topH() - 8;
    if (top < 0) window.scrollBy({ top: top, behavior: 'smooth' });
  }
  /* 2026-12-12 (phones): the header is pinned with a negative top, so on a phone only the contact row and the down-payment
   * bar (moved under it by CSS) stay on screen while scrolling; the name and photo scroll away. No size change, so no jump. */
  var MQ = window.matchMedia ? matchMedia('(max-width:760px)') : null;
  function stick() {
    var t = root.querySelector('header.mk-top'), a = t && t.querySelector('.mk-acts'); if (!t || !a) return;
    if (!MQ || !MQ.matches) { t.style.removeProperty('--mk-stick'); return; }
    var off = a.getBoundingClientRect().top - t.getBoundingClientRect().top - 8;
    t.style.setProperty('--mk-stick', (-Math.max(0, Math.round(off))) + 'px');
  }
  function topH() { var t = root.querySelector('.mk-top'); if (!t) return 0; return Math.max(0, t.offsetHeight + (parseFloat(t.style.getPropertyValue('--mk-stick')) || 0)); }
  window.addEventListener('resize', stick);
  if (MQ && MQ.addEventListener) MQ.addEventListener('change', stick);
  function foot() {
    return '<footer class="mk-foot">Page by ' + esc(D.name) + ' <i>&bull;</i> ' + (D.ver === 'v' ? 'Verified Resort Marketer' : 'Resort Marketer') + ' <i>&bull;</i> <a href="/marketers-list/">All Resort Marketers</a> <i>&bull;</i> Powered by <a href="/">RD Booking Management System</a></footer>';
  }
  var LIST_Y = 0;
  function noKb() { var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) a.blur(); }      // 2026-12-11: the phone keyboard only opens on a tap
  function route(quiet) {
    noKb();
    var id = decodeURIComponent((location.hash || '').replace(/^#/, '')), r = D.resorts.filter(function (x) { return x.id === id; })[0];
    var main = root.querySelector('.mk-main'), was = CUR;
    if (!was && r) LIST_Y = window.scrollY;
    main.innerHTML = r ? resortHTML(r) : tools();
    document.title = (r ? r.name + ' - ' : '') + D.name + ' · Resorts';
    if (r) { openFill(main); pagesWire(main); } else { list(); rvSection(); }      // 2026-12-20: openFill (phones: the pages on screen)
    window.scrollTo(0, r ? 0 : (was ? LIST_Y : 0));
    CUR = r || null;
    if (r) rrShow(r);      // update 66: after CUR is set
    if (r && r !== was && !quiet) { LD.show('Opening ' + r.name + '...', 'Getting the photos ready'); LD.until(main, 4); }      // 2026-12-11
  }
  function dots(tr) {
    var d = tr.parentNode.nextElementSibling, l = tr.parentNode.querySelector('.mk-arr.l'), r = tr.parentNode.querySelector('.mk-arr.r');
    function sync() {
      var w = tr.firstElementChild ? tr.firstElementChild.getBoundingClientRect().width + 10 : 1, i = Math.round(tr.scrollLeft / w);
      if (d && d.classList.contains('mk-dots')) Array.prototype.forEach.call(d.children, function (x, k) { x.className = k === i ? 'on' : ''; });
      if (l) l.hidden = tr.scrollLeft < 4;      // no arrow where there is nothing more to see
      if (r) r.hidden = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4;
    }
    tr.addEventListener('scroll', sync, { passive: true }); tr.__sync = sync; sync();
  }
  var toastT = 0;
  function toast(t) {
    var el = document.getElementById('mkToast');
    if (!el) { el = document.createElement('div'); el.id = 'mkToast'; el.className = 'mk-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function share() {
    var url = location.origin + '/' + SLUG + '/resorts' + (CUR ? '#' + encodeURIComponent(CUR.id) : ''), title = (CUR ? CUR.name + ' - ' : '') + D.name + ' · Resorts';
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    function done() { toast('Link copied'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
    else window.prompt('Copy this link:', url);
  }
  var CUR = null;
  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('[data-share]')) { share(); return; }
    if (t.closest('[data-inq]')) { inquire(); return; }
    var pgo = t.closest('[data-pgo]'), pgr = root.querySelector('.mk-pgrid'); if (pgo) { if (pgr && pgr.__page) pgr.__page(+pgo.getAttribute('data-pgo')); return; }
    if (t.closest('[data-rates]')) { seeRates(); return; }      // update 73
    var pk = t.closest('[data-pick]'); if (pk) { pick(pk.getAttribute('data-pick'), pk.getAttribute('data-r')); return; }
    if (t.closest('[data-rate]')) { rvStart('rate'); return; }      // update 56
    if (t.closest('[data-rrate]')) { if (CUR) rvStart('rrate'); return; }      // update 66: resort reviews
    if (t.closest('[data-rrall]')) { RR_ALL = true; rrPaint(); return; }
    if (t.closest('[data-rrevs]')) { var rs = document.getElementById('mkRrv'); if (rs && !rs.hidden) rs.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    var rph = t.closest('[data-rph]'); if (rph && CUR) { var PL = rrPhotos(); if (PL.length) lbOpen({ n: CUR.name, p: PL }, Math.min(PL.length - 1, +rph.getAttribute('data-rph'))); return; }
    if (t.closest('[data-report]')) { rvStart('report'); return; }
    if (t.closest('[data-rvall]')) { RV_ALL = true; rvSection(); return; }
    if (t.closest('[data-revs]')) { var go = function () { var el = document.getElementById('mkRevs'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; if (CUR) { location.hash = ''; setTimeout(go, 60); } else go(); return; }
    var jb = t.closest('[data-jump]'); if (jb) { jump(+jb.getAttribute('data-jump')); return; }
    var p = t.closest('[data-tag]'); if (p) { TAG = p.getAttribute('data-tag'); Array.prototype.forEach.call(root.querySelectorAll('[data-tag]'), function (b) { var on = b === p; b.classList.toggle('on', on); if (on) b.setAttribute('aria-pressed', 'true'); else b.removeAttribute('aria-pressed'); }); list(); return; }
    if (t.closest('[data-clear]')) { Q = ''; TAG = ''; route(); return; }
    if (t.closest('[data-back]')) { e.preventDefault(); if (history.length > 1 && location.hash) history.back(); else location.hash = ''; return; }
    var a = t.closest('[data-arr]');
    if (a) { var tr = a.parentNode.querySelector('.mk-track'), w = tr.firstElementChild.getBoundingClientRect().width + 10; tr.scrollBy({ left: w * Number(a.getAttribute('data-arr')), behavior: 'smooth' }); return; }
    var gp = t.closest('[data-gi]'); if (gp && CUR) lbOpen({ n: CUR.name, p: allPhotos(CUR) }, +gp.getAttribute('data-gi'));      // update 63
  });
  var QT = 0;
  root.addEventListener('input', function (e) { if (e.target && e.target.id === 'mkQ') { var v = e.target.value.trim(); clearTimeout(QT); QT = setTimeout(function () { Q = v; list(); }, 150); } });      // 2026-12-20: 150 ms after the last key
  window.addEventListener('hashchange', function () { if (D) { lbClose(true); shClose(true); rvClose(true); route(); } });      // update 66: true = no history step back
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && LB.hidden) { shClose(); rvClose(); } });

  /* ---------- full-screen photo with pinch-to-zoom ---------- */
  var LB = document.createElement('div'), SEC = null, IDX = 0, Z = { s: 1, x: 0, y: 0 };
  LB.className = 'mk-lb'; LB.hidden = true; LB.setAttribute('role', 'dialog'); LB.setAttribute('aria-modal', 'true'); LB.setAttribute('aria-label', 'Photo');
  LB.innerHTML = '<div class="mk-lb-top"><span id="mkLbN"></span><div class="mk-lb-strip" id="mkLbStr" aria-label="Previous and next photos"></div><button type="button" id="mkLbX" aria-label="Close">&times;</button></div>' +
    '<div class="mk-lb-stage" id="mkLbS"><div class="mk-lb-track" id="mkLbTr"><div class="mk-lb-sl"><img id="mkLbI0" alt=""></div><div class="mk-lb-sl"><img id="mkLbI" alt=""></div><div class="mk-lb-sl"><img id="mkLbI2" alt=""></div></div><button class="mk-lb-nav l" type="button" id="mkLbP" aria-label="Previous photo">&lsaquo;</button><button class="mk-lb-nav r" type="button" id="mkLbNx" aria-label="Next photo">&rsaquo;</button></div>' +
    '<div class="mk-lb-cap">Swipe or use \u2039 \u203a \u00b7 pinch or double-tap to zoom</div><div class="mk-lb-wrap" id="mkLbW" aria-live="polite"></div>';
  document.body.appendChild(LB);
  var $ = function (id) { return document.getElementById(id); }, IMG = $('mkLbI'), STAGE = $('mkLbS');
  /* update 66: the photo slides left and right (and follows the finger); the photos either side wait in the track */
  var TR = $('mkLbTr'), IMG0 = $('mkLbI0'), IMG2 = $('mkLbI2'), SLIDING = false, LB_PUSHED = false;
  var CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function trSet(px, anim) { TR.classList.toggle('anim', !!anim); TR.style.transform = 'translateX(calc(-100% + ' + Math.round(px) + 'px))'; }
  function sideFill(im, j) {
    if (!SEC || SEC.p.length < 2) { im.removeAttribute('data-k'); im.src = BLANK; return; }
    var p = SEC.p[j]; im.setAttribute('data-k', p[0]); im.src = PICS[p[1]] || PICS[p[0]] || BLANK;
    if (!PICS[p[0]] && !PICS[p[1]]) want(p[0], function (d) { if (im.getAttribute('data-k') === p[0] && im.src === BLANK) im.src = d; });
  }
  function apply() { IMG.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px) scale(' + Z.s + ')'; }
  function reset() { Z = { s: 1, x: 0, y: 0 }; IMG.style.transformOrigin = '50% 50%'; IMG.style.transform = ''; }
  function lbShow() {
    var p = SEC.p[IDX]; reset();
    IMG.src = PICS[p[1]] || PICS[p[0]] || BLANK;      // update 66: the sharp copy when it is already here
    want(p[0], function (d) { if (SEC && SEC.p[IDX] === p && !PICS[p[1]]) IMG.src = d; });
    want(p[1], function (d) { if (SEC && SEC.p[IDX] === p) IMG.src = d; });
    var L = SEC.p.length, pi = (IDX - 1 + L) % L, ni = (IDX + 1) % L;
    want(SEC.p[ni][1], function () {});
    $('mkLbP').hidden = $('mkLbNx').hidden = L < 2;      // update 63: it loops, so both stay
    $('mkLbN').textContent = (IDX + 1) + ' / ' + L;
    sideFill(IMG0, pi); sideFill(IMG2, ni); trSet(0, false);      // update 66
    var st = $('mkLbStr');
    st.innerHTML = L < 2 ? '' : [[pi, 'p', 'Previous photo, '], [IDX, 'c', 'This photo, '], [ni, 'n', 'Next photo, ']].map(function (x) {
      return '<button type="button" class="' + x[1] + '"' + (x[1] === 'c' ? ' aria-current="true"' : ' data-lj="' + x[0] + '"') + ' aria-label="' + x[2] + (x[0] + 1) + ' of ' + L + '"><img alt="" src="' + (PICS[SEC.p[x[0]][0]] || BLANK) + '" data-sid="' + esc(SEC.p[x[0]][0]) + '"></button>';
    }).join('');
    Array.prototype.forEach.call(st.querySelectorAll('img[data-sid]'), function (im) { var id = im.getAttribute('data-sid'); if (!PICS[id]) want(id, function (d) { im.src = d; }); });
  }
  /* update 66: opening the viewer adds a history step, so the phone's Back button closes only the viewer
   * (the resort page stays); a second Back goes to the list. Closing with the close button, Escape or a swipe down takes the step back. */
  var LB_CAP = '';
  function lbOpen(sec, i) {
    var cap = LB.querySelector('.mk-lb-cap'); if (cap) { if (!LB_CAP) LB_CAP = cap.textContent; cap.textContent = sec && sec.av ? 'Tap outside the photo to close \u00b7 pinch or double-tap to zoom' : LB_CAP; }      // 2026-12-17
    LB.classList.toggle('av', !!(sec && sec.av));
    noKb(); SEC = sec; IDX = i; SLIDING = false; LB.hidden = false; document.body.style.overflow = 'hidden'; lbShow(); $('mkLbX').focus();
    if (!LB_PUSHED) { try { history.pushState({ mkLb: 1 }, '', location.href); LB_PUSHED = true; } catch (e) {} }
  }
  function lbClose(noHist) {
    if (LB.hidden) return;
    LB.hidden = true; document.body.style.overflow = ''; SEC = null; SLIDING = false;
    if (LB_PUSHED) { LB_PUSHED = false; if (noHist !== true) { try { history.back(); } catch (e) {} } }
  }
  window.addEventListener('popstate', function () {
    if (!LB.hidden) { lbClose(true); return; }
    LB_PUSHED = false;
    if (SH_PUSHED && shOpen()) { shClose(true); rvClose(true); }      // 2026-12-12: Back closes only the sheet
    SH_PUSHED = false;
  });
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', wrapT = 0;
  function step(d) {      // update 63: past the last photo is the first one, before the first is the last
    var L = SEC.p.length, j = IDX + d, note = j >= L ? 'Back to the first photo' : j < 0 ? 'Jumped to the last photo' : '';
    IDX = (j % L + L) % L; lbShow();
    var w = $('mkLbW'); if (note) { w.textContent = note; w.classList.add('on'); clearTimeout(wrapT); wrapT = setTimeout(function () { w.classList.remove('on'); }, 1400); }
  }
  function go(d) {      // update 66: slides to the next photo, then the track is filled again around it
    if (!SEC || SEC.p.length < 2 || SLIDING) return;
    if (Z.s > 1) reset();
    if (CALM) { step(d); return; }
    SLIDING = true;
    var done = false, fin = function () { if (done) return; done = true; TR.removeEventListener('transitionend', fin); if (SEC) step(d); SLIDING = false; };
    TR.addEventListener('transitionend', fin); setTimeout(fin, 460);
    trSet(-d * STAGE.clientWidth, true);
  }
  $('mkLbStr').addEventListener('click', function (e) { var b = e.target.closest('[data-lj]'); if (!b || !SEC) return; var j = +b.getAttribute('data-lj'); go(j === (IDX + 1) % SEC.p.length ? 1 : -1); });
  $('mkLbX').onclick = function () { lbClose(); };
  LB.addEventListener('click', function (e) {      // 2026-12-17: the profile photo closes with a tap outside it
    if (!SEC || !SEC.av || Z.s > 1) return;
    if (e.target === IMG || (e.target.closest && e.target.closest('button, .mk-lb-top'))) return;
    lbClose();
  }); $('mkLbP').onclick = function () { go(-1); }; $('mkLbNx').onclick = function () { go(1); };
  document.addEventListener('keydown', function (e) {
    if (LB.hidden) return;
    if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
  });
  // pointers: one finger drags (or swipes to the next photo when not zoomed), two fingers pinch
  var PT = {}, start = null, lastTap = 0;
  function pts() { return Object.keys(PT).map(function (k) { return PT[k]; }); }
  function zoomAt(s, cx, cy) {
    var r = STAGE.getBoundingClientRect(), ns = Math.max(1, Math.min(5, s));
    IMG.style.transformOrigin = '0 0';
    var ir = IMG.getBoundingClientRect(), bx = ir.left - Z.x, by = ir.top - Z.y;      // the image's own place
    var px = (cx - ir.left) / Z.s, py = (cy - ir.top) / Z.s;
    Z.s = ns; Z.x = cx - bx - px * ns; Z.y = cy - by - py * ns;
    if (ns === 1) { Z.x = 0; Z.y = 0; }
    apply(); void r;
  }
  STAGE.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    STAGE.setPointerCapture(e.pointerId); PT[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = pts();
    if (p.length === 1) {
      start = { x: e.clientX, y: e.clientY, zx: Z.x, zy: Z.y, t: Date.now(), ax: '' };
      if (Date.now() - lastTap < 300) { zoomAt(Z.s > 1 ? 1 : 2.5, e.clientX, e.clientY); lastTap = 0; start = null; }
      else lastTap = Date.now();
    } else if (p.length === 2) start = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), s: Z.s };
  });
  STAGE.addEventListener('pointermove', function (e) {
    if (!PT[e.pointerId] || !start) return;
    PT[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = pts();
    if (p.length === 2 && start.d) { var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); zoomAt(start.s * d / start.d, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2); }
    else if (p.length === 1 && start.x !== undefined) {
      if (Z.s > 1) { Z.x = start.zx + e.clientX - start.x; Z.y = start.zy + e.clientY - start.y; apply(); }
      else if (!SLIDING) {      // update 66: lock to one direction after a few pixels
        var mx = e.clientX - start.x, my = e.clientY - start.y;
        if (!start.ax && Math.abs(mx) + Math.abs(my) > 8) start.ax = Math.abs(mx) >= Math.abs(my) ? 'x' : 'y';
        if (start.ax === 'x') trSet(SEC && SEC.p.length > 1 ? mx : mx * .3, false);
        else if (start.ax === 'y') IMG.style.transform = 'translate(0px,' + Math.max(0, my) * .6 + 'px)';
      }
    }
  });
  function up(e) {
    if (!PT[e.pointerId]) return;
    var was = start; delete PT[e.pointerId];
    if (pts().length === 0 && was && was.x !== undefined && Z.s === 1) {
      var dx = e.clientX - was.x, dy = e.clientY - was.y, fast = Math.abs(dx) > 24 && Math.abs(dx) / Math.max(1, Date.now() - (was.t || 0)) > .45;
      if (was.ax === 'x' && SEC && SEC.p.length > 1 && (Math.abs(dx) > STAGE.clientWidth * .18 || Math.abs(dx) > 70 || fast)) go(dx < 0 ? 1 : -1);
      else if (was.ax === 'y' && dy > 110) lbClose();
      else { reset(); if (!SLIDING) trSet(0, !CALM); }
    }
    if (pts().length === 1) { var q = pts()[0]; start = { x: q.x, y: q.y, zx: Z.x, zy: Z.y }; } else if (!pts().length) start = null;
  }
  STAGE.addEventListener('pointerup', up); STAGE.addEventListener('pointercancel', up);
  STAGE.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Z.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });

  /* ---------- start ---------- */
  /* ---------- update 56: ratings and reports (Sign in with Google) ----------
   * getMarketerReviews(slug) -> {n, avg, counts [5..1], list [{i, n, p, s, t, at, ed}], gcid}; an older server has none (no section).
   * After Google sign-in (Google Identity Services, popup) the ID token goes with mkReviewMine / mkReviewSave / mkReportSend,
   * and the server checks it with Google. Kept for this tab only (sessionStorage rd_mk_gid) until it expires. */
  var RV = null, GT = '', ME = null, MINE = null, RV_ALL = false, RVM = null, RV_MODE = '';
  /* update 66: resort reviews. getResortReviews(slug, id) -> {n, avg, counts, list [{i, n, p, s, t, at, ed, ph: [small, full] | null}], gcid};
   * RR = answers by resort id, RRM = my review of each resort (after Google sign-in), MK_OK = MINE is known for this sign-in.
   * An older server has no such call: no rating and no button. */
  var RR = {}, RRM = {}, RRH = {}, RR_ALL = false, RR_G = '', MK_OK = false, RPH = null;
  var STAR = '★', REASONS = [['fake', 'Fake or misleading resort listings'], ['scam', 'Asked for payment, then stopped replying'], ['unauth', 'Not authorized to market these resorts'],
    ['imperson', 'Pretending to be someone else'], ['abuse', 'Rude or abusive behaviour'], ['other', 'Something else']];
  var LBL = ['Tap a star', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  function stars(n) { n = Math.max(0, Math.min(5, Math.round(n))); return '<span class="mk-st" aria-label="' + n + ' out of 5 stars">' + STAR.repeat(n) + '<i>' + STAR.repeat(5 - n) + '</i></span>'; }
  function gExp(t) { try { var p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return (Number(p.exp) || 0) * 1000; } catch (e) { return 0; } }
  function gLoad() { try { var t = sessionStorage.getItem('rd_mk_gid') || ''; if (t && gExp(t) > Date.now() + 60000) GT = t; else sessionStorage.removeItem('rd_mk_gid'); } catch (e) {} }
  function gSave(t) { GT = t || ''; try { if (GT) sessionStorage.setItem('rd_mk_gid', GT); else sessionStorage.removeItem('rd_mk_gid'); } catch (e) {} }
  function rvAvatar(x, cls) { return x.p ? '<img class="' + cls + '" src="' + esc(x.p) + '" alt="" referrerpolicy="no-referrer">' : '<span class="' + cls + ' mk-ga">' + esc(initials(x.n)) + '</span>'; }
  function rvBadge() {
    var el = document.getElementById('mkRate'); if (!el) return;
    el.innerHTML = !RV ? '' : RV.n ? '<button type="button" class="mk-rate" data-revs>' + '<b>' + STAR + '</b> ' + RV.avg.toFixed(1) + ' <span>(' + plural(RV.n, 'review') + ')</span></button>'
      : '<button type="button" class="mk-rate none" data-revs>' + STAR + ' No reviews yet</button>';
  }
  function rvSection() {
    var el = document.getElementById('mkRevs'); if (!el) return;
    if (!RV) { el.hidden = true; return; }
    el.hidden = false;
    var mineId = MINE ? MINE.i : '', L = RV.list.slice(), shown = RV_ALL ? L : L.slice(0, 6);
    var bars = RV.counts.map(function (c, i) { return '<div><span>' + (5 - i) + ' ' + STAR + '</span><i><b style="width:' + (RV.n ? c / RV.n * 100 : 0) + '%"></b></i><span>' + c + '</span></div>'; }).join('');
    el.innerHTML = '<div class="mk-rv-top"><div class="mk-rv-big">' + (RV.n ? '<b>' + RV.avg.toFixed(1) + '</b>' + stars(RV.avg) + '<small>' + plural(RV.n, 'review') + '</small>' : '<b>&ndash;</b><small>No reviews yet</small>') + '</div>' +
      '<div class="mk-rv-bars">' + bars + '</div>' +
      '<div class="mk-rv-btns"><button type="button" class="mk-rv-rate" data-rate>' + (mineId ? '&#9998; Edit your review' : STAR + ' Rate Marketer') + '</button><button type="button" class="mk-rv-rep" data-report>' + ICON.flag + ' Report</button></div></div>' +
      '<h2 class="mk-rv-h">Reviews of ' + esc(D.name) + '</h2>' +
      (L.length ? '<div class="mk-rv-list">' + shown.map(function (x) {
        var me = x.i === mineId;
        return '<article class="mk-rv' + (me ? ' mine' : '') + '"><div class="mk-rv-who">' + rvAvatar(x, 'mk-rv-av') + '<div><b>' + esc(x.n) + (me ? ' (you)' : '') + '</b><small>' + esc(x.at) + (x.ed ? ' · edited' : '') + '</small></div><span class="mk-rv-g">' + ICON.g + 'Google</span></div>' +
          stars(x.s) + (x.t ? '<p>' + esc(x.t) + '</p>' : '') + (me ? '<button type="button" class="mk-rv-ed" data-rate>Edit or delete</button>' : '') + '</article>';
      }).join('') + '</div>' + (L.length > shown.length ? '<button type="button" class="mk-clear" data-rvall>Show all ' + L.length + ' reviews</button>' : '')
        : '<p class="mk-empty" style="margin:0">Worked with ' + esc(D.name) + '? Be the first to rate them.</p>') +
      '<p class="mk-rv-note">Reviews are from people who signed in with Google. RD Booking removes fake or abusive reviews.</p>';
  }
  function rvPaint() { rvBadge(); rvSection(); }
  function rrShow(r) { RR_ALL = false; if (RR[r.id]) rrPaint(); else rrLoad(r.id); }
  function rrLoad(id) {
    api('getResortReviews', [SLUG, id]).then(function (r) { if (r && r.found) { RR[id] = r; RR_G = r.gcid || RR_G; if (CUR && CUR.id === id) rrPaint(); } }, function () {});
  }
  function rrPhotos() {      // the guest photos of the shown reviews, in their order
    var R = CUR && RR[CUR.id]; if (!R) return [];
    return R.list.filter(function (x) { return x.ph; }).map(function (x) { return x.ph; });
  }
  function rrPaint() {
    var R = CUR && RR[CUR.id], sum = document.getElementById('mkRsum'), el = document.getElementById('mkRrv');
    if (!R || !sum || !el) return;
    var mine = RRM[CUR.id], mineId = mine ? mine.i : '';
    sum.hidden = false;
    sum.innerHTML = (R.n ? '<button type="button" class="mk-rchip" data-rrevs><b>' + STAR + ' ' + R.avg.toFixed(1) + '</b> <span>(' + plural(R.n, 'review') + ')</span></button>'
      : '<span class="mk-rchip none">' + STAR + ' No reviews yet</span>') +
      '<button type="button" class="mk-rrbtn" data-rrate>' + (mineId ? '&#9998; Edit your review' : STAR + ' Rate This Resort') + '</button>';
    var L = R.list, shown = RR_ALL ? L : L.slice(0, 6), k = 0, at = {};
    L.forEach(function (x) { if (x.ph) at[x.i] = k++; });
    var bars = R.counts.map(function (c, i) { return '<div><span>' + (5 - i) + ' ' + STAR + '</span><i><b style="width:' + (R.n ? c / R.n * 100 : 0) + '%"></b></i><span>' + c + '</span></div>'; }).join('');
    el.hidden = false;
    el.innerHTML = '<h2 class="mk-rv-h" style="margin-top:0">Guest reviews of this resort</h2><div class="mk-rv-top"><div class="mk-rv-big">' + (R.n ? '<b>' + R.avg.toFixed(1) + '</b>' + stars(R.avg) + '<small>' + plural(R.n, 'review') + '</small>' : '<b>&ndash;</b><small>No reviews yet</small>') + '</div>' +
      '<div class="mk-rv-bars">' + bars + '</div>' +
      '<div class="mk-rv-btns"><button type="button" class="mk-rv-rate" data-rrate>' + (mineId ? '&#9998; Edit your review' : STAR + ' Rate This Resort') + '</button></div></div>' +
      (L.length ? '<div class="mk-rv-list" style="margin-top:16px">' + shown.map(function (x) {
        var me = x.i === mineId;
        return '<article class="mk-rv' + (me ? ' mine' : '') + '"><div class="mk-rv-who">' + rvAvatar(x, 'mk-rv-av') + '<div><b>' + esc(x.n) + (me ? ' (you)' : '') + '</b><small>' + esc(x.at) + (x.ed ? ' · edited' : '') + '</small></div><span class="mk-rv-g">' + ICON.g + 'Google</span></div>' +
          stars(x.s) + (x.t ? '<p>' + esc(x.t) + '</p>' : '') +
          (x.ph ? '<button type="button" class="mk-rvph" data-rph="' + at[x.i] + '" aria-label="Photo by ' + esc(x.n) + ', tap to enlarge">' + imgTag(x.ph[0], '') + '</button>' : '') +
          (me ? '<button type="button" class="mk-rv-ed" data-rrate>Edit or delete</button>' : '') + '</article>';
      }).join('') + '</div>' + (L.length > shown.length ? '<button type="button" class="mk-clear" data-rrall>Show all ' + L.length + ' reviews</button>' : '')
        : '<p class="mk-empty" style="margin:16px 0 0">Stayed at ' + esc(CUR.name) + '? Be the first to rate it.</p>') +
      '<p class="mk-rv-note">Reviews are from guests who signed in with Google. RD Booking removes fake or abusive reviews and photos.</p>';
    lazy(el);
  }
  /* the guest's photo in the rate sheet: shrunk on the phone to 1600 px (and a 480 px copy) before it is sent */
  function phShrink(im, max, q) {
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, max / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }
  function phRead(file) {
    return new Promise(function (ok, bad) {
      if (!file || (file.type && !/^image\//.test(file.type))) { bad(new Error('Please choose a photo (JPG or PNG).')); return; }
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var full = phShrink(im, 1600, .85); if (full.length > 2400000) full = phShrink(im, 1600, .7); if (full.length > 2400000) full = phShrink(im, 1200, .7);
          ok({ full: full, thumb: phShrink(im, 480, .78) });
        } catch (e) { bad(new Error('This photo could not be prepared.')); }
        URL.revokeObjectURL(u);
      };
      im.onerror = function () { URL.revokeObjectURL(u); bad(new Error('"' + file.name + '" could not be read as a photo. Try a JPG or PNG.')); };
      im.src = u;
    });
  }
  function rphPaint() {
    var box = document.getElementById('mkRph'); if (!box || !RPH) return;
    if (RPH.hid) { box.innerHTML = '<p class="mk-rph-no">Your earlier photo was removed by RD Booking, so another one can\u2019t be added.</p>'; return; }
    var src = RPH.mode === 'new' ? RPH.thumb : RPH.mode === 'keep' && RPH.ph ? (PICS[RPH.ph[0]] || BLANK) : '';
    box.innerHTML = src ? '<div class="mk-rph-on"><img src="' + src + '" alt="Your photo"' + (RPH.mode === 'keep' ? ' data-rk="' + esc(RPH.ph[0]) + '"' : '') + '><div><b>' + (RPH.mode === 'new' ? 'New photo ready' : 'Your photo') + '</b>' +
        '<label class="mk-rph-ch"><input type="file" accept="image/*" id="mkRphIn" hidden>Change</label><button type="button" data-rphx>Remove</button></div></div>'
      : '<label class="mk-rph-add"><input type="file" accept="image/*" id="mkRphIn" hidden><span aria-hidden="true">&#128247;</span><span><b>Add a photo</b><small>One photo from your stay. It shows with your review.</small></span></label>';
    var k = box.querySelector('[data-rk]'); if (k && !PICS[RPH.ph[0]]) want(RPH.ph[0], function (d) { k.src = d; });
  }
  function rvLoad() {      // 2026-12-12: the ratings call starts with the page call (RVP); later loads ask again
    var p = RVP || api('getMarketerReviews', [SLUG]); RVP = null;
    p.then(function (r) { if (r && r.found) { RV = r; if (D) rvPaint(); } }, function () {});
  }
  /* the pop-up */
  function rvOpen(mode) {
    if (mode === 'rrate' ? !(CUR && RR[CUR.id]) : !RV) return;      // update 66
    RV_MODE = mode;
    if (!RVM) {
      RVM = document.createElement('div'); RVM.className = 'mk-sheet-bg mk-rv-bg'; RVM.hidden = true;
      RVM.innerHTML = '<div class="mk-sheet mk-rv-sheet" role="dialog" aria-modal="true" aria-labelledby="mkRvT"><div class="mk-grab" aria-hidden="true"></div>' +
        '<div class="mk-sh-h"><h3 id="mkRvT"></h3><button type="button" class="mk-sh-x" aria-label="Close">&times;</button></div><div id="mkRvB"></div></div>';
      root.appendChild(RVM);
      RVM.addEventListener('click', rvClick);
      RVM.addEventListener('input', function (e) { if (e.target.id === 'mkRvTx') document.getElementById('mkRvC').textContent = e.target.value.length; });
      RVM.addEventListener('change', function (e) {
        if (e.target.name === 'mkRr') document.getElementById('mkRpGo').disabled = false;
        if (e.target.id === 'mkRphIn') {      // update 66: the guest's photo
          var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
          rvMsg('Preparing your photo...');
          phRead(f).then(function (p) { RPH.mode = 'new'; RPH.full = p.full; RPH.thumb = p.thumb; rphPaint(); rvMsg(''); var g = document.getElementById('mkRvGo'); if (g && +g.getAttribute('data-s0')) g.disabled = false; }, function (err) { rvMsg(err.message, true); });
        }
      });
    }
    RVM.hidden = false; document.body.style.overflow = 'hidden'; shPush();
    rvBody('');
  }
  function rvClose(noHist) { if (RVM && !RVM.hidden) { RVM.hidden = true; document.body.style.overflow = ''; if (!shOpen()) shPop(noHist); } }
  function rvTitle(t) { document.getElementById('mkRvT').textContent = t; }
  function rvMsg(t, bad) { var m = document.getElementById('mkRvM'); if (m) { m.textContent = t || ''; m.className = 'mk-rv-msg' + (bad ? ' bad' : ''); } }
  function rvBody(note) {
    var B = document.getElementById('mkRvB'), rr = RV_MODE === 'rrate', rate = RV_MODE === 'rate' || rr;
    if (!GT || !ME) {      // sign in first
      rvTitle(rr ? 'Rate ' + CUR.name : rate ? 'Rate ' + D.name : 'Report ' + D.name);
      B.innerHTML = '<div class="mk-gwhy">To keep ' + (rate ? 'ratings' : 'reports') + ' honest, please sign in with Google first.<ul><li>One review per Google account' + (rr ? ' for each resort' : '') + ' (you can edit it later)</li><li>Your name and photo show with your review; your email stays private</li></ul></div>' +
        '<div id="mkGbtn" class="mk-gbtn"><span class="mk-rv-msg">Loading Google sign-in...</span></div><div class="mk-rv-msg' + (note ? ' bad' : '') + '" id="mkRvM">' + esc(note || '') + '</div>' +
        '<p class="mk-priv">We only receive your name, email and profile photo from Google.</p>';
      gButton();
      return;
    }
    var who = '<div class="mk-who-g">' + rvAvatar(ME, 'mk-rv-av') + '<div><b>' + esc(ME.n) + '</b><small>' + esc(ME.e) + ' · signed in with Google</small></div><button type="button" data-gout>Not you?</button></div>';
    if (rr) {      // update 66: a resort review with an optional photo
      var M = RRM[CUR.id] || null, s0 = M ? M.s : 0;
      RPH = { mode: M && M.ph ? 'keep' : 'none', ph: M && M.ph, hid: !!(M && M.phHidden) };
      rvTitle(M ? 'Edit your review' : 'Rate ' + CUR.name);
      B.innerHTML = who + '<p class="mk-q">How was your stay at ' + esc(CUR.name) + '?</p><div class="mk-stars" role="radiogroup" aria-label="Stars">' +
        [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" role="radio" data-s="' + i + '" aria-checked="' + (i === s0) + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">' + STAR + '</button>'; }).join('') +
        '</div><div class="mk-slab" id="mkSlab"></div><label class="mk-lab" for="mkRvTx">Your review (optional)</label><textarea id="mkRvTx" maxlength="600" placeholder="How was the place, the pool, the rooms, the caretaker?">' + esc(M ? M.t : '') + '</textarea>' +
        '<div class="mk-cnt"><span id="mkRvC">' + (M ? M.t.length : 0) + '</span>/600</div><div class="mk-lab">A photo from your stay (optional)</div><div class="mk-rph" id="mkRph"></div><div class="mk-rv-msg" id="mkRvM"></div>' +
        '<button type="button" class="mk-btn" id="mkRvGo"' + (s0 ? '' : ' disabled') + ' data-s0="' + s0 + '">' + (M ? 'Save changes' : 'Post review') + '</button>' +
        (M ? '<button type="button" class="mk-btn ghost" id="mkRvDel">Delete my review</button>' : '') + '<p class="mk-priv">Your Google name and photo show with your review; your email stays private. Fake or abusive reviews and photos are removed.</p>';
      paintStars(s0); rphPaint();
      if (RRH[CUR.id]) rvMsg('Your earlier review was removed by RD Booking for breaking the rules.', true);
    } else if (rate) {
      var s = MINE ? MINE.s : 0;
      rvTitle(MINE ? 'Edit your review' : 'Rate ' + D.name);
      B.innerHTML = who + '<p class="mk-q">How was your experience with this marketer?</p><div class="mk-stars" role="radiogroup" aria-label="Stars">' +
        [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" role="radio" data-s="' + i + '" aria-checked="' + (i === s) + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">' + STAR + '</button>'; }).join('') +
        '</div><div class="mk-slab" id="mkSlab"></div><label class="mk-lab" for="mkRvTx">Your review (optional)</label><textarea id="mkRvTx" maxlength="600" placeholder="What went well? Was the information accurate?">' + esc(MINE ? MINE.t : '') + '</textarea>' +
        '<div class="mk-cnt"><span id="mkRvC">' + (MINE ? MINE.t.length : 0) + '</span>/600</div><div class="mk-rv-msg" id="mkRvM"></div>' +
        '<button type="button" class="mk-btn" id="mkRvGo"' + (s ? '' : ' disabled') + ' data-s0="' + s + '">' + (MINE ? 'Save changes' : 'Post review') + '</button>' +
        (MINE ? '<button type="button" class="mk-btn ghost" id="mkRvDel">Delete my review</button>' : '') + '<p class="mk-priv">Reviews show your Google name and photo. Fake or abusive reviews are removed.</p>';
      paintStars(s);
    } else {
      rvTitle('Report ' + D.name);
      B.innerHTML = who + '<p class="mk-q" style="text-align:left">What’s wrong? Reports go privately to the RD Booking team, not to the marketer.</p><div class="mk-reasons">' +
        REASONS.map(function (r) { return '<label><input type="radio" name="mkRr" value="' + r[0] + '">' + esc(r[1]) + '</label>'; }).join('') + '</div>' +
        '<label class="mk-lab" for="mkRpTx">Details</label><textarea id="mkRpTx" maxlength="1000" placeholder="What happened? Add dates, amounts or links that help us check."></textarea>' +
        '<div class="mk-rv-msg" id="mkRvM"></div><button type="button" class="mk-btn red" id="mkRpGo" disabled>Send report</button><p class="mk-priv">False reports may lead to your account being blocked from reporting.</p>';
    }
  }
  function paintStars(n) {
    Array.prototype.forEach.call(RVM.querySelectorAll('[data-s]'), function (b) { b.classList.toggle('on', +b.getAttribute('data-s') <= n); });
    var l = document.getElementById('mkSlab'); if (l) l.textContent = LBL[n] || LBL[0];
  }
  var GIS = null;
  function gScript() {
    if (GIS) return GIS;
    GIS = new Promise(function (ok, bad) {
      if (window.google && google.accounts && google.accounts.id) { ok(); return; }
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { GIS = null; bad(new Error('Google sign-in could not load. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
    return GIS;
  }
  var G_INIT = false;
  function gButton() {
    gScript().then(function () {
      var box = document.getElementById('mkGbtn'); if (!box) return;
      if (!G_INIT) { google.accounts.id.initialize({ client_id: (RV && RV.gcid) || RR_G, callback: gDone, ux_mode: 'popup', auto_select: false, itp_support: true, context: 'signin' }); G_INIT = true; }
      box.innerHTML = '';
      google.accounts.id.renderButton(box, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: Math.min(360, Math.max(220, box.clientWidth || 300)) });
    }, function (e) { var box = document.getElementById('mkGbtn'); if (box) box.innerHTML = '<span class="mk-rv-msg bad">' + esc(e.message) + '</span>'; });
  }
  /* update 66: who is signed in and their review, for the marketer (mkReviewMine) or the open resort (resortReviewMine) */
  function mineFor(mode, t) {
    if (mode === 'rrate') {
      var id = CUR.id;
      return api('resortReviewMine', [SLUG, id, t]).then(function (r) { if (r.ok) { ME = r.me; RRM[id] = r.mine; RRH[id] = !!r.hidden; if (CUR && CUR.id === id) rrPaint(); } return r; });
    }
    return api('mkReviewMine', [SLUG, t]).then(function (r) { if (r.ok) { ME = r.me; MINE = r.mine; MK_OK = true; rvSection(); } return r; });
  }
  function known(mode) { return !!ME && (mode === 'rrate' ? !!CUR && RRM.hasOwnProperty(CUR.id) : mode !== 'rate' || MK_OK); }
  function gDone(resp) {
    var t = resp && resp.credential; if (!t) return;
    gSave(t); rvMsg('Confirming your sign-in...');
    mineFor(RV_MODE, t).then(function (r) {
      if (!r.ok) { gSave(''); ME = null; rvBody(r.message || 'Sign-in failed. Please try again.'); return; }
      if (r.hidden && RV_MODE === 'rate') { rvBody(''); rvMsg('Your earlier review was removed by RD Booking for breaking the rules.', true); return; }
      rvBody('');
    }, function (e) { gSave(''); rvBody('Sign-in could not be checked: ' + e.message); });
  }
  function signOutG() { gSave(''); ME = null; MINE = null; MK_OK = false; RRM = {}; RRH = {}; }
  function signinLost(r) { signOutG(); rvBody(r.message || 'Please sign in again.'); }
  function rvClick(e) {
    var t = e.target;
    if (t === RVM || t.closest('.mk-sh-x')) { rvClose(); return; }
    if (t.closest('[data-gout]')) { signOutG(); try { google.accounts.id.disableAutoSelect(); } catch (x) {} rvSection(); rrPaint(); rvBody(''); return; }
    if (t.closest('[data-rphx]')) { if (RPH) { RPH.mode = 'none'; RPH.full = RPH.thumb = ''; rphPaint(); var g0 = document.getElementById('mkRvGo'); if (g0 && +g0.getAttribute('data-s0')) g0.disabled = false; } return; }      // update 66
    var sb = t.closest('[data-s]');
    if (sb) { var n = +sb.getAttribute('data-s'), go = document.getElementById('mkRvGo'); go.setAttribute('data-s0', n); go.disabled = false; paintStars(n);
      Array.prototype.forEach.call(RVM.querySelectorAll('[data-s]'), function (b) { b.setAttribute('aria-checked', b === sb); }); return; }
    if (t.closest('#mkRvGo') || t.closest('#mkRvDel')) {
      var del = !!t.closest('#mkRvDel'), s = del ? 0 : +document.getElementById('mkRvGo').getAttribute('data-s0');
      var RRS = RV_MODE === 'rrate', rid = RRS && CUR ? CUR.id : '';      // update 66
      if (del && !confirm('Delete your review of ' + (RRS ? CUR.name : D.name) + '?' + (RRS && RPH && RPH.ph ? ' Your photo is deleted too.' : ''))) return;
      if (!del && !s) { rvMsg('Tap a star first.', true); return; }
      var btns = RVM.querySelectorAll('.mk-btn'); Array.prototype.forEach.call(btns, function (b) { b.disabled = true; }); rvMsg(RRS && RPH && RPH.mode === 'new' && !del ? 'Uploading your photo and saving...' : 'Saving...');
      var tx = del ? '' : document.getElementById('mkRvTx').value;
      (RRS ? api('resortReviewSave', [SLUG, rid, GT, s, tx, del ? null : RPH.mode === 'new' ? { full: RPH.full, thumb: RPH.thumb } : RPH.mode === 'none' ? null : 'keep'])
        : api('mkReviewSave', [SLUG, GT, s, tx])).then(function (r) {
        if (!r.ok) { if (r.code === 'signin') { signinLost(r); return; } Array.prototype.forEach.call(btns, function (b) { b.disabled = false; }); rvMsg(r.message, true); return; }
        if (RRS) { RRM[rid] = r.mine; RR[rid] = r; if (r.mine && r.mine.ph && RPH && RPH.mode === 'new') { PICS[r.mine.ph[0]] = RPH.thumb; PICS[r.mine.ph[1]] = RPH.full; } if (CUR && CUR.id === rid) rrPaint(); }
        else { MINE = r.mine; RV = r; rvPaint(); }
        document.getElementById('mkRvB').innerHTML = '<div class="mk-rv-ok"><b>' + (del ? 'Your review was deleted.' : 'Thanks! Your review is posted.') + '</b>' + (del ? '' : '<br>You can edit or delete it any time from this page.') + '</div><button type="button" class="mk-btn ghost" data-rvdone>Done</button>';
      }, function (err) { Array.prototype.forEach.call(btns, function (b) { b.disabled = false; }); rvMsg('Could not save: ' + err.message, true); });
      return;
    }
    if (t.closest('#mkRpGo')) {
      var rr = RVM.querySelector('input[name=mkRr]:checked'), tx = document.getElementById('mkRpTx').value.trim(), go2 = document.getElementById('mkRpGo');
      if (!rr) { rvMsg('Choose what is wrong.', true); return; }
      if (rr.value === 'other' && tx.length < 10) { rvMsg('Please tell us what happened.', true); return; }
      go2.disabled = true; rvMsg('Sending...');
      api('mkReportSend', [SLUG, GT, rr.value, tx]).then(function (r) {
        if (!r.ok) { if (r.code === 'signin') { signinLost(r); return; } go2.disabled = false; rvMsg(r.message, true); return; }
        document.getElementById('mkRvB').innerHTML = '<div class="mk-rv-ok"><b>Report sent. Thank you.</b><br>The RD Booking team will look into it. The marketer is not told who sent it.</div><button type="button" class="mk-btn ghost" data-rvdone>Done</button>';
      }, function (err) { go2.disabled = false; rvMsg('Could not send: ' + err.message, true); });
      return;
    }
    if (t.closest('[data-rvdone]')) rvClose();
  }
  function rvStart(mode) {
    if (!GT || known(mode)) { rvOpen(mode); return; }
    var me0 = ME; ME = null; rvOpen(mode); ME = me0; rvMsg('Confirming your sign-in...');      // a sign-in from earlier in this tab: no need to tap Google again
    mineFor(mode, GT).then(function (r) { if (!r.ok) signOutG(); rvBody(''); }, function () { signOutG(); rvBody(''); });
  }
  gLoad();

  function notFound(msg) {
    root.innerHTML = '<div class="mk-main" style="text-align:center;padding-top:16vh"><div class="mk-empty"><b style="font-size:18px;color:var(--ink)">This page isn\'t available</b><p>' + esc(msg || 'The link may be mistyped, or the page was turned off.') + '</p><p><a href="/" style="color:var(--p)">RD Booking Management System</a></p></div></div>';
    document.title = 'Page not available';
  }
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) { notFound(); return; }
  /* 2026-12-12 (speed): the last copy of this page kept on this device shows at once (no loader); the fresh answer replaces
   * it when it differs. The ratings are asked for at the same time as the page. */
  var KEEP = 'rd_mkp_' + SLUG, KEEP_DAYS = 14;
  function kept() { try { var o = JSON.parse(localStorage.getItem(KEEP) || 'null'); return o && o.r && o.r.found && Date.now() - o.t < KEEP_DAYS * 86400000 ? o.r : null; } catch (e) { return null; } }
  function keep(r) { try { if (r && r.found) localStorage.setItem(KEEP, JSON.stringify({ t: Date.now(), r: r })); else localStorage.removeItem(KEEP); } catch (e) {} }
  function show(r, quiet) {
    D = r; CUR = null;
    root.innerHTML = header() + '<main class="mk-main"></main>' + foot();
    lazy(root.querySelector('.mk-top')); stick();
    if (window.ResizeObserver) new ResizeObserver(stick).observe(root.querySelector('.mk-top'));
    var md = document.querySelector('meta[name=description]');
    if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.appendChild(md); }
    md.content = (D.bio || ('Resorts promoted by ' + D.name)).slice(0, 160);
    var y = window.scrollY; route(quiet); if (quiet) window.scrollTo(0, y);
    if (RV) rvPaint();
  }
  function busyOpen() { return !!document.querySelector('.mk-lb:not([hidden]), .mk-sheet-bg:not([hidden]), .mk-rv-bg:not([hidden])') || !!(document.activeElement && document.activeElement.id === 'mkQ'); }
  // 2026-12-20 (speed): the page job writes this marketer's page data into /<name>/resorts (window.RD_MK_SEED {t, p, r}), so a
  // first visit draws at once too; the newer of that and the copy kept on this device is shown, and the fresh answer follows.
  function seed() { var o = window.RD_MK_SEED; return o && o.p === SLUG && o.r && o.r.found && Date.now() - o.t < KEEP_DAYS * 86400000 ? o : null; }
  function keptAt() { try { var o = JSON.parse(localStorage.getItem(KEEP) || 'null'); return o && o.t || 0; } catch (e) { return 0; } }
  var K = kept(), SD = seed(); if (SD && (!K || SD.t > keptAt())) K = SD.r;
  var RVP = api('getMarketerReviews', [SLUG]).catch(function () { return null; });
  if (K) { show(K, true); mark(K === (SD && SD.r) ? 'first-seed' : 'first-kept'); } else LD.show('Loading resorts...', 'Getting the photos ready');      // 2026-12-11
  rvLoad();      // update 56
  api('getMarketerPage', [SLUG]).then(function (r) {
    if (!r || !r.found) { if (r && r.busy && K) return; keep(null); LD.hide(); notFound(r && r.busy ? r.message : ''); return; }
    keep(r);
    if (K && JSON.stringify(K) === JSON.stringify(r)) { mark('fresh-same'); return; }
    if (K && busyOpen()) { D = r; return; }      // something is open: the next visit shows the fresh copy
    show(r, !!K); mark(K ? 'fresh-changed' : 'first');
    if (!CUR && !K) LD.until(root, 6);      // 2026-12-11: until the pictures on screen are in (an opened resort waits in route)
  }, function (e) { if (K) return; LD.hide(); notFound('The page could not load (' + e.message + '). Please refresh.'); });
})();
