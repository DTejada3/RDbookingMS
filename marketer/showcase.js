/* Resort Marketer showcase: rdbookingms.com/<marketer name>/resorts (Booking App update 51; logo tiles and all photos of an opened resort at once since 2026-12-11). Loaded by 404.html,
 * which sets window.RD_MK (the marketer name) and has #mk. Calls getMarketerPage and getMarketerPhotos; no sign-in. */
(function () {
  'use strict';
  var API = String(window.RD_API_URL || '').trim(), SLUG = String(window.RD_MK || ''), root = document.getElementById('mk');
  if (!root || !SLUG) return;
  var ICON = {
    call: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    msgr: '<svg viewBox="0 0 24 24"><path d="M3 20l1.3-3.9A8.5 8 0 1 1 7.7 19z"/><path d="M8 13l3-3 2 2 3-3"/></svg>',
    fb: '<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
  };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function dial(v) { v = String(v || '').trim(); return (v.charAt(0) === '+' ? '+' : '') + v.replace(/\D/g, ''); }
  function api(fn, args) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); })
      .then(function (o) { if (!o || !o.ok) throw new Error((o && o.error) || 'The server did not answer.'); return o.result; });
  }

  /* ---------- pictures: asked for 10 at a time, kept for the visit ---------- */
  var PICS = {}, WAIT = {}, QUEUE = [], busy = 0, tmr = null, TRIES = {};
  function want(id, cb) {
    if (!id) return;
    if (PICS[id]) { cb(PICS[id]); return; }
    (WAIT[id] = WAIT[id] || []).push(cb);
    if (QUEUE.indexOf(id) < 0 && WAIT[id].length === 1) QUEUE.push(id);
    if (!tmr) tmr = setTimeout(pump, 30);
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
          if (d) PICS[id] = d; var w = WAIT[id] || []; delete WAIT[id]; if (d) w.forEach(function (f) { f(d); });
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
    // carousel slides: the small copy shows at once, then the full copy (up to 2048 px) replaces it, so photos are sharp
    want(id, function (d) { if (!img.getAttribute('data-sharp')) img.src = d; img.classList.remove('mk-sk'); if (full) want(full, function (f) { img.src = f; img.setAttribute('data-sharp', '1'); }); });
  }
  function lazy(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), function (i) { if (IO) IO.observe(i); else fill(i); }); }
  // an opened resort: every photo is asked for at once (small copies first, in page order, then the sharp ones), so slides
  // off to the side are ready before they are swiped to. Pictures already here are kept for the visit (PICS).
  function eager(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), fill); }
  function imgTag(id, alt, cls, full) { return '<img class="mk-sk' + (cls ? ' ' + cls : '') + '" data-id="' + esc(id) + '"' + (full ? ' data-full="' + esc(full) + '"' : '') + ' alt="' + esc(alt || '') + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">'; }

  /* ---------- page ---------- */
  var D = null;
  root.innerHTML = '<div class="mk-top"><div class="mk-top-in"><div class="mk-av mk-sk"></div><div class="mk-who"><div class="mk-sk" style="height:18px;width:60%"></div></div></div></div>' +
    '<main class="mk-main"><div class="mk-grid">' + [1, 2, 3].map(function () { return '<div class="mk-sk" style="aspect-ratio:4/3"></div>'; }).join('') + '</div></main>';
  function contacts(c) {
    var h = '', nums = String(c.phone || '').split(/\s*(?:\/|,|;|\bor\b)\s*/i).filter(function (x) { return dial(x).replace('+', '').length >= 5; });
    if (c.fb) h += '<a class="pri" href="' + esc(c.fb) + '" target="_blank" rel="noopener">' + (/m\.me|messenger\.com/i.test(c.fb) ? ICON.msgr + 'Messenger' : ICON.fb + 'Facebook') + '</a>';
    if (nums.length) {
      h += '<a href="tel:' + esc(dial(nums[0])) + '" target="_top">' + ICON.call + 'Call</a>';
      h += '<a href="sms:' + esc(dial(nums[0])) + (/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent('Hi ' + D.name + ', I saw your resorts page and I would like to ask about a booking.') + '" target="_top">' + ICON.text + 'Text</a>';
    }
    if (c.email) h += '<a href="mailto:' + esc(c.email) + '?subject=' + encodeURIComponent('Resort booking inquiry') + '">' + ICON.mail + 'Email</a>';
    return h;
  }
  function header() {
    return '<header class="mk-top"><div class="mk-top-in">' +
      '<div class="mk-av">' + (D.photo ? imgTag(D.photo, D.name) : esc(initials(D.name))) + '</div>' +
      '<div class="mk-who"><span class="mk-tag">Resort Marketer</span><h1>' + esc(D.name) + '</h1>' + (D.bio ? '<p>' + esc(D.bio) + '</p>' : '') + '</div>' +
      '<nav class="mk-ct" aria-label="Contact ' + esc(D.name) + '">' + contacts(D.contacts || {}) + '</nav></div></header>';
  }
  function count(r) { var n = 0; (r.sec || []).forEach(function (s) { n += s.p.length; }); return n; }
  // first uploaded photo of the resort (the first section that has one)
  function firstPhoto(r) { var L = r.sec || []; for (var i = 0; i < L.length; i++) if (L[i].p && L[i].p[0]) return L[i].p[0][0]; return ''; }
  function gridHTML() {
    if (!D.resorts.length) return '<div class="mk-empty">No resorts are listed yet. Please check back soon.</div>';
    return '<h2 class="mk-h2">' + D.resorts.length + ' resort' + (D.resorts.length === 1 ? '' : 's') + '</h2><div class="mk-grid">' + D.resorts.map(function (r) {
      // the tile shows the resort's logo; with no logo, its first photo; with neither, its initials
      var cv = r.logo || firstPhoto(r), n = count(r);
      return '<button class="mk-card" type="button" data-r="' + esc(r.id) + '"><div class="mk-cover' + (r.logo ? ' is-logo' : '') + '">' +
        (cv ? imgTag(cv, '') : '<span class="mk-ini" aria-hidden="true">' + esc(initials(r.name)) + '</span>') + '</div>' +
        '<div class="mk-card-b"><b>' + esc(r.name) + '</b>' + (r.loc ? '<span>' + ICON.pin + ' ' + esc(r.loc) + '</span>' : '') + '<span>' + n + ' photo' + (n === 1 ? '' : 's') + '</span></div></button>';
    }).join('') + '</div>';
  }
  function resortHTML(r) {
    return '<button class="mk-back" type="button" data-back>&lsaquo; All resorts</button>' +
      '<div class="mk-rhead"><div class="mk-logo">' + (r.logo ? imgTag(r.logo, '') : esc(initials(r.name))) + '</div><div><h2>' + esc(r.name) + '</h2>' + (r.loc ? '<p>' + ICON.pin + ' ' + esc(r.loc) + '</p>' : '') + '</div></div>' +
      (r.desc ? '<div class="mk-desc">' + esc(r.desc) + '</div>' : '') +
      ((r.sec || []).length ? r.sec.map(function (s, si) {
        return '<section class="mk-sec"><h3>' + esc(s.n) + ' <small>' + s.p.length + ' photo' + (s.p.length === 1 ? '' : 's') + '</small></h3><div class="mk-car">' +
          '<div class="mk-track" data-s="' + si + '">' + s.p.map(function (p, pi) { return '<button class="mk-slide" type="button" data-s="' + si + '" data-i="' + pi + '" aria-label="' + esc(s.n) + ', photo ' + (pi + 1) + ' of ' + s.p.length + '">' + imgTag(p[0], '', '', p[1]) + '</button>'; }).join('') + '</div>' +
          (s.p.length > 1 ? '<button class="mk-arr l" type="button" data-arr="-1" aria-label="Previous">&lsaquo;</button><button class="mk-arr r" type="button" data-arr="1" aria-label="Next">&rsaquo;</button>' : '') +
          '</div>' + (s.p.length > 1 ? '<div class="mk-dots">' + s.p.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '') + '</section>';
      }).join('') : '<div class="mk-empty">Photos are coming soon.</div>');
  }
  function foot() { return '<div class="mk-foot">Page by ' + esc(D.name) + ' &middot; made with <a href="/">RD Booking Management System</a></div>'; }
  function route() {
    var id = decodeURIComponent((location.hash || '').replace(/^#/, '')), r = D.resorts.filter(function (x) { return x.id === id; })[0];
    var main = root.querySelector('.mk-main');
    main.innerHTML = r ? resortHTML(r) : gridHTML();
    document.title = (r ? r.name + ' - ' : '') + D.name + ' · Resorts';
    if (r) eager(main); else lazy(main);
    if (r) Array.prototype.forEach.call(main.querySelectorAll('.mk-track'), dots);
    window.scrollTo(0, 0);
    CUR = r || null;
  }
  function dots(tr) {
    var d = tr.parentNode.nextElementSibling, l = tr.parentNode.querySelector('.mk-arr.l'), r = tr.parentNode.querySelector('.mk-arr.r');
    function sync() {
      var w = tr.firstElementChild ? tr.firstElementChild.getBoundingClientRect().width + 10 : 1, i = Math.round(tr.scrollLeft / w);
      if (d && d.classList.contains('mk-dots')) Array.prototype.forEach.call(d.children, function (x, k) { x.className = k === i ? 'on' : ''; });
      if (l) l.hidden = tr.scrollLeft < 4;      // no arrow where there is nothing more to see
      if (r) r.hidden = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4;
    }
    tr.addEventListener('scroll', sync, { passive: true }); sync();
  }
  var CUR = null;
  root.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var c = t.closest('[data-r]'); if (c) { location.hash = encodeURIComponent(c.getAttribute('data-r')); return; }
    if (t.closest('[data-back]')) { if (history.length > 1 && location.hash) history.back(); else location.hash = ''; return; }
    var a = t.closest('[data-arr]');
    if (a) { var tr = a.parentNode.querySelector('.mk-track'), w = tr.firstElementChild.getBoundingClientRect().width + 10; tr.scrollBy({ left: w * Number(a.getAttribute('data-arr')), behavior: 'smooth' }); return; }
    var s = t.closest('.mk-slide'); if (s && CUR) lbOpen(CUR.sec[+s.getAttribute('data-s')], +s.getAttribute('data-i'));
  });
  window.addEventListener('hashchange', function () { if (D) { lbClose(); route(); } });

  /* ---------- full-screen photo with pinch-to-zoom ---------- */
  var LB = document.createElement('div'), SEC = null, IDX = 0, Z = { s: 1, x: 0, y: 0 };
  LB.className = 'mk-lb'; LB.hidden = true; LB.setAttribute('role', 'dialog'); LB.setAttribute('aria-modal', 'true'); LB.setAttribute('aria-label', 'Photo');
  LB.innerHTML = '<div class="mk-lb-top"><span id="mkLbN"></span><button type="button" id="mkLbX" aria-label="Close">&times;</button></div>' +
    '<div class="mk-lb-stage" id="mkLbS"><img id="mkLbI" alt=""><button class="mk-lb-nav l" type="button" id="mkLbP" aria-label="Previous photo">&lsaquo;</button><button class="mk-lb-nav r" type="button" id="mkLbNx" aria-label="Next photo">&rsaquo;</button></div>' +
    '<div class="mk-lb-cap">Pinch or double-tap to zoom</div>';
  document.body.appendChild(LB);
  var $ = function (id) { return document.getElementById(id); }, IMG = $('mkLbI'), STAGE = $('mkLbS');
  function apply() { IMG.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px) scale(' + Z.s + ')'; }
  function reset() { Z = { s: 1, x: 0, y: 0 }; IMG.style.transformOrigin = '50% 50%'; IMG.style.transform = ''; }
  function lbShow() {
    var p = SEC.p[IDX]; reset();
    $('mkLbN').textContent = SEC.n + ' · ' + (IDX + 1) + ' / ' + SEC.p.length;
    IMG.src = PICS[p[0]] || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    want(p[0], function (d) { if (SEC && SEC.p[IDX] === p && !PICS[p[1]]) IMG.src = d; });
    want(p[1], function (d) { if (SEC && SEC.p[IDX] === p) IMG.src = d; });
    var n = SEC.p[IDX + 1]; if (n) want(n[1], function () {});
    $('mkLbP').hidden = IDX === 0; $('mkLbNx').hidden = IDX >= SEC.p.length - 1;
  }
  function lbOpen(sec, i) { SEC = sec; IDX = i; LB.hidden = false; document.body.style.overflow = 'hidden'; lbShow(); $('mkLbX').focus(); }
  function lbClose() { if (LB.hidden) return; LB.hidden = true; document.body.style.overflow = ''; SEC = null; }
  function go(d) { if (!SEC) return; var j = IDX + d; if (j < 0 || j >= SEC.p.length) return; IDX = j; lbShow(); }
  $('mkLbX').onclick = lbClose; $('mkLbP').onclick = function () { go(-1); }; $('mkLbNx').onclick = function () { go(1); };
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
      start = { x: e.clientX, y: e.clientY, zx: Z.x, zy: Z.y, t: Date.now() };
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
      else { IMG.style.transform = 'translate(' + (e.clientX - start.x) + 'px,' + Math.max(0, e.clientY - start.y) * .6 + 'px)'; }
    }
  });
  function up(e) {
    if (!PT[e.pointerId]) return;
    var was = start; delete PT[e.pointerId];
    if (pts().length === 0 && was && was.x !== undefined && Z.s === 1) {
      var dx = e.clientX - was.x, dy = e.clientY - was.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      else if (dy > 110 && Math.abs(dy) > Math.abs(dx)) lbClose();
      else reset();
    }
    if (pts().length === 1) { var q = pts()[0]; start = { x: q.x, y: q.y, zx: Z.x, zy: Z.y }; } else if (!pts().length) start = null;
  }
  STAGE.addEventListener('pointerup', up); STAGE.addEventListener('pointercancel', up);
  STAGE.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Z.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });

  /* ---------- start ---------- */
  function notFound(msg) {
    root.innerHTML = '<div class="mk-main" style="text-align:center;padding-top:16vh"><div class="mk-empty"><b style="font-size:18px;color:var(--ink)">This page isn\'t available</b><p>' + esc(msg || 'The link may be mistyped, or the page was turned off.') + '</p><p><a href="/" style="color:var(--p)">RD Booking Management System</a></p></div></div>';
    document.title = 'Page not available';
  }
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) { notFound(); return; }
  api('getMarketerPage', [SLUG]).then(function (r) {
    if (!r || !r.found) { notFound(r && r.busy ? r.message : ''); return; }
    D = r;
    root.innerHTML = header() + '<main class="mk-main"></main>' + foot();
    lazy(root.querySelector('.mk-top'));
    var md = document.querySelector('meta[name=description]');
    if (!md) { md = document.createElement('meta'); md.name = 'description'; document.head.appendChild(md); }
    md.content = (D.bio || ('Resorts promoted by ' + D.name)).slice(0, 160);
    route();
  }, function (e) { notFound('The page could not load (' + e.message + '). Please refresh.'); });
})();
