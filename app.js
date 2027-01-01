  /* ===== 2026-12-12 sweep: multi-select filters (MSF) and switches (SWX), shared by the Booking App page and the Admin page =====
   * MSF: a filter <select> stays in the page as the list of choices (hidden). MSF.make(id) draws pill chips (short lists)
   * or a button that opens a chip panel (long lists). Nothing chosen = everything ("All"); several = any of them.
   * A change fires 'change' on the select, so the old listeners run; the select's own value is the one choice or ''.
   * SWX: every tick box looks and reads as a switch (role switch, aria-checked kept in step, also when code sets .checked). */
  window.MSF = (function () {
    var REG = {}, INLINE_MAX = 6;
    function $e(id) { return typeof id === 'string' ? document.getElementById(id) : id; }
    function h(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function opts(s) { return [].filter.call(s.options, function (o) { return o.value !== ''; }).map(function (o) { return { v: o.value, t: o.textContent }; }); }
    function allTxt(m) { if (m.cfg.all) return m.cfg.all; var o = [].filter.call(m.s.options, function (x) { return x.value === ''; })[0]; return o ? o.textContent : 'All'; }
    function label(m) {
      if (m.cfg.label) return m.cfg.label;
      var l = m.s.id && document.querySelector('label[for="' + m.s.id + '"]'); if (l) return l.textContent.trim();
      var p = m.s.previousElementSibling; if (p && p.tagName === 'LABEL') return p.textContent.trim();
      return m.s.getAttribute('aria-label') || 'Filter';
    }
    function inline(m) { if (m.cfg.check) return false; var n = opts(m.s).length; return m.cfg.inline === true || (m.cfg.inline !== false && n <= (m.cfg.max || INLINE_MAX)); }
    function chip(m, o, on) {
      var n = m.n[o.v];
      return '<button type="button" class="msf-c' + (on ? ' on' : '') + '" data-msv="' + h(o.v) + '" aria-pressed="' + on + '">' +
        '<span class="msf-ck" aria-hidden="true"></span>' + h(o.t) + (n != null ? '<i>' + h(n) + '</i>' : '') + '</button>';
    }
    function chips(m) {
      var list = opts(m.s);
      return '<button type="button" class="msf-c msf-all' + (m.on.length ? '' : ' on') + '" data-msv="" aria-pressed="' + !m.on.length + '">' + h(allTxt(m)) + '</button>' +
        list.map(function (o) { return chip(m, o, m.on.indexOf(o.v) >= 0); }).join('') +
        (m.on.length ? '<button type="button" class="msf-x" data-msclr="1">Clear<b>' + m.on.length + '</b></button>' : '');
    }
    function checks(m) {      // update 92: checkbox rows (cfg.check)
      var list = opts(m.s);
      return '<button type="button" class="msf-o msf-oall" role="menuitemcheckbox" aria-checked="' + !m.on.length + '" data-msv=""><span class="msf-bx" aria-hidden="true"></span><span class="msf-ot">' + h(allTxt(m)) + '</span></button>' +
        list.map(function (o) { var on = m.on.indexOf(o.v) >= 0, n = m.n[o.v];
          return '<button type="button" class="msf-o" role="menuitemcheckbox" aria-checked="' + on + '" data-msv="' + h(o.v) + '"><span class="msf-bx" aria-hidden="true"></span><span class="msf-ot">' + h(o.t) + '</span>' + (n != null ? '<i>' + h(n) + '</i>' : '') + '</button>';
        }).join('');
    }
    function btnText(m) {
      if (!m.on.length) return allTxt(m);
      if (m.on.length === 1) { var o = opts(m.s).filter(function (x) { return x.v === m.on[0]; })[0]; return o ? o.t : m.on[0]; }
      return m.on.length + ' selected';
    }
    function paint(m) {
      var foc = document.activeElement && m.w.contains(document.activeElement) ? document.activeElement.getAttribute('data-msv') : null;
      var lab = h(label(m));
      if (inline(m)) {
        m.w.className = 'msf msf-in' + (m.cfg.cls ? ' ' + m.cfg.cls : '');
        m.w.innerHTML = '<div class="msf-row" role="group" aria-label="' + lab + ' (choose one or more)">' + chips(m) + '</div>';
      } else {
        m.w.className = 'msf msf-dd' + (m.cfg.check ? ' msf-chk' : '') + (m.open ? ' open' : '') + (m.cfg.cls ? ' ' + m.cfg.cls : '');
        if (m.cfg.check) {      // update 92: one button (label + choice), a checkbox list, Clear and Done
          m.w.innerHTML = '<button type="button" class="msf-btn' + (m.on.length ? ' on' : '') + '" aria-haspopup="true" aria-expanded="' + m.open + '" data-msbtn="1" aria-label="' + lab + ': ' + h(btnText(m)) + '">' +
            '<span class="msf-tx">' + (m.cfg.lab ? '<span class="msf-l">' + lab + '</span>' : '') + '<span class="msf-v">' + h(btnText(m)) + '</span></span>' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
            '<div class="msf-pop"' + (m.open ? '' : ' hidden') + ' role="group" aria-label="' + lab + ' (choose one or more)"><div class="msf-ol">' + checks(m) + '</div>' +
            '<div class="msf-ft"><button type="button" class="msf-x" data-msclr="1">Clear</button><button type="button" class="msf-done" data-msdone="1">Done</button></div></div>';
          if (m.open) place(m);
        } else
        m.w.innerHTML = '<button type="button" class="msf-btn' + (m.on.length ? ' on' : '') + '" aria-haspopup="true" aria-expanded="' + m.open + '" data-msbtn="1">' +
          '<span class="msf-v">' + h(btnText(m)) + '</span>' + (m.on.length ? '<b class="msf-n" aria-label="' + m.on.length + ' chosen">' + m.on.length + '</b>' : '') +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
          '<div class="msf-pop"' + (m.open ? '' : ' hidden') + ' role="group" aria-label="' + lab + ' (choose one or more)"><div class="msf-row">' + chips(m) + '</div>' +
          '<div class="msf-ft"><button type="button" class="msf-x" data-msclr="1">All / Clear</button><button type="button" class="msf-done" data-msdone="1">Done</button></div></div>';
        if (m.open && !m.cfg.check) place(m);
      }
      if (foc !== null) { var b = m.w.querySelector('[data-msv="' + foc.replace(/["\\]/g, '\\$&') + '"]'); if (b) b.focus(); }
      bars();
    }
    function place(m) {
      var p = m.w.querySelector('.msf-pop'); if (!p) return;
      if (m.cfg.check) {      // update 92: fixed to the screen, so a pop-up or a scrolling panel never cuts it off
        var br = m.w.querySelector('[data-msbtn]').getBoundingClientRect(), vw0 = document.documentElement.clientWidth, vh = window.innerHeight;
        p.style.position = 'fixed'; p.style.right = 'auto'; p.style.minWidth = Math.max(220, Math.round(br.width)) + 'px';
        var below = vh - br.bottom - 12, above = br.top - 12, up = below < 220 && above > below;
        p.style.maxHeight = Math.max(160, Math.min(420, up ? above - 6 : below - 6)) + 'px';
        p.style.left = '0px'; var pw = p.getBoundingClientRect().width;
        var wl = Math.max(8, Math.min(br.left, vw0 - 8 - pw)), wt = up ? Math.max(8, br.top - 6 - p.getBoundingClientRect().height) : br.bottom + 6;
        p.style.left = wl + 'px'; p.style.top = wt + 'px';
        var pr = p.getBoundingClientRect();      // a moved or animated parent (the pop-up window) shifts fixed boxes: correct by what really happened
        if (Math.abs(pr.left - wl) > 1 || Math.abs(pr.top - wt) > 1) { p.style.left = (2 * wl - pr.left) + 'px'; p.style.top = (2 * wt - pr.top) + 'px'; }
        return;
      }
      p.style.left = '0px'; p.style.right = 'auto';
      var r = p.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      if (r.right > vw - 8) p.style.left = Math.min(0, vw - 8 - r.right) + 'px';
    }
    function prune(m) { var ok = opts(m.s).map(function (o) { return o.v; }); m.on = m.on.filter(function (v) { return ok.indexOf(v) >= 0; }); }
    function sync(m, quiet) {
      var s = m.s, want = m.on.length === 1 ? m.on[0] : '';
      m.busy = true; try { s.value = want; if (s.value !== want && !m.on.length) s.selectedIndex = -1; } catch (e) {} m.busy = false;
      if (m.cfg.key) { try { localStorage.setItem(m.cfg.key, JSON.stringify(m.on)); } catch (e2) {} }
      paint(m);
      if (!quiet) { try { s.dispatchEvent(new Event('change', { bubbles: true })); } catch (e3) { var ev = document.createEvent('Event'); ev.initEvent('change', true, true); s.dispatchEvent(ev); } }
    }
    function closeAll(except) { Object.keys(REG).forEach(function (k) { var m = REG[k]; if (m !== except && m.open) { m.open = false; paint(m); } }); }
    function make(id, cfg) {
      var s = $e(id); if (!s) return null; if (s._ms) return s._ms;
      cfg = cfg || {};
      var m = { s: s, on: [], cfg: cfg, n: {}, open: false };
      s._ms = m; REG[s.id] = m;
      if (cfg.key) { try { var k = JSON.parse(localStorage.getItem(cfg.key) || 'null'); if (Array.isArray(k)) m.on = k.map(String); } catch (e) {} }
      if (!m.on.length && cfg.init) m.on = cfg.init.slice();
      if (!m.on.length && s.value && !cfg.noValue) m.on = [s.value];
      s.hidden = true; s.classList.add('msf-src'); s.setAttribute('aria-hidden', 'true'); s.tabIndex = -1;
      var w = document.createElement('div'); w.setAttribute('data-ms', s.id); m.w = w;
      s.parentNode.insertBefore(w, s.nextSibling);
      var lab = s.id && document.querySelector('label[for="' + s.id + '"]'); if (lab) lab.removeAttribute('for');
      prune(m); paint(m);
      try { new MutationObserver(function () { if (m.busy) return; var before = m.on.join('\n'); prune(m); paint(m); if (m.on.join('\n') !== before) sync(m, true); }).observe(s, { childList: true, subtree: true, characterData: true }); } catch (e4) {}
      w.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('button') : null; if (!t || !w.contains(t)) return;
        e.preventDefault(); e.stopPropagation();
        if (t.hasAttribute('data-msbtn')) { var o = !m.open; closeAll(m); m.open = o; paint(m); if (o) { var f = w.querySelector('.msf-pop .msf-c, .msf-pop .msf-o'); if (f && !(m.cfg.check && matchMedia('(pointer: coarse)').matches)) f.focus(); } return; }
        if (t.hasAttribute('data-msdone')) { m.open = false; paint(m); var b = w.querySelector('[data-msbtn]'); if (b) b.focus(); return; }
        if (t.hasAttribute('data-msclr')) { m.on = []; sync(m); return; }
        if (!t.hasAttribute('data-msv')) return;
        var v = t.getAttribute('data-msv');
        if (v === '') m.on = [];
        else if (m.on.indexOf(v) >= 0) m.on = m.on.filter(function (x) { return x !== v; });
        else { if (m.cfg.single) m.on = []; m.on.push(v); }
        sync(m);
      });
      w.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && m.open) { e.stopPropagation(); m.open = false; paint(m); var b = w.querySelector('[data-msbtn]'); if (b) b.focus(); }
      });
      return m;
    }
    document.addEventListener('pointerdown', function (e) { Object.keys(REG).forEach(function (k) { var m = REG[k]; if (m.open && !m.w.contains(e.target)) { m.open = false; paint(m); } }); }, true);
    window.addEventListener('resize', function () { Object.keys(REG).forEach(function (k) { if (REG[k].open) place(REG[k]); }); });
    document.addEventListener('scroll', function (e) { Object.keys(REG).forEach(function (k) { var m = REG[k]; if (m.open && m.cfg.check && !(e.target.closest && e.target.closest('.msf-pop'))) place(m); }); }, true);      // update 92
    function get(id) { var s = $e(id); return s && s._ms; }
    function vals(id) { var m = get(id); if (m) return m.on.slice(); var s = $e(id); return s && s.value ? [s.value] : []; }
    function has(id, v) { var a = vals(id); return !a.length || a.indexOf(String(v)) >= 0; }
    function set(id, arr, quiet) { var m = get(id); if (!m) { var s = $e(id); if (s) s.value = (arr && arr[0]) || ''; return; } m.on = (arr || []).map(String); prune(m); sync(m, quiet); }
    function counts(id, map) { var m = get(id); if (!m) return; var a = JSON.stringify(m.n), b = JSON.stringify(map || {}); if (a === b) return; m.n = map || {}; paint(m); }
    /* MSF.bar(box, onClear): a "Clear filters (N)" button for every filter inside box; onClear runs after a clear. */
    var BARS = [];
    function bar(box, onClear) {
      box = $e(box); if (!box || box._msb) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'msf-reset'; b.hidden = true;
      var t = document.createElement('div'); t.className = 'msf-tags'; t.hidden = true;      // update 92: one tag per choice, tap to remove
      box.appendChild(b); box.appendChild(t); box._msb = { b: b, t: t, f: onClear }; BARS.push(box);
      t.addEventListener('click', function (e) {
        var x = e.target.closest ? e.target.closest('[data-mst]') : null; if (!x) return;
        var m = get(x.getAttribute('data-mst')), v = x.getAttribute('data-msv'); if (!m) return;
        m.on = m.on.filter(function (y) { return y !== v; }); sync(m);
        if (onClear && !m.on.length) { var any = [].some.call(box.querySelectorAll('select.msf-src'), function (s) { return s._ms && s._ms.on.length; }); if (!any) onClear(); }
      });
      b.addEventListener('click', function () {
        [].forEach.call(box.querySelectorAll('select.msf-src'), function (s) { if (s._ms && s._ms.on.length) { s._ms.on = []; sync(s._ms, true); } });
        bars(); if (onClear) onClear();
        [].forEach.call(box.querySelectorAll('select.msf-src'), function (s) { try { s.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} });
      });
      bars();
    }
    function bars() {
      BARS.forEach(function (box) {
        var n = 0, k = 0; [].forEach.call(box.querySelectorAll('select.msf-src'), function (s) { if (s._ms && s._ms.on.length) { n += s._ms.on.length; k++; } });
        var b = box._msb.b; b.hidden = k < 1; b.innerHTML = 'Clear filters <b>' + n + '</b>';
        var tg = '', t = box._msb.t;
        [].forEach.call(box.querySelectorAll('select.msf-src'), function (s) { var m = s._ms; if (!m || !m.cfg.check) return;
          var all = opts(s); m.on.forEach(function (v) { var o = all.filter(function (x) { return x.v === v; })[0], txt = o ? o.t : v;
            tg += '<button type="button" class="msf-tag" data-mst="' + h(s.id) + '" data-msv="' + h(v) + '" aria-label="Remove ' + h(label(m)) + ': ' + h(txt) + '">' + h(txt) + '<span aria-hidden="true">&times;</span></button>'; }); });
        if (t) { t.innerHTML = tg; t.hidden = !tg; }
        b.setAttribute('aria-label', 'Clear filters (' + n + ' chosen)');
      });
    }
    return { make: make, vals: vals, has: has, set: set, counts: counts, bar: bar, get: get, close: function () { closeAll(null); } };
  })();
  window.SWX = (function () {
    var D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked');
    function aria(el) { el.setAttribute('aria-checked', D.get.call(el) ? 'true' : 'false'); }
    function one(el, cls) {
      if (el._swx) { aria(el); return; }
      el._swx = 1; el.setAttribute('role', 'switch'); if (cls) el.classList.add(cls); aria(el);
      try { Object.defineProperty(el, 'checked', { configurable: true, get: function () { return D.get.call(this); }, set: function (v) { D.set.call(this, v); aria(this); } }); } catch (e) {}
    }
    function turn(root, cls, skip) {
      [].forEach.call((root || document).querySelectorAll('input[type=checkbox]'), function (el) { one(el, skip && el.matches(skip) ? '' : cls); });
    }
    function watch(cls, skip) {
      turn(document, cls, skip);
      document.addEventListener('change', function (e) { var t = e.target; if (t && t.type === 'checkbox') aria(t); }, true);
      try { new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; if (n.matches && n.matches('input[type=checkbox]')) one(n, skip && n.matches(skip) ? '' : cls); else if (n.querySelector && n.querySelector('input[type=checkbox]')) turn(n, cls, skip); }); }); })
        .observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    }
    return { watch: watch, turn: turn };
  })();

  // Pictures that belong to the two SAMPLE resorts. They are only used when a resort with exactly that name
  // has no logo / background uploaded in Admin Settings. Other resorts upload their own pictures there.
  var BUILTIN_LOGOS = {'Ponfecarlo Lodging': '/img/sample-d8d9e305ba.jpg', 'Pansol Playhouse': '/img/sample-cc4bb151e2.jpg'};
  var BUILTIN_BG = {'Ponfecarlo Lodging': '/img/sample-e632f6d731.jpg'};
  var DEFAULT_RESORT = '';

  var FIELDS = ['invoiceNo','dpDate','bookingDate','name','contact','address','bookingFee',
                'downPayment','balance','mode','checkIn','checkOut','pax','additionalFees','feesDetail','marketer','notes','roomsIncluded','extraField1','extraField2','extraField3'];
  var CUSTOM_FIELD_KEYS = ['roomsIncluded','extraField1','extraField2','extraField3'];
  var CUSTOM_FIELD_LABELS = {roomsIncluded:'Rooms included',extraField1:'Extra field 1',extraField2:'Extra field 2',extraField3:'Extra field 3'};
  var $ = function(id){ return document.getElementById(id); };

  /* ---------- loading block: nothing on the screen can be used while data loads or saves ---------- */
  var busyCalls = {}, busyN = 0, busySeq = 0;
  var BUSY_MSG = { getBooking: 'Loading booking...', getExpenses: 'Loading expenses...', getExpensePhotos: 'Loading photos...', getSessionBootstrap: 'Loading your settings...',
    getCalendarBookings: 'Loading calendar...', getReportData: 'Loading report...', getAdminData: 'Loading settings...', getClosedBookings: 'Loading bookings...',
    verifyPin: 'Signing in...', bioLogin: 'Signing in...' };       // update 59
  function busyMsg(name) {
    if (BUSY_MSG[name]) return BUSY_MSG[name];
    if (/^(get|check)/.test(name)) return 'Loading data...';
    if (/^(verify|admin)/.test(name)) return 'Checking...';
    return 'Saving, please wait...';
  }
  function busyStart(name) {
    var id = ++busySeq;
    busyCalls[id] = setTimeout(function(){ busyDone(id); }, 120000);      // safety: never leave the screen blocked for good
    busyN++;
    $('loadTxt').textContent = busyMsg(name);
    ldPaint_();
    return id;
  }
  function busyDone(id) {
    if (!(id in busyCalls)) return;
    clearTimeout(busyCalls[id]); delete busyCalls[id]; busyN--;
    if (busyN <= 0) busyN = 0;
    ldPaint_();
  }
  /* Update 59: start-up, sign-in and loading the settings hold the loader too (full screen, opaque, with the business
   * name and Step 1-3 of 3), so nothing can be tapped until they finish. ldHold_(key, text, step, boot) / ldFree_(key). */
  var LD_HOLDS = {}, ldSeq = 0;
  function bizSave_(n) { try { if (n && LKEY) localStorage.setItem('rd_biz', JSON.stringify({ k: LKEY, n: String(n).slice(0, 80) })); } catch (e) {} }
  function bizName_() {
    if (CFG_READY && CFG.settings && CFG.settings.businessName && CFG.settings.businessName !== 'Resort Booking System') return CFG.settings.businessName;
    try { var b = JSON.parse(localStorage.getItem('rd_biz') || 'null'); if (b && b.k === LKEY && b.n) return b.n; } catch (e) {}
    try { var r = JSON.parse(localStorage.getItem('rd_bio') || 'null'); if (r && r.k === LKEY && r.n && r.n !== 'RD Booking') return r.n; } catch (e) {}
    return 'RD Booking';
  }
  function ldTop_() { var top = null; for (var k in LD_HOLDS) if (!top || LD_HOLDS[k].at > top.at) top = LD_HOLDS[k]; return top; }
  function ldHold_(key, text, step, boot) {
    if (LD_HOLDS[key]) clearTimeout(LD_HOLDS[key].t);
    LD_HOLDS[key] = { text: text, step: step || 0, boot: !!(step || boot), at: ++ldSeq, t: setTimeout(function () { ldFree_(key); }, 90000) };   // never blocked for good
    ldPaint_();
  }
  function ldFree_(key) { if (!LD_HOLDS[key]) return; clearTimeout(LD_HOLDS[key].t); delete LD_HOLDS[key]; ldPaint_(); }
  function ldPaint_() {
    var top = ldTop_(), lb = $('loadBlock'), st = top ? top.step : 0;
    if (top) $('loadTxt').textContent = top.text;
    lb.classList.toggle('boot', !!(top && top.boot));
    $('loadBiz').textContent = top && top.boot ? bizName_() : '';
    $('loadStep').textContent = st ? 'Step ' + st + ' of 3' : '';
    $('loadBar').style.width = st ? Math.round(st / 3 * 100) + '%' : '0';
    $('loadBar').parentNode.style.display = st ? '' : 'none';
    lb.classList.toggle('on', !!top || busyN > 0);
  }
  // the puzzle loader (update 42; Classic too since update 43)
  var PZ_HTML = (function(){ var s = document.querySelector('#loadBlock .pz'); return (s ? s.outerHTML : '') + '<span class="pz-alt">&#8987;</span>'; })();
  // keys are ignored too while the block is up (the mouse and touch are stopped by the overlay itself)
  document.addEventListener('keydown', function(e){ if (busyN > 0 || ldTop_() || DLO.on()) { e.preventDefault(); e.stopPropagation(); } }, true);
  // Same chain as google.script.run: RUN.withSuccessHandler(f).withFailureHandler(g).serverFunction(args)
  function makeRun(h) {
    return new Proxy({}, { get: function(_, name) {
      if (typeof name !== 'string') return undefined;
      if (name === 'withSuccessHandler') return function(fn){ return makeRun({ok: fn, fail: h.fail}); };
      if (name === 'withFailureHandler') return function(fn){ return makeRun({ok: h.ok, fail: fn}); };
      return function() {
        if (TOKEN === 'offline' && arguments[0] === 'offline') {      // update 78: signed in offline; nothing is sent with this stand-in
          var ne = new Error('Offline: this needs a strong internet connection.'); ne.name = 'NetworkError';
          setTimeout(function(){ if (h.fail) h.fail(ne); }, 0); return;
        }
        var initiatingToken = TOKEN, sessionScoped = !!initiatingToken && arguments[0] === initiatingToken;
        var id = ['checkInvoice', 'getNextInvoiceNo', 'getPublicCalendar', 'getImages', 'getProofImage', 'checkPageName'].indexOf(name) < 0 && !(name === 'getCalendarBookings' && calDocked_) ? busyStart(name) : null, r = google.script.run
          .withSuccessHandler(function(v){ busyDone(id); if (typeof OFF !== 'undefined') OFF.up(); if (sessionScoped && TOKEN !== initiatingToken) return; if (h.ok) h.ok(v); })
          .withFailureHandler(function(e){ busyDone(id); if (typeof OFF !== 'undefined' && OFF.isNet(e)) OFF.down(e); if (sessionScoped && TOKEN !== initiatingToken) return; if (h.fail) h.fail(e); else if (window.console) console.error(e); });
        return r[name].apply(r, arguments);
      };
    }});
  }
  var RUN = makeRun({});
  var saving = false;
  var savedInvoice = '';   // invoice saved in this session (re-saving it updates the same row)

  /* ---------- resorts: everything comes from the settings saved in Admin Settings ---------- */
  var CFG = {settings: {businessName: 'Resort Booking System', currency: '₱', invoicePrefix: 'INV#', agentEnabled: true, agentOptions: [20, 15, 10], agentDefault: 20}, resorts: []};
  var RESORTS = {};          // resort name -> its settings
  var CUR = '₱';        // currency symbol
  /* ---------- update 99: booking access per resort ----------
   * The provider can switch one resort off. The server (Code 87) sends resLocks {resort: {t: badge, w: note}} with the
   * settings, the Dashboard and every refresh, and refuses writes for it. Here it is only shown: that resort is read-only. */
  var LOCKS = {};
  var LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function lockOf_(n) { return Object.prototype.hasOwnProperty.call(LOCKS, n) ? LOCKS[n] : null; }
  function lockBadge_(n) { var l = lockOf_(n); return l ? ' <span class="rl-b">' + LOCK_SVG + esc(l.t) + '</span>' : ''; }
  function lockTxt_(n) { var l = lockOf_(n); return (l.w ? l.w.replace(/[.\s]+$/, '') + '. ' : '') + 'Bookings for ' + n + ' are read-only. Your data is safe' + ((CFG.resorts || []).length > 1 ? ', and your other resorts work as usual' : '') + '. Contact your provider to restore access.'; }
  function lockFill_(box, n, lead) { var l = n ? lockOf_(n) : null; if (!box) return; box.hidden = !l; box.innerHTML = l ? LOCK_SVG + '<div><b>' + esc(l.t) + '</b>' + (lead || '') + esc(lockTxt_(n)) + '</div>' : ''; }
  function lockStop_(n) { var l = lockOf_(n); if (l) notify(n + ': ' + l.t + '. ' + lockTxt_(n), 'err'); return !!l; }
  function lockInert_(el, on) { el.classList.toggle('rl-in', on); if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }
  function locksSet_(o) {      // undefined = an older server: nothing changes
    if (!o || typeof o !== 'object' || JSON.stringify(o) === JSON.stringify(LOCKS)) return;
    LOCKS = o; if (CFG) CFG.resLocks = o;
    if (CFG_READY) locksPaint_();
  }
  function locksPaint_() {
    var all = CFG.resorts.map(function(r){ return r.name; }), act = CFG.resorts.filter(function(r){ return r.active; }).map(function(r){ return r.name; });
    if (!act.length) act = all;
    fillSelect('resort', act, false); fillSelect('qdResort', act, false); fillSelect('calResort', all, false); fillSelect('admResort', all, false);
    syncSaveLock_(); calPubSync_(); if (calModel && calModel.multi) $('calMvChips').innerHTML = MV.chipsHtml(calModel);
    renderBanner();
    if ($('modalBg').style.display === 'flex') renderUpcoming();
    if (CLOSED.length && $('clList').innerHTML) renderClosed();
    if ($('alBg').style.display === 'flex') renderAlerts();
    renderResortList(); ADMS.lock(); OFF.unlock();
  }
  var formLocked_ = false;
  function lockForm_() {      // the booking form of a switched-off resort: shown, not editable (the resort can still be changed)
    var n = $('resort').value, on = !!lockOf_(n), box = $('resLockBox');
    lockFill_(box, n);
    if (!on && !formLocked_) return on;
    formLocked_ = on;
    for (var el = box.nextElementSibling; el; el = el.nextElementSibling) if (!el.classList.contains('btns') && el.id !== 'status') lockInert_(el, on);
    ['btnDownload', 'btnSaveChanges'].forEach(function(id){
      var b = $(id), was = b.getAttribute('data-rl-t');
      if (on && was === null) { b.setAttribute('data-rl-t', b.innerHTML); b.textContent = 'Booking is locked'; }
      else if (!on && was !== null) { b.innerHTML = was; b.removeAttribute('data-rl-t'); }
    });
    return on;
  }
  function lockCal_() {
    var box = $('calLock'), g = $('calGrid'); if (!box || !g) return;
    if (MV.live()) {
      var ns = Object.keys(LOCKS).filter(function(n){ return RESORTS[n]; }); g.classList.remove('rl-dim'); box.hidden = !ns.length;
      box.innerHTML = ns.length ? LOCK_SVG + '<div><b>Booking access is off</b>' + ns.map(function(n){ return esc(n) + ': ' + esc(LOCKS[n].t); }).join('<br>') + '<br>These bookings are read-only. Your other resorts work as usual.</div>' : '';
      return;
    }
    var v = $('calResort').value; lockFill_(box, v); g.classList.toggle('rl-dim', !!lockOf_(v));
  }
  var CFG_READY = false;

  function esc(t){ var d = document.createElement('div'); d.textContent = (t === null || t === undefined) ? '' : String(t); return d.innerHTML; }
  function linesOf(t) { return String(t || '').split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean); }
  function taggedText(value) {
    var settings = CFG.settings, words = (settings.taggedWords || '').split(/\r?\n/)
      .map(function(w){ return w.trim(); }).filter(Boolean).sort(function(a,b){ return b.length - a.length; });
    if (!words.length) return esc(value);
    var literals = words.map(function(w){ return w.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&'); });
    // update 95: no "look-behind" here, iPhones before iOS 16.4 refuse it and the app would not open; the letter before is checked below
    var pattern = new RegExp('(?:' + literals.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu');
    var color = /^#[a-f0-9]{6}$/i.test(settings.tagColor) ? settings.tagColor : '#ff0000';
    var end = 0, html = '', hit;
    while ((hit = pattern.exec(value))) {
      if (/[\p{L}\p{N}_]$/u.test(value.slice(Math.max(0, hit.index - 2), hit.index))) {      // inside a longer word: look again from the next character
        pattern.lastIndex = hit.index + (value.codePointAt(hit.index) > 0xffff ? 2 : 1); continue;
      }
      html += esc(value.slice(end, hit.index)) + '<strong style="color:' + color + '">' + esc(hit[0]) + '</strong>';
      end = pattern.lastIndex;
    }
    return html + esc(value.slice(end));
  }
  function lis(arr) { return arr.map(function(t){ return '<li>' + taggedText(t) + '</li>'; }).join(''); }
  /* Receipt bullets for Terms and Conditions and Notes (Admin Settings > resort): on/off + Disc, Checkmark, Arrow, Dash or Numbered. */
  var BULLET_STYLES = [['disc','\u2022  Disc'],['check','\u2713  Checkmark'],['arrow','\u25B8  Arrow'],['dash','\u2013  Dash'],['num','1.  Numbered']];
  function bulletOf(cfg, part) {
    var b = cfg && cfg.bullets && cfg.bullets[part] || {}, ok = BULLET_STYLES.some(function(x){ return x[0] === b.style; });
    return b.on === false ? 'off' : (ok ? b.style : 'disc');
  }
  function listAttr(cfg, part) { return ' class="tb" data-b="' + bulletOf(cfg, part) + '"'; }

  // ----- colors -----
  function rgbOf(h) { h = String(h || '#000000').replace('#', ''); return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0]; }
  function mixHex(h, t) {          // mix a color with white: t=0 is the color, t=1 is white
    var c = rgbOf(h), o = c.map(function(v){ return Math.round(v + (255 - v) * t); });
    return 'rgb(' + o.join(',') + ')';
  }
  function rgba(h, a) { var c = rgbOf(h); return 'rgba(' + c.join(',') + ',' + a + ')'; }
  function toHex(c) { return '#' + c.map(function(v){ return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join(''); }
  function midHex(a, b) { var x = rgbOf(a), y = rgbOf(b); return toHex([0, 1, 2].map(function(i){ return Math.round((x[i] + y[i]) / 2); })); }
  function tintA(h, t, a) {      // the color mixed with white, with some transparency
    var c = rgbOf(h), o = c.map(function(v){ return Math.round(v + (255 - v) * t); });
    return 'rgba(' + o.join(',') + ',' + a + ')';
  }

  // ----- logo (uploaded picture, built-in picture for the sample resorts, or a simple badge) -----
  function logoSrcOf(cfg) { return cfg.logo || (CFG.settings.sampleMode ? BUILTIN_LOGOS[cfg.name] : '') || ''; }
  function bgSrcOf(cfg) { return cfg.bg || (CFG.settings.sampleMode ? BUILTIN_BG[cfg.name] : '') || ''; }
  function logoHTML(cfg) {
    var src = logoSrcOf(cfg);
    if (src) return '<img src="' + src + '" alt="' + esc((cfg.name || 'Resort') + ' logo') + '">';
    var words = String(cfg.name || '?').trim().split(/\s+/), ini = ((words[0] || '?').charAt(0) + (words.length > 1 ? words[1].charAt(0) : '')).toUpperCase();
    return '<svg viewBox="0 0 120 120" width="100" height="100" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="54" fill="' + (cfg.c1 || '#0b93a6') + '"/>' +
           '<circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-width="3"/>' +
           '<text x="60" y="73" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="40" fill="#fff">' + esc(ini) + '</text></svg>';
  }

  // ----- Modern layout (update 54): glossy 3:4 voucher over the resort's background photo (faded), main-color banner,
  // frosted cards with accent top borders, main-color label cells in the details table. Uses the Modern 1 palette
  // (m1Theme_), lettering (m1Gloss_), logo (m1Logo_) and 3:4 fit (m1Fit_). -----
  function isMx_(cfg) { return !!cfg && cfg.style !== 'Classic' && cfg.style !== 'Modern 1' && cfg.style !== 'Old Modern' && cfg.style !== 'Classic (Legacy)'; }
  function modernHTML(cfg) {
    var T = m1Theme_(cfg), L = cfg.labels || {}, bg = bgSrcOf(cfg), terms = linesOf(cfg.terms), notes = linesOf(cfg.notes);
    var top = ';border-top-color:' + T.S;
    var kv = function(label, key){ return '<div class="kv"><span class="k">' + esc(label) + ':</span><span class="v" id="p_' + key + '"></span></div>'; };
    var ci = function(cls, icon, text){ return text ? '<span class="' + cls + '"><span class="x-ico" style="background:' + T.P + ';border-color:' + T.P + '">' + m1Icon(icon, '#ffffff', 14) + '</span>' + esc(text) + '</span>' : ''; };
    var contact = ci('who', 'user', cfg.contactPerson) + ci('', 'phone', cfg.phone) + ci('', 'pin', cfg.address) + ci('', 'web', cfg.web);
    var thanks = String(cfg.thanks || '').trim().toUpperCase();
    var side = (cfg.deposit ? '<div class="x-card x-dep" style="border-top-color:#DC2626"><div class="x-lbl">Security Deposit</div><div>' + esc(cfg.deposit) + '</div></div>' : '') +
      '<div class="x-card x-box add" style="' + top.slice(1) + '"><div class="x-lbl" style="color:' + T.Sk + '">' + esc(cfg.exclHeading || 'OPTIONAL ADD-ONS') + '</div><ul class="fee-list" id="p_feeList"></ul></div>' +
      '<div class="x-card x-box amen" id="p_amenBox" style="display:none;border-top-color:' + T.P + '"><div class="x-lbl" style="color:' + T.P + '">' + esc(cfg.amenTitle || 'INCLUDED AMENITIES') + '</div><ul class="fee-list" id="p_amenList"></ul></div>';
    return '' +
    '<div class="x-bg" style="' + (bg ? 'background-image:url(' + bg + ')' : 'opacity:1;background:radial-gradient(120% 70% at 0% 0%,' + rgba(T.S, .22) + ' 0%,' + rgba(T.S, 0) + ' 60%),radial-gradient(120% 70% at 100% 100%,' + rgba(T.P, .14) + ' 0%,' + rgba(T.P, 0) + ' 60%),#f7f6f2') + '"></div>' +
    '<div class="x-veil"></div>' +
    '<div class="x-head" style="background:linear-gradient(180deg,' + T.Pl + ' 0%,' + T.P + ' 55%,' + T.Pd + ' 100%);border-bottom:3px solid ' + T.S + '">' + m1Logo_(cfg, T) +
      '<div class="x-tt">' + m1Gloss_('xtitle', String(cfg.title || 'RESERVATION CONFIRMATION'), T) + '</div></div>' +
    '<div class="x-body">' +
      '<div class="x-two">' +
        '<div class="x-card" style="' + top.slice(1) + '"><div class="x-lbl" style="color:' + T.Sk + '">Billed To</div>' + kv('Name', 'name') + kv('Contact #', 'contact') + kv('Address', 'address') + '</div>' +
        '<div class="x-card" style="' + top.slice(1) + '"><div class="x-lbl" style="color:' + T.Sk + '">Invoice</div>' + kv(L.invoiceNo || 'Invoice No.', 'invoiceNo') + kv('Down Payment Date', 'dpDate') + '</div>' +
      '</div>' +
      '<div class="x-h2" style="color:' + T.P + '">Booking Details</div>' +
      '<div class="x-tbl" style="border-color:' + T.S + ';--xb:' + rgba(T.S, .5) + '"><table class="bd booking-details"></table></div>' +
      '<div class="x-grid' + (terms.length ? '' : ' one') + '">' +
        (terms.length ? '<div class="x-card x-terms" style="' + top.slice(1) + '"><div class="x-th"><div class="x-ic" style="background:' + T.P + ';border-color:' + T.P + '">' + m1Icon('clock', '#ffffff', 17) + '</div>' +
          '<h4 style="color:' + T.P + '">' + esc(cfg.termsHeading || 'Terms and Conditions') + '</h4></div><ul' + listAttr(cfg, 'terms') + '>' + lis(terms) + '</ul></div>' : '') +
        '<div class="x-side">' + side + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="x-end">' + (thanks ? m1Gloss_('xthanks', thanks, T) : '') +
      (notes.length ? '<div class="x-notes" style="border-color:' + T.S + '"><b style="color:' + T.P + '">Note:</b><ul' + listAttr(cfg, 'notes') + '>' + lis(notes) + '</ul></div>' : '') +
      (contact ? '<div class="x-card x-contact" style="border-color:' + rgba(T.P, .28) + ';border-top-color:' + T.S + '"><div class="x-lbl" style="color:' + T.P + '">Contact &amp; Address</div>' +
        '<div class="x-ci">' + contact + '</div></div>' : '') +   // update 56: at the bottom, below the Note bar
    '</div>';
  }


  // ----- Old Modern layout (update 60): the original Modern receipt (before update 54), kept as its own template.
  // Color header with the logo and title, Contact & Address at the top, Billed To / Invoice, tinted details table,
  // tinted footer with add-ons, amenities, terms, thanks and notes. Uses the .r-* rules. -----
  function modernOldHTML(cfg) {
    var L = cfg.labels, c1 = cfg.c1, c2 = cfg.c2, bg = bgSrcOf(cfg);
    var tint = mixHex(c1, .86), accent = c1;
    var contactL = (cfg.contactPerson ? '<b>' + esc(cfg.contactPerson) + '</b><br>' : '') + esc(cfg.phone);
    var contactR = (cfg.address ? esc(cfg.address) + '<br>' : '') + (cfg.web ? '<span style="color:' + accent + ';font-weight:600">' + esc(cfg.web) + '</span>' : '');
    var terms = linesOf(cfg.terms), notes = linesOf(cfg.notes);
    return '' +
    (bg ? '<div class="r-bg" style="background-image:url(' + bg + ')"></div>' : '') +
    '<div class="r-head" style="background:linear-gradient(100deg,' + c1 + ' 0%,' + midHex(c1, c2) + ' 55%,' + c2 + ' 100%)"><div class="r-logo">' + logoHTML(cfg) + '</div><div class="r-title">' + esc(cfg.title || 'RESERVATION CONFIRMATION') + '</div></div>' +
    '<div class="r-body">' +
      '<div class="r-contact"><div><div class="lbl" style="color:' + accent + '">Contact &amp; Address</div>' + contactL + '</div>' +
      '<div style="text-align:right;padding-top:18px">' + contactR + '</div></div>' +
      '<hr class="thick">' +
      '<div class="r-two"><div><div class="r-sec" style="color:' + accent + '">Billed To</div>' +
        '<div class="kv"><span class="k">Name</span><span class="v" id="p_name"></span></div>' +
        '<div class="kv"><span class="k">Contact #</span><span class="v" id="p_contact"></span></div>' +
        '<div class="kv"><span class="k">Address</span><span class="v" id="p_address"></span></div></div>' +
      '<div><div class="r-sec" style="color:' + accent + '">Invoice</div>' +
        '<div class="kv"><span class="k">' + esc(L.invoiceNo) + '</span><span class="v" id="p_invoiceNo"></span></div>' +
        '<div class="kv"><span class="k">Down Payment Date</span><span class="v" id="p_dpDate"></span></div></div></div>' +
      '<hr class="thick"><div class="r-h2">BOOKING DETAILS</div>' +
      '<table class="bd booking-details"></table>' +
      '</div>' +
    '<div class="r-foot" style="background:linear-gradient(110deg,' + tintA(c1, .8, .86) + ' 0%,' + tintA(midHex(c1, c2), .8, .86) + ' 50%,' + tintA(c2, .8, .86) + ' 100%)"><div class="r-foot-grid">' +
      '<div class="r-foot-side">' + (cfg.deposit ? '<div class="deposit"><div class="t">SECURITY DEPOSIT</div><div class="a">' + esc(cfg.deposit) + '</div></div>' : '') +
      '<div class="yb excl-box"><h4>' + esc(cfg.exclHeading || 'OPTIONAL ADD-ONS') + '</h4><ul class="fee-list" id="p_feeList"></ul></div>' + amenBox(cfg) + '</div>' +
      '<div class="r-foot-terms">' + (terms.length ? '<h4>' + esc(cfg.termsHeading || 'Terms and Conditions') + '</h4><ul' + listAttr(cfg, 'terms') + '>' + lis(terms) + '</ul>' : '') + '</div></div>' +
      (cfg.thanks ? '<div class="thanks">' + esc(cfg.thanks) + '</div>' : '') +
      (notes.length ? '<div class="notes yb"><b>Note:</b><ul' + listAttr(cfg, 'notes') + '>' + lis(notes) + '</ul></div>' : '') +
    '</div>';
  }

  // ----- Classic (Legacy) layout (update 60): the original Classic receipt (before update 58), kept as its own template.
  // Gradient banner with the logo, business name and address, tinted contact strip, plain details table, rules, note,
  // add-ons and amenities, thanks bar with the invoice number. Uses the .rp-* rules. -----
  function classicOldHTML(cfg) {
    var L = cfg.labels, c1 = cfg.c1, c2 = cfg.c2;
    var terms = linesOf(cfg.terms), notes = linesOf(cfg.notes);
    var contactR = [cfg.contactPerson, cfg.phone].filter(Boolean).join(' / ');
    return '' +
    '<div class="rp-head" style="background:linear-gradient(100deg,' + c1 + ' 0%,' + c2 + ' 100%)"><div class="rp-logo">' + logoHTML(cfg) + '</div>' +
      '<div class="rp-headtext"><div class="rp-name">' + esc(cfg.headerName || cfg.name) + '</div>' +
      (cfg.address ? '<div class="rp-addr">' + esc(cfg.address) + '</div>' : '') + '</div></div>' +
    '<div class="rp-contact" style="background:' + mixHex(c1, .86) + ';color:' + c1 + '"><span>' + esc(cfg.web) + '</span><span>' + esc(contactR) + '</span></div>' +
    '<div class="rp-title"><span class="rp-t">' + esc(cfg.title || 'RESERVATION CONFIRMATION') + '</span><span class="rp-date">Date: <b id="p_bookingDate"></b></span></div>' +
    '<div class="rp-body"><table class="bd booking-details rp-details"></table>' +
      (cfg.sigLeft || cfg.sigRight ? '<div class="rp-cols"><div>' + (cfg.sigLeft ? '<div class="sig"><span class="line"></span>' + esc(cfg.sigLeft) + '</div>' : '') + '</div><div>' + (cfg.sigRight ? '<div class="sig"><span class="line"></span>' + esc(cfg.sigRight) + '</div>' : '') + '</div></div>' : '') +
    '</div>' +
    (terms.length ? '<div class="rp-rules" style="background:' + mixHex(c1, .93) + '"><div class="rp-sub">' + esc(cfg.termsHeading || 'Terms and Conditions') + '</div><ol' + listAttr(cfg, 'terms') + '>' + lis(terms) + '</ol></div>' : '') +
    '<div class="rp-bottom">' +
      '<div>' + (notes.length ? '<div class="rp-note yb"><b>Note:</b><ul' + listAttr(cfg, 'notes') + '>' + lis(notes) + '</ul></div>' : '') +
        (cfg.deposit ? '<div class="rp-note" style="margin-top:10px;background:#fdecea"><b>Security deposit:</b> ' + esc(cfg.deposit) + '</div>' : '') + '</div>' +
      '<div class="rp-side"><div class="rp-excl yb"><h4>' + esc(cfg.exclHeading || 'OPTIONAL ADD-ONS') + '</h4><ul class="fee-list" id="p_feeList"></ul></div>' + amenBox(cfg) + '</div>' +
    '</div>' +
    '<div class="rp-thanks" style="background:' + mixHex(c1, .86) + '"><span>' + esc(cfg.thanks || '') + '</span><span class="rp-serial" id="p_invoiceNo"></span></div>';
  }

  /* Update 60: receipt templates, as named in Admin Settings > resort and the receipt preview pop-up. */
  var RC_HINTS = {'Modern': 'Glossy 3:4 voucher over the faded resort photo, with Contact & Address at the bottom.',
    'Modern 1': 'Voucher card: logo in the middle, price card, accent pills and a glossy footer.',
    'Old Modern': 'The original Modern layout: color header, Contact & Address at the top, tinted details table.',
    'Classic': 'Main-color banner, details card with signature lines, rules card and note.',
    'Classic (Legacy)': 'The original Classic layout: gradient banner with the business name, plain details table, rules and note.'};
  /* Update 61: numbered names. The saved values are unchanged, so every resort keeps its template. */
  var RC_NAMES = {'Modern': 'Style 1 (Glossy / Updated)', 'Modern 1': 'Style 2 (Voucher Card)', 'Classic': 'Style 3 (Classic / Updated)',
    'Old Modern': 'Style 4 (Modern / Legacy)', 'Classic (Legacy)': 'Style 5 (Classic / Legacy)'};
  function rcName_(s) { return RC_NAMES[rcStyle_(s)]; }
  function rcStyle_(s) { return s === 'Classic' || s === 'Classic (Legacy)' || s === 'Modern 1' || s === 'Old Modern' ? s : 'Modern'; }
  function isClassic_(s) { return s === 'Classic' || s === 'Classic (Legacy)'; }      // both use the Classic details table
  function rcHint_() { var st = rcStyle_($('re_style').value); $('re_styleHint').textContent = RC_HINTS[st]; $('prevTpl').value = st; $('prevTplHint').textContent = RC_HINTS[st] + ' Press Save on the resort to keep it.'; }

  // ----- Modern 1 layout (update 53): glossy voucher, 3:4 portrait (800 x 1067).
  // Main color (c1) = rich dark tone: emblem, cards' borders, price card, header bars, footer. Secondary color (c2) =
  // bright/metallic accent: title lettering, pills, labels on dark, wreath, icons. A light main color is darkened so
  // white text stays readable; a pale accent is darkened where it is used as text on the off-white page. -----
  var M1_ICONS = {user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
    cin:'<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M3 12h11M10 8l4 4-4 4"/>', cout:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M10 12h11M17 8l4 4-4 4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'};
  function m1Icon(name, color, size) { size = size || 20; return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + M1_ICONS[name] + '</svg>'; }
  function m1Check_(fill) { return '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="' + fill + '"/><path d="M4.2 8.3l2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  var M1_CROSS = '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#c9c2b8"/><path d="M5 5l6 6M11 5l-6 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  var M1_CARD_KEYS = ['bookingFee','downPayment','balance','checkIn','checkOut','mode','bookType','name','stayDate','checkInOut','contact','address'];
  function m1Hex_(h, def) { return /^#[0-9a-f]{6}$/i.test(String(h || '')) ? String(h) : def; }
  function m1Mix_(h, t) { return toHex(rgbOf(h).map(function(v){ return Math.round(v + (255 - v) * t); })); }   // hex version of mixHex
  function m1Theme_(cfg) {
    var P = m1Hex_(cfg.c1, '#0b93a6'), S = m1Hex_(cfg.c2, '#7ad45c'), i;
    for (i = 0; i < 30 && lumOf(P) > .09; i++) P = darkHex(P, .12);
    var St = S; for (i = 0; i < 30 && lumOf(St) > .28; i++) St = darkHex(St, .1);
    var Sl = m1Mix_(S, .55), Sd = darkHex(S, .32);
    var cr = function(a, b){ var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };   // update 57
    var Sk = S; for (i = 0; i < 40 && cr(Sk, '#ffffff') < 4.5; i++) Sk = darkHex(Sk, .07);     // accent as text on white
    var Sb = S; for (i = 0; i < 20 && cr(Sb, P) < 4.5; i++) Sb = m1Mix_(Sb, .15);              // accent as text on the main color
    return {P: P, Pd: darkHex(P, .35), Pl: m1Mix_(P, .2), S: S, Sl: Sl, Sd: Sd, Stxt: St, Sk: Sk, Sb: Sb, Son: lumOf(S) < .25 ? m1Mix_(S, .45) : S,
      ink: lumOf(S) > .35 ? darkHex(P, .2) : '#ffffff',
      gloss: 'linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 46%),linear-gradient(180deg,' + Sl + ' 0%,' + S + ' 48%,' + Sd + ' 100%)',
      glossH: 'linear-gradient(90deg,' + Sd + ' 0%,' + Sl + ' 35%,' + S + ' 60%,' + Sd + ' 100%)'};
  }
  /* No logo uploaded: a main-color disc with an accent laurel wreath, the initials, and the name along the top. */
  function m1Emblem_(name, T) {
    var w = String(name || '?').trim().split(/\s+/), ini = ((w[0] || '?').charAt(0) + (w.length > 1 ? w[1].charAt(0) : '')).toUpperCase(), leaves = '', i;
    for (i = 0; i < 7; i++) [[104 + i * 14, -1], [76 - i * 14, 1]].forEach(function(p){
      var a = p[0] * Math.PI / 180, x = (60 + 44 * Math.cos(a)).toFixed(1), y = (60 + 44 * Math.sin(a)).toFixed(1), x2 = (60 + 38 * Math.cos(a)).toFixed(1), y2 = (60 + 38 * Math.sin(a)).toFixed(1);
      leaves += '<ellipse cx="' + x + '" cy="' + y + '" rx="2.6" ry="6.2" transform="rotate(' + (p[0] + 90 + p[1] * 35) + ' ' + x + ' ' + y + ')" fill="' + T.S + '"/>' +
                '<ellipse cx="' + x2 + '" cy="' + y2 + '" rx="2.2" ry="5" transform="rotate(' + (p[0] + 90 - p[1] * 35) + ' ' + x2 + ' ' + y2 + ')" fill="' + T.Sd + '"/>';
    });
    var nm = String(name || '').toUpperCase().slice(0, 30), fs = nm.length > 24 ? 6.2 : 7.4;
    return '<svg width="102" height="102" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="m1eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.Pl + '"/><stop offset="1" stop-color="' + T.Pd + '"/></linearGradient>' +
      '<path id="m1arc" d="M14 60a46 46 0 0 1 92 0"/></defs>' +
      '<circle cx="60" cy="60" r="57" fill="url(#m1eg)"/><circle cx="60" cy="60" r="55" fill="none" stroke="' + T.S + '" stroke-width="1.5"/>' + leaves +
      '<path d="M30.6 99.3A50 50 0 0 1 19 41M89.4 99.3A50 50 0 0 0 101 41" fill="none" stroke="' + T.Sd + '" stroke-width="1"/>' +
      '<circle cx="60" cy="60" r="31" fill="none" stroke="' + T.S + '" stroke-width="1" opacity=".7"/>' +
      '<text x="60" y="73" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="34" fill="#fff">' + esc(ini) + '</text>' +
      (nm ? '<text font-family="Arial,sans-serif" font-weight="700" font-size="' + fs + '" letter-spacing="1.1" fill="' + T.Son + '"><textPath href="#m1arc" startOffset="50%" text-anchor="middle">' + esc(nm) + '</textPath></text>' : '') + '</svg>';
  }
  /* Gradient ("glossy") lettering, drawn on a canvas and placed as a picture: html2canvas cannot draw gradient text,
   * so this way the download looks exactly like the screen. Shrinks to fit, then uses two lines. */
  var M1_FONT = '"Playfair Display", Georgia, serif';
  function m1GlossSrc_(text, o) {
    var size = o.size, min = o.min || Math.round(o.size * .62), scale = 3, maxW = o.maxW, lines = [text];
    var c = document.createElement('canvas'), g = c.getContext('2d');
    var font = function(s){ g.font = '800 ' + s + 'px ' + M1_FONT; if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px'; };
    var wid = function(l){ return g.measureText(l).width; };
    font(size);
    while (size > min && wid(text) > maxW) font(--size);
    if (wid(text) > maxW) {
      var words = text.split(' '), best = null;
      for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(wid(a), wid(b)); if (!best || m < best.m) best = {a: a, b: b, m: m}; }
      if (best) { lines = [best.a, best.b]; while (size > 16 && Math.max(wid(best.a), wid(best.b)) > maxW) font(--size); }
    }
    var lh = Math.round(size * 1.12), w = Math.ceil(Math.min(maxW, Math.max.apply(null, lines.map(wid))) + 8), h = lh * lines.length + Math.round(size * .18);
    c.width = w * scale; c.height = h * scale; g = c.getContext('2d'); g.scale(scale, scale); font(size);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    lines.forEach(function(l, i){
      var top = i * lh, base = top + size * .9, gr = g.createLinearGradient(0, top + size * .05, 0, base + size * .08);
      o.stops.forEach(function(s){ gr.addColorStop(s[0], s[1]); });
      if (o.shadow) { g.fillStyle = o.shadow; g.fillText(l, w / 2, base + 1.4, maxW); }
      g.fillStyle = gr; g.fillText(l, w / 2, base, maxW);
    });
    return {src: c.toDataURL('image/png'), w: w, h: h};
  }
  function m1GlossOpts_(kind, T) {
    if (kind === 'xtitle') return {maxW: 560, size: 44, min: 36, ls: 1, stops: [[0, m1Mix_(T.Sb, .35)], [.5, T.Sb], [1, T.Sb]], shadow: 'rgba(0,0,0,.4)'};   // update 57: crisp accent, >= 4.5:1 on the banner
    if (kind === 'xthanks') return {maxW: 700, size: 30, ls: 1, stops: [[0, T.Pl], [.5, T.P], [1, T.Pd]], shadow: 'rgba(255,255,255,.85)'};
    return kind === 'title'
      ? {maxW: 720, size: 44, ls: 1, stops: [[0, T.Pl], [.45, T.P], [1, T.Pd]], shadow: 'rgba(255,255,255,.95)'}            // update 55: deep main color
      : {maxW: 720, size: 32, ls: 1, stops: [[0, '#FEF3C7'], [.5, '#FDE68A'], [1, '#FCD34D']], shadow: 'rgba(0,0,0,.35)'};      // ivory-gold on the main color
  }
  function m1Gloss_(kind, text, T) {
    var r = m1GlossSrc_(text, m1GlossOpts_(kind, T));
    return '<img class="' + ({title: 'v-title', thanks: 'v-ty', xtitle: 'x-title', xthanks: 'x-ty'})[kind] + '" data-m1g="' + kind + '" src="' + r.src + '" width="' + r.w + '" height="' + r.h + '" alt="' + esc(text) + '">';
  }
  /* Redraws the lettering once the Playfair Display font has loaded (the first drawing may have used Georgia). */
  function m1Ready_(root) {
    if (!root || !(root.classList.contains('m1') || root.classList.contains('mx') || root.classList.contains('cv')) || !root.__cfg) return Promise.resolve();
    var redraw = function(){
      var T = m1Theme_(root.__cfg);
      Array.prototype.forEach.call(root.querySelectorAll('img[data-m1g]'), function(img){
        var r = m1GlossSrc_(img.alt, m1GlossOpts_(img.getAttribute('data-m1g'), T));
        img.src = r.src; img.width = r.w; img.height = r.h;
      });
      m1Fit_(root);
    };
    var logo = m1LogoShape_(root);
    if (!document.fonts || !document.fonts.load || (document.fonts.check('800 44px ' + M1_FONT) && root.__m1Font)) return logo;
    return Promise.all([logo, document.fonts.load('800 44px ' + M1_FONT).then(function(){ root.__m1Font = true; redraw(); }, function(){})]);
  }
  /* 3:4 = 800 x 1067. Longer content first loses spacing, then a little text size; past that the voucher grows taller. */
  function m1Fit_(root) {
    if (!root || !(root.classList.contains('m1') || root.classList.contains('mx') || root.classList.contains('cv')) || !root.isConnected || !root.offsetHeight) return;
    var f = 1; root.style.removeProperty('--f'); root.style.removeProperty('--ff');
    while (root.offsetHeight > 1067 && f > .55) { f = Math.round((f - .05) * 100) / 100; root.style.setProperty('--f', f); root.style.setProperty('--ff', Math.max(.86, .6 + .4 * f)); }
  }
  function m1FitSoon_(root) { m1Fit_(root); if (root && !root.isConnected) setTimeout(function(){ m1Fit_(root); }, 0); }
  function m1Logo_(cfg, T, opt) {      // opt (update 55): {center: name-in-the-middle emblem, ring: ring background, inner: inner border color}
    var src = logoSrcOf(cfg); opt = opt || {};
    if (!src) return '<div class="v-logo">' + (opt.center ? m1EmblemCenter_ : m1Emblem_)(cfg.headerName || cfg.name, T) + '</div>';
    return '<div class="v-logo ring" style="background:' + (opt.ring || T.gloss) + '"><div' + (opt.inner ? ' style="border-color:' + opt.inner + '"' : '') + '><img src="' + src + '" alt="' + esc((cfg.name || 'Resort') + ' logo') + '"></div></div>';
  }
  /* A wide logo (for example several logos side by side) is shown whole, not squeezed into the circle. */
  function m1LogoShape_(root) {      // resolves once the logo has loaded and its shape is set (the picture waits for it)
    var img = root.querySelector('.v-logo.ring img'); if (!img) return Promise.resolve();
    if (root.__m1Logo && root.__m1Logo.img === img) return root.__m1Logo.p;
    var set = function(){ if (img.naturalWidth && img.naturalWidth > img.naturalHeight * 1.35) { img.closest('.v-logo').classList.add('wide'); m1Fit_(root); } };
    var p = new Promise(function(res){
      if (img.complete && img.naturalWidth) { set(); res(); return; }
      var done = function(){ set(); res(); };
      img.addEventListener('load', done); img.addEventListener('error', function(){ res(); }); setTimeout(res, 4000);
    });
    root.__m1Logo = {img: img, p: p}; return p;
  }
  /* Update 55: emblem with the business name in the middle (Modern 1). Main-color disc, accent wreath, ivory name. */
  function m1EmblemCenter_(name, T) {
    var words = String(name || '?').trim().toUpperCase().split(/\s+/).filter(Boolean), lines = [], i, best = null;
    if (words.length <= 1) lines = [words[0] || '?'];
    else if (words.length === 2) lines = words;
    else for (i = 1; i < words.length; i++) for (var j = i + 1; j <= words.length; j++) {         // up to three balanced lines
      var parts = j < words.length ? [words.slice(0, i), words.slice(i, j), words.slice(j)] : [words.slice(0, i), words.slice(i)];
      parts = parts.map(function(p){ return p.join(' '); });
      var m = Math.max.apply(null, parts.map(function(p){ return p.length; })) + (parts.length === 3 ? 1.5 : 0);
      if (!best || m < best.m) best = {m: m, p: parts};
    }
    if (best) lines = best.p;
    var longest = Math.max.apply(null, lines.map(function(l){ return l.length; })), fs = Math.max(7, Math.min(20, Math.floor(74 / (longest * .72))));
    var lh = fs * 1.15, y0 = 60 - (lines.length - 1) * lh / 2 + fs * .35, leaves = '';
    for (i = 0; i < 7; i++) [[104 + i * 14, -1], [76 - i * 14, 1]].forEach(function(p){
      var a = p[0] * Math.PI / 180, x = (60 + 47 * Math.cos(a)).toFixed(1), y = (60 + 47 * Math.sin(a)).toFixed(1);
      leaves += '<ellipse cx="' + x + '" cy="' + y + '" rx="2.4" ry="5.6" transform="rotate(' + (p[0] + 90 + p[1] * 35) + ' ' + x + ' ' + y + ')" fill="' + T.S + '"/>';
    });
    return '<svg width="104" height="104" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="m1ec" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.Pl + '"/><stop offset="1" stop-color="' + T.Pd + '"/></linearGradient></defs>' +
      '<circle cx="60" cy="60" r="58" fill="' + T.P + '"/><circle cx="60" cy="60" r="55" fill="url(#m1ec)" stroke="' + T.S + '" stroke-width="2"/>' + leaves +
      '<circle cx="60" cy="60" r="40" fill="none" stroke="' + T.S + '" stroke-width="1" opacity=".8"/>' +
      lines.map(function(l, k){ return '<text x="60" y="' + (y0 + k * lh).toFixed(1) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="' + fs + '" letter-spacing=".4" fill="#FEF3C7">' + esc(l) + '</text>'; }).join('') + '</svg>';
  }
  function modern1HTML(cfg) {
    // Update 55, high contrast: white cards with main-color borders, charcoal (#1E293B) text on light, white or
    // ivory-gold (#FDE68A) text on the main color. The accent color frames the logo, the wreath and the footer line.
    var T = m1Theme_(cfg), L = cfg.labels || {}, terms = linesOf(cfg.terms), notes = linesOf(cfg.notes), INK = '#1E293B', GOLD = '#FDE68A';
    var ring = function(name, size){ return '<div class="v-ic" style="border-color:' + T.P + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') + '">' + m1Icon(name, INK, size ? 18 : 20) + '</div>'; };
    var item = function(key, icon, label, cls){ return '<div class="v-it" data-hrow="' + key + '">' + ring(icon) + '<div><div class="v-k">' + esc(label) + ':</div><div class="v-v' + (cls || '') + '" style="color:' + INK + '" id="p_' + key + '"></div></div></div>'; };
    var sep = '<div class="v-sep" style="background:' + rgba(T.P, .25) + '"></div>';
    var pill = function(label, key){ return '<div class="v-pill" data-hrow="' + key + '"><span>' + esc(label) + ':</span><b id="p_' + key + '"></b></div>'; };
    var biz = cfg.headerName || cfg.name, thanks = String(cfg.thanks || '').trim().toUpperCase();
    var contact = [cfg.contactPerson, cfg.phone, cfg.web].filter(Boolean).map(esc).join(' &nbsp;&bull;&nbsp; ');
    var rowStyle = 'border-color:' + T.P;
    return '' +
    '<div class="v-frame" style="border-color:' + rgba(T.P, .22) + '"></div><div class="v-frame in" style="border-color:#E2E8F0"></div>' +
    '<div class="v-sheen" style="background:radial-gradient(120% 55% at 15% -10%,rgba(255,255,255,1) 0%,rgba(255,255,255,0) 55%),linear-gradient(115deg,rgba(255,255,255,0) 58%,rgba(255,255,255,.7) 64%,rgba(255,255,255,0) 70%)"></div>' +
    '<div class="v-top">' + m1Logo_(cfg, T, {center: true, ring: 'linear-gradient(180deg,' + T.Pl + ',' + T.Pd + ')', inner: T.S}) +
      (biz ? '<div class="v-biz" style="color:' + INK + '">' + esc(biz) + '</div>' : '') +
      m1Gloss_('title', String(cfg.title || 'RESERVATION CONFIRMATION'), T) +
      '<div><span class="v-inv" id="p_invoiceNo" style="background:' + T.P + ';color:#ffffff;border-color:' + T.Pd + '"></span></div></div>' +
    '<div class="v-body">' +
      '<div class="v-row r1" style="' + rowStyle + '">' + item('name', 'user', 'Guest', ' guest') + sep + item('dpDate', 'cal', 'Booking Date') + '</div>' +
      '<div class="v-row r1" style="' + rowStyle + '">' + item('checkIn', 'cin', L.checkIn || 'Check-In') + sep + item('checkOut', 'cout', L.checkOut || 'Check-Out') + '</div>' +
      '<div class="v-two">' +
        '<div class="v-pkg" style="background:linear-gradient(180deg,' + T.Pl + ' 0%,' + T.P + ' 40%,' + darkHex(T.P, .2) + ' 100%);border-color:' + T.Pd + '">' +
          '<div data-hrow="bookType"><div class="v-lab">Package</div><div class="v-pname" id="p_bookType"></div></div>' +
          '<hr class="v-rule" style="background:linear-gradient(90deg,' + GOLD + ',rgba(253,230,138,0))">' +
          '<div><div class="v-lab">' + esc(L.bookingFee || 'Booking Fee') + '</div><div class="v-fee" id="p_bookingFee"></div>' +
            pill(L.downPayment || 'Down Payment', 'downPayment') + pill('Balance', 'balance') + '</div>' +
          '<div class="v-pay" data-hrow="mode">' + m1Icon('phone', '#ffffff', 18) + '<span>Payment via <b id="p_mode"></b></span></div>' +
        '</div>' +
        '<div class="v-right">' +
          '<div class="v-card det" style="border-color:' + T.P + '"><h4 style="background:linear-gradient(180deg,' + T.Pl + ',' + T.P + ')">Booking Details</h4>' +
            '<table class="bd booking-details m1-details" data-m1-ink="' + INK + '"></table></div>' +
          '<div class="v-card v-box amen" id="p_amenBox" style="display:none;border-color:' + T.P + '"><h5>' + esc(cfg.amenTitle || 'INCLUDED AMENITIES') + '</h5><ul class="fee-list" id="p_amenList"></ul></div>' +
          '<div class="v-card v-box add"><h5>' + esc(cfg.exclHeading || 'OPTIONAL ADD-ONS') + '</h5><ul class="fee-list" id="p_feeList"></ul></div>' +
        '</div>' +
      '</div>' +
      (notes.length ? '<div class="v-notice">' + ring('info', 34) + '<ul' + listAttr(cfg, 'notes') + '>' + lis(notes) + '</ul></div>' : '') +
      (cfg.deposit || terms.length ? '<div class="v-terms">' + ring('clock') + '<div>' +
        '<h5>' + esc(cfg.termsHeading || 'Terms and Conditions') + '</h5>' +
        (cfg.deposit ? '<div class="dep"><b>Security Deposit:</b> ' + esc(cfg.deposit) + '</div>' : '') +
        (terms.length ? '<ul' + listAttr(cfg, 'terms') + '>' + lis(terms) + '</ul>' : '') + '</div></div>' : '') +
    '</div>' +
    '<div class="v-foot" style="background:linear-gradient(180deg,' + T.P + ' 0%,' + darkHex(T.P, .2) + ' 100%);border-top:3px solid ' + T.S + '">' +
      (thanks ? m1Gloss_('thanks', thanks, T) : '') +
      (contact || cfg.address ? '<div class="v-con">' + contact + (contact && cfg.address ? '<br>' : '') + esc(cfg.address || '') + '</div>' : '') +
    '</div>';
  }
  // free (0-priced) add-ons get their own green box; hidden until renderReceiptFees finds some
  function amenBox(cfg) {
    return '<div class="amen-box" id="p_amenBox" style="display:none"><h4>' + esc(cfg.amenTitle || 'INCLUDED AMENITIES') + '</h4><ul class="fee-list" id="p_amenList"></ul></div>';
  }
  // ----- Classic layout (update 58): glossy 3:4 voucher. Main-color banner (logo, business name, address) with an
  // accent trim, a darker sub-bar (website / contact), white cards with #1E293B text, signature lines, rules card,
  // Note + add-ons/amenities, main-color footer with the thank-you line and an accent invoice badge. -----
  function classicHTML(cfg) {
    var T = m1Theme_(cfg), terms = linesOf(cfg.terms), notes = linesOf(cfg.notes), bg = bgSrcOf(cfg), INK = '#1E293B', i;
    var contactR = [cfg.contactPerson, cfg.phone].filter(Boolean).map(esc).join(' / ');
    var sigL = cfg.sigLeft || '', sigR = cfg.sigRight || '';
    if (!sigL && !sigR) { sigL = "Client's Signature"; sigR = "Caretaker's Signature"; }
    var sig = function(t){ return t ? '<div class="c-sig"><i></i>' + esc(t) + '</div>' : '<div></div>'; };
    var cr = function(a, b){ var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    var Sp = T.S; for (i = 0; i < 20 && cr(darkHex(Sp, .08), INK) < 4.5; i++) Sp = m1Mix_(Sp, .15);    // badge: dark text >= 4.5:1
    var Sb = T.Sb, TH = Object.assign({}, T, {S: Sb, gloss: 'linear-gradient(180deg,' + m1Mix_(Sb, .55) + ' 0%,' + Sb + ' 48%,' + darkHex(Sb, .32) + ' 100%)'});   // accents on the banner stay visible
    var biz = String(cfg.headerName || cfg.name || ''), nfs = biz.length > 34 ? 26 : biz.length > 24 ? 31 : 38;
    return '' +
    (bg ? '<div class="c-bg" style="background-image:url(' + bg + ')"></div>' : '') +
    '<div class="c-head" style="background:linear-gradient(180deg,' + T.Pl + ' 0%,' + T.P + ' 55%,' + T.Pd + ' 100%);border-bottom:3px solid ' + Sb + '">' + m1Logo_(cfg, TH) +
      '<div class="c-ht"><div class="c-name" style="font-size:' + nfs + 'px">' + esc(biz) + '</div>' + (cfg.address ? '<div class="c-addr">' + esc(cfg.address) + '</div>' : '') + '</div></div>' +
    (cfg.web || contactR ? '<div class="c-sub" style="background:' + darkHex(T.P, .3) + '"><span>' + esc(cfg.web || '') + '</span><span>' + contactR + '</span></div>' : '') +
    '<div class="c-body">' +
      '<div class="c-title"><span class="c-t" style="color:' + T.P + '">' + esc(cfg.title || 'Reservation Receipt') + '</span><span class="c-date">Date: <b id="p_bookingDate"></b></span></div>' +
      '<div class="c-card c-det"><table class="bd booking-details rp-details"></table></div>' +
      '<div class="c-sigs">' + sig(sigL) + sig(sigR) + '</div>' +
      (terms.length || cfg.deposit ? '<div class="c-card c-rules" style="border-top-color:' + T.P + '"><h4>' + esc(cfg.termsHeading || 'Terms and Conditions') + '</h4>' +
        (cfg.deposit ? '<div class="c-dep"><b>Security Deposit:</b> ' + esc(cfg.deposit) + '</div>' : '') +
        (terms.length ? '<ul' + listAttr(cfg, 'terms') + '>' + lis(terms) + '</ul>' : '') + '</div>' : '') +
      '<div class="c-grid' + (notes.length ? '' : ' one') + '">' +
        (notes.length ? '<div class="c-card c-note" style="background:' + m1Mix_(T.S, .93) + ';border-color:' + T.S + '"><b style="color:' + T.P + '">Note:</b><ul' + listAttr(cfg, 'notes') + '>' + lis(notes) + '</ul></div>' : '') +
        '<div class="c-side">' +
          '<div class="c-card c-box add" style="border-top:3px solid ' + T.S + '"><div class="c-lbl" style="color:' + T.Sk + '">' + esc(cfg.exclHeading || 'OPTIONAL ADD-ONS') + '</div><ul class="fee-list" id="p_feeList"></ul></div>' +
          '<div class="c-card c-box amen" id="p_amenBox" style="display:none;border-top:3px solid ' + T.P + '"><div class="c-lbl" style="color:' + T.P + '">' + esc(cfg.amenTitle || 'INCLUDED AMENITIES') + '</div><ul class="fee-list" id="p_amenList"></ul></div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="c-foot" style="background:linear-gradient(180deg,' + T.P + ' 0%,' + T.Pd + ' 100%);border-top:3px solid ' + Sb + '">' +
      '<span class="c-ty">' + esc(cfg.thanks || '') + '</span>' +
      '<span class="c-inv" id="p_invoiceNo" style="background:linear-gradient(180deg,' + m1Mix_(Sp, .5) + ' 0%,' + Sp + ' 55%,' + darkHex(Sp, .08) + ' 100%);border-color:' + darkHex(Sp, .25) + '"></span></div>';
  }

  function resortCfg(key) { return RESORTS[key] || RESORTS[DEFAULT_RESORT] || null; }
  function mountReceiptCfg(root, cfg) {
    if (!cfg) { root.innerHTML = ''; return; }
    root.setAttribute('data-resort', cfg.name);
    root.classList.toggle('pansol', isClassic_(cfg.style));
    root.classList.toggle('m1', cfg.style === 'Modern 1');
    root.classList.toggle('mx', isMx_(cfg));        // update 54: Modern voucher
    root.classList.toggle('cv', cfg.style === 'Classic');   // update 58: Classic voucher
    root.classList.toggle('om', cfg.style === 'Old Modern');   // update 60: Old Modern
    root.classList.toggle('cl', cfg.style === 'Classic (Legacy)');   // update 60: Classic (Legacy)
    root.style.background = cfg.style === 'Old Modern' ? '#fff' : cfg.style === 'Classic (Legacy)' ? 'linear-gradient(180deg,' + mixHex(cfg.c1, .92) + ' 0%,#ffffff 45%)' :
      cfg.style === 'Classic' ? '#F8FAFC' :
      cfg.style === 'Modern 1' ? '#F8FAFC' : '#f7f6f2';
    root.innerHTML = cfg.style === 'Classic' ? classicHTML(cfg) : cfg.style === 'Modern 1' ? modern1HTML(cfg) : cfg.style === 'Old Modern' ? modernOldHTML(cfg) :
      cfg.style === 'Classic (Legacy)' ? classicOldHTML(cfg) : modernHTML(cfg);
    root.__cfg = cfg;                                  // add-on display mode, used by renderReceiptFees
    renderBookingDetails(root, cfg);
    applyReceiptVisibility(root, cfg);
    root.style.removeProperty('--f'); root.style.removeProperty('--ff');
    if (cfg.style === 'Modern 1' || isMx_(cfg) || cfg.style === 'Classic') { root.style.setProperty('--m1-acc', cfg.style === 'Modern 1' || cfg.style === 'Classic' ? m1Theme_(cfg).P : m1Theme_(cfg).Stxt); m1LogoShape_(root); m1Ready_(root); m1FitSoon_(root); }   // update 53
  }
  /* ---------- booking-details table: fields in the saved order, two per row (see layoutBookingDetails) ---------- */
  var TABLE_LAYOUTS = ['col1','col2','full'];
  var TABLE_LAYOUT_NAMES = {col1:'Col 1 (last row)',col2:'Col 2 (last row)',full:'Full Row'};
  var TABLE_FIELD_DEFAULTS = {
    modern: [['bookingFee','col1'],['checkIn','col2'],['downPayment','col1'],['checkOut','col2'],['balance','col1'],['pax','col2'],
             ['mode','col1'],['additionalFees','col2'],['marketer','full'],['bookType','full']],
    classic: [['name','col1'],['bookingFee','col2'],['address','col1'],['mode','col2'],['contact','col1'],['downPayment','col2'],
              ['stayDate','col1'],['balance','col2'],['pax','col1'],['checkInOut','col2'],['marketer','col1'],['additionalFees','col2'],['bookType','full']]
  };
  var TABLE_FIELD_NAMES = {bookingFee:'Booking fee',downPayment:'Down payment',balance:'Balance',checkIn:'Check-in',checkOut:'Check-out',
    checkInOut:'Check-in / Check-out',pax:'Number of guests',mode:'Mode of payment',additionalFees:'Additional fees',marketer:'Agent',
    name:'Guest name',address:'Guest address',contact:'Guest contact',stayDate:'Date of reservation',bookType:'Booking type'};
  function tableStyleKey(style) { return isClassic_(style) ? 'classic' : 'modern'; }
  function tableLayoutDefaults(style, custom) {
    return TABLE_FIELD_DEFAULTS[style].concat(CUSTOM_FIELD_KEYS.map(function(key){ return [key, custom[key].layout]; }));
  }
  // Same rules as the server: known keys only, no repeats, missing fields appended in their default order and placement.
  function normalizeTableLayout(value, custom) {
    var out = {}; value = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    Object.keys(TABLE_FIELD_DEFAULTS).forEach(function(style){
      var defaults = tableLayoutDefaults(style, custom), allowed = {}, seen = {}, list = [];
      defaults.forEach(function(d){ allowed[d[0]] = d[1]; });
      (Array.isArray(value[style]) ? value[style] : []).forEach(function(item){
        var key = item && typeof item === 'object' ? String(item.key || '') : '';
        if (!Object.prototype.hasOwnProperty.call(allowed, key) || seen[key]) return;
        seen[key] = true; list.push({key:key,layout:TABLE_LAYOUTS.indexOf(item.layout) >= 0 ? item.layout : allowed[key]});
      });
      defaults.forEach(function(d){ if (!seen[d[0]]) list.push({key:d[0],layout:d[1]}); });
      out[style] = list;
    });
    return out;
  }
  function customFieldConfig(cfg) {
    var saved = cfg && cfg.customFields || {}, out = {autoHideEmpty:saved.autoHideEmpty !== false};
    CUSTOM_FIELD_KEYS.forEach(function(key){ var f = saved[key] || {}; out[key] = {label:String(f.label || CUSTOM_FIELD_LABELS[key]).trim().slice(0,60) || CUSTOM_FIELD_LABELS[key],visible:typeof f.visible === 'boolean' ? f.visible : key === 'roomsIncluded',layout:TABLE_LAYOUTS.indexOf(f.layout) >= 0 ? f.layout : 'full'}; });
    out.tableLayout = normalizeTableLayout(saved.tableLayout, out);
    return out;
  }
  // label text, value-cell class and (for the combined Classic cell) the inner markup of each primary field
  function detailFieldDefs(cfg) {
    var L = cfg.labels || {}, classic = isClassic_(cfg.style), ci = L.checkIn || 'Check-In', co = L.checkOut || 'Check-Out';
    return {
      bookingFee:[L.bookingFee || 'Booking Fee', classic ? 'v money' : 'v'], downPayment:[L.downPayment || 'Down Payment', classic ? 'v money' : 'v'],
      balance:['Balance', classic ? 'v money bal' : 'v balance'], checkIn:[ci, 'v'], checkOut:[co, 'v'], pax:[L.pax || '# of Pax', 'v'],
      mode:['Mode of Payment', 'v'], additionalFees:[classic ? 'Additional Fees' : 'Additional Fee/s', 'v'], marketer:[L.marketer || 'Agent', 'v'],
      name:['Name', 'v'], address:['Address', 'v'], contact:['Contact #', 'v'], stayDate:['Date of Reservation', 'v'], bookType:['Booking Type', 'v'],
      checkInOut:[ci + ' / ' + co, 'v', '<div>In: <span id="p_checkIn"></span></div><div>Out: <span id="p_checkOut"></span></div>']
    };
  }
  // Cells are created once per mount and only moved between rows afterwards, so filled values survive every re-layout.
  function renderBookingDetails(root, cfg) {
    var options = customFieldConfig(cfg), table = root.querySelector('table.booking-details');
    root._customFieldConfig = options;
    if (!table) return;
    var m1 = cfg.style === 'Modern 1', ink = m1 ? table.getAttribute('data-m1-ink') : '';
    var mxT = isMx_(cfg) ? m1Theme_(cfg) : null;      // update 54
    var style = tableStyleKey(cfg.style), defs = detailFieldDefs(cfg), tint = style === 'classic' || m1 || mxT ? '' : mixHex(cfg.c1, .86), cells = {}, order = [];
    options.tableLayout[style].forEach(function(item){
      var key = item.key, custom = CUSTOM_FIELD_KEYS.indexOf(key) >= 0, def = custom ? [options[key].label, 'v'] : defs[key];
      if (!def) return;
      if (m1 && M1_CARD_KEYS.indexOf(key) >= 0) return;         // Modern 1 shows these in its cards
      var k = document.createElement('td'), v = document.createElement('td');
      k.className = 'k' + (custom ? ' custom-cell' : ''); k.textContent = def[0]; if (tint) k.style.background = tint; if (ink) k.style.color = ink;
      if (mxT) { k.style.background = mxT.P; k.style.color = '#ffffff'; }      // update 57: solid main color
      v.className = def[1] + (custom ? ' custom-cell' : '');
      if (def[2]) v.innerHTML = def[2]; else v.id = 'p_' + key;
      k.setAttribute('data-detail-key', key); v.setAttribute('data-detail-key', key);
      cells[key] = {k:k, v:v, layout:item.layout, custom:custom}; order.push(key);
    });
    root._detailCells = cells; root._detailOrder = order; root._detailHide = (cfg.hide || []).slice();
    layoutBookingDetails(root);
  }
  /* Always a complete box, no empty cells:
   *  1. hidden fields (switched off, empty custom fields with auto-hide, Agent when not referred) are taken out first;
   *  2. the visible fields keep the saved order (Admin Settings > resort > Booking details table order) and fill
   *     the rows two at a time, left then right, so the fields after a hidden one move up into its place;
   *  3. when the visible count is odd, the last field spans the whole row (colspan). */
  function layoutBookingDetails(root) {
    var cells = root._detailCells, options = root._customFieldConfig, table = root.querySelector('table.booking-details');
    if (!cells || !options || !table) return;
    var rows = [], hidden = [], pending = null, single = table.classList.contains('m1-details');
    root._detailOrder.forEach(function(key){
      var c = cells[key];
      var show = c.custom ? options[key].visible && !(options.autoHideEmpty && !c.v.textContent.trim()) : root._detailHide.indexOf(key) < 0;
      if (key === 'marketer' && root._agentOff) show = false;      // "Referred by Agent: No" (or no agent saved): no Agent row
      if (!show) { hidden.push(key); return; }
      if (single) { rows.push({one:key}); return; }
      if (!pending) { pending = key; return; }
      rows.push({col1:pending, col2:key}); pending = null;
    });
    if (pending) rows.push({full:pending});
    var shown = document.createElement('tbody'), stash = document.createElement('tbody');
    shown.className = 'booking-details-rows'; stash.className = 'booking-details-hidden'; stash.hidden = true;
    function place(tr, key, span, second) {
      var c = cells[key];
      c.k.classList.toggle('slot2', !!second);
      if (span) c.v.colSpan = span; else c.v.removeAttribute('colspan');
      c.v.classList.toggle('span-all', !!span);                // the left-over field fills the rest of the row
      tr.appendChild(c.k); tr.appendChild(c.v);
    }
    function blank(tr) { var td = document.createElement('td'); td.className = 'custom-receipt-placeholder'; td.colSpan = 2; td.setAttribute('aria-hidden', 'true'); tr.appendChild(td); }
    rows.forEach(function(row){
      var tr = document.createElement('tr');
      if (row.one) { tr.setAttribute('data-detail-row', 'one'); place(tr, row.one, 0); }
      else if (row.full) { tr.setAttribute('data-detail-row', 'full'); place(tr, row.full, 3); }
      else {
        tr.setAttribute('data-detail-row', 'pair');
        if (row.col1) place(tr, row.col1, 0); else blank(tr);
        if (row.col2) place(tr, row.col2, 0, true); else blank(tr);
      }
      shown.appendChild(tr);
    });
    hidden.forEach(function(key){ var tr = document.createElement('tr'); tr.hidden = true; tr.setAttribute('data-detail-row', 'hidden'); place(tr, key, 3); stash.appendChild(tr); });
    while (table.firstChild) table.removeChild(table.firstChild);
    table.appendChild(shown);
    if (hidden.length) table.appendChild(stash);
    table.hidden = !rows.length;
    m1Fit_(root);
  }
  function applyCustomReceiptVisibility(root) { layoutBookingDetails(root); }
  function setAgentRow_(root, off) { off = !!off; if (root._agentOff === off) return; root._agentOff = off; layoutBookingDetails(root); }
  function applyCustomFormVisibility() {
    var options = customFieldConfig(RC());
    CUSTOM_FIELD_KEYS.forEach(function(key){ $('lbl_' + key).textContent = options[key].label; $(key).closest('[data-custom-form]').hidden = !options[key].visible; });
  }
  var RECEIPT_FIELDS = {invoiceNo:'Invoice number',dpDate:'Down payment date',contact:'Guest contact',address:'Guest address',pax:'Guest count',marketer:'Agent',mode:'Payment method',additionalFees:'Additional fees',bookType:'Booking type'};
  function applyReceiptVisibility(root, cfg) {
    (cfg.hide || []).forEach(function(key){
      var value = root.querySelector('#p_' + key); if (!value) return;
      var row = value.closest('.kv') || value.closest('[data-hrow]');
      if (row) {row.hidden = true; row.style.display='none';}
      else if (value.tagName === 'TD') { var label = value.previousElementSibling; value.hidden = true; value.style.display='none'; if (label) {label.hidden = true; label.style.display='none';} }
      else {value.hidden = true; value.style.display='none';}
    });
    Array.prototype.forEach.call(root.querySelectorAll('tr'), function(row){ if (!Array.prototype.some.call(row.children, function(cell){return !cell.hidden;})) {row.hidden = true;row.style.display='none';} });
  }
  function mountReceipt(root, key) { mountReceiptCfg(root, resortCfg(key)); }
  function RC() {
    return resortCfg($('resort').value) || {name:'', labels:{invoiceNo:'Invoice No.', bookingFee:'Booking Fee', downPayment:'Down Payment', pax:'# of Pax', marketer:'Agent', checkIn:'Check-In', checkOut:'Check-Out'}};
  }
  function labelFor(k, def) { return CUSTOM_FIELD_KEYS.indexOf(k) >= 0 ? customFieldConfig(RC())[k].label : RC().labels[k] || def; }
  function applyResortUI() {
    var c = RC(), L = c.labels;
    $('lbl_invoice').textContent = L.invoiceNo + (c.invoiceMode === 'Manual' && isRequired('invoiceNo', c) ? ' *' : '');
    $('lbl_dpDate').textContent = 'Down Payment Date' + reqStar('dpDate', c);
    $('lbl_name').textContent = 'Guest Name' + reqStar('name', c); $('lbl_contact').textContent = 'Contact #' + reqStar('contact', c);
    $('lbl_mode').textContent = 'Mode of Payment' + reqStar('mode', c);
    $('lbl_stayDate').textContent = 'Reservation Date' + reqStar('stayDate', c); $('lbl_bookType').textContent = 'Booking Type' + reqStar('bookType', c);
    $('lbl_referred').textContent = 'Referred by Agent?' + reqStar('referred', c);
    // Invoice No. can be typed only when this resort's numbering is Manual (and never while editing a saved booking).
    // Random / Continuous: fully disabled (no click, focus or typing). A saved booking's number is read-only in every mode.
    var invAuto = c.invoiceMode !== 'Manual', invLocked = !!editing || invAuto;
    $('invoiceNo').disabled = invAuto;
    $('invoiceNo').readOnly = invLocked;
    $('invoiceNo').classList.toggle('auto', invLocked);
    $('invWrap').classList.toggle('inv-locked', invAuto);
    $('invWrap').title = invAuto ? 'Assigned automatically (' + (c.invoiceMode || 'Random') + ' numbering). To type invoice numbers yourself, set this resort\'s numbering to Manual in Admin Settings.'
      : editing ? 'The invoice number of a saved booking cannot be changed.' : '';
    $('invoiceNo').title = '';
    $('invoiceNo').placeholder = c.invoiceMode === 'Manual' ? 'Enter invoice number' : 'Assigned when saved';
    $('lbl_bookingFee').textContent = L.bookingFee + ' (' + CUR + ')' + reqStar('bookingFee', c);
    $('lbl_downPayment').textContent = L.downPayment + ' (' + CUR + ')' + reqStar('downPayment', c);
    $('lbl_balance').textContent = 'Balance (auto: ' + L.bookingFee.toLowerCase() + ' + additional fees - ' + L.downPayment.toLowerCase() + ')';
    $('lbl_checkIn').textContent = L.checkIn + reqStar('checkIn', c);
    $('lbl_checkOut').textContent = L.checkOut + reqStar('checkOut', c);
    $('lbl_pax').textContent = L.pax + reqStar('pax', c);
    $('lbl_marketer').textContent = L.marketer;
    applyCustomFormVisibility();
  }

  /* ---------- load the settings and use them everywhere ---------- */
  function fillSelect(id, names, withAll, allLabel) {
    var el = $(id), cur = el.value, h = withAll ? '<option value="">' + allLabel + '</option>' : '';
    var lk = /^(resort|qdResort|calResort|admResort)$/.test(id);      // update 99: the value stays the plain name
    names.forEach(function(n){ var l = lk ? lockOf_(n) : null; h += '<option' + (l ? ' value="' + attr(n) + '">' + esc(n + ' (' + l.t + ')') : '>' + esc(n)) + '</option>'; });
    el.innerHTML = h;
    if (names.indexOf(cur) > -1 || (withAll && cur === '')) el.value = cur;
  }
  function fillResortSelects() {
    var all = CFG.resorts.map(function(r){ return r.name; });
    var active = CFG.resorts.filter(function(r){ return r.active; }).map(function(r){ return r.name; });
    if (!active.length) active = all;
    fillSelect('resort', active, false);
    fillSelect('qdResort', active, false);
    fillSelect('calResort', all, false);
    fillSelect('upResort', all, true, 'All Resorts');
    fillSelect('repResort', all, true, 'All Resorts');
    fillSelect('exfResort', all, true, 'All Resorts');
    fillSelect('clResort', all, true, 'All resorts');      // update 82
    fillSelect('ex_resort', all, false);
    fillSelect('admResort', all, false);
    if (!$('resort').value && active.length) $('resort').value = active[0];
    if (!$('qdResort').value && active.length) $('qdResort').value = active[0];
  }
  function applyBusinessText() {
    $('menuSub').textContent = UiTheme.classic() ? (CFG.settings.businessName || '') + '. What would you like to do?' : (CFG.settings.businessName || '');
    $('navBiz').textContent = CFG.settings.businessName || '';
    $('agentWrap').style.display = CFG.settings.agentEnabled ? '' : 'none';
  }
  function buildModeOptions() {
    var cur = $('mode').value, list = (CFG.settings.paymentModes && CFG.settings.paymentModes.length) ? CFG.settings.paymentModes : ['Cash'];
    var h = '<option value="">Select...</option>' + list.map(function(m){ return '<option>' + esc(m) + '</option>'; }).join('');
    $('mode').innerHTML = h;
    if (cur && list.indexOf(cur) < 0) $('mode').insertAdjacentHTML('beforeend', '<option>' + esc(cur) + '</option>');
    $('mode').value = cur;
    PROOF_MODES = CFG.settings.proofModes || [];
  }
  /* ---------- IMAGE MEMORY (faster sign-in) ----------
   * Logos and backgrounds are kept in this browser (by their Drive file id; a new upload gets a new id), so a sign-in
   * does not download them again. Pictures the server has not got ready are fetched after the app is already open. */
  var IMG_PREFIX = 'rdimg_';
  function imgStoreGet_(id) { try { return id ? localStorage.getItem(IMG_PREFIX + id) : null; } catch (e) { return null; } }
  function imgStorePut_(id, data) {
    if (!id || typeof data !== 'string' || data.indexOf('data:image/') !== 0) return;
    try { if (localStorage.getItem(IMG_PREFIX + id) !== data) localStorage.setItem(IMG_PREFIX + id, data); } catch (e) {}   // full storage: just not remembered
  }
  function imgStoreIds_() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(IMG_PREFIX) === 0) out.push(k.slice(IMG_PREFIX.length)); } } catch (e) {}
    return out.slice(0, 60);
  }
  function imgOpts_() { return { lazyImg: true, have: imgStoreIds_() }; }
  /* update 63: the sign-in answer also brings the Dashboard calendar month (no separate call after the Dashboard opens) */
  function calRange_(y, m) {
    var first = y + '-' + pad2(m + 1) + '-01', last = y + '-' + pad2(m + 1) + '-' + pad2(new Date(y, m + 1, 0).getDate());
    return { from: addDays(first, -2) + ' 00:00', to: addDays(last, 2) + ' 23:59' };
  }
  var CAL_PRE = null;
  function bootOpts_() {
    var o = imgOpts_(), d = new Date(), y = calY || d.getFullYear(), m = calY ? calM : d.getMonth(), r = calRange_(y, m), res = '';
    try { res = $('calResort').value || localStorage.getItem('rd_cal_res') || ''; } catch (e) {}
    if (MV.wasOn()) res = '*';      // update 86: Multi View (the server answers one resort when it is off)
    o.cal = { resort: res, from: r.from, to: r.to };
    try { o.dev = ADMS.dev(); } catch (e) {}      // update 88: signed-in devices
    return o;
  }
  function imgHydrate_(cfg) {
    var keep = {};
    function one(obj, dataKey, idKey) {
      var id = obj && obj[idKey]; if (!id) return; keep[id] = 1;
      if (obj[dataKey]) imgStorePut_(id, obj[dataKey]); else { var d = imgStoreGet_(id); if (d) obj[dataKey] = d; }
    }
    one(cfg, 'businessLogo', 'businessLogoId');
    (cfg.resorts || []).forEach(function(r){ one(r, 'logo', 'logoId'); one(r, 'bg', 'bgId'); });
    if (cfg.businessLogoId !== undefined) {       // forget pictures this business no longer uses
      try { imgStoreIds_().forEach(function(id){ if (!keep[id]) localStorage.removeItem(IMG_PREFIX + id); }); } catch (e) {}
    }
  }
  function loadPendingImages_(cfg) {
    var ids = (cfg.pendingImages || []).filter(function(id){ return !imgStoreGet_(id); });
    if (!ids.length || !TOKEN || !(window.google && google.script)) return;
    var token = TOKEN;
    RUN.withSuccessHandler(function(map){
        if (TOKEN !== token || !map) return;
        Object.keys(map).forEach(function(id){ imgStorePut_(id, map[id]); });
        if (CFG.businessLogoId && map[CFG.businessLogoId]) CFG.businessLogo = map[CFG.businessLogoId];
        (CFG.resorts || []).forEach(function(r){ if (r.logoId && map[r.logoId]) r.logo = map[r.logoId]; if (r.bgId && map[r.bgId]) r.bg = map[r.bgId]; });
        if ($('resort').value) { mountReceipt($('receipt'), $('resort').value); update(); fitPreview(); }
      })
      .withFailureHandler(function(){})
      .getImages(token, ids);
  }
  /* Update 51: holidays. HOLS = { 'YYYY-MM-DD': [{n: name, t: 'R' | 'S' | 'O'}] } for the active ones. */
  var HOLS = {}, HOL_TYPE_TXT = {R:'Regular holiday', S:'Special non-working day', O:'Your own date'};
  function holMap_(list) {
    var m = {};
    (Array.isArray(list) ? list : []).forEach(function(h){ if (h && h.d && h.on !== false) (m[h.d] || (m[h.d] = [])).push({n:String(h.n || ''), t:h.t || 'O'}); });
    return m;
  }
  function holShort_(ds) { var d = pdate(ds + ' 00:00'); return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()] + ', ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); }
  /* Booking form: a note when the check-in, check-out or reservation date, or a night in between, is a holiday (information only). */
  function holNote_() {
    var box = $('holNote'); if (!box) return;
    var cin = ($('checkIn').value || '').slice(0, 10), cout = ($('checkOut').value || '').slice(0, 10), sd = $('stayDate').value || '';
    var days = [], seen = {};
    function add(ds, role) { if (/^\d{4}-\d{2}-\d{2}$/.test(ds) && !seen[ds]) { seen[ds] = 1; days.push([ds, role]); } }
    if (cin) {
      add(cin, 'check-in');
      if (cout > cin) { for (var d = addDays(cin, 1), n = 0; d < cout && n < 62; d = addDays(d, 1), n++) add(d, 'during the stay'); add(cout, 'check-out'); }
    }
    add(sd, 'reservation date');
    var hits = [];
    days.forEach(function(x){ (HOLS[x[0]] || []).forEach(function(h){ hits.push('<li><b>' + esc(holShort_(x[0])) + '</b> · ' + esc(h.n) + ' <span>(' + esc(HOL_TYPE_TXT[h.t] || HOL_TYPE_TXT.O) + ', ' + x[1] + ')</span></li>'); }); });
    if (!hits.length) { box.className = 'hol-note'; box.innerHTML = ''; return; }
    box.innerHTML = '<b>' + (hits.length > 1 ? 'This booking includes holidays' : 'This booking includes a holiday') + '</b><ul>' + hits.join('') + '</ul><small>Check your holiday or peak-date rate. You can still save as usual.</small>';
    box.className = 'hol-note on';
  }
  function applyConfig(cfg) {
    imgHydrate_(cfg);
    if (cfg.license) renderSub(cfg.license);
    CFG = cfg; CUR = cfg.settings.currency || '₱'; applyBoxFs(); smallApply_();      // update 88
    HOLS = holMap_(cfg.holidays);      // update 51
    RESORTS = {};
    cfg.resorts.forEach(function(r){ RESORTS[r.name] = r; });
    DEFAULT_RESORT = cfg.defaultResort || (cfg.resorts[0] && cfg.resorts[0].name) || '';
    locksSet_(cfg.resLocks || {}); LOCKS = cfg.resLocks || {};      // update 99
    fillResortSelects(); buildAgentOptions(); applyBusinessText(); buildModeOptions(); buildTypeOptions();
    if ($('resort').value) { applyResortUI(); mountReceipt($('receipt'), $('resort').value); }
    CFG_READY = true;
    MV.remember(MV.live());      // update 86: the sign-in asks for every resort's month next time
    if (calModel && calY && !!calModel.multi !== MV.live()) { try { loadCalendar(); } catch (eMv) {} }
    calPubSync_();      // update 66
    renderUpcomingSummary(); renderBanner(); renderClientReferral(LIC && LIC.referral);
    loadPendingImages_(cfg);
    syncSaveLock_(); ADMS.lock(); OFF.unlock();      // update 99
  }
  /* ---------- first-time setup wizard (6 steps, shown once to a new business) ---------- */
  var WZ = null;
  /* update 77: a new owner goes from sign-up straight into this setup. NEW_SIGNUP = {name} until the setup closes (or cannot open). */
  var NEW_SIGNUP = null;
  function welcomeText_() {
    var l = LIC || {}, when = '';
    if (l.expiresAt && !l.lifetime) { try { when = new Date(Number(l.expiresAt)).toLocaleDateString('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) {} }
    return 'Your 7-day demo is active' + (when ? ' until ' + when : '') + '. Your license key was also emailed to you for safekeeping.';
  }
  function welcomeDone_(open) {      // the setup did not open: say welcome on the Dashboard instead
    ldFree_('wiz');
    if (!NEW_SIGNUP) return;
    NEW_SIGNUP = null;
    if (!open) notify('Welcome! ' + welcomeText_(), 'ok');
  }
  function openWizard() {
    if (WZ || PROVIDER || !(window.google && google.script)) { welcomeDone_(false); return; }
    WZ = {i: 1, st: {}, adm: '', logo: '', bg: '', busy: false};
    RUN.withSuccessHandler(function(res){
        if (!res || !res.ok) { WZ = null; if (CFG) CFG.setupWizard = false; welcomeDone_(false); Bio.afterBoot(); return; }
        WZ.adm = res.adminToken;
        var rs = RESORTS[res.resort] || {}, D = res.defaults || {};
        WZ.startName = res.resort || 'My Resort';
        $('wz_name').value = WZ.startName === 'My Resort' ? '' : WZ.startName;      // the business name the sheet was created with
        $('wzNameDef').textContent = 'If skipped: "' + WZ.startName + '"';
        $('wz_style').value = rcStyle_(rs.style);
        $('wz_c1').value = rs.c1 || D.c1 || '#0b93a6'; $('wz_c2').value = rs.c2 || D.c2 || '#7ad45c';
        $('wz_terms').value = rs.terms || D.terms || ''; $('wz_notes').value = rs.notes || D.notes || '';
        $('wz_cp').value = rs.contactPerson || ''; $('wz_ph').value = rs.phone || ''; $('wz_ad').value = rs.address || ''; $('wz_web').value = rs.web || '';
        $('wzFees').innerHTML = ''; $('wzAm').innerHTML = ''; wizLine('wzFees', true); wizLine('wzAm', false);
        var wel = $('wizWel');      // update 77
        if (NEW_SIGNUP) { wel.innerHTML = '<b>You\'re signed in, ' + esc(NEW_SIGNUP.name || WZ.startName) + ' &#127881;</b>' + esc(welcomeText_()); wel.hidden = false; }
        else { wel.hidden = true; wel.innerHTML = ''; }
        $('wizBg').style.display = 'flex'; document.documentElement.classList.add('modal-open', 'wiz-on');
        wizShow(); wizInv();
        if (NEW_SIGNUP) { NEW_SIGNUP.open = true; ldFree_('wiz'); }
      })
      .withFailureHandler(function(e){ WZ = null; welcomeDone_(false); authFail(e); })
      .setupWizardBegin(TOKEN);
  }
  function wizLine(box, fee) {
    var d = document.createElement('div'); d.className = 'wiz-line' + (fee ? '' : ' am');
    d.innerHTML = '<input type="text" data-f="name" maxlength="60" placeholder="' + (fee ? 'LPG' : 'Wi-Fi') + '">' +
      (fee ? '<input type="text" data-f="amount" inputmode="decimal" placeholder="500">' : '') +
      '<button class="ghost" type="button" aria-label="Remove">&times;</button>';
    d.querySelector('button').onclick = function(){ d.remove(); wizPreview(); };
    d.querySelectorAll('input').forEach(function(x){ x.addEventListener('input', wizPreview); });
    $(box).appendChild(d);
  }
  function wizCfg() {
    var rs = RESORTS[DEFAULT_RESORT] || {}, c = {};
    for (var k in rs) c[k] = rs[k];
    var name = $('wz_name').value.trim() || (WZ && WZ.startName) || 'My Resort';
    c.name = name; if (!rs.headerName || rs.headerName === rs.name) c.headerName = name;
    c.style = $('wz_style').value; c.c1 = $('wz_c1').value; c.c2 = $('wz_c2').value;
    c.contactPerson = $('wz_cp').value.trim(); c.phone = $('wz_ph').value.trim(); c.address = $('wz_ad').value.trim(); c.web = $('wz_web').value.trim();
    c.terms = $('wz_terms').value; c.notes = $('wz_notes').value;
    c.invoiceMode = $('wz_mode').value; c.invoicePrefix = $('wz_pre').value;
    c.logo = WZ && WZ.logo || ''; c.bg = WZ && WZ.bg || '';
    return c;
  }
  function wizInvText() {
    var m = $('wz_mode').value, p = $('wz_pre').value, y = new Date().getFullYear();
    return m === 'Continuous' ? p + '00001' : m === 'Manual' ? p + '101' : p + y + '-48213';
  }
  function wizInv() { $('wzInvX').textContent = ($('wz_mode').value === 'Manual' ? 'typed by you, e.g. ' : '') + wizInvText(); wizPreview(); }
  function wizFees() {
    var out = [];
    $('wzFees').querySelectorAll('.wiz-line').forEach(function(l){ var n = l.querySelector('[data-f=name]').value.trim(), a = Number(l.querySelector('[data-f=amount]').value.replace(/[^0-9.]/g, '')) || 0; if (n) out.push({name: n, amount: a}); });
    return out;
  }
  function wizAmen() { var out = []; $('wzAm').querySelectorAll('[data-f=name]').forEach(function(x){ if (x.value.trim()) out.push(x.value.trim()); }); return out; }
  function wizPreview() {
    if ($('wz_c1t')) { $('wz_c1t').textContent = $('wz_c1').value; $('wz_c2t').textContent = $('wz_c2').value; }
    if (!WZ || (WZ.i !== 2 && WZ.i !== 5)) return;
    var box = $(WZ.i === 2 ? 'wzPrev2' : 'wzPrev5'), sc = box.querySelector('.scaler');
    try {
      var cfg = wizCfg(), root = document.createElement('div'); root.className = 'receipt';
      mountReceiptCfg(root, cfg);
      var t = new Date(), iso = t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()), d = addDays(iso, 14);
      fillMap(root, receiptMap({name:'Juan Dela Cruz', contact:'0917 123 4567', address:'Quezon City', invoiceNo: wizInvText(), dpDate: iso, bookingFee: 5000, downPayment: 1500,
        balance: 3500, mode: 'GCash', checkIn: d + 'T08:00', checkOut: d + 'T17:00', pax: 8, marketer: '', roomsIncluded: '', extraField1: '', extraField2: '', extraField3: ''}));
      var rows = wizFees().map(function(f){ return {name: f.name, p: f.amount, d: '', q: 1, on: true}; });
      if (!rows.length) rows = [{name: 'Extra item', p: 300, d: 'per item', q: 1, on: true}];
      renderReceiptFees(root, rows); setFeeCell(root, rows, '');
      sc.innerHTML = ''; sc.appendChild(root);
      var s = Math.min(1, (box.clientWidth || 320) / 800);
      sc.style.transform = 'scale(' + s + ')'; box.style.height = Math.ceil(root.offsetHeight * s) + 'px';
    } catch (e) { sc.innerHTML = ''; }
  }
  function wizShow() {
    var i = WZ.i;
    for (var p = 1; p <= 6; p++) $('wizP' + p).style.display = p === i ? 'block' : 'none';
    $('wizSub').textContent = 'Step ' + i + ' of 6';
    $('wizBar').style.width = Math.round(i / 6 * 100) + '%';
    $('wizBack').style.visibility = i > 1 ? 'visible' : 'hidden';
    $('wizNext').innerHTML = i === 6 ? 'Finish &#10003;' : 'Next &rarr;';
    var h = ''; for (var n = 1; n <= 6; n++) h += '<div class="wiz-dot ' + (n === i ? 'on' : WZ.st[n] === 'done' ? 'done' : WZ.st[n] === 'skip' ? 'skip' : '') + '">' + (WZ.st[n] === 'done' && n !== i ? '&#10003;' : n) + '</div>';
    $('wizDots').innerHTML = h; $('wizMsg').textContent = '';
    $('wizBg').scrollTop = 0;
    setTimeout(wizPreview, 0);
  }
  function wizStep(how) {
    if (!WZ || WZ.busy) return;
    if (how === 'done') {
      if (WZ.i === 1 && !$('wz_name').value.trim()) { $('wizMsg').textContent = 'Enter your resort name, or press Skip to use "' + (WZ.startName || 'My Resort') + '".'; $('wz_name').focus(); return; }
      if (WZ.i === 6) {
        var t = [['wz_dIn', 'wz_dOut', 'Day Tour'], ['wz_nIn', 'wz_nOut', 'Overnight']];
        for (var k = 0; k < t.length; k++) if (!$(t[k][0]).value || !$(t[k][1]).value) { $('wizMsg').textContent = t[k][2] + ': choose both a check-in and a check-out time.'; return; }
      }
    }
    WZ.st[WZ.i] = how;
    if (WZ.i < 6) { WZ.i++; wizShow(); } else wizFinish(false);
  }
  function wizFinish(all) {
    if (!WZ || WZ.busy) return;
    if (all) for (var n = 1; n <= 6; n++) if (WZ.st[n] !== 'done') WZ.st[n] = 'skip';
    var S = WZ.st, d = {skippedAll: !!all};
    if (S[1] === 'done') d.step1 = {name: $('wz_name').value.trim()};
    if (S[2] === 'done') d.step2 = {style: $('wz_style').value, c1: $('wz_c1').value, c2: $('wz_c2').value};
    if (S[3] === 'done') d.step3 = {invoiceMode: $('wz_mode').value, invoicePrefix: $('wz_pre').value};
    if (S[4] === 'done') d.step4 = {contactPerson: $('wz_cp').value, phone: $('wz_ph').value, address: $('wz_ad').value, web: $('wz_web').value};
    if (S[5] === 'done') d.step5 = {terms: $('wz_terms').value, notes: $('wz_notes').value};
    if (S[6] === 'done') d.step6 = {dayIn: $('wz_dIn').value, dayOut: $('wz_dOut').value, nightIn: $('wz_nIn').value, nightOut: $('wz_nOut').value, fees: wizFees(), amenities: wizAmen()};
    var pics = S[3] === 'done' ? [['logo', WZ.logo], ['bg', WZ.bg]].filter(function(p){ return p[1]; }) : [];
    WZ.busy = true;
    var btn = all ? $('wizSkipAll') : (S[6] === 'done' ? $('wizNext') : $('wizSkip'));
    setBusy(btn, true, 'Saving...'); $('wizMsg').textContent = '';
    var fail = function(e){ WZ.busy = false; setBusy(btn, false); if (authFail(e)) return; $('wizMsg').textContent = 'Could not save: ' + ((e && e.message) || e) + ' Please try again.'; };
    RUN.withSuccessHandler(function(res){
        if (!res || res.ok === false) { fail({message: (res && res.message) || 'unknown error.'}); return; }
        var name = res.resort, adm = WZ.adm;
        (function next(j){
          if (j >= pics.length) { wizClose(true); return; }
          RUN.withSuccessHandler(function(){ next(j + 1); }).withFailureHandler(function(){ next(j + 1); })
            .saveResortImage(TOKEN, adm, name, pics[j][0], pics[j][1]);
        })(0);
      })
      .withFailureHandler(fail)
      .saveSetupWizard(TOKEN, WZ.adm, d);
  }
  function wizClose(saved) {
    var skipped = WZ ? Object.keys(WZ.st).filter(function(k){ return WZ.st[k] === 'skip'; }).length : 0;
    if (WZ) setBusy($('wizNext'), false), setBusy($('wizSkip'), false), setBusy($('wizSkipAll'), false);
    WZ = null; if (CFG) CFG.setupWizard = false;
    $('wizBg').style.display = 'none'; document.documentElement.classList.remove('modal-open', 'wiz-on');
    $('wizWel').hidden = true; NEW_SIGNUP = null;      // update 77
    setTimeout(function () { Bio.afterBoot(); if (Install) Install.later(); }, 300);      // the offers that waited for the setup
    if (saved) {
      menuNote(skipped >= 6 ? 'Setup skipped. The standard settings were saved; change them anytime in Admin Settings.' :
               'Setup saved' + (skipped ? ' (' + skipped + ' skipped step' + (skipped > 1 ? 's use' : ' uses') + ' the standard settings)' : '') + '. You can change everything later in Admin Settings.');
      loadConfig();
    }
  }
  function wizPick(input, kind, txtId, boxId) {
    var f = input.files && input.files[0]; if (!f) return;
    cropPicture(f, kind, function(data){ WZ[kind] = data; $(boxId).innerHTML = '<img alt="" src="' + data + '"><span>Change</span>'; }, 'wizMsg', ($('wz_name') && $('wz_name').value || '').trim());      // update 91
    input.value = '';
  }
  (function(){
    $('wizNext').onclick = function(){ wizStep('done'); };
    $('wizSkip').onclick = function(){ wizStep('skip'); };
    $('wizBack').onclick = function(){ if (WZ && !WZ.busy && WZ.i > 1) { WZ.i--; wizShow(); } };
    $('wizSkipAll').onclick = function(){ wizFinish(true); };
    $('wz_name').addEventListener('input', function(){ $('wizMsg').textContent = ''; });
    $('wz_name').addEventListener('keydown', function(e){ if (e.key === 'Enter') wizStep('done'); });
    ['wz_style', 'wz_c1', 'wz_c2', 'wz_terms', 'wz_notes'].forEach(function(id){ $(id).addEventListener('input', wizPreview); $(id).addEventListener('change', wizPreview); });
    $('wz_mode').onchange = wizInv; $('wz_pre').onchange = wizInv;
    $('wzAddFee').onclick = function(){ wizLine('wzFees', true); };
    $('wzAddAm').onclick = function(){ wizLine('wzAm', false); };
    [['wzLogoBox', 'wz_logo', 'logo', 'wzLogoTxt'], ['wzBgBox', 'wz_bg', 'bg', 'wzBgTxt']].forEach(function(p){
      $(p[0]).onclick = function(){ $(p[1]).click(); };
      $(p[0]).onkeydown = function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(p[1]).click(); } };
      $(p[1]).onchange = function(){ wizPick(this, p[2], p[3], p[0]); };
    });
    window.addEventListener('resize', function(){ if (WZ) wizPreview(); });
  })();
  function loadConfig(cb) {
    if (!(window.google && google.script)) return;
    RUN
      .withSuccessHandler(function(cfg){ applyConfig(cfg); loadBookingTypes(); loadFees(); if (cb) cb(); })
      .withFailureHandler(function(e){ if (authFail(e)) return; menuNote('Could not load the settings: ' + e.message); })
      .getAppConfig(TOKEN);
  }

  function onResortChange() {
    CUSTOM_FIELD_KEYS.forEach(function(key){$(key).value='';});
    var cur = detailOf(domRows()), list = currentFees(), keep = {};
    list.forEach(function(f){ if (cur[f.name]) keep[f.name] = cur[f.name]; });
    applyResortUI();
    mountReceipt($('receipt'), $('resort').value);
    renderFeeList(list, keep);
    buildTypeOptions();
    applyBookType(false);      // recompute check-in/out with this resort's times
    if (!editing && !savedInvoice) { invoiceRequest++; $('invoiceNo').value=''; }
    update(); fitPreview(); checkConflict();
  }

  /* ---------- formatting helpers ---------- */
  function peso(v) {
    if (v === '' || v === null || isNaN(v)) return '';
    return CUR + Number(v).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
  }
  function fmtDate(v) {
    if (!v) return '';
    var d = new Date(v + 'T00:00:00');
    return d.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
  }
  function fmtDateTime(v) {
    if (!v) return '';
    var d = new Date(v);
    return d.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}) + ', ' +
           d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'});
  }
  function addFeeText(v) {
    if (v === '') return '';
    return /^[\d.,\s]+$/.test(v) ? peso(parseFloat(v.replace(/,/g,''))) : v;
  }

  /* ---------- live preview ---------- */
  /* ---------- additional fees ---------- */
  function feesFor(resort) {
    return fees.filter(function(f){ return !f.resort || f.resort === 'Both' || f.resort === (resort || DEFAULT_RESORT); });
  }
  function currentFees() { return feesFor($('resort').value); }
  var fees = [];     // loaded from the Fees sheet
  var CHECK_SVG = '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#1b9a3c"/><path d="M4.2 8.3l2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CROSS_SVG = '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#d9363e"/><path d="M5 5l6 6M11 5l-6 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  function attr(t) { return esc(String(t)).replace(/"/g, '&quot;'); }
  function parseDetail(t) { try { var o = JSON.parse(t || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function pesoShort(n) { return CUR + Number(n).toLocaleString('en-US', {maximumFractionDigits:2}); }
  function feeLabel(r) { return r.name + ' (' + pesoShort(r.p) + (r.d ? ' ' + r.d : '') + ')'; }
  // Rows = current fee list, with saved selections/prices applied. Fees that were booked but later removed stay listed.
  function buildFeeRows(list, detail) {
    var rows = list.map(function(f){
      var det = detail[f.name];
      return {name:f.name, p: det ? Number(det.p) : f.amount, d: det && det.d !== undefined ? det.d : f.desc,
              q: det ? (parseInt(det.q, 10) || 1) : 1, on: !!det};
    });
    Object.keys(detail).forEach(function(n){
      if (!list.some(function(f){ return f.name === n; })) {
        var det = detail[n];
        rows.push({name:n, p:Number(det.p) || 0, d:det.d || '', q:parseInt(det.q, 10) || 1, on:true});
      }
    });
    return rows;
  }
  // free amenities (0-priced) are not picked on the form: they go on every receipt of the resort automatically
  function freeRowsFor(resort) {
    return feesFor(resort).filter(function(f){ return !(Number(f.amount) > 0); }).map(function(f){ return {name:f.name, p:0, d:f.desc || '', q:1, on:true}; });
  }
  function renderFeeList(list, detail) {
    var rows = buildFeeRows(list, detail).filter(function(r){ return !isFreeFee(r); });
    var free = freeRowsFor($('resort').value);
    $('feeIncl').textContent = free.length ? 'Included free (added to the receipt automatically): ' + free.map(function(r){ return r.name; }).join(', ') : '';
    $('feeList').innerHTML = rows.length ? rows.map(function(r){
      return '<label class="fee-row" data-name="' + attr(r.name) + '" data-p="' + r.p + '" data-d="' + attr(r.d) + '">' +
        '<input type="checkbox" class="fee-cb"' + (r.on ? ' checked' : '') + '>' +
        '<span class="fee-name">' + esc(r.name) + '<small>' + esc(pesoShort(r.p) + (r.d ? ' ' + r.d : '')) + '</small></span>' +
        '<input type="number" class="fee-qty" min="1" value="' + r.q + '" title="Quantity"' + (r.on ? '' : ' style="display:none"') + '></label>';
    }).join('') : '<div style="padding:8px 0;color:var(--muted);font-size:13px">No chargeable add-ons set up.</div>';
    applyPaymentLock();
  }
  function domRows() {
    return Array.prototype.map.call(document.querySelectorAll('#feeList .fee-row'), function(el){
      var q = parseInt(el.querySelector('.fee-qty').value, 10);
      return {name: el.getAttribute('data-name'), p: parseFloat(el.getAttribute('data-p')) || 0,
              d: el.getAttribute('data-d') || '', q: q > 0 ? q : 1, on: el.querySelector('.fee-cb').checked};
    });
  }
  function feesTotal(rows) { return rows.reduce(function(t, r){ return t + (r.on ? r.p * r.q : 0); }, 0); }
  function detailOf(rows) { var o = {}; rows.forEach(function(r){ if (r.on) o[r.name] = {q:r.q, p:r.p, d:r.d}; }); return o; }
  function summaryOf(rows) {
    return rows.filter(function(r){ return r.on; }).map(function(r){
      return r.name + (r.q > 1 ? ' x' + r.q : '') + ' (' + pesoShort(r.p * r.q) + ')';
    }).join('; ');
  }
  function isFreeFee(r) { return !(Number(r.p) > 0); }      // a 0-priced add-on is a free amenity
  function renderReceiptFees(root, rows) {
    var ul = root.querySelector('#p_feeList'); if (!ul) return;
    var cfg = root.__cfg || {}, availedOnly = cfg.addonMode === 'Availed';
    var T1 = cfg.style === 'Modern 1' || root.classList.contains('mx') ? m1Theme_(cfg) : null, CK = T1 ? m1Check_(cfg.style === 'Modern 1' ? T1.P : T1.Stxt) : CHECK_SVG, CX = T1 ? M1_CROSS : CROSS_SVG, CA = T1 ? m1Check_(T1.P) : CHECK_SVG;   // update 53
    var paid = rows.filter(function(r){ return !isFreeFee(r) && (!availedOnly || r.on); }), free = rows.filter(isFreeFee);
    ul.innerHTML = paid.length ? paid.map(function(r){
      return '<li>' + (r.on ? CK : CX) + '<span>' + esc(feeLabel(r)) + (r.on && r.q > 1 ? ' &times; ' + r.q : '') + '</span></li>';
    }).join('') : '<li class="fee-none"><span>' + (availedOnly ? 'No add-ons availed' : 'None') + '</span></li>';
    var box = root.querySelector('#p_amenBox'), al = root.querySelector('#p_amenList');
    if (box && al) {
      box.style.display = free.length ? '' : 'none';
      al.innerHTML = free.map(function(r){ return '<li>' + CA + '<span>' + esc(r.name) + (r.d && !/^free$/i.test(r.d) ? ' (' + esc(r.d) + ')' : '') + '</span></li>'; }).join('');
    }
    m1FitSoon_(root);
  }
  function setFeeCell(root, rows, legacyText) {
    var cell = root.querySelector('#p_additionalFees'); if (!cell) return;
    var on = rows.filter(function(r){ return r.on && !isFreeFee(r); });      // free amenities have their own box
    if (!on.length) { cell.textContent = legacyText || 'None'; return; }
    cell.innerHTML = '<b>' + esc(peso(feesTotal(rows))) + '</b><div class="fee-sum">' +
      esc(on.map(function(r){ return r.name + (r.q > 1 ? ' x' + r.q : ''); }).join(', ')) + '</div>';
  }
  function loadFees() {
    if (!(window.google && google.script)) return;
    RUN.withSuccessHandler(applyFees_).getFees(TOKEN);
  }
  function applyFees_(list) {
    var keep = detailOf(domRows());
    fees = list || []; renderFeeList(currentFees(), keep); update(); fitPreview();
  }

  /* ---------- agent referral ---------- */
  function referredVal() { var r = document.querySelector('input[name=referred]:checked'); return r ? r.value : 'No'; }
  function pctVal() {
    var r = document.querySelector('input[name=agentPct]:checked');
    if (!r) return '';
    if (r.value === 'other') { var v = parseFloat($('agentPctOther').value); return isNaN(v) ? '' : v; }
    return parseFloat(r.value);
  }
  function agentNameVal() { return referredVal() === 'Yes' ? $('marketer').value.trim() : ''; }
  // Agent pay = percentage of the Booking Fee only (additional fees are NOT included)
  function agentPayVal() {
    if (referredVal() !== 'Yes') return '';
    var fee = parseFloat($('bookingFee').value), p = pctVal();
    if (isNaN(fee) || p === '' || isNaN(p)) return '';
    return Math.round(fee * p) / 100;
  }
  function setReferred(v) { var r = document.querySelector('input[name=referred][value="' + v + '"]'); if (r) r.checked = true; }
  function buildAgentOptions() {
    var st = CFG.settings, h = '';
    st.agentOptions.forEach(function(p){ h += '<label class="rd"><input type="radio" name="agentPct" value="' + p + '"> ' + p + '%</label>'; });
    h += '<label class="rd"><input type="radio" name="agentPct" value="other"> Other</label>' +
         '<input id="agentPctOther" type="number" min="0" max="100" step="0.1" placeholder="%" style="display:none;width:80px;padding:7px 8px">';
    $('pctRadios').innerHTML = h;
    $('agentPctOther').addEventListener('input', update);
    setPct(st.agentDefault);
    if (!st.agentEnabled) setReferred('No');
  }
  function setPct(v) {
    if (!document.querySelector('input[name=agentPct][value="other"]')) return;
    var n = parseFloat(v), std = CFG.settings.agentOptions;
    if (isNaN(n)) n = CFG.settings.agentDefault;
    if (std.indexOf(n) > -1) { document.querySelector('input[name=agentPct][value="' + n + '"]').checked = true; $('agentPctOther').value = ''; }
    else { document.querySelector('input[name=agentPct][value="other"]').checked = true; $('agentPctOther').value = n; }
  }
  function showAgentUI() {
    var yes = referredVal() === 'Yes';
    $('agentBox').style.display = yes ? '' : 'none';
    var oth = document.querySelector('input[name=agentPct][value="other"]');
    if (!oth) return;
    var other = oth.checked;
    $('agentPctOther').style.display = other ? '' : 'none';
    var pay = agentPayVal(), p = pctVal();
    $('agentPay').innerHTML = !yes ? '' : (pay === '' ? 'Agent Pay: <small>enter the booking fee and percentage</small>'
      : 'Agent Pay: ' + esc(peso(pay)) + ' <small>(' + p + '% of the ' + esc(peso(parseFloat($('bookingFee').value))) + ' booking fee, additional fees not included)</small>');
  }

  function receiptMap(d) {
    var fee = parseFloat(d.bookingFee), dp = parseFloat(d.downPayment), bal = parseFloat(d.balance);
    if (isNaN(bal) && !isNaN(fee)) bal = fee - (isNaN(dp) ? 0 : dp);
    var ci = d.checkIn || '', co = d.checkOut || '';
    return {
      name: d.name || '', contact: d.contact || '', address: d.address || '', invoiceNo: d.invoiceNo || '',
      dpDate: fmtDate(d.dpDate || d.bookingDate), bookingDate: fmtDate(d.dpDate || d.bookingDate), stayDate: fmtDate(ci.slice(0, 10)),
      bookingFee: peso(fee), downPayment: peso(dp), balance: peso(bal),
      mode: d.mode || '', checkIn: fmtDateTime(ci), checkOut: fmtDateTime(co),
      pax: d.pax || '', marketer: d.marketer || '',
      bookType: d.bookType ? bookingTypeName({bookType:d.bookType, checkIn:ci, checkOut:co}, d.resort) : '',
      roomsIncluded:d.roomsIncluded === undefined || d.roomsIncluded === null ? '' : String(d.roomsIncluded),
      extraField1:d.extraField1 === undefined || d.extraField1 === null ? '' : String(d.extraField1),
      extraField2:d.extraField2 === undefined || d.extraField2 === null ? '' : String(d.extraField2),
      extraField3:d.extraField3 === undefined || d.extraField3 === null ? '' : String(d.extraField3)
    };
  }
  function fillMap(root, map) {
    for (var k in map) { var el = root.querySelector('#p_' + k); if (el) el.textContent = map[k]; }
    applyCustomReceiptVisibility(root);
  }

  function update() {
    var fee = parseFloat($('bookingFee').value);
    var dp  = parseFloat($('downPayment').value);
    var frozen = null;          // amounts are editable on every booking (update 31)
    var rows = domRows(), ft = frozen ? Number(frozen.feesTotal)||0 : feesTotal(rows);
    $('additionalFees').value = frozen ? frozen.additionalFees : summaryOf(rows);
    $('feesDetail').value = frozen ? frozen.feesDetail : JSON.stringify(detailOf(rows));
    $('feeTotal').textContent = ft || rows.some(function(r){ return r.on; }) ? 'Additional fees total: ' + peso(ft) : '';
    var bal = frozen ? Number(frozen.balance)||0 : (isNaN(fee) ? '' : (fee + ft - (isNaN(dp) ? 0 : dp)));
    $('balance').value = bal === '' ? '' : bal.toFixed(2);
    editTotals_(fee, dp, ft);

    var root = $('receipt');
    fillMap(root, receiptMap({
      name: $('name').value, contact: $('contact').value, address: $('address').value, invoiceNo: $('invoiceNo').value,
      dpDate: $('dpDate').value, bookingDate: $('dpDate').value,
      bookingFee: $('bookingFee').value, downPayment: $('downPayment').value, balance: bal,
      mode: $('mode').value, checkIn: $('checkIn').value, checkOut: $('checkOut').value, bookType: $('bookType').value, resort: $('resort').value,
      pax: $('pax').value, marketer: agentNameVal(), roomsIncluded:$('roomsIncluded').value,extraField1:$('extraField1').value,extraField2:$('extraField2').value,extraField3:$('extraField3').value
    }));
    setAgentRow_(root, referredVal() !== 'Yes');
    var rrows = rows.concat(freeRowsFor($('resort').value).filter(function(f){ return !rows.some(function(r){ return r.name === f.name; }); }));
    renderReceiptFees(root, rrows);
    setFeeCell(root, rrows, frozen && ft ? peso(ft) + (frozen.additionalFees ? ' - ' + frozen.additionalFees : '') : '');
    showAgentUI();
  }

  /* Modify form: Grand Total and Remaining Balance (read-only) follow the fee, down payment and add-ons as they change. */
  function editTotals_(fee, dp, ft) {
    var box = $('edTotals'); if (!box) return;
    if (!editing) { box.style.display = 'none'; return; }
    box.style.display = '';
    fee = isNaN(fee) ? 0 : fee; dp = isNaN(dp) ? 0 : dp;
    var xtra = editing.extras || 0, paid0 = editing.paidLater || 0, grand = fee + ft + xtra, remain = Math.round((grand - dp - paid0) * 100) / 100, paid = paid0;
    if (remain < -0.004 && paid0 > 0) { paid = Math.max(0, Math.round((paid0 + remain) * 100) / 100); remain = Math.round((grand - dp - paid) * 100) / 100; }   // lowered amount: the settled amount follows
    editing.paidAdjusted = paid !== paid0 ? paid : null;
    $('edGrand').value = peso(grand) + (xtra ? '  (incl. ' + peso(xtra) + ' extra charges)' : '');
    $('edPaidWrap').style.display = paid0 ? '' : 'none'; $('edPaid').value = peso(paid) + (paid !== paid0 ? '  (was ' + peso(paid0) + ')' : '');
    $('edRemain').value = peso(Math.max(0, remain));
    editing.overpaid = remain < -0.004 ? -remain : 0;
    var st = $('edState'), closedish = editing.wasSettled || paid > 0;
    if (dp > fee + 0.004) { st.className = 'ed-state over'; st.textContent = 'The down payment can\u2019t be more than the booking fee.'; }
    else if (editing.overpaid) { st.className = 'ed-state over'; st.textContent = 'Overpaid by ' + peso(editing.overpaid) + '. The payments already received are more than the new total. Check the amounts before saving.'; }
    else if (!closedish) { st.className = 'ed-state'; st.textContent = ''; }
    else if (remain < 0.005) { st.className = 'ed-state ok'; st.textContent = (editing.paidAdjusted !== null ? 'Fully settled. The settled amount is lowered from ' + peso(paid0) + ' to ' + peso(paid) + ' to match the new total. ' : 'Fully paid. ') + (editing.closed ? 'Saving closes the booking again (settled).' : 'The booking stays settled.'); }
    else { st.className = 'ed-state due'; st.textContent = 'Guest owes ' + peso(remain) + '. Saving keeps it open (Balance due) until you use Mark as Paid.'; }
  }
  function fitPreview() {
    var wrap = $('previewWrap'), sc = $('scaler'), r = $('receipt');
    if (!wrap.clientWidth) return;
    var s = Math.min(1, wrap.clientWidth / 800);
    sc.style.transform = 'scale(' + s + ')';
    wrap.style.height = (r.offsetHeight * s) + 'px';
  }

  function setStatus(msg, cls) { var s = $('status'); s.textContent = msg; s.className = cls || ''; if (cls === 'ok' && msg && !UiTheme.classic()) notify(msg); }

  /* ---------- payment proof ---------- */
  var proofData = '', proofSent_ = '';      // update 64: the screenshot already saved with this booking
  var PROOF_MODES = ['GCash','Maya','Bank Transfer'];      // replaced by the Business settings
  function toggleProof() {
    var show = PROOF_MODES.some(function(m){ return m.toLowerCase() === String($('mode').value).toLowerCase(); }) && !!$('mode').value;
    $('proofBox').style.display = show ? 'block' : 'none';
    if (!show) clearProof();
  }
  function clearProof() { proofData = ''; proofUp = null; $('proofFile').value = ''; $('proofPrev').style.display = 'none'; }
  /* Update 36: the screenshot is uploaded right after it is attached, while the rest of the form is filled in, so Save
   * does not wait for Drive. If that upload is still running at Save, the save waits for it; if it failed, the
   * screenshot is sent with the save as before. Update 94: a failed upload is tried once more after 3 seconds, unless
   * Save is already waiting for it. */
  var proofUp = null;
  function startProofUpload_(data) {
    if (!TOKEN || !data || OFF.isOn() || TOKEN === 'offline') return;      // update 78: offline, the screenshot goes with the sync
    var prev = proofUp, job = { state: 'up', data: data, id: '', waiters: [], tries: 0, timer: 0 }, session = TOKEN;
    proofUp = job;
    var done = function(id){ job.state = 'done'; job.id = id || ''; var w = job.waiters; job.waiters = []; w.forEach(function(f){ try { f(); } catch (e) {} }); };
    var send = function(){
      job.timer = 0;
      if (proofUp !== job || TOKEN !== session || OFF.isOn()) { done(''); return; }      // replaced, removed, signed out or offline by now
      job.tries++;
      RUN.withSuccessHandler(function(r){ done(TOKEN === session && r && r.ok ? r.id : ''); })
         .withFailureHandler(function(e){
           var why = String((e && e.message) || e || '');
           if (job.tries < 2 && !job.waiters.length && proofUp === job && TOKEN === session && !/SESSION_EXPIRED|LICENSE_BLOCKED/.test(why)) { job.timer = setTimeout(send, 3000); return; }
           done('');
         })
         .uploadProof(TOKEN, data, prev && prev.id ? prev.id : '');
    };
    job.giveUp = function(){ if (job.timer) { clearTimeout(job.timer); job.timer = 0; done(''); } };
    send();
  }
  function proofThen_(go) {                      // runs go() once the screenshot upload (if any) has finished
    var job = proofUp;
    if (!job || job.state !== 'up' || job.data !== proofData) { go(); return; }
    if (job.timer) { job.giveUp(); go(); return; }      // update 94: between two tries: the screenshot goes with this save
    setStatus('Uploading the payment screenshot...');
    job.waiters.push(go);
  }
  function applyProof_(data) {                   // the uploaded file instead of the picture itself
    if (data && data.proof && proofUp && proofUp.state === 'done' && proofUp.id && proofUp.data === data.proof) { data.proofId = proofUp.id; data.proof = ''; }
    return data;
  }
  function shrinkImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        var max = 1000, sc = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = function(){ setStatus('Could not read that image.', 'err'); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- upcoming bookings / overlap ---------- */
  var upcoming = [];
  function loadUpcoming(cb, quiet) {
    if (!(window.google && google.script)) { upcoming = []; if (cb) cb(); return; }
    (quiet ? google.script.run : RUN).withSuccessHandler(function(list){ upcoming = list || []; checkConflict(); if (cb) cb(); })
      .withFailureHandler(function(e){ if (authFail(e)) return; setStatus('Could not load bookings: ' + e.message, 'err'); })
      .getUpcomingBookings(TOKEN);
  }
  function overlaps(b) {
    var a1 = $('checkIn').value, a2 = $('checkOut').value;
    if (!a1 || !a2) return false;
    if (b.status === 'Canceled') return false;
    if ((b.resort || DEFAULT_RESORT) !== $('resort').value) return false;
    if (b.invoiceNo === $('invoiceNo').value) return false;
    var s1 = a1.replace('T',' '), s2 = a2.replace('T',' ');
    return s1 < b.checkOut && s2 > b.checkIn;
  }
  /* Double-booking guard: while the check-in/check-out overlaps another active booking at the same resort,
   * every Save button is disabled and saving is refused. (The server checks again before writing.)
   * Editing a booking without changing its dates or resort is still allowed, so older overlaps can be fixed. */
  var hasConflict = false;
  var SAVE_BTNS = ['btnDownload', 'btnSaveRecord', 'btnSaveChanges', 'btnSaveGen', 'btnSaveOnly'];
  function datesUnchanged_() { return !!(editing && editing.original && editing.original.checkIn === $('checkIn').value && editing.original.checkOut === $('checkOut').value); }
  function dblWarn_() { var r = RESORTS[$('resort').value] || {}; return r.dblWarn === true; }      // update 88: this resort is set to Warn only
  function conflictBlocks_() { return hasConflict && !datesUnchanged_() && !dblWarn_(); }
  var CONFLICT_MSG = 'These dates overlap another booking at this resort. Change the check-in or check-out before saving.';
  function syncSaveLock_() {
    var lk = lockForm_(), block = lk || conflictBlocks_();      // update 99: lk
    SAVE_BTNS.forEach(function(id){
      var b = $(id); if (!b) return;
      if (block) { b.disabled = true; b.title = lk ? 'Booking is locked' : CONFLICT_MSG; b.setAttribute('data-conflict-lock', '1'); b.classList.add('conflict-locked'); }
      else if (b.getAttribute('data-conflict-lock')) { b.removeAttribute('data-conflict-lock'); b.title = ''; b.classList.remove('conflict-locked'); if (!saving) b.disabled = false; }
    });
  }
  function checkConflict() {
    holNote_();      // update 51
    var w = $('conflictWarn'), ok = $('conflictOk');
    w.style.display = ok.style.display = 'none';
    hasConflict = false;
    if (!$('checkIn').value || !$('checkOut').value) { syncSaveLock_(); return; }
    var hits = upcoming.filter(overlaps);
    if (hits.length) {
      hasConflict = true;
      w.innerHTML = '<b>Date conflict</b>' + (datesUnchanged_() ? ' (already saved this way; you can still save other changes)' : dblWarn_() ? ' &mdash; this resort is set to Warn only, so you can still save' : ' &mdash; saving is blocked until the dates are changed') + ': ' + hits.map(function(b){
        return esc(b.name) + ' &middot; ' + esc(b.invoiceNo) + ' (' + fmtDateTime(b.checkIn.replace(' ','T')) + ' to ' + fmtDateTime(b.checkOut.replace(' ','T')) + ')';
      }).join('; ');
      w.style.display = 'block';
    } else { ok.style.display = 'block'; }
    syncSaveLock_();
  }
  var showCanceled = false;
  function renderUpcoming() {
    var box = $('upList');
    var q = $('upSearch').value.trim().toLowerCase();
    var rfs = MSF.vals('upResort'), rf = rfs.length === 1 ? rfs[0] : '', sts = MSF.vals('upStatus');      // update 82: several resorts and statuses at once
    var inScope = function(b){ return MSF.has('upResort', b.resort || DEFAULT_RESORT); };
    var stOf = function(b){ return b.status === 'Canceled' ? 'can' : (b.balance > 0 ? 'bal' : 'paid'); };
    showCanceled = sts.indexOf('can') >= 0;
    var cnt = {bal:0, paid:0, can:0}, rc = {};
    upcoming.forEach(function(b){ if (b.status !== 'Canceled') { var r0 = b.resort || DEFAULT_RESORT; rc[r0] = (rc[r0] || 0) + 1; } if (inScope(b)) cnt[stOf(b)]++; });
    MSF.counts('upStatus', cnt); MSF.counts('upResort', rc);
    var canceledCount = cnt.can;
    $('btnToggleCanceled').textContent = (showCanceled ? 'Hide' : 'Show') + ' Canceled Bookings (' + canceledCount + ')';
    var rows = [];
    upcoming.forEach(function(b, i){
      if (!inScope(b)) return;
      if (sts.length ? sts.indexOf(stOf(b)) < 0 : b.status === 'Canceled') return;
      if (q && b.invoiceNo.toLowerCase().indexOf(q) < 0 && b.name.toLowerCase().indexOf(q) < 0) return;
      rows.push({b:b, i:i});
    });
    if (!rows.length) {
      box.innerHTML = '<div class="empty">' + (q ? 'No bookings match "' + esc($('upSearch').value.trim()) + '".' : (sts.length || rfs.length > 1) ? 'No upcoming bookings match these filters.' : (rf ? 'No upcoming bookings for ' + esc(rf) + '.' : 'No upcoming bookings found.')) + '</div>';
      return;
    }
    box.innerHTML = rows.map(function(r){
      var b = r.b, canceled = (b.status === 'Canceled');
      var c = overlaps(b), dis = lockOf_(b.resort || DEFAULT_RESORT) ? ' disabled' : '';      // update 99: dis
      var pay = canceled ? '<span class="badge canceled">Canceled</span>'
        : (b.balance > 0
            ? '<span class="badge pending">Pending balance: ' + esc(peso(b.balance)) + '</span>'
            : '<span class="badge paid">Fully paid</span>');
      return '<div class="bk' + (canceled ? ' canceled' : (c ? ' conflict' : '')) + '"><b>' + esc(b.name) + '</b><span class="chip">' + esc(b.resort || DEFAULT_RESORT) + '</span>' + lockBadge_(b.resort || DEFAULT_RESORT) + pay + rvBadge_(b.invoiceNo, b.proofs, b.name) +
        (c ? '<span class="tag">Overlaps your dates</span>' : '') +
        '<div class="dt">In: ' + esc(fmtDateTime(b.checkIn.replace(' ','T'))) + '</div>' +
        '<div class="dt">Out: ' + esc(fmtDateTime(b.checkOut.replace(' ','T'))) + '</div>' +
        (b.bookType ? '<div class="dt">Type: ' + esc(bookingTypeName(b)) + '</div>' : '') + '<div class="dt">' + esc(b.invoiceNo) + (b.pax ? ' &middot; ' + esc(b.pax) + ' pax' : '') + '</div>' +
        (b.notes ? '<div class="up-notes"><b>Notes:</b> ' + esc(b.notes) + '</div>' : '') +
        '<div class="actions">' +
          (canceled ? '' : '<button type="button" class="btn-regen" data-i="' + r.i + '">Regenerate Receipt</button><button type="button" class="btn-edit"' + dis + ' data-i="' + r.i + '">Modify</button><button type="button" class="btn-cancel"' + dis + ' data-i="' + r.i + '">Cancel Booking</button>') +
          '<button type="button" class="btn-delperm"' + dis + ' data-i="' + r.i + '">Delete</button></div></div>';
    }).join('');
  }
  var pendingDelete = null;
  function askDelete(i) {
    pendingDelete = upcoming[i];
    $('confirmText').textContent = 'Booking of ' + pendingDelete.name + ' (' + pendingDelete.invoiceNo + '), ' +
      fmtDateTime(pendingDelete.checkIn.replace(' ','T')) + ' to ' + fmtDateTime(pendingDelete.checkOut.replace(' ','T')) + '.';
    $('btnDelete').disabled = false; $('btnDelete').textContent = 'Yes, Cancel Booking';
    $('confirmBg').style.display = 'flex';
  }
  function doDelete() {
    if (!pendingDelete) return;
    var inv = pendingDelete.invoiceNo;
    $('btnDelete').disabled = true; $('btnDelete').textContent = 'Canceling...';
    RUN
      .withSuccessHandler(function(res){
        $('confirmBg').style.display = 'none';
        if (!res.ok) { setStatus(res.message, 'err'); }
        else {
          setStatus('Booking ' + inv + ' was canceled.', 'ok');
          if (savedInvoice === inv) savedInvoice = '';
        }
        pendingDelete = null;
        if (res.ok) {      // update 63: shown as canceled at once, then checked with the server quietly
          upcoming.forEach(function(b){ if (b.invoiceNo === inv) b.status = 'Canceled'; });
          renderUpcoming(); recountUpcoming_(); dashLoadedAt = 0;
          loadUpcoming(renderUpcoming, true);
        } else { $('upList').innerHTML = skelCards(3); loadUpcoming(renderUpcoming); }
      })
      .withFailureHandler(function(e){ if (authFail(e)) return;
        $('confirmBg').style.display = 'none';
        setStatus('Could not cancel: ' + e.message, 'err');
      })
      .cancelBooking(TOKEN, inv);
  }
  /* ---------- permanent delete (needs a random 6-digit number typed back) ---------- */
  var pendingPermDelete = null, permCode = '';
  function permDeleteReady() { $('btnDelBkGo').disabled = !(permCode && $('delBkInput').value.length === 6); }
  function askPermDelete(i) {
    var b = upcoming[i];
    if (!b) return;
    if (!(window.google && google.script)) return;
    pendingPermDelete = b; permCode = '';
    $('delBkText').textContent = 'Booking of ' + b.name + ' (' + b.invoiceNo + '), ' + b.resort + ', ' +
      fmtDateTime(b.checkIn.replace(' ','T')) + ' to ' + fmtDateTime(b.checkOut.replace(' ','T')) + '.';
    $('delBkCode').textContent = '------'; $('delBkInput').value = ''; $('delBkMsg').textContent = '';
    permDeleteReady();
    $('delBkBg').style.display = 'flex';
    RUN
      .withSuccessHandler(function(r){
        if (!pendingPermDelete || pendingPermDelete.invoiceNo !== b.invoiceNo) return;
        if (!r.ok) { $('delBkMsg').textContent = r.message; return; }
        permCode = r.code; $('delBkCode').textContent = r.code; $('delBkInput').focus(); permDeleteReady();
      })
      .withFailureHandler(function(e){ if (authFail(e)) return; $('delBkMsg').textContent = 'Could not start the delete: ' + e.message; })
      .requestBookingDelete(TOKEN, b.invoiceNo);
  }
  function closePermDelete() { $('delBkBg').style.display = 'none'; pendingPermDelete = null; permCode = ''; $('delBkInput').value = ''; $('delBkCode').textContent = '------'; }
  function doPermDelete() {
    if (!pendingPermDelete || !permCode) return;
    var typed = $('delBkInput').value.trim();
    if (typed !== permCode) { $('delBkMsg').textContent = 'That number does not match. Please type the number shown above.'; return; }
    var inv = pendingPermDelete.invoiceNo, btn = $('btnDelBkGo');
    setBusy(btn, true, 'Deleting...'); $('delBkMsg').textContent = '';
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) {
          $('delBkMsg').textContent = r.message;
          if (r.expired) { permCode = ''; $('delBkCode').textContent = '------'; }
          permDeleteReady(); return;
        }
        closePermDelete();
        if (savedInvoice === inv) savedInvoice = '';
        upMsg('Booking ' + inv + ' was permanently deleted.', 'ok');
        $('upList').innerHTML = skelCards(3);
        loadUpcoming(renderUpcoming);
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; $('delBkMsg').textContent = 'Could not delete: ' + e.message; permDeleteReady(); })
      .deleteBooking(TOKEN, inv, typed);
  }

  function openUpcoming() {
    $('modalBg').style.display = 'flex';
    $('upSearch').value = ''; MSF.set('upResort', [], true); MSF.set('upStatus', [], true); showCanceled = false; upMsg('');
    $('upList').innerHTML = skelCards(3);
    loadUpcoming(renderUpcoming);
  }

  /* ---------- duplicate invoice ---------- */
  function showInvNotice(msg) { var n = $('invNotice'); n.textContent = msg; n.style.display = msg ? 'block' : 'none'; }
  var invoiceRequest = 0;
  function requestInvoice() {
    showInvNotice('');
    var resort = $('resort').value, seq = ++invoiceRequest;
    if (RC().invoiceMode === 'Manual') { $('invoiceNo').value = ''; update(); return; }
    if (!(window.google && google.script)) { $('invoiceNo').value = (RC().invoicePrefix || CFG.settings.invoicePrefix || 'INV#') + '00001'; update(); return; }
    RUN.withSuccessHandler(function(n){ if (seq !== invoiceRequest || resort !== $('resort').value || editing || savedInvoice) return; $('invoiceNo').value = n; update(); })
      .withFailureHandler(function(e){ if (!authFail(e)) showInvNotice('Could not get an invoice number: ' + e.message); }).getNextInvoiceNo(TOKEN, resort);
  }
  function verifyInvoice() {
    if (OFF.isOn()) return;      // update 78
    var v = $('invoiceNo').value.trim(), resort = $('resort').value;
    if (!(window.google && google.script) || editing || v === savedInvoice) return;
    if (!v) return;
    RUN.withSuccessHandler(function(res){
      if (resort !== $('resort').value || v !== $('invoiceNo').value.trim()) return;
      if (res.exists) {
        if (res.manual) { showInvNotice('Invoice ' + v + ' is already used. Enter a different number.'); return; }
        requestInvoice(); showInvNotice('That invoice is already used. The next available number will be used.');
      } else showInvNotice('');
    }).withFailureHandler(function(e){ if (!authFail(e)) showInvNotice(e.message); }).checkInvoice(TOKEN, v, resort);
  }

  /* ---------- new booking ---------- */
  function newBooking() {
    OFF.formReset();      // update 78
    if (editing && editing.closed && !editing.done) { editing.done = true; releaseReopen_(editing.invoiceNo); }
    FIELDS.forEach(function(f){ $(f).value = ''; });
    $('stayDate').value = ''; $('bookType').value = ''; applyBookType(false);
    setReferred('No'); setPct(CFG.settings.agentDefault);
    editing = null; $('invoiceNo').readOnly = false; applyEditUI(); markMissing([]);
    renderFeeList(currentFees(), {});
    clearProof(); toggleProof(); checkConflict(); savedInvoice = ''; showInvNotice('');
    var t = new Date(); $('dpDate').value = t.getFullYear() + '-' + ('0'+(t.getMonth()+1)).slice(-2) + '-' + ('0'+t.getDate()).slice(-2);
    update(); fitPreview(); setStatus('');
    applyResortUI(); invoiceRequest++;
    if (isRequired('referred')) clearReferred();                    // required: the user must answer Yes or No
  }


  /* ---------- DOWNLOAD FOLDER (update 36) ----------
   * Chrome and Edge on a computer can save into a folder the user picks (File System Access API). The choice is kept in
   * this browser only: the folder in IndexedDB, the mode ('folder' or 'browser') in localStorage. The first PDF or picture
   * download asks where to save; later ones save there directly. If the folder was moved or deleted, or the browser
   * wants permission again, the user is asked before anything is saved. Other browsers (phones, Safari, Firefox) download
   * as before, into the browser's own Downloads folder. */
  var DL = (function(){
    var DBN = 'rd_downloads', STN = 'h', MODE = 'rd_dl_mode', handle = null, loaded = null, waiting = null;
    function supported() { try { return !!(window.showDirectoryPicker && window.isSecureContext && window.top === window.self && window.indexedDB); } catch (e) { return false; } }
    function mode() { try { return localStorage.getItem(MODE) || ''; } catch (e) { return ''; } }
    function setMode(m) { try { if (m) localStorage.setItem(MODE, m); else localStorage.removeItem(MODE); } catch (e) {} }
    function db(write, fn) {
      return new Promise(function(res, rej){
        var r = indexedDB.open(DBN, 1);
        r.onupgradeneeded = function(){ r.result.createObjectStore(STN); };
        r.onerror = function(){ rej(r.error); };
        r.onsuccess = function(){
          var d = r.result, tx, q;
          try { tx = d.transaction(STN, write ? 'readwrite' : 'readonly'); q = fn(tx.objectStore(STN)); }
          catch (e) { try { d.close(); } catch (e2) {} rej(e); return; }      // e.g. a folder this browser can't keep
          tx.oncomplete = function(){ d.close(); res(q && q.result); }; tx.onerror = tx.onabort = function(){ d.close(); rej(tx.error); };
        };
      });
    }
    function load() { if (!supported()) return Promise.resolve(null); if (!loaded) loaded = db(false, function(s){ return s.get('folder'); }).then(function(h){ handle = h || null; return handle; }, function(){ return null; }); return loaded; }
    function remember(h) { handle = h; loaded = Promise.resolve(h); setMode(h ? 'folder' : ''); return db(true, function(s){ return h ? s.put(h, 'folder') : s.delete('folder'); }).catch(function(){}); }
    function exists(h) { var it = h.keys ? h.keys() : h.values(); return it.next().then(function(){ return true; }, function(e){ return !(e && (e.name === 'NotFoundError' || e.name === 'NotReadableError')); }); }
    function where(h) { return h ? h.name : ''; }
    function toast(msg) { var t = $('dlToast'); if (!t) return; t.textContent = msg; t.classList.remove('err'); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove('on'); }, 4200); }
    function browserSave(blob, name) {
      var a = document.createElement('a'), url = URL.createObjectURL(blob);
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 4000);
      return { where: 'browser', file: name };
    }
    function freeName(dir, name) {
      var dot = name.lastIndexOf('.'), base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '', n = 1;
      function next() {
        var cand = n === 1 ? name : base + ' (' + n + ')' + ext;
        return dir.getFileHandle(cand).then(function(){ n++; if (n > 99) return base + ' (' + Date.now() + ')' + ext; return next(); }, function(){ return cand; });
      }
      return next();
    }
    function writeTo(dir, blob, name) {
      return freeName(dir, name).then(function(file){
        return dir.getFileHandle(file, { create: true }).then(function(fh){ return fh.createWritable(); })
          .then(function(w){ return w.write(blob).then(function(){ return w.close(); }); })
          .then(function(){ return { where: 'folder', folder: where(dir), file: file }; });
      });
    }
    // The prompt. why: 'first' | 'gone' | 'perm'. Resolves to {kind:'folder'|'browser'|'once'} or null (closed).
    function ask(why) {
      if (waiting) return waiting.p;
      var res, p = new Promise(function(r){ res = r; }); waiting = { p: p, res: res };
      var name = where(handle);
      $('dlTitle').textContent = why === 'gone' ? 'Your download folder can’t be found' : why === 'perm' ? 'Allow saving to your download folder?' : 'Where should downloads be saved?';
      $('dlText').innerHTML = why === 'gone' ? '<b>' + esc(name) + '</b> was moved, renamed or deleted. Choose a folder again; your download continues after that.' :
        why === 'perm' ? 'Downloads save to <b>' + esc(name) + '</b>. The browser needs your OK to save there again.' :
        'Choose a folder once. PDFs and pictures from this app will save there from now on. You can change it later in Admin Settings &rarr; Business.';
      $('btnDlAllow').style.display = why === 'perm' ? '' : 'none'; $('dlAllowName').textContent = name;
      $('btnDlPick').className = 'dl-opt ' + (why === 'perm' ? 'ghost' : 'primary');
      $('dlPickT').textContent = why === 'perm' ? 'Choose a different folder…' : 'Choose a folder…';
      $('dlMsg').textContent = ''; $('dlBg').style.display = 'flex'; DLO.hold(true);      // update 97: the loading screen steps aside
      return p;
    }
    function settle(v) { var w = waiting; waiting = null; $('dlBg').style.display = 'none'; DLO.hold(false); if (w) w.res(v); renderSettings(); }
    function pick() {
      return window.showDirectoryPicker({ id: 'rd-downloads', mode: 'readwrite', startIn: 'downloads' })
        .then(function(h){ return remember(h).then(function(){ return h; }); });
    }
    function onPick() {
      pick().then(function(){ settle({ kind: 'folder' }); }, function(e){
        if (e && e.name === 'AbortError') { $('dlMsg').textContent = 'No folder was chosen.'; return; }
        $('dlMsg').textContent = 'That folder can’t be used (' + (e && e.message || 'not allowed') + '). Try another one, such as Documents.';
      });
    }
    function onAllow() {
      handle.requestPermission({ mode: 'readwrite' }).then(function(s){
        if (s === 'granted') settle({ kind: 'folder' }); else $('dlMsg').textContent = 'Permission was not given. Choose a folder or use the browser’s Downloads folder.';
      }, function(e){ $('dlMsg').textContent = 'Could not ask for permission: ' + e.message; });
    }
    // Decides where a download goes, asking when needed.
    function target() {
      if (!supported() || mode() === 'browser') return Promise.resolve({ kind: 'browser' });
      return load().then(function(h){
        if (!h) return ask('first');
        return h.queryPermission({ mode: 'readwrite' }).then(function(s){
          if (s === 'granted') return exists(h).then(function(ok){ if (ok) return { kind: 'folder' }; return remember(null).then(function(){ handle = h; return ask('gone'); }); });
          return h.requestPermission({ mode: 'readwrite' }).then(function(s2){ return s2 === 'granted' ? exists(h).then(function(ok){ return ok ? { kind: 'folder' } : ask('gone'); }) : ask('perm'); }, function(){ return ask('perm'); });
        });
      }).then(function(t){ if (!t) return null; if (t.kind === 'browser') setMode('browser'); return t; });
    }
    // Saves a PDF or picture. Resolves to {where, folder, file}; rejects with "The download was canceled." when the prompt is closed.
    function save(blob, name) {
      return target().then(function(t){
        if (!t) throw new Error('The download was canceled.');
        if (t.kind !== 'folder') return browserSave(blob, name);
        return writeTo(handle, blob, name).then(function(r){ toast('Saved ' + r.file + ' to ' + r.folder); return r; }, function(e){
          if (e && (e.name === 'NotFoundError' || e.name === 'NotAllowedError' || e.name === 'InvalidStateError')) {
            var why = e.name === 'NotAllowedError' ? 'perm' : 'gone';
            if (why === 'gone') remember(null);
            return ask(why).then(function(t2){
              if (!t2) throw new Error('The download was canceled.');
              return t2.kind === 'folder' ? writeTo(handle, blob, name).then(function(r){ toast('Saved ' + r.file + ' to ' + r.folder); return r; }) : browserSave(blob, name);
            });
          }
          toast('Could not save to the folder (' + (e && e.message || e) + '). Downloaded normally instead.');
          return browserSave(blob, name);
        });
      });
    }
    function renderSettings() {
      var cur = $('dlCur'); if (!cur) return;
      var md = $('menuDl'), sup = supported();
      $('btnDlChange').disabled = !sup; $('btnDlUseBrowser').disabled = !sup || mode() === 'browser';
      if (!sup) { cur.textContent = 'This browser always saves to its own Downloads folder. To choose a folder, use Chrome or Edge on a computer.'; if (md) md.style.display = 'none'; return; }
      load().then(function(h){
        var m = mode(), txt = m === 'browser' ? 'The browser’s Downloads folder (no prompt)' : (h && m === 'folder') ? h.name : 'Not chosen yet. You will be asked on the next download.';
        cur.textContent = txt; $('btnDlUseBrowser').disabled = m === 'browser';
        if (md) { md.style.display = ''; md.innerHTML = 'Downloads save to: <b>' + esc(txt) + '</b> &middot; <button type="button" id="btnMenuDl">Change</button>'; $('btnMenuDl').onclick = change; }
      });
    }
    function change() {
      if (!supported()) return;
      pick().then(function(h){ $('dlSetMsg').textContent = 'Downloads will save to ' + h.name + '.'; renderSettings(); toast('Downloads will save to ' + h.name); },
        function(e){ if (!(e && e.name === 'AbortError')) $('dlSetMsg').textContent = 'That folder can’t be used: ' + e.message; });
    }
    function useBrowser() { remember(null).then(function(){ setMode('browser'); $('dlSetMsg').textContent = 'Downloads will use the browser’s Downloads folder.'; renderSettings(); }); }
    function wire() {
      $('btnDlPick').addEventListener('click', onPick);
      $('btnDlAllow').addEventListener('click', onAllow);
      $('btnDlBrowser').addEventListener('click', function(){ remember(null).then(function(){ setMode('browser'); settle({ kind: 'browser' }); }); });
      $('btnDlOnce').addEventListener('click', function(){ settle({ kind: 'once' }); });
      $('btnDlX').addEventListener('click', function(){ settle(null); });
      $('btnDlChange').addEventListener('click', change);
      $('btnDlUseBrowser').addEventListener('click', useBrowser);
      renderSettings();
    }
    return { save: save, wire: wire, renderSettings: renderSettings, supported: supported, toast: toast };
  })();
  function canvasBlob_(cv, type, q) {
    return new Promise(function(res, rej){
      if (cv.toBlob) cv.toBlob(function(b){ b ? res(b) : rej(new Error('The picture could not be created.')); }, type, q);
      else fetch(cv.toDataURL(type, q)).then(function(r){ return r.blob(); }).then(res, rej);
    });
  }
  /* ---------- DOWNLOAD LOADING SCREEN (update 97) ----------
   * DLO.run(label, work, again): shows #dlOv ("Preparing download..." + label), runs work() (returns a promise that ends
   * when the file was handed to the browser or saved) and closes by itself. While it shows, taps, keys and Back do nothing.
   * On an error it closes, rejects like work() did, and #dlRetry offers Try again (again()); a canceled download or an error
   * marked quiet shows nothing. A run inside another run (a receipt that saves itself) shares the one screen.
   * hold(true) steps aside while the "Where should downloads be saved?" question shows. */
  var DLO = (function () {
    var live = null, held = false, MIN = 450, MAX = 90, retryT = null;
    function paint() { $('dlOv').classList.toggle('on', !!live && !held); }
    function hold(v) { held = !!v; paint(); }
    function quiet(m) { var e = new Error(m || 'stopped'); e.quiet = true; return e; }
    function clear() { clearTimeout(retryT); $('dlRetry').hidden = true; }
    function reset() { if (live) { clearInterval(live.t); live = null; } held = false; clear(); paint(); }
    function failed(label, e, again, tok) {
      var m = (e && e.message) || String(e || '');
      if ((e && e.quiet) || /canceled/i.test(m)) return;
      setTimeout(function () {                       // after the screen's own message, so only this one is on top
        if (live || TOKEN !== tok) return;
        $('dlToast').classList.remove('on');
        $('dlRetryT').textContent = label + ' not downloaded.'; $('dlRetryS').textContent = m.slice(0, 160);
        $('btnDlRetry').hidden = !again;
        $('btnDlRetry').onclick = function () { clear(); if (TOKEN === tok && again) again(); };
        $('dlRetry').hidden = false; clearTimeout(retryT); retryT = setTimeout(clear, 12000);
      }, 30);
    }
    function run(label, work, again) {
      if (live) return Promise.resolve().then(work);
      var me = live = { t: 0 }, t0 = Date.now(), tok = TOKEN, was = document.activeElement, left = MAX, stop;
      held = false; clear(); $('dlOvS').textContent = label; paint();
      try { $('dlOv').focus({ preventScroll: true }); } catch (e) {}
      var late = new Promise(function (ok, no) { stop = no; });
      me.t = setInterval(function () { if (!held && --left <= 0) stop(new Error('It took too long. Check your internet connection.')); }, 1000);      // never locked for good
      function end() {
        clearInterval(me.t);
        return new Promise(function (r) { setTimeout(r, Math.max(0, MIN - (Date.now() - t0))); }).then(function () {      // no flash on a quick file
          if (live !== me) return;
          live = null; held = false; paint();
          try { if (was && was.tagName === 'BUTTON' && document.contains(was)) was.focus({ preventScroll: true }); } catch (e) {}
        });
      }
      var job = new Promise(function (r) { setTimeout(r, 60); }).then(work);      // the screen is drawn first
      return Promise.race([job, late]).then(function (v) { return end().then(function () { return v; }); },
        function (e) { return end().then(function () { failed(label, e, again, tok); throw e; }); });
    }
    // a tap that was already on its way when the screen came up does nothing (the download link itself is let through)
    document.addEventListener('click', function (e) { if (live && !held && !(e.target.closest && e.target.closest('a[download]'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    return { run: run, hold: hold, on: function () { return !!live && !held; }, reset: reset, quiet: quiet };
  })();
  function dlDone_(s, msg) { if (!(s && s.where === 'folder') && !/^Could not save to the folder/.test($('dlToast').textContent)) notify(msg); }      // a chosen folder has its own "Saved ... to ..." message
  // one booking's details for its receipt; quiet when the session ended (the sign-in screen is already showing)
  function bookingForDl_(inv) {
    return new Promise(function (ok, no) {
      RUN.withSuccessHandler(function (d) { if (d) ok(d); else no(new Error('Booking not found.')); })
        .withFailureHandler(function (e) { no(authFail(e) ? DLO.quiet(e.message) : new Error('Could not load the booking: ' + e.message)); })
        .getBooking(TOKEN, inv);
    });
  }

  /* ---------- calendar picture header (update 97) ----------
   * A full-width band in the resort's Main color with a line in its Second color; the resort name centred and as large as
   * fits (one line, else two even lines), the month under it. Text is white or dark, whichever reads better on that color.
   * Returns the band's height (only = just measure). */
  function calInk_(c) { return 1.05 / (lumOf(c) + .05) >= 3.2 ? '#ffffff' : '#10201f'; }
  function calColors_(M) {
    var r = M.c1 ? M : (RESORTS[M.resort] || {}), ok = function (h, d) { return /^#[0-9a-f]{6}$/i.test(String(h || '')) ? String(h) : d; };
    return { c1: ok(r.c1, '#0F766E'), c2: ok(r.c2, '#2DD4BF') };
  }
  function calHead_(g, W, pad, F, name, sub, logo, col, only) {
    var side = logo && logo.width ? 104 : 0, room = W - pad * 2 - side * 2, lines = [name], size = 66;
    function wide(t, s) { g.font = '800 ' + s + 'px ' + F; return g.measureText(t).width; }
    while (size > 46 && wide(name, size) > room) size--;
    if (wide(name, size) > room) {
      var w = name.split(/\s+/), best = null;
      for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(wide(a, 50), wide(b, 50)); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
      if (best) lines = best.l; size = 54;
      while (size > 20 && Math.max.apply(null, lines.map(function (t) { return wide(t, size); })) > room) size--;
    }
    var lh = Math.round(size * 1.08), top = 26, H = top + lines.length * lh + 12 + 28 + 24;
    if (only) return H;
    var ink = calInk_(col.c1);
    g.save(); g.fillStyle = col.c1; g.fillRect(0, 0, W, H); g.fillStyle = col.c2; g.fillRect(0, H - 6, W, 6);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; g.font = '800 ' + size + 'px ' + F;
    lines.forEach(function (t, k) { g.fillText(t, W / 2, top + k * lh + size * .86); });
    g.font = '700 26px ' + F; g.fillText(sub, W / 2, top + lines.length * lh + 34);
    if (side) {      // the logo on white: a circle, or a rounded plate when it is a wide one
      var r = 46, cx = pad + r, cy = (H - 6) / 2, wd = logo.width / logo.height > 1.35, bx = wd ? 84 : 74, sc = Math.min(bx / logo.width, bx / logo.height), lw = logo.width * sc, lh2 = logo.height * sc;
      g.beginPath(); g.fillStyle = '#ffffff';
      if (wd) { var ph = Math.max(40, lh2 + 12); g.rect(cx - r, cy - ph / 2, r * 2, ph); } else g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill(); g.clip(); g.drawImage(logo, cx - lw / 2, cy - lh2 / 2, lw, lh2);
    }
    g.restore();
    return H;
  }
  // update 98: soft rounded corners (see-through outside them) and a thin edge, so the picture looks like a card in a chat
  function calSoft_(cv) {
    var g = cv.getContext('2d'), W = cv.width, H = cv.height, r = 48;
    function card(i) { var a = r - i; g.beginPath(); g.moveTo(r, i); g.arcTo(W - i, i, W - i, H - i, a); g.arcTo(W - i, H - i, i, H - i, a); g.arcTo(i, H - i, i, i, a); g.arcTo(i, i, W - i, i, a); g.closePath(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000000'; card(0); g.fill();
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(15,23,42,.22)'; g.lineWidth = 2; card(1); g.stroke();
    g.restore();
  }
  // the header's heavy lettering is loaded before the picture is drawn (at most 1.5 s)
  function calFont_() {
    if (!(document.fonts && document.fonts.load)) return Promise.resolve();
    return Promise.race([Promise.all(['800 60px Inter', '700 26px Inter', '600 12px Inter'].map(function (f) { return document.fonts.load(f); })), new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {});
  }
  /* ---------- image export ---------- */
  function downloadImage(root, invoiceNo, guestName) {
    var snap = root, inv = invoiceNo, who = guestName;
    if (!root) {      // update 97: Try again still has this receipt when the form was cleared meanwhile
      snap = $('receipt').cloneNode(true); snap.removeAttribute('id'); inv = $('invoiceNo').value; who = $('name').value || 'guest';
    }
    return DLO.run('Receipt', function(){ return receiptPng_(root, invoiceNo, guestName).then(function(r){ return DL.save(r.blob, r.file); }); },
      function(){ downloadImage(snap, inv, who).then(function(s){ dlDone_(s, 'Receipt downloaded.'); }, function(){}); });
  }
  function receiptPng_(root, invoiceNo, guestName) {           // the receipt as a PNG: {blob, file}
    var session = TOKEN, src = root || $('receipt'), m1 = src.classList.contains('m1') || src.classList.contains('mx') || src.classList.contains('cv');
    return m1Ready_(src).then(function(){ return receiptPng2_(src, m1, session, invoiceNo, guestName); });
  }
  function receiptPng2_(root, m1, session, invoiceNo, guestName) {   // update 53: Modern 1 is drawn at 3x (2400 x 3200)
    var clone = root.cloneNode(true);
    clone.removeAttribute('id');
    var holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;';
    holder.appendChild(clone);
    document.body.appendChild(holder);
    var resumeFit = window.PhoneFit ? PhoneFit.suspend() : function(){};   // draw the image at normal scale (see PHONE FIT)
    if (m1) m1Fit_(clone);
    var hi = m1 || clone.offsetWidth * clone.offsetHeight * 9 <= 16e6;      // update 60: the legacy templates at 3x too when they fit
    return html2canvas(clone, {scale:hi ? 3 : 2, backgroundColor:'#ffffff', useCORS:true, onclone:function(d){ d.documentElement.classList.remove('dark'); }})   // receipts are always drawn light
      .then(function(canvas){ resumeFit(); return canvas; }, function(e){ resumeFit(); throw e; })
      .then(function(canvas){
      document.body.removeChild(holder);
      if (session !== TOKEN) throw new Error('The session changed before the confirmation could download.');
      var inv = String(invoiceNo !== undefined ? invoiceNo : $('invoiceNo').value).replace(/[^\w.-]+/g, '') || 'confirmation';
      var name = String(guestName !== undefined ? guestName : $('name').value || 'guest').replace(/[^a-z0-9]+/gi, '_');
      var file = 'Booking_' + inv + '_' + name + '.png';
      return canvasBlob_(canvas, 'image/png').then(function(blob){ return {blob: blob, file: file}; });
    });
  }

  /* ---------- bottom toasts (update 39) ---------- */
  function notify(msg, kind) {
    if (!msg) return;
    var t = $('dlToast'); if (!t) return;
    DL.toast(msg);
    t.classList.toggle('err', kind === 'err');
  }

  /* ---------- Send receipt from the Dashboard (update 39) ----------
   * Makes the booking's receipt picture, then opens the phone's share menu (Messenger, Viber, email...).
   * Sharing needs a fresh tap, so a small panel offers Share / Download. Where sharing files is not possible
   * (most computers), the picture downloads as before. */
  var shareFile_ = null;
  function sendReceipt(inv, btn) {
    var label = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing...';
    var reset = function(){ btn.disabled = false; btn.textContent = label; };
    DLO.run('Receipt', function(){
      return bookingForDl_(inv).then(function(d){
        var root = document.createElement('div');
        root.className = 'receipt';
        mountReceipt(root, d.resort || DEFAULT_RESORT);
        fillReceipt(root, d);
        return receiptPng_(root, d.invoiceNo, d.name).then(function(r){ return offerShare_(r, d); });
      });
    }, function(){ sendReceipt(inv, btn); }).then(reset, reset);
  }
  function canShareFile_(f) { try { return !!(f && navigator.share && navigator.canShare && navigator.canShare({files: [f]})); } catch (e) { return false; } }
  function saveReceipt_(r) {
    return DLO.run('Receipt', function(){ return DL.save(r.blob, r.file); }, function(){ saveReceipt_(r).catch(function(){}); }).then(function(s){ dlDone_(s, 'Receipt downloaded.'); });
  }
  function offerShare_(r, d) {
    var f = null;
    try { f = new File([r.blob], r.file, {type: 'image/png'}); } catch (e) { f = null; }
    if (!canShareFile_(f)) return saveReceipt_(r);
    shareFile_ = {r: r, f: f, d: d};
    $('shareText').textContent = 'Booking confirmation for ' + (d.name || 'the guest') + ' (' + d.invoiceNo + ').';
    $('shareFile').textContent = r.file; $('shareMsg').textContent = '';
    $('shareBg').style.display = 'flex';
  }
  $('btnShareGo').addEventListener('click', function(){
    var s = shareFile_; if (!s) return;
    navigator.share({files: [s.f], title: 'Booking confirmation ' + s.d.invoiceNo})
      .then(function(){ $('shareBg').style.display = 'none'; shareFile_ = null; notify('Receipt shared.'); })
      .catch(function(e){ if (e && e.name === 'AbortError') return; $('shareMsg').textContent = 'Could not open sharing: ' + (e && e.message || e) + ' Use Download instead.'; });
  });
  $('btnShareDl').addEventListener('click', function(){ var s = shareFile_; $('shareBg').style.display = 'none'; shareFile_ = null; if (s) saveReceipt_(s.r).catch(function(){}); });
  $('btnShareX').addEventListener('click', function(){ $('shareBg').style.display = 'none'; shareFile_ = null; });
  $('shareBg').addEventListener('click', function(e){ if (e.target === this) { this.style.display = 'none'; shareFile_ = null; } });

  /* ---------- regenerate a saved booking's receipt (does not touch the form) ---------- */
  function fillReceipt(root, d) {
    fillMap(root, receiptMap(d));
    setAgentRow_(root, !String(d.marketer || '').trim());
    var frows = buildFeeRows(feesFor(d.resort), parseDetail(d.feesDetail));
    renderReceiptFees(root, frows);
    setFeeCell(root, frows, d.feesDetail ? '' : addFeeText(String(d.additionalFees || '')));
  }
  function upMsg(msg, cls) {
    var m = $('upMsg');
    if (cls === 'ok' && msg && !UiTheme.classic()) { m.textContent = ''; m.className = 'upmsg'; notify(msg); return; }   // update 39: success shows as a bottom toast
    m.textContent = msg; m.className = 'upmsg ' + (cls || '');
  }
  /* skeleton placeholder cards while a list loads (update 39) */
  function skelCards(n) {
    if (UiTheme.classic()) return '<div class="empty">Loading...</div>';   // Classic: plain text, as before
    var h = '';
    for (var i = 0; i < (n || 3); i++) h += '<div class="sk-card" aria-hidden="true"><span class="sk h"></span><span class="sk l"></span><span class="sk s"></span></div>';
    return '<div role="status" aria-label="Loading">' + h + '</div>';
  }
  function regenerate(i, btn) {
    var b = upcoming[i]; if (b) regenInv_(b.invoiceNo, btn);
  }
  function regenInv_(inv, btn) {
    btn.disabled = true; btn.textContent = 'Generating...'; upMsg('');
    var reset = function(){ btn.disabled = false; btn.textContent = 'Regenerate Receipt'; };
    DLO.run('Receipt', function(){
      return bookingForDl_(inv).then(function(d){
        var root = document.createElement('div');
        root.className = 'receipt';
        mountReceipt(root, d.resort || DEFAULT_RESORT);
        fillReceipt(root, d);
        return downloadImage(root, d.invoiceNo, d.name);
      });
    }, function(){ regenInv_(inv, btn); })
      .then(function(){ reset(); upMsg('Receipt for ' + inv + ' was downloaded.', 'ok'); })
      .catch(function(){ reset(); });      // the Try again message says what went wrong
  }

  /* ---------- booking type (date + 5 options) ---------- */
  var TYPE_KEYS = ['day','overnight','morning22','evening22'];
  var TYPE_LABELS = {day:'Day Tour', overnight:'Overnight', morning22:'22 Hours (Morning slot)', evening22:'22 Hours (Evening slot)', custom:'Custom Date and Time'};
  /* The 22 Hours names follow their hours: "20 Hours (Morning slot)" when check-out is 2 hours earlier. */
  var SLOT_WORD = {morning22:'Morning', evening22:'Evening'};
  function hoursText_(h) { h = Math.round(h * 2) / 2; return (h % 1 ? h.toFixed(1) : String(h)) + (h === 1 ? ' Hour' : ' Hours'); }
  function slotName_(k, c) {                                   // a type's name from its times {inT, outT, days}
    if (!SLOT_WORD[k] || !c || !c.inT || !c.outT) return TYPE_LABELS[k] || '';
    var a = c.inT.split(':').map(Number), b = c.outT.split(':').map(Number), m = (b[0] * 60 + b[1]) - (a[0] * 60 + a[1]) + (c.days ? 1440 : 0);
    if (m <= 0) m += 1440;
    return hoursText_(m / 60) + ' (' + SLOT_WORD[k] + ' slot)';
  }
  /* Update 35: a resort can rename a booking type in Times and Fees (Display name). Only the shown name changes. */
  function typeLabel_(k, resort, times) { var T = times || BT(resort); return (T && T[k] && T[k].label) ? String(T[k].label) : ''; }
  function typeName(k, resort, times) { var T = times || BT(resort); return typeLabel_(k, null, T) || slotName_(k, T && T[k]); }      // from the resort's current times
  function bookingTypeName(b, resort) {                        // a saved booking: its resort's display name, else from its own check-in and check-out
    var k = b && b.bookType, lab = k ? typeLabel_(k, resort || (b && b.resort)) : '';
    if (lab) return lab;
    if (SLOT_WORD[k] && b.checkIn && b.checkOut) {
      var h = (pdate(String(b.checkIn).replace('T', ' ').slice(0, 16)) - pdate(String(b.checkOut).replace('T', ' ').slice(0, 16))) / -3600000;
      if (h > 0) return hoursText_(h) + ' (' + SLOT_WORD[k] + ' slot)';
    }
    return k ? typeName(k, resort || (b && b.resort)) : '';
  }
  var SHADE_DEFAULT = {day:'#5fcf6b', overnight:'#ffd43b', morning22:'#7cc9f0', evening22:'#1f3a8f', custom:'#b98ce8'};
  var TYPE_COLORS = {day:'#5fcf6b', overnight:'#ffd43b', morning22:'#7cc9f0', evening22:'#1f3a8f', custom:'#b98ce8'};
  var TYPE_TEXT   = {day:'#0d3b17', overnight:'#4a3500', morning22:'#08324d', evening22:'#ffffff', custom:'#1d0b36'};   // readable text on each colour (WCAG 5:1 or better)
  var TEXT_DEFAULT = {day:'#0d3b17', overnight:'#4a3500', morning22:'#08324d', evening22:'#ffffff', custom:'#1d0b36'};
  // Each resort can choose its own calendar colours (Admin Settings). Every calendar, legend, day-details view and
  // downloaded image is drawn with the colours of the resort it shows; labels switch to black or white text to stay readable.
  function lumOf(hex) {
    var n = parseInt(String(hex).slice(1), 16), f = function(x){ x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  }
  function inkFor(hex) { return lumOf(hex) > 0.33 ? '#111111' : '#ffffff'; }
  function darkHex(hex, t) { var n = parseInt(String(hex).slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(function(v){ return ('0' + Math.round(v * (1 - t)).toString(16)).slice(-2); }).join(''); }
  function shadesOf(resort) { var r = typeof resort === 'string' ? RESORTS[resort] : null; return r && r.shades ? r.shades : (resort && typeof resort === 'object' ? resort : null); }
  function applyShades(sh) {
    Object.keys(SHADE_DEFAULT).forEach(function(k){
      var c = sh && /^#[0-9a-fA-F]{6}$/.test(String(sh[k] || '')) ? String(sh[k]).toLowerCase() : SHADE_DEFAULT[k];
      // custom labels often sit half on the band and half on white: a dark shade of the colour (with a light halo) reads on both
      TYPE_COLORS[k] = c; TYPE_TEXT[k] = c === SHADE_DEFAULT[k] ? TEXT_DEFAULT[k] : (k === 'custom' ? darkHex(c, .72) : inkFor(c));
    });
    var out = {}; for (var k in TYPE_COLORS) out[k] = TYPE_COLORS[k]; return out;
  }
  function keyHtml_(resort, times) {
    return TYPE_KEYS.concat(['custom']).map(function(k){ return '<span class="key"><i style="background:' + TYPE_COLORS[k] + '"></i>' + esc(typeName(k, resort, times)) + '</span>'; }).join('') +
      '<span class="key"><i style="background:repeating-linear-gradient(45deg,' + TYPE_COLORS.day + ' 0 3px,' + TYPE_COLORS.overnight + ' 3px 6px)"></i>Overlap</span>' +
      '<span class="key"><i class="k-hol"></i>Holiday (red border)</span>';      // update 51
  }
  // Times are loaded from the 'Booking Types' sheet (one set per resort); these are only the starting defaults.
  function defaultTimes() {
    return {
      day:       {inT:'08:00', outT:'17:00', days:0, enabled:true},
      overnight: {inT:'19:00', outT:'06:00', days:1, enabled:true},
      morning22: {inT:'08:00', outT:'06:00', days:1, enabled:true},
      evening22: {inT:'19:00', outT:'17:00', days:1, enabled:true}
    };
  }
  var BOOK_TYPES_ALL = {};
  function BT(resort) {
    var rs = resort || $('resort').value;
    return BOOK_TYPES_ALL[rs] || BOOK_TYPES_ALL[DEFAULT_RESORT] || (BOOK_TYPES_ALL[rs] = defaultTimes());
  }
  function pad2(n) { return ('0' + n).slice(-2); }
  function t12(hhmm) { var p = hhmm.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function typeHintText(k) {
    var c = BT()[k];
    return 'Check-in ' + t12(c.inT) + ', check-out ' + t12(c.outT) + (c.days ? ' the next day.' : ' the same day.');
  }
  function typeOptionsHtml(resort) {
    var html = '<option value="">Select a booking type...</option>', T = BT(resort);
    TYPE_KEYS.forEach(function(k){
      var c = T[k];
      if (c.enabled === false) return;
      html += '<option value="' + k + '">' + esc(typeLabel_(k, null, T) || slotName_(k, c)) + ' (' + t12(c.inT) + ' to ' + t12(c.outT) + ')</option>';
    });
    return html + '<option value="custom">' + esc(typeLabel_('custom', null, T) || TYPE_LABELS.custom) + '</option>';
  }
  function buildTypeOptions() {
    var cur = $('bookType').value;
    $('bookType').innerHTML = typeOptionsHtml($('resort').value); $('bookType').value = cur;
  }
  function loadBookingTypes() {
    if (!(window.google && google.script)) return;
    RUN.withSuccessHandler(applyTypes_).getBookingTypes(TOKEN);
  }
  function applyTypes_(t) {
    if (t) Object.keys(t).forEach(function(rs){ TYPE_KEYS.forEach(function(k){ if (t[rs] && t[rs][k]) (BOOK_TYPES_ALL[rs] = BOOK_TYPES_ALL[rs] || defaultTimes())[k] = t[rs][k]; }); });
    buildTypeOptions();
    var k = $('bookType').value;
    if (BT()[k] && $('stayDate').value) $('typeHint').textContent = typeHintText(k) + (editing ? '' : ' Computed automatically.');
  }
  function addDays(ds, n) {
    var p = ds.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  // preserve = true keeps the saved check-in/out as they are (used when modifying an old booking)
  function applyBookType(preserve) {
    var t = $('bookType').value, d = $('stayDate').value, cfg = BT()[t], custom = (t === 'custom');
    ['checkIn','checkOut'].forEach(function(id){
      $(id).readOnly = !custom; $(id).classList.toggle('auto', !custom);
    });
    if (cfg) {
      if (!preserve) {
        if (d) { $('checkIn').value = d + 'T' + cfg.inT; $('checkOut').value = addDays(d, cfg.days) + 'T' + cfg.outT; }
        else { $('checkIn').value = ''; $('checkOut').value = ''; }
      }
      $('typeHint').textContent = d ? typeHintText(t) + (preserve ? '' : ' Computed automatically.') : 'Pick a date first.';
    } else if (custom) {
      var ci = $('checkIn').value, co = $('checkOut').value;
      if (!preserve) {
        if (d && !ci) { $('checkIn').value = d + 'T08:00'; $('checkOut').value = d + 'T17:00'; }
        else if (d && ci && ci.slice(0, 10) !== d && co) {      // date changed: move both dates together
          var diff = Math.round((Date.parse(d) - Date.parse(ci.slice(0, 10))) / 86400000);
          $('checkIn').value = d + 'T' + ci.slice(11);
          $('checkOut').value = addDays(co.slice(0, 10), diff) + 'T' + co.slice(11);
        }
      }
      $('typeHint').textContent = 'Choose the check-in and check-out date and time yourself.';
    } else {
      $('checkIn').value = ''; $('checkOut').value = '';
      $('typeHint').textContent = d ? 'Now choose a booking type.' : '';
    }
    update(); checkConflict();
  }
  // From saved check-in/out, work out which option it was (only used for older bookings with no saved type)
  function inferType(ci, co, resort, times) {
    if (!ci || !co) return {type:'', date:''};
    var date = ci.slice(0, 10), tm = ci.slice(11, 16), T = times || BT(resort);
    for (var i = 0; i < TYPE_KEYS.length; i++) {
      var k = TYPE_KEYS[i], c = T[k];
      if (c.inT === tm && co === addDays(date, c.days) + 'T' + c.outT) return {type:k, date:date};
    }
    return {type:'custom', date:date};
  }

  /* ---------- booking calendar ---------- */
  var calY = 0, calM = 0, calReq = 0, calModel = null;
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function pdate(str) {   // 'yyyy-MM-dd HH:mm'
    var m = str.match(/(\d+)-(\d+)-(\d+)[ T](\d+):(\d+)/);
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  }
  function fmtC(d) {
    var h = d.getHours(), m = d.getMinutes();
    return (h % 12 || 12) + (m ? ':' + pad2(m) : '') + (h >= 12 ? 'p' : 'a');
  }
  function dstr(y, m, d) { var x = new Date(y, m, d); return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); }
  function fillKey() { applyShades(shadesOf($('calResort').value)); $('calKey').innerHTML = keyHtml_($('calResort').value); legendNames_($('calResort').value); }
  function legendNames_(resort, times) { [].forEach.call(document.querySelectorAll('[data-tname]'), function(el){ el.textContent = typeName(el.getAttribute('data-tname'), resort, times); }); }
  /* ---------- update 62: the Booking Calendar on the Dashboard ----------
   * The calendar window (.modal.cal) is moved into #dashCal while the Dashboard shows, and back into #calBg when the
   * calendar is opened over another screen (the booking form's Check Calendar, Quick date check). Same controls,
   * same day details. It loads quietly (no full-screen loader) and keeps the month and resort you chose. */
  var calDocked_ = false;
  function calDock_(on) {
    var m = document.querySelector('.modal.cal'); if (!m) return;
    if (on && !calDocked_) { $('dashCal').appendChild(m); calDocked_ = true; }
    else if (!on && calDocked_) { $('calBg').appendChild(m); calDocked_ = false; }
    m.classList.toggle('docked', calDocked_);
    if (!on) $('calPick').hidden = true;
  }
  function dashCalShow_() {
    if (OFF.isOn()) return;      // update 78
    if (curScreen_ !== 'menu' || !TOKEN || !CFG_READY || sessionLoading || $('calBg').style.display === 'flex') return;
    if (!$('calResort').options.length) return;
    calDock_(true);
    var pre = CAL_PRE; CAL_PRE = null;
    if (!calY) {
      var d = new Date(); calY = d.getFullYear(); calM = d.getMonth();
      if (pre && pre.c && [].some.call($('calResort').options, function(o){ return o.value === pre.c.resort; })) $('calResort').value = pre.c.resort;
    }
    if (!$('calResort').value) $('calResort').value = $('resort').value || $('calResort').options[0].value;
    fillKey();
    var rg = calRange_(calY, calM);      // update 63: the month that came with the sign-in is shown without another call
    if (pre && pre.c && Date.now() - pre.at < 60000 && pre.c.resort === (MV.live() ? '*' : $('calResort').value) && pre.c.from === rg.from && pre.c.to === rg.to && Array.isArray(pre.c.list)) loadCalendar(pre.c.list);
    else loadCalendar();
  }
  function openCalendar() {
    if (curScreen_ === 'menu' && calDocked_) { $('dashCal').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }   // already on the Dashboard
    calDock_(false);
    var d = $('stayDate').value ? new Date($('stayDate').value + 'T00:00:00') : new Date();
    calY = d.getFullYear(); calM = d.getMonth();
    $('calResort').value = $('resort').value;
    fillKey();
    $('calBg').style.display = 'flex';
    loadCalendar();
  }
  function calLogoSrc() { if (MV.live()) return CFG.businessLogo || ''; var r = RESORTS[$('calResort').value]; return r ? logoSrcOf(r) : ''; }      // update 86: Multi View = the business logo
  var calList_ = null;      // update 63: the month's bookings as shown (patched at once after a save)
  function loadCalendar(pre) {
    var req = ++calReq;
    var lg = calLogoSrc(), li = $('calLogo');
    if (lg) { li.src = lg; li.style.display = ''; } else { li.removeAttribute('src'); li.style.display = 'none'; }
    $('calTitle').textContent = MONTHS[calM] + ' ' + calY;
    var multi = MV.live();      // update 86: Calendar Multi View
    if ($('calGrid').classList.contains('mv-grid') !== multi) { $('calGrid').innerHTML = ''; $('calGrid').classList.toggle('mv-grid', multi); if (!multi) fillKey(); }
    $('calResort').hidden = multi; $('calMvChips').hidden = !multi; $('calLeg').classList.toggle('mvon', multi);
    $('calMsg').textContent = ''; $('calGrid').classList.add('loading');     // update 59: shown by the loader
    if (!multi && !$('calGrid').children.length && !UiTheme.classic()) $('calGrid').innerHTML = new Array(36).join('<div class="cal-cell" aria-hidden="true"></div>');   // placeholder days while the first month loads
    var first = calY + '-' + pad2(calM + 1) + '-01';
    var last = calY + '-' + pad2(calM + 1) + '-' + pad2(new Date(calY, calM + 1, 0).getDate());
    if (!multi) try { localStorage.setItem('rd_cal_res', $('calResort').value); } catch (e) {}
    if (Array.isArray(pre)) { $('calGrid').classList.remove('loading'); calList_ = pre; renderCalendar(pre); return; }
    RUN
      .withSuccessHandler(function(list){ if (req === calReq) { $('calMsg').textContent = ''; $('calGrid').classList.remove('loading'); calList_ = list || []; renderCalendar(calList_); } })
      .withFailureHandler(function(e){ $('calGrid').classList.remove('loading'); if (authFail(e)) return; $('calMsg').textContent = 'Could not load the calendar: ' + e.message; })
      .getCalendarBookings(TOKEN, multi ? '*' : $('calResort').value, addDays(first, -2) + ' 00:00', addDays(last, 2) + ' 23:59');
  }
  // The two halves of a date box: 'U' = Day slot (the resort's Day Tour times), 'L' = Overnight slot
  function slotWin(ds, half, resort, times) {
    var T = times || BT(resort || $('calResort').value), c = half === 'U' ? T.day : T.overnight, p = ds.split('-').map(Number);
    var s = c.inT.split(':').map(Number), e = c.outT.split(':').map(Number);
    return [new Date(p[0], p[1] - 1, p[2], s[0], s[1]), new Date(p[0], p[1] - 1, p[2] + (c.days ? 1 : 0), e[0], e[1])];
  }
  function slotText(half, resort, times) {
    var T = times || BT(resort || $('calResort').value), c = half === 'U' ? T.day : T.overnight;
    return t12(c.inT).replace(':00', '').replace(' ', '') + '-' + t12(c.outT).replace(':00', '').replace(' ', '');
  }
  // Which half-days does a booking shade? 'U' = Day slot (upper), 'L' = Overnight slot (lower)
  function halvesFor(b, resort, times, rangeStart, rangeEnd) {
    var D = b.checkIn.slice(0, 10), out = [];
    if (b.type === 'day') out.push([D, 'U']);
    else if (b.type === 'overnight') out.push([D, 'L']);
    else if (b.type === 'morning22') { out.push([D, 'U']); out.push([D, 'L']); }
    else if (b.type === 'evening22') { out.push([D, 'L']); out.push([addDays(D, 1), 'U']); }
    else {
      var first = addDays(D, -1), last = addDays(b.e.getFullYear() + '-' + pad2(b.e.getMonth() + 1) + '-' + pad2(b.e.getDate()), 1);
      if (rangeStart && first < rangeStart) first = rangeStart;
      if (rangeEnd && last > rangeEnd) last = rangeEnd;
      for (var ds = first; ds <= last; ds = addDays(ds, 1)) {
        var u = slotWin(ds, 'U', resort, times), l = slotWin(ds, 'L', resort, times);
        if (b.s < u[1] && b.e > u[0]) out.push([ds, 'U']);
        if (b.s < l[1] && b.e > l[0]) out.push([ds, 'L']);
      }
    }
    return out;
  }
  function halfLabel(b, ds, half, both, resort, times) {
    var full = fmtC(b.s) + '-' + fmtC(b.e);               // the whole check-in to check-out time
    if (b.type !== 'custom' || both) return full;
    var w = slotWin(ds, half, resort, times), ss = w[0], se = w[1];
    return fmtC(b.s > ss ? b.s : ss) + '-' + fmtC(b.e < se ? b.e : se);
  }
  /* Time-proportional diagonal shading (Option 1, even spacing):
   * a date box reads along its diagonal axis. Hour t of the day (0-24) is the line x + y = 200·t/24
   * (x, y in % of the box), so 12:00 AM is the top-left corner, 12:00 PM the drawn diagonal and the next
   * 12:00 AM the bottom-right corner. A booking shades only the band between its own hours on that date. */
  function dayHours_(b, ds) {                               // the part of booking b on date ds, in hours [a, z] (0-24), or null
    var p = ds.split('-').map(Number), d0 = new Date(p[0], p[1] - 1, p[2]), d1 = new Date(p[0], p[1] - 1, p[2] + 1);
    if (!(b.s < d1 && b.e > d0)) return null;
    var a = b.s > d0 ? (b.s - d0) / 3600000 : 0, z = b.e < d1 ? (b.e - d0) / 3600000 : 24;
    a = Math.max(0, Math.min(24, a)); z = Math.max(0, Math.min(24, z));      // (daylight-saving days stay inside the box)
    return z > a ? [a, z] : null;
  }
  function bandPoly_(a, z, W, H) {                         // the box (W x H) cut to hours a..z, as [[x,y],...]
    var c1 = 200 * a / 24, c2 = 200 * z / 24;
    var pts = [[0,0],[100,0],[100,100],[0,100]];
    function clip(pts, keep, at) {                          // keep the side of the line x + y = at where keep(x + y) holds
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        var P = pts[i], Q = pts[(i + 1) % pts.length], pv = P[0] + P[1], qv = Q[0] + Q[1], pi = keep(pv), qi = keep(qv);
        if (pi) out.push(P);
        if (pi !== qi) { var t = (at - pv) / (qv - pv); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
      }
      return out;
    }
    pts = clip(pts, function(v){ return v >= c1; }, c1);
    pts = clip(pts, function(v){ return v <= c2; }, c2);
    return pts.map(function(q){ return [q[0] * W / 100, q[1] * H / 100]; });
  }
  /* Calendar shading rules (each date box: upper-left triangle = AM, lower-right = PM):
   *   Day Tour            -> AM triangle of its date
   *   Overnight           -> PM triangle of its check-in date
   *   22 Hours (Morning)  -> both triangles of its check-in date
   *   22 Hours (Evening)  -> PM of the check-in date + AM of the check-out date
   *   Custom              -> every slot its hours overlap, using this resort's Day Tour and Overnight times:
   *                          Day Tour window of a date -> AM triangle, Overnight window starting that date -> PM triangle.
   *                          Hours in neither window shade the half they fall in (never the date before check-in).
   * A triangle shared by two bookings is striped in both colours.
   * Labels: G# with the times underneath, in the triangle where the booking shows. */
  /* Custom Time bookings: which triangles they shade and where their labels go (see the rules above). */
  function customSlots_(b, D, resort, times, put, lab, monthEnd) {
    function over(w) { return b.s < w[1] && b.e > w[0]; }
    function startsIn(w) { return b.s >= w[0] && b.s < w[1]; }
    function endsIn(w) { return b.e > w[0] && b.e <= w[1]; }
    var lastDs = (function(){ var t = new Date(b.e.getTime() - 60000); return dstr(t.getFullYear(), t.getMonth(), t.getDate()); })();
    if (lastDs < D) lastDs = D;
    var halves = {}, laterShaded = false;
    for (var ds = D; ds <= lastDs; ds = addDays(ds, 1)) {
      var U = over(slotWin(ds, 'U', resort, times)), L = over(slotWin(ds, 'L', resort, times));
      if (!U && !L) {
        var h = dayHours_(b, ds);
        var prevNight = ds > D && over(slotWin(addDays(ds, -1), 'L', resort, times));      // after midnight: part of the night before
        if (h && !prevNight) { if (h[0] < 12) U = true; else L = true; }
      }
      halves[ds] = {U:U, L:L};
      if (ds > D && (U || L)) laterShaded = true;
      if (ds <= monthEnd) { if (U) put(ds, 'U', b); if (L) put(ds, 'L', b); }
      if (ds > monthEnd && ds > D) break;
    }
    var dW = slotWin(D, 'U', resort, times), nW = slotWin(D, 'L', resort, times);
    var hIn = startsIn(dW) ? 'U' : startsIn(nW) ? 'L' : (b.s.getHours() < 12 ? 'U' : 'L');
    if (lastDs === D) { lab(D, hIn, b, 'IN: ' + fmtC(b.s), false, 'OUT: ' + fmtC(b.e)); return; }
    if (!laterShaded) { lab(D, hIn, b, fmtC(b.s) + ' – ' + fmtC(b.e), true); return; }      // like Overnight: one label, "(next day)"
    lab(D, hIn, b, 'IN: ' + fmtC(b.s));
    for (var md = addDays(D, 1); md < lastDs && md <= monthEnd; md = addDays(md, 1)) lab(md, 'U', b, 'All day');
    var oh = halves[lastDs] || {}, hOut = endsIn(slotWin(lastDs, 'U', resort, times)) ? 'U' : endsIn(slotWin(lastDs, 'L', resort, times)) ? 'L'
      : oh.U ? 'U' : oh.L ? 'L' : (b.e.getHours() < 12 ? 'U' : 'L');
    lab(lastDs, hOut, b, 'OUT: ' + fmtC(b.e));
  }
  function nextDay_(b) { var d = new Date(b.s.getFullYear(), b.s.getMonth(), b.s.getDate() + 1); return b.e >= d; }
  function buildCalModel(list, context) {
    context = context || { y:calY, m:calM, resort:$('calResort').value };
    var y = context.y, m = context.m, resort = context.resort, times = context.types || BT(resort);
    var shades = applyShades(context.shades || shadesOf(resort));      // this resort's calendar colours
    var bks = list.map(function(b){
      var t = TYPE_COLORS[b.bookType] ? b.bookType : inferType(b.checkIn.replace(' ', 'T'), b.checkOut.replace(' ', 'T'), resort, times).type || 'custom';
      return {id:b.id, type:t, checkIn:b.checkIn, checkOut:b.checkOut, s:pdate(b.checkIn), e:pdate(b.checkOut)};
    });
    bks.sort(function(a, b){ return (a.s - b.s) || (a.id - b.id); });
    var days = new Date(y, m + 1, 0).getDate(), byDs = {}, cells = [], gn = 0;
    var holM = context.hol || HOLS;      // update 51: holidays of this month
    for (var d = 1; d <= days; d++) { var k = dstr(y, m, d); byDs[k] = {d:d, ds:k, U:[], L:[], lab:{U:[], L:[], C:[]}, list:[], hol:holM[k] || null}; }
    function put(ds, h, b) { if (byDs[ds]) byDs[ds][h].push(b.type); }
    function lab(ds, h, b, t, nd, t2) { if (byDs[ds]) byDs[ds].lab[h].push({guest:b.guest, type:b.type, t:t, t2:t2 || '', nd:!!nd}); }
    bks.forEach(function(b){              // guest numbers follow check-in order for the bookings shown this month
      for (var d = 1; d <= days; d++) { if (dayHours_(b, dstr(y, m, d))) { b.guest = ++gn; break; } }
    });
    bks.forEach(function(b){
      var D = b.checkIn.slice(0, 10), N = addDays(D, 1), range = fmtC(b.s) + ' – ' + fmtC(b.e);
      // update 85: a Day Tour / Overnight / 22-hour booking that runs longer than its usual slot (for example 70 hours from 12 AM) is shaded by its real dates and times, in its own colour
      var lastD = (function(){ var t = new Date(b.e.getTime() - 60000); return dstr(t.getFullYear(), t.getMonth(), t.getDate()); })();
      if (b.type !== 'custom' && (lastD > (b.type === 'day' ? D : N) || b.e - b.s > (b.type === 'day' ? 14 : 26) * 3600000)) { customSlots_(b, D, resort, times, put, lab, dstr(y, m, days)); return; }
      if (b.type === 'day') { put(D, 'U', b); lab(D, 'U', b, fmtC(b.s) + '–' + fmtC(b.e)); }
      else if (b.type === 'overnight') { put(D, 'L', b); lab(D, 'L', b, range, nextDay_(b)); }
      else if (b.type === 'morning22') { put(D, 'U', b); put(D, 'L', b); lab(D, 'C', b, range, nextDay_(b)); }
      else if (b.type === 'evening22') { put(D, 'L', b); lab(D, 'L', b, 'IN: ' + fmtC(b.s)); put(N, 'U', b); lab(N, 'U', b, 'OUT: ' + fmtC(b.e)); }
      else customSlots_(b, D, resort, times, put, lab, dstr(y, m, days));
    });
    Object.keys(byDs).forEach(function(k){
      var c = byDs[k];
      bks.forEach(function(b){ var h = dayHours_(b, k); if (h) c.list.push({guest:b.guest, type:b.type, checkIn:b.checkIn, checkOut:b.checkOut, a:h[0], z:h[1]}); });
      var first = c.U.length === 1 ? c.U[0] : null;
      c.numTxt = first ? TYPE_TEXT[first] : '#17333a'; c.numHalo = first ? haloOf_(first) : '#ffffff';
      if (c.U.length > 1) { c.numTxt = '#102a30'; c.numHalo = '#ffffff'; }
      cells.push(c);
    });
    cells.sort(function(a, b){ return a.d - b.d; });
    return {y:y, m:m, firstDow:new Date(y, m, 1).getDay(), days:days, cells:cells, resort:resort, shades:shades};
  }
  // "(next day)" as one tall pair of parentheses around "next" stacked over "day" (saves width in the date box)
  var ND_HTML = '<span class="nd2" aria-label="(next day)"><span class="p">(</span><span class="w"><span>next</span><span>day</span></span><span class="p">)</span></span>';
  function haloOf_(type) { return type === 'custom' ? (TYPE_COLORS.custom === SHADE_DEFAULT.custom ? '#f1e8fc' : mixHex(TYPE_COLORS.custom, .82)) : TYPE_COLORS[type]; }   // custom labels often sit half on the band, half on white
  // labels on a striped (shared) triangle use dark text with a white outline so they stay readable over both colours
  function labCol_(x, striped) { return striped ? {c:'#102a30', h:'#ffffff'} : {c:TYPE_TEXT[x.type], h:haloOf_(x.type)}; }
  function fillCss_(types) {
    if (!types.length) return '';
    return types.length > 1 ? 'repeating-linear-gradient(45deg,' + TYPE_COLORS[types[0]] + ' 0 6px,' + TYPE_COLORS[types[1]] + ' 6px 12px)' : TYPE_COLORS[types[0]];
  }
  function renderCalendar(list) {
    calPubSync_();      // update 66
    if (MV.live()) {      // update 86: every resort in one calendar
      calModel = mvCalModel_(list);
      $('calGrid').classList.add('mv-grid'); $('calGrid').innerHTML = MV.html(calModel);
      $('calMvChips').innerHTML = MV.chipsHtml(calModel); $('calKey').innerHTML = MV.keyHtml(calModel);
      return;
    }
    calModel = buildCalModel(list);
    $('calGrid').innerHTML = calendarHtml(calModel);
  }
  // Both login and authenticated calendars use exactly the same cells, colours and time-slot labels.
  function calendarHtml(model) {
    if (model && model.shades) applyShades(model.shades);
    var now = new Date(), html = '';
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(w){ html += '<div class="cal-dow">' + w + '</div>'; });
    for (var i = 0; i < model.firstDow; i++) html += '<div class="cal-cell blank" aria-hidden="true"></div>';
    model.cells.forEach(function(c){
      var isToday = (now.getFullYear() === model.y && now.getMonth() === model.m && now.getDate() === c.d);
      var label = MONTHS[model.m] + ' ' + c.d + ', ' + model.y + ': ' + (c.list && c.list.length ? c.list.map(function(x){ return 'Guest ' + (x.guest || '?') + ' ' + hrTxt_(x.a) + ' to ' + hrTxt_(x.z); }).join('; ') : 'open all day');
      var holTxt = c.hol ? c.hol.map(function(h){ return h.n; }).join(', ') : '';
      if (holTxt) label += '. Holiday: ' + holTxt;
      var svg = '';
      function labs(items, cls, striped) {
        if (!items.length) return '';
        return '<span class="ct ' + cls + '">' + items.map(function(x){
          var k = labCol_(x, striped), h = k.h, sh = '0 0 2px ' + h + ',0 0 2px ' + h + ',0 0 1px ' + h;
          return '<span class="lb" style="color:' + k.c + ';text-shadow:' + sh + '"><b>G' + (x.guest || '?') + '</b>' + (x.nd ? '<span class="tr">' + esc(x.t) + ' ' + ND_HTML + '</span>' : esc(x.t)) + (x.t2 ? '<br>' + esc(x.t2) : '') + '</span>';
        }).join('') + '</span>';
      }
      var fU = fillCss_(c.U), fL = fillCss_(c.L), nh = c.numHalo;
      html += '<div class="cal-cell' + (isToday ? ' today' : '') + (holTxt ? ' hol' : '') + (OFF.confDay(c.ds, model.resort) ? ' offc' : '') + '" role="button" tabindex="0" data-ds="' + c.ds + '"' + (holTxt ? ' title="' + esc('Holiday: ' + holTxt) + '"' : '') + ' aria-label="' + esc(label + '. Tap for details.') + '">' +
        '<div class="tri tri-day"></div><div class="tri tri-night"></div>' + svg +
        (fU ? '<div class="tri tri-day tri-fill" style="background:' + fU + '"></div>' : '') +
        (fL ? '<div class="tri tri-night tri-fill" style="background:' + fL + '"></div>' : '') +
        '<div class="diag"></div><span class="cnum" style="color:' + c.numTxt + ';text-shadow:0 0 2px ' + nh + ',0 0 2px ' + nh + '">' + c.d + '</span>' +
        labs(c.lab.C, 'ccenter', c.U.length > 1) + labs(c.lab.U, 'cday', c.U.length > 1) + labs(c.lab.L, 'cnight', c.L.length > 1) + (isToday ? '<i class="td-ring" aria-hidden="true"></i>' : '') +      // update 87
        '</div>';
    });
    return html;
  }
  function calMove(n) { calM += n; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } loadCalendar(); }

  // Draw the month onto a canvas and download it as a PNG (no guest details are drawn)
  // the resort logo is drawn once it has loaded; without a logo the image is drawn at once
  function withLogo(src, cb) {
    if (!src) { cb(null); return; }
    var img = new Image(); img.onload = function(){ cb(img); }; img.onerror = function(){ cb(null); }; img.src = src;
  }
  function drawLogo(g, img, right, top, box) {
    if (!img || !img.width) return;
    var sc = Math.min(box / img.width, box / img.height), w = img.width * sc, h = img.height * sc;
    g.drawImage(img, right - w, top + (box - h) / 2, w, h);
  }
  function downloadCalendarImage() {
    if (!calModel) { $('calMsg').textContent = 'The calendar is still loading.'; return; }
    var model = calModel;
    calPicture_(model, calLogoSrc());
  }
  // update 97: the calendar picture of one resort, or of every resort (Multi View), behind the download loading screen
  function calPicture_(model, src) {
    return DLO.run('Calendar picture', function(){
      return Promise.all([new Promise(function(res){ Promise.resolve(typeof src === 'function' ? src() : src).then(function(s){ withLogo(s, res); }, function(){ res(null); }); setTimeout(function(){ res(null); }, 8000); }), calFont_()])
        .then(function(a){ return model.multi ? MV.image(model, a[0]) : drawCalendarImage(a[0], model); });
    }, function(){ calPicture_(model, src); }).then(function(s){ dlDone_(s, 'Calendar downloaded.'); }, function(){});
  }
  function drawCalendarImage(logoImg, model) {
    if (model && model.shades) applyShades(model.shades);      // returns DL.save's promise
    var M = model || calModel, SC = 2, W = 1000, pad = 28, gap = 5;
    var cw = Math.floor((W - pad * 2 - gap * 6) / 7), ch = Math.round(cw * 0.9);
    var rows = Math.ceil((M.firstDow + M.days) / 7);
    var col = calColors_(M), sub = MONTHS[M.m] + ' ' + M.y + ' Booking Calendar', F = 'Inter, Arial, sans-serif';      // update 97
    var headH = calHead_(document.createElement('canvas').getContext('2d'), W, pad, F, M.resort, sub, logoImg, col, true) + 14, dowH = 28, legendH = 120;
    // update 51: holidays of the month, listed under the legend (wrapped to the picture width)
    var holItems = M.cells.filter(function(c){ return c.hol && c.hol.length; }).map(function(c){ return MONTHS[M.m].slice(0, 3) + ' ' + c.d + ' ' + c.hol.map(function(h){ return h.n; }).join(' / '); });
    var holLines = [];
    if (holItems.length) {
      var mg = document.createElement('canvas').getContext('2d'), line = 'Red border = holiday: ';
      mg.font = '500 12.5px Inter, Arial, sans-serif';
      holItems.forEach(function(t, i){ var add = t + (i < holItems.length - 1 ? ' · ' : ''); if (mg.measureText(line + add).width > W - pad * 2 - 24 && line) { holLines.push(line); line = ''; } line += add; });
      if (line) holLines.push(line);
      legendH += 14 + holLines.length * 20;
    }
    var H = headH + dowH + rows * (ch + gap) + legendH + pad;
    var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC;
    var g = cv.getContext('2d'); g.scale(SC, SC);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    calHead_(g, W, pad, F, M.resort, sub, logoImg, col);
    g.textAlign = 'center'; g.font = '700 13px ' + F; g.fillStyle = '#5b6f75';
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(w, i){ g.fillText(w, pad + i * (cw + gap) + cw / 2, headH + 18); });
    function tri(x, y, w, h, half) {
      g.beginPath();
      if (half === 'U') { g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x, y + h); }
      else { g.moveTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); }
      g.closePath();
    }
    function paint(x, y, w, h, half, spec, base) {
      tri(x, y, w, h, half); g.fillStyle = spec ? spec.c1 : base; g.fill();
      if (spec && spec.c2) {
        g.save(); tri(x, y, w, h, half); g.clip(); g.strokeStyle = spec.c2; g.lineWidth = 6;
        for (var k = -h; k < w + h; k += 12) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h, y); g.stroke(); }
        g.restore();
      }
    }
    M.cells.forEach(function(c, i){
      var pos = M.firstDow + i, col = pos % 7, row = Math.floor(pos / 7);
      var x = pad + col * (cw + gap), y = headH + dowH + row * (ch + gap);
      paint(x, y, cw, ch, 'U', null, '#f6fafb'); paint(x, y, cw, ch, 'L', null, '#eceff3');
      var fills = {U: c.U && c.U.length ? {c1:TYPE_COLORS[c.U[0]], c2:c.U[1] ? TYPE_COLORS[c.U[1]] : null} : null,
                   L: c.L && c.L.length ? {c1:TYPE_COLORS[c.L[0]], c2:c.L[1] ? TYPE_COLORS[c.L[1]] : null} : null};
      if (fills.U) paint(x, y, cw, ch, 'U', fills.U); if (fills.L) paint(x, y, cw, ch, 'L', fills.L);
      g.strokeStyle = '#7d8d92'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + ch); g.lineTo(x + cw, y); g.stroke();
      g.strokeStyle = '#b9c6c9'; g.strokeRect(x + .5, y + .5, cw - 1, ch - 1);
      if (c.hol && c.hol.length) { g.strokeStyle = '#dc2626'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3); g.lineWidth = 1; }      // update 51
      function txt(t, tx, ty, align, font, color, halo) {   // text with a thin outline in the colour behind it (no box)
        g.font = font; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = halo; g.strokeText(t, tx, ty); g.fillStyle = color; g.fillText(t, tx, ty);
      }
      txt(String(c.d), x + 7, y + 20, 'left', '800 15px ' + F, c.numTxt, c.numHalo);
      function ndLine(l, tx, ty, align) {        // "7p – 5a" + one tall pair of parentheses around "next" over "day"
        var k = l[2], fw = '600 10px ' + F, fp = '600 12px ' + F;
        g.font = l[1]; var wT = g.measureText(l[0] + ' ').width;
        g.font = fw; var wW = Math.max(g.measureText('next').width, g.measureText('day').width) + 2;
        g.font = fp; var wP = g.measureText('(').width, tot = wT + wP * 2 + wW;
        var x0 = align === 'right' ? tx - tot : align === 'center' ? tx - tot / 2 : tx, cy = ty - 4;
        txt(l[0], x0, ty, 'left', l[1], k.c, k.h);
        g.save(); g.textBaseline = 'middle';
        txt('next', x0 + wT + wP + wW / 2, cy - 5.5, 'center', fw, k.c, k.h);
        txt('day', x0 + wT + wP + wW / 2, cy + 5.5, 'center', fw, k.c, k.h);
        [[x0 + wT, '('], [x0 + wT + wP + wW, ')']].forEach(function(pp){
          g.save(); g.translate(pp[0], cy); g.scale(1, 2.05); g.font = fp; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 1.6;
          g.strokeStyle = k.h; g.strokeText(pp[1], 0, 0); g.fillStyle = k.c; g.fillText(pp[1], 0, 0); g.restore();      // thinner outline: it is stretched too
        });
        g.restore();
      }
      function block(items, tx, ty, align, up, striped) {
        var lines = [];
        items.forEach(function(it){ var k = labCol_(it, striped); lines.push(['G' + (it.guest || '?'), '800 13px ' + F, k]); lines.push([it.t, '600 12px ' + F, k, it.nd]); if (it.t2) lines.push([it.t2, '600 12px ' + F, k]); });
        if (up) lines.reverse();
        var yy = ty - (up && lines[0] && lines[0][3] ? 5 : 0);      // a stacked note on the bottom line stays inside the box
        lines.forEach(function(l, k){
          if (k) yy += (up ? -1 : 1) * (16 + (lines[k - 1][3] ? 4 : 0) + (l[3] ? 4 : 0));      // the stacked note is taller than a line
          if (l[3]) ndLine(l, tx, yy, align); else txt(l[0], tx, yy, align, l[1], l[2].c, l[2].h);
        });
      }
      if (c.lab) {
        block(c.lab.C, x + cw / 2, y + ch / 2 - 4, 'center', false, c.U.length > 1);
        block(c.lab.U, x + 7, y + 38, 'left', false, c.U.length > 1);
        block(c.lab.L, x + cw - 7, y + ch - 9, 'right', true, c.L.length > 1);
      }
    });
    // legend
    var ly = headH + dowH + rows * (ch + gap) + 22, lx = pad;
    g.textAlign = 'left'; g.font = '700 13px ' + F;
    TYPE_KEYS.concat(['custom']).forEach(function(k){
      g.fillStyle = TYPE_COLORS[k]; g.fillRect(lx, ly - 12, 16, 16);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeRect(lx + .5, ly - 11.5, 15, 15);
      var tn = typeName(k, M.resort, M.types);
      g.fillStyle = '#17333a'; g.fillText(tn, lx + 22, ly);
      lx += 22 + g.measureText(tn).width + 18;
    });
    g.font = '500 12.5px ' + F; g.fillStyle = '#5b6f75';
    var nMo = typeName('morning22', M.resort, M.types), nEv = typeName('evening22', M.resort, M.types);
    g.fillText('Upper-left = AM, lower-right = PM. Day Tour fills AM; Overnight fills PM; ' + nMo + ' fills the whole date;', pad, ly + 30);
    g.fillText(nEv + ' fills PM on check-in and AM on check-out. Custom fills each Day Tour / Overnight slot it overlaps. Stripes = two bookings share a half.', pad, ly + 50);
    g.fillText('Labels: G# = guest number (check-in order this month) with its times; ' + nEv + ' and Custom show IN on check-in and OUT on check-out.', pad, ly + 70);
    if (holLines.length) {      // update 51
      g.fillStyle = '#ffffff'; g.fillRect(pad, ly + 84, 16, 16); g.strokeStyle = '#dc2626'; g.lineWidth = 2.5; g.strokeRect(pad + 1.25, ly + 85.25, 13.5, 13.5); g.lineWidth = 1;
      g.fillStyle = '#7f1d1d'; g.font = '600 12.5px ' + F;
      holLines.forEach(function(t, i){ g.fillText(t, pad + 24, ly + 97 + i * 20); });
    }
    var calFile = 'Calendar_' + M.resort.replace(/[^a-z0-9]+/gi, '-') + '_' + M.y + '-' + pad2(M.m + 1) + '.png';
    calSoft_(cv); return canvasBlob_(cv, 'image/png').then(function(blob){ return DL.save(blob, calFile); });
  }

  /* ---------- CALENDAR MULTI VIEW (update 86) ----------
   * Admin Settings > Business > Calendar (account-wide; the server sends CFG.calView = {on, live, rs: {resort: {c, s}}}).
   * When live (on, two or more active resorts), the Booking Calendar, the PIN-page calendar and Download Image show every
   * resort in one month (update 89): each date shows one line per booked resort in its colour. A resort keeps one row
   * (lane) for a run of booked dates in a week, so a stay continues across its dates; two bookings of one resort on the same
   * date are pieces of that line. The lines shrink to fit the date box, so there is no "+N more".
   * The resort chips hide or show a resort on this device (localStorage rd_mv_hide). Single View is unchanged.
   * rd_mv_on remembers the last answer so the sign-in can ask for every resort's month at once. */
  var MV = (function(){
    var PAL = ['#795548','#E91E63','#7CB342','#0F766E','#1E3A8A','#F59E0B','#7C3AED','#DC2626','#0EA5E9','#475569'];
    var PAL_N = ['Brown','Pink','Green','Teal','Navy','Amber','Purple','Red','Sky blue','Slate'];
    var HOL_C = '#0d9488', DARK = '#0f172a', LN_H = 52, LN_MAX = 16;
    function ea(s) { return esc(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
    function hide_() { try { var a = JSON.parse(localStorage.getItem('rd_mv_hide') || '[]'); return Array.isArray(a) ? a.filter(function(x){ return typeof x === 'string'; }) : []; } catch (e) { return []; } }
    function toggle(name) {
      var a = hide_(), i = a.indexOf(name);
      if (i > -1) a.splice(i, 1); else a.push(name);
      try { localStorage.setItem('rd_mv_hide', JSON.stringify(a.slice(-60))); } catch (e) {}
    }
    function live() { var v = CFG && CFG.calView; return !!(v && v.live); }
    function remember(on) { try { if (on) localStorage.setItem('rd_mv_on', '1'); else localStorage.removeItem('rd_mv_on'); } catch (e) {} }
    function wasOn() { try { return localStorage.getItem('rd_mv_on') === '1'; } catch (e) { return false; } }
    function order() {      // active resorts first (the PIN page lists the active ones in the same order), then the others
      var rs = (CFG && CFG.resorts) || [], a = rs.filter(function(r){ return r.active; }).map(function(r){ return r.name; });
      rs.forEach(function(r){ if (a.indexOf(r.name) < 0) a.push(r.name); });
      return a;
    }
    function initials(n) {
      var w = String(n || '').replace(/['’]/g, '').split(/[^A-Za-z0-9À-ɏ]+/).filter(Boolean);
      if (!w.length) return '?';
      return (w.length > 1 ? w.slice(0, 3).map(function(x){ return x.charAt(0); }).join('') : w[0].slice(0, 2)).toUpperCase();
    }
    function lum_(hex) {
      var v = [1, 3, 5].map(function(i){ var x = parseInt(hex.substr(i, 2), 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
      return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
    }
    function ink(hex) { var L = lum_(hex), D = lum_(DARK); return 1.05 / (L + .05) >= (L + .05) / (D + .05) ? '#ffffff' : DARK; }
    function info(name, rs, ord) {      // {c: colour, s: short name, t: readable text colour on it}
      var o = (rs || {})[name] || {}, list = ord || order(), i = list.indexOf(name);
      var c = /^#[0-9a-f]{6}$/i.test(o.c || '') ? o.c : PAL[(i < 0 ? list.length : i) % PAL.length];
      return { c: c, s: o.s || initials(name), t: ink(c) };
    }
    function tm(d) { return fmtC(d) + 'm'; }
    function tmW(d) { return fmtC(d).toUpperCase() + 'M'; }      // update 90: 8AM, 12:30PM
    /* update 90: the text of one piece on one date. kind: 'one' (starts and ends on that date: its range), 'in' (first date
     * of a longer booking), 'out' (its last date), 'mid' (a date between: only the joining line). shared = the resort's line
     * holds more than one booking that date, so each piece shows just its time (half a date box is too narrow for more). */
    function segLbl_(x, ds, shared) {
      var one = x.first === x.last, kind = one ? 'one' : ds === x.first ? 'in' : ds === x.last ? 'out' : 'mid';
      if (kind === 'one') return { k: kind, n: shared ? fmtC(x.s) : fmtC(x.s) + '–' + fmtC(x.e), w: shared ? tmW(x.s) : tmW(x.s) + '–' + tmW(x.e) };
      if (kind === 'in') return { k: kind, n: shared ? fmtC(x.s) : 'In ' + fmtC(x.s), w: shared ? tmW(x.s) : 'In ' + tmW(x.s) };
      if (kind === 'out') return { k: kind, n: shared ? fmtC(x.e) : 'Out ' + fmtC(x.e), w: shared ? tmW(x.e) : 'Out ' + tmW(x.e) };
      return { k: kind, n: '', w: '' };
    }
    function dayNo_(ds, y, m) { var p = ds.split('-').map(Number); return Math.round((new Date(p[0], p[1] - 1, p[2]) - new Date(y, m, 1)) / 86400000) + 1; }
    function typeTxt_(x) { try { return bookingTypeName({ bookType: x.type, checkIn: x.checkIn, checkOut: x.checkOut }, x.resort) || TYPE_LABELS[x.type] || ''; } catch (e) { return TYPE_LABELS[x.type] || ''; } }
    /* ctx: {y, m, hol, rs, order, resorts (names given a chip), pin} */
    function model(list, ctx) {
      var y = ctx.y, m = ctx.m, days = new Date(y, m + 1, 0).getDate(), ord = (ctx.order || order()).slice();
      var all = (list || []).filter(function(b){ return b && b.resort && b.checkIn && b.checkOut; }).map(function(b){
        var s = pdate(b.checkIn), e = pdate(b.checkOut), t = new Date(e.getTime() - 60000);
        var first = b.checkIn.slice(0, 10), last = dstr(t.getFullYear(), t.getMonth(), t.getDate()); if (last < first) last = first;
        return { id: b.id, resort: b.resort, type: TYPE_COLORS[b.bookType] ? b.bookType : 'custom', checkIn: b.checkIn, checkOut: b.checkOut, s: s, e: e, first: first, last: last, a: dayNo_(first, y, m), z: dayNo_(last, y, m) };
      }).filter(function(x){ return x.z >= 1 && x.a <= days; });
      all.forEach(function(x){ if (ord.indexOf(x.resort) < 0) ord.push(x.resort); });
      all.sort(function(p, q){ return (p.s - q.s) || ((q.z - q.a) - (p.z - p.a)) || (ord.indexOf(p.resort) - ord.indexOf(q.resort)) || ((p.id || 0) - (q.id || 0)); });
      var chips = (ctx.resorts || ord).slice(); all.forEach(function(x){ if (chips.indexOf(x.resort) < 0) chips.push(x.resort); });
      var R = {}; ord.forEach(function(n){ R[n] = info(n, ctx.rs, ord); });
      var off = {}; hide_().forEach(function(n){ off[n] = 1; });
      var vis = all.filter(function(x){ return !off[x.resort]; }), holM = ctx.hol || {}, cells = [];
      for (var d = 1; d <= days; d++) {
        var ds = dstr(y, m, d);
        cells.push({ d: d, ds: ds, hol: holM[ds] || null, list: vis.filter(function(x){ return x.a <= d && x.z >= d; }) });
      }
      return { multi: true, y: y, m: m, days: days, firstDow: new Date(y, m, 1).getDay(), items: vis, all: all, cells: cells, R: R, ord: ord, chips: chips, off: off, pin: !!ctx.pin, resort: 'All resorts' };
    }
    function barTxt(x) {
      var span = x.first !== x.last;
      return (span ? Number(x.first.slice(8)) + '–' + Number(x.last.slice(8)) + ' ' : '') + tm(x.s) + '–' + tm(x.e);
    }
    function week_(M, w) {      // update 89: lanes of one week {d0, runs [{n (resort), a, z (0-6), ln}], n (lane count)}
      var d0 = w * 7 - M.firstDow + 1, runs = [], names = [];
      for (var k = 0; k < 7; k++) { var c = M.cells[d0 + k - 1]; if (c) c.list.forEach(function(x){ if (names.indexOf(x.resort) < 0) names.push(x.resort); }); }
      names.sort(function(p, q){ return M.ord.indexOf(p) - M.ord.indexOf(q); });
      names.forEach(function(n){
        var st = -1;
        for (var k2 = 0; k2 <= 7; k2++) {
          var c2 = k2 < 7 ? M.cells[d0 + k2 - 1] : null, on = !!(c2 && c2.list.some(function(x){ return x.resort === n; }));
          if (on && st < 0) st = k2;
          if (!on && st >= 0) { runs.push({ n: n, a: st, z: k2 - 1 }); st = -1; }
        }
      });
      runs.sort(function(p, q){ return (p.a - q.a) || (M.ord.indexOf(p.n) - M.ord.indexOf(q.n)); });
      var end = [];
      runs.forEach(function(u){ var i = 0; while (end[i] != null && end[i] >= u.a) i++; end[i] = u.z; u.ln = i; });
      return { d0: d0, runs: runs, n: Math.max(end.length, 1) };
    }
    function lanes_(M, W, k) {      // the lines of one date box: [{n, segs: [{x, cl, cr}]}] or null for an empty lane
      var d = W.d0 + k, c = M.cells[d - 1], out = [];
      for (var i = 0; i < W.n; i++) {
        var u = null; W.runs.forEach(function(q){ if (q.ln === i && q.a <= k && q.z >= k) u = q; });
        if (!u || !c) { out.push(null); continue; }
        out.push({ n: u.n, segs: c.list.filter(function(x){ return x.resort === u.n; }).map(function(x){ return { x: x, cl: x.a < d, cr: x.z > d }; }) });
      }
      return out;
    }
    function segTip_(x) { return x.resort + ': ' + barTxt(x) + (x.type ? ' (' + typeTxt_(x) + ')' : ''); }
    function html(M) {
      var now = new Date(), h = '<div class="mv-dow" aria-hidden="true">' + ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(w){ return '<span>' + w + '</span>'; }).join('') + '</div>';
      var wk = Math.ceil((M.firstDow + M.days) / 7);
      for (var w = 0; w < wk; w++) {
        var W = week_(M, w), d0 = W.d0, out = '', n = W.n, gap = n <= 3 ? 3 : Math.max(1, Math.round(60 / n) / 10);
        for (var k = 0; k < 7; k++) {
          var d = d0 + k, inM = d >= 1 && d <= M.days, c = inM ? M.cells[d - 1] : null, dn = new Date(M.y, M.m, d).getDate(), row = '';
          var today = inM && now.getFullYear() === M.y && now.getMonth() === M.m && now.getDate() === d;
          var holTxt = c && c.hol ? c.hol.map(function(x){ return x.n; }).join(', ') : '';
          var names = c ? c.list.map(function(x){ return x.resort; }).filter(function(q, i, a){ return a.indexOf(q) === i; }) : [];
          var lbl = inM ? MONTHS[M.m] + ' ' + d + ', ' + M.y + ': ' + (c.list.length ? names.length + ' resort' + (names.length > 1 ? 's' : '') + ', ' + c.list.length + ' booking' + (c.list.length > 1 ? 's' : '') + ' (' + names.join(', ') + ')' : 'open all day') + (holTxt ? '. Holiday: ' + holTxt : '') + '. Tap for details.' : '';
          if (today) row += '<i class="mv-td" aria-hidden="true"></i>';      // update 87, inside the date box since update 89
          row += '<span>' + dn + '</span><i class="mv-hl"' + (holTxt ? ' title="' + ea('Holiday: ' + holTxt) + '"' : ' style="visibility:hidden"') + '></i>';
          if (inM) row += '<div class="mv-ls' + (n > 4 ? ' many' : '') + '" style="--n:' + n + ';--g:' + gap + 'px">' + lanes_(M, W, k).map(function(L){
            if (!L) return '<div class="mv-ln"></div>';
            var r = M.R[L.n] || info(L.n, null, M.ord);
            return '<div class="mv-ln">' + L.segs.map(function(sg, j){
              var cls = 'mv-sg' + (sg.cl ? ' cl' : '') + (sg.cr ? ' cr' : '') + (sg.cl && k > 0 ? ' xl' : '') + (sg.cr && k < 6 && d < M.days ? ' xr' : '');
              var lb = segLbl_(sg.x, c.ds, L.segs.length > 1), cn = '<s class="mv-cn" aria-hidden="true"></s>';
              var tx = lb.k === 'mid' ? '' : '<b class="mv-tn">' + esc(lb.n) + '</b><b class="mv-tw">' + esc(lb.w) + '</b>';
              var txt = lb.k === 'in' ? tx + cn : lb.k === 'out' ? cn + tx : lb.k === 'mid' ? cn : tx;      // update 90: times only, In → line → Out
              if (lb.k !== 'one') cls += ' mv-' + lb.k;
              return '<i class="' + cls + '" style="background:' + r.c + ';color:' + r.t + '" title="' + ea(segTip_(sg.x)) + '">' + txt + '</i>';
            }).join('') + '</div>';
          }).join('') + '</div>';
          out += '<div class="mv-dn' + (inM ? ' mv-hit' : ' out') + (today ? ' today' : '') + (holTxt ? ' hol' : '') + (inM && OFF.confDay(c.ds, '') ? ' offc' : '') + '"' +
                 (inM ? ' role="button" tabindex="0" data-ds="' + c.ds + '" aria-label="' + ea(lbl) + '"' : ' aria-hidden="true"') + '>' + row + '</div>';
        }
        h += '<div class="mv-wk">' + out + '</div>';
      }
      return h;
    }
    function chipsHtml(M) {
      return '<span class="mv-lh">Resort colours</span>' + M.chips.map(function(n, i){
        var r = M.R[n] || info(n, null, M.ord);
        return '<button type="button" class="mv-chip" data-mvi="' + i + '" aria-pressed="' + !M.off[n] + '" title="' + ea((M.off[n] ? 'Show ' : 'Hide ') + n + ' on this device') + '"><i style="background:' + r.c + '"></i>' + esc(n) + (!M.pin && lockOf_(n) ? '<span class="rl-i" title="' + ea(lockOf_(n).t) + '">' + LOCK_SVG + '</span>' : '') + '</button>';
      }).join('');
    }
    function keyHtml(M) {
      return '<div class="mv-key"><span><i style="background:' + HOL_C + ';border-radius:3px"></i>Holiday</span></div>';      // update 90: resort colours are in the legend above the grid
    }
    function chipName(M, el) { var i = Number(el.getAttribute('data-mvi')); return M && M.chips[i]; }
    function timeRows_(x, ds) {
      var seg = dayHours_(x, ds) || [0, 0];
      return '<dt>Check-in</dt><dd>' + esc(fullDT_(x.checkIn)) + '</dd><dt>Check-out</dt><dd>' + esc(fullDT_(x.checkOut)) + '</dd>' +
             '<dt>On this date</dt><dd>' + esc(hrTxt_(seg[0]) + ' – ' + (seg[1] >= 24 ? '11:59 PM' : hrTxt_(seg[1]))) + '</dd>';
    }
    function card_(r, ds, col) {      // a signed-in booking (getDayDetails row), the same details as Single View
      var t = TYPE_COLORS[r.bookType] ? r.bookType : 'custom', x = { checkIn: r.checkIn, checkOut: r.checkOut, s: pdate(r.checkIn), e: pdate(r.checkOut) };
      var paid = r.settled ? '<span class="dd-badge ok">Fully paid</span>' : '<span class="dd-badge due">Balance due ' + esc(peso(r.balance)) + '</span>';
      var rows = timeRows_(x, ds) +
        (r.pax ? '<dt>Guests (pax)</dt><dd>' + esc(r.pax) + '</dd>' : '') +
        (r.contact ? '<dt>Contact #</dt><dd>' + esc(r.contact) + '</dd>' : '') +
        '<dt>Booking fee</dt><dd>' + esc(peso(r.bookingFee)) + (r.additionalFees ? ' + ' + esc(peso(r.additionalFees)) + ' fees' : '') + (r.extraCharges ? ' + ' + esc(peso(r.extraCharges)) + ' extra' : '') + '</dd>' +
        '<dt>Down payment</dt><dd>' + esc(peso(r.downPayment)) + (r.mode ? ' · ' + esc(r.mode) : '') + '</dd>' +
        (r.paidLater ? '<dt>Paid later</dt><dd>' + esc(peso(r.paidLater)) + '</dd>' : '') +
        '<dt>Payment</dt><dd>' + paid + '</dd>' +
        (r.marketer ? '<dt>Referred by</dt><dd>' + esc(r.marketer) + '</dd>' : '');
      return '<div class="dd-card" style="border-left-color:' + col + '"><h4>' + esc(r.name || 'Guest') + ' <small>Invoice ' + esc(r.invoiceNo) + '</small></h4>' +
             typeChip_(t, r) + '<dl class="dd-grid">' + rows + '</dl>' + (r.notes ? '<div class="dd-notes">' + esc(r.notes) + '</div>' : '') + '</div>';
    }
    function openDay(M, ds, signedIn) {
      var cell = null; M.cells.forEach(function(c){ if (c.ds === ds) cell = c; });
      if (!cell) return;
      var d = pdate(ds + ' 00:00'), list = cell.list, groups = [];
      list.forEach(function(x){ var g = null; groups.forEach(function(q){ if (q.n === x.resort) g = q; }); if (!g) groups.push(g = { n: x.resort, l: [] }); g.l.push(x); });
      groups.sort(function(a, b){ return M.ord.indexOf(a.n) - M.ord.indexOf(b.n); });
      $('dayTitle').textContent = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
      $('daySub').textContent = (groups.length === 1 ? groups[0].n : 'All resorts') + ' · ' + (list.length ? list.length + ' booking' + (list.length > 1 ? 's' : '') + ' on this date' : 'No bookings on this date');
      var dh = $('dayHol');
      dh.innerHTML = (cell.hol || []).map(function(h){ return '<div><b>' + esc(h.n) + '</b><small>' + esc(HOL_TYPE_TXT[h.t] || HOL_TYPE_TXT.O) + '</small></div>'; }).join('');
      dh.hidden = !(cell.hol && cell.hol.length);
      $('dayBar').innerHTML = '<span class="noon"></span>' + list.map(function(x){
        var h = dayHours_(x, ds) || [0, 0], r = M.R[x.resort] || info(x.resort, null, M.ord);
        return '<i style="left:' + (h[0] / 24 * 100).toFixed(2) + '%;width:' + ((h[1] - h[0]) / 24 * 100).toFixed(2) + '%;background:' + r.c + '" title="' + ea(x.resort + ': ' + hrTxt_(h[0]) + ' - ' + hrTxt_(h[1])) + '"></i>';
      }).join('');
      $('dayBg').style.display = 'flex';
      if (!list.length) { $('dayList').innerHTML = '<div class="dd-empty">This date is open all day' + (Object.keys(M.off).length ? ' (for the resorts shown)' : '') + '.</div>'; return; }
      $('dayList').innerHTML = groups.map(function(g, gi){
        var r = M.R[g.n] || info(g.n, null, M.ord);
        return '<div class="mv-grp"><h5><i style="background:' + r.c + '"></i>' + esc(g.n) + ' · ' + g.l.length + ' booking' + (g.l.length > 1 ? 's' : '') + '</h5><div id="mvg' + gi + '">' +
          (signedIn ? skelCards(1) : g.l.map(function(x){ return '<div class="dd-card" style="border-left-color:' + r.c + '">' + typeChip_(x.type, x) + '<dl class="dd-grid">' + timeRows_(x, ds) + '</dl></div>'; }).join('')) + '</div></div>';
      }).join('') + (signedIn ? '' : '<div class="dd-empty" style="padding:8px 0;font-size:12.5px">Guest names and payment details are shown after you sign in with your PIN.</div>');
      if (!signedIn) return;
      var req = ++dayReq;
      groups.forEach(function(g, gi){
        RUN.withSuccessHandler(function(rows){
            if (req !== dayReq) return;
            var box = $('mvg' + gi); if (!box) return; rows = rows || [];
            box.innerHTML = rows.length ? rows.map(function(r){ return card_(r, ds, (M.R[g.n] || info(g.n, null, M.ord)).c); }).join('') : '<div class="dd-empty">No active bookings were found for this date.</div>';
          })
          .withFailureHandler(function(e){ if (req !== dayReq) return; if (authFail(e)) return; var box = $('mvg' + gi); if (box) box.innerHTML = '<div class="dd-empty">Could not load the details: ' + esc(e.message) + '</div>'; })
          .getDayDetails(TOKEN, g.n, ds);
      });
    }
    function rr_(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
    function fit_(g, t, w) { if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
    /* Download Image in Multi View: the month with every bar (full resort names), the resort colours as the legend. No guest details. */
    function image(M, logo) {
      var SC = 2, W = 1000, pad = 28, F = 'Inter, Arial, sans-serif', cw = (W - pad * 2) / 7, dnH = 26, holH = 6, lsH = 66, rowH = dnH + holH + lsH + 10;
      var wk = Math.ceil((M.firstDow + M.days) / 7), biz = M.biz || (CFG && CFG.settings && CFG.settings.businessName) || 'Booking calendar', sub = MONTHS[M.m] + ' ' + M.y + ' · All resorts', col = { c1: '#0F766E', c2: '#2DD4BF' },      // update 97: no single resort colour here
        headH = calHead_(document.createElement('canvas').getContext('2d'), W, pad, F, biz, sub, logo, col, true) + 14, dowH = 28;
      var mg = document.createElement('canvas').getContext('2d'), keys = M.chips.filter(function(n){ return !M.off[n]; }), lines = [[]], lw = 0;
      mg.font = '600 13px ' + F;
      keys.concat(['\u0000hol']).forEach(function(n){
        var w = 24 + mg.measureText(n === '\u0000hol' ? 'Holiday' : n).width + 18;
        if (lw + w > W - pad * 2 && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
        lines[lines.length - 1].push(n); lw += w;
      });
      var legendH = 26 + lines.length * 24 + 30, H = headH + dowH + wk * rowH + legendH + pad;
      var cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC;
      var g = cv.getContext('2d'); g.scale(SC, SC);
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      calHead_(g, W, pad, F, biz, sub, logo, col);
      var y0 = headH; g.font = '700 12.5px ' + F; g.fillStyle = '#64748b'; g.textAlign = 'center';
      ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(w, i){ g.fillText(w, pad + cw * i + cw / 2, y0 + 18); });
      g.textAlign = 'left'; y0 += dowH;
      for (var w = 0; w < wk; w++) {
        var Wk = week_(M, w), d0 = Wk.d0, top = y0 + w * rowH;
        g.strokeStyle = '#E2E8F0'; g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top + .5); g.lineTo(W - pad, top + .5); g.stroke();
        for (var k = 0; k < 7; k++) {
          var d = d0 + k, inM = d >= 1 && d <= M.days, x0 = pad + cw * k;
          if (k) { g.beginPath(); g.moveTo(x0 + .5, top); g.lineTo(x0 + .5, top + rowH); g.stroke(); }
          g.font = (inM ? '700 ' : '500 ') + '13px ' + F; g.fillStyle = inM ? '#0f172a' : '#94a3b8'; g.textAlign = 'center';
          g.fillText(String(new Date(M.y, M.m, d).getDate()), x0 + cw / 2, top + 18); g.textAlign = 'left';
          if (inM && M.cells[d - 1].hol) { g.strokeStyle = '#dc2626'; g.lineWidth = 2.5; g.strokeRect(x0 + 2, top + 2, cw - 4, rowH - 4); g.lineWidth = 1; g.strokeStyle = '#E2E8F0'; }
        }
        var n = Wk.n, gap = n <= 3 ? 3 : Math.max(1, 6 / n), lh = Math.min(18, (lsH - gap * (n - 1)) / n), by0 = top + dnH + holH;
        for (var k2 = 0; k2 < 7; k2++) {
          var d2 = d0 + k2, x0 = pad + cw * k2; if (d2 < 1 || d2 > M.days) continue;
          if (M.cells[d2 - 1].hol) { g.fillStyle = HOL_C; g.fillRect(x0 + 5, top + dnH, cw - 10, 3); }
          lanes_(M, Wk, k2).forEach(function(L, li){
            if (!L) return;
            var r = M.R[L.n] || info(L.n, null, M.ord), sw = (cw - 6 - 3 * (L.segs.length - 1)) / L.segs.length, by = by0 + li * (lh + gap);
            L.segs.forEach(function(sg, j){
              var bx = x0 + 3 + j * (sw + 3), bw = sw, rad = Math.min(5, lh / 2);
              if (sg.cl && j === 0) { bx -= 3; bw += 3; }
              if (sg.cr && j === L.segs.length - 1) bw += 3;
              g.fillStyle = r.c; rr_(g, bx, by, bw, lh, rad); g.fill();
              if (sg.cl && j === 0) g.fillRect(bx, by, rad, lh);
              if (sg.cr && j === L.segs.length - 1) g.fillRect(bx + bw - rad, by, rad, lh);
              if (lh >= 13) {      // update 90: times, and the line joining In and Out
                var lb2 = segLbl_(sg.x, M.cells[d2 - 1].ds, L.segs.length > 1), t2 = lb2.k === 'mid' ? '' : fit_(g, lb2.w, bw - 8), ty = by + lh / 2;
                g.fillStyle = r.t; g.font = '700 11px ' + F; var tw = t2 ? g.measureText(t2).width : 0;
                if (lb2.k === 'one') g.fillText(t2, bx + (bw - tw) / 2, ty + 4);
                else {
                  var tx0 = lb2.k === 'out' ? bx + bw - 5 - tw : bx + 5;
                  if (t2) g.fillText(t2, tx0, ty + 4);
                  var l0 = lb2.k === 'in' ? tx0 + tw + 4 : bx, l1 = lb2.k === 'out' ? tx0 - 4 : bx + bw;
                  g.globalAlpha = .85; if (l1 > l0) g.fillRect(l0, ty - 1, l1 - l0, 2); g.globalAlpha = 1;
                }
              }
            });
          });
        }
      }
      var ly = y0 + wk * rowH + 22;
      g.strokeStyle = '#E2E8F0'; g.beginPath(); g.moveTo(pad, ly - 12); g.lineTo(W - pad, ly - 12); g.stroke();
      lines.forEach(function(L, li){
        var x = pad, yy = ly + li * 24;
        L.forEach(function(n){
          var hol = n === '\u0000hol', r = hol ? { c: HOL_C } : (M.R[n] || info(n, null, M.ord)), t = hol ? 'Holiday (red border)' : n;
          g.fillStyle = r.c; rr_(g, x, yy, 16, 16, hol ? 3 : 8); g.fill();
          g.fillStyle = '#0f172a'; g.font = '600 13px ' + F; g.fillText(t, x + 22, yy + 13); x += 24 + g.measureText(t).width + 18;
        });
      });
      g.fillStyle = '#5b6f75'; g.font = '500 12.5px ' + F;
      g.fillText('Each line is one resort in its colour: a time range for a same-day booking, In and Out for a longer one. No guest details.', pad, ly + lines.length * 24 + 12);
      var file = 'Calendar_All-resorts_' + M.y + '-' + pad2(M.m + 1) + '.png';
      calSoft_(cv); return canvasBlob_(cv, 'image/png').then(function(blob){ return DL.save(blob, file); });
    }
    return { PAL: PAL, PAL_N: PAL_N, live: live, remember: remember, wasOn: wasOn, order: order, info: info, initials: initials, toggle: toggle,
             model: model, html: html, chipsHtml: chipsHtml, keyHtml: keyHtml, chipName: chipName, openDay: openDay, image: image, ea: ea };
  })();
  function mvCalModel_(list) { return MV.model(list, { y: calY, m: calM, hol: HOLS, rs: (CFG.calView || {}).rs, resorts: (CFG.resorts || []).filter(function(r){ return r.active; }).map(function(r){ return r.name; }) }); }
  $('calMvChips').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-mvi]'); if (!b || !calModel || !calModel.multi) return;
    MV.toggle(MV.chipName(calModel, b)); renderCalendar(calList_ || []);
  });
  var PC_LAST = null;      // the PIN-page answer shown last (the chips draw it again)
  $('pcMvChips').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-mvi]'); if (!b || !pcModel || !pcModel.multi || !PC_LAST) return;
    MV.toggle(MV.chipName(pcModel, b)); pcShow_(PC_LAST.r, PC_LAST.y, PC_LAST.m);
  });

  /* Admin Settings > Business > Calendar (update 86): the switch, a colour and a short name per resort; saved with saveCalView (Admin PIN). */
  var CMV = null;
  function cmvNames_() { return MV.order(); }
  function cmvRender_() {
    var p = $('cmvPanel'), v = CFG.calView, names = cmvNames_();
    p.hidden = !v || names.length < 2;      // an older server, or one resort
    if (p.hidden) return;
    CMV = { rs: {} };
    names.forEach(function(n){ var i = MV.info(n, v.rs, names), o = (v.rs || {})[n] || {}; CMV.rs[n] = { c: i.c, s: o.s || '' }; });
    $('cmvOn').checked = v.on === true;
    var act = (CFG.resorts || []).filter(function(r){ return r.active; }).length;
    $('cmvAct').hidden = act > 1;
    cmvList_(); admMsg('cmvMsg', '');
  }
  function cmvList_() {
    var names = cmvNames_(), ea = MV.ea;
    $('cmvList').innerHTML = names.map(function(n, i){
      var o = CMV.rs[n];
      return '<div class="cmv-rs"><span class="cmv-dot" style="background:' + o.c + '"></span><span class="cmv-n"><b>' + esc(n) + '</b><small>Short name (phones)</small></span>' +
        '<input class="cmv-tag" type="text" maxlength="4" autocomplete="off" data-cmvt="' + i + '" placeholder="' + ea(MV.initials(n)) + '" aria-label="' + ea('Short name for ' + n) + '">' +
        '<div class="cmv-sws" role="group" aria-label="' + ea('Colour for ' + n) + '">' + MV.PAL.map(function(c, ci){
          return '<button type="button" style="background:' + c + '" data-cmvc="' + i + '" data-v="' + c + '" aria-pressed="' + (c.toLowerCase() === o.c.toLowerCase()) + '" aria-label="' + MV.PAL_N[ci] + '" title="' + MV.PAL_N[ci] + '"></button>';
        }).join('') + '</div></div>';
    }).join('');
    [].forEach.call($('cmvList').querySelectorAll('[data-cmvt]'), function(inp){ inp.value = CMV.rs[names[+inp.getAttribute('data-cmvt')]].s || ''; });
  }
  $('cmvList').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-cmvc]'); if (!b) return;
    var names = cmvNames_(), n = names[+b.getAttribute('data-cmvc')]; if (!n || !CMV) return;
    CMV.rs[n].c = b.getAttribute('data-v');
    var row = b.closest('.cmv-rs');
    row.querySelector('.cmv-dot').style.background = CMV.rs[n].c;
    [].forEach.call(row.querySelectorAll('[data-cmvc]'), function(x){ x.setAttribute('aria-pressed', String(x === b)); });
  });
  $('cmvList').addEventListener('input', function(e){
    var i = e.target.getAttribute && e.target.getAttribute('data-cmvt'); if (i === null || !CMV) return;
    var n = cmvNames_()[+i]; if (!n) return;
    var v = e.target.value.replace(/[^\p{L}\p{N}&' .-]/gu, '').toUpperCase().slice(0, 4);
    if (v !== e.target.value) e.target.value = v;
    CMV.rs[n].s = v.trim();
  });
  $('btnSaveCmv').addEventListener('click', function(){
    if (!CMV) return;
    var b = this; setBusy(b, true, 'Saving...'); admMsg('cmvMsg', '');
    RUN.withSuccessHandler(function(r){
        setBusy(b, false);
        if (!r || !r.ok) { admMsg('cmvMsg', (r && r.message) || 'Could not save.', 'err'); return; }
        CFG.calView = r.calView; MV.remember(MV.live());
        cmvRender_(); admMsg('cmvMsg', 'Calendar settings saved.', 'ok');
        if (calY) { if ($('calGrid').classList.contains('mv-grid') !== MV.live()) loadCalendar(); else if (calList_) renderCalendar(calList_); }
      })
      .withFailureHandler(function(e){ setBusy(b, false); if (admFail(e)) return; admMsg('cmvMsg', 'Could not save: ' + e.message, 'err'); })
      .saveCalView(TOKEN, ADMIN_TOKEN, { on: $('cmvOn').checked, rs: CMV.rs });
  });

  /* Required fields: validate() runs when Save / Review changes is pressed. Every empty required field is outlined in red
   * (the agent percentage choice as a group) and the page scrolls to the first one; an outline clears once that field changes. */
  function markMissing(ids) {
    [].forEach.call(document.querySelectorAll('.field-missing, .group-missing'), function (el) {
      el.classList.remove('field-missing', 'group-missing'); el.removeAttribute('aria-invalid');
    });
    var first = null;
    ids.forEach(function (id) {
      var el = $(id); if (!el) return;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) { el.classList.add('field-missing'); el.setAttribute('aria-invalid', 'true'); }
      else el.classList.add('group-missing');
      if (!first) first = el;
    });
    if (first) { try { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { first.scrollIntoView(); } }
  }
  ['input', 'change'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var t = e.target; if (!t || !t.classList) return;
      if (t.classList.contains('field-missing')) { t.classList.remove('field-missing'); t.removeAttribute('aria-invalid'); }
      var g = t.closest && t.closest('.group-missing'); if (g) g.classList.remove('group-missing');
    }, true);
  });
  /* New Admin PIN fields accept digits only (letters and symbols are removed as they are typed or pasted). */
  ['secPin1', 'secPin2', 'fgPin1', 'fgPin2', 'prPin1', 'prPin2'].forEach(function (id) {
    var el = $(id); if (!el) return;
    el.addEventListener('input', function () { var v = el.value.replace(/\D/g, '').slice(0, 6); if (v !== el.value) el.value = v; });
  });

  /* Per-resort required fields (Admin Settings > resort > Required booking fields). A resort stores only the fields it made
   * optional, so every field below is required unless that resort unticked it. Invoice No. counts only with Manual numbering. */
  var REQUIRED_FIELDS = { invoiceNo: 'Invoice No. (Manual numbering only)', dpDate: 'Down Payment Date', name: 'Guest Name', contact: 'Contact #',
    bookingFee: 'Booking Fee', downPayment: 'Down Payment', mode: 'Mode of Payment', stayDate: 'Reservation Date', bookType: 'Booking Type',
    checkIn: 'Check-In', checkOut: 'Check-Out', pax: '# of Pax', referred: 'Referred by Agent' };
  function isRequired(key, c) { c = c || RC(); return (c.optional || []).indexOf(key) < 0; }
  function reqStar(key, c) { return isRequired(key, c) ? ' *' : ''; }
  function clearReferred() { [].forEach.call(document.querySelectorAll('input[name=referred]'), function (r) { r.checked = false; }); }
  function validate() {
    var missing = [], bad = [];
    var c = RC(), L = c.labels;
    function need(isMissing, label, id) { if (isMissing) { missing.push(label); if (id) bad.push(id); } }
    function req(key) { return isRequired(key, c); }
    need(req('invoiceNo') && c.invoiceMode === 'Manual' && !$('invoiceNo').value.trim(), L.invoiceNo, 'invoiceNo');
    need(req('dpDate') && !$('dpDate').value, 'Down Payment Date', 'dpDate');
    need(req('name') && !$('name').value.trim(), 'Guest Name', 'name');
    need(req('contact') && !$('contact').value.trim(), 'Contact #', 'contact');
    need(req('bookingFee') && $('bookingFee').value === '', L.bookingFee, 'bookingFee');
    need(req('downPayment') && $('downPayment').value === '', L.downPayment, 'downPayment');
    need(req('mode') && !$('mode').value, 'Mode of Payment', 'mode');
    need(req('stayDate') && !$('stayDate').value, 'Reservation Date', 'stayDate');
    need(req('bookType') && !$('bookType').value, 'Booking Type', 'bookType');
    need(req('checkIn') && !$('checkIn').value, L.checkIn, 'checkIn');
    need(req('checkOut') && !$('checkOut').value, L.checkOut, 'checkOut');
    need(req('pax') && $('pax').value === '', L.pax, 'pax');
    need(req('referred') && !document.querySelector('input[name=referred]:checked'), 'Referred by Agent (Yes or No)', 'referredRadios');
    if (referredVal() === 'Yes') {                                  // an agent always needs a name and a percentage
      need(!$('marketer').value.trim(), 'Agent name', 'marketer');
      var pc = document.querySelector('input[name=agentPct]:checked');
      need(pctVal() === '' || !(pctVal() >= 0 && pctVal() <= 100), 'Agent percentage (0 to 100)', pc && pc.value === 'other' ? 'agentPctOther' : 'pctRadios');
    }
    need(!!($('checkIn').value && $('checkOut').value && $('checkOut').value <= $('checkIn').value), 'a ' + L.checkOut + ' later than the ' + L.checkIn, 'checkOut');
    var fee = $('bookingFee').value, dp = $('downPayment').value;             // the down payment cannot be more than the booking fee
    need(fee !== '' && dp !== '' && Number(dp) > Number(fee) + 0.004, 'a ' + L.downPayment + ' that is not more than the ' + L.bookingFee, 'downPayment');
    markMissing(bad);
    return missing;
  }
  function collectData(isUpdate) {
    update();
    var data = {
      resort: $('resort').value, bookType: $('bookType').value,
      invoiceNo: $('invoiceNo').value, name: $('name').value, contact: $('contact').value,
      address: $('address').value, dpDate: $('dpDate').value, bookingDate: $('dpDate').value,
      bookingFee: $('bookingFee').value, downPayment: $('downPayment').value, balance: $('balance').value,
      mode: $('mode').value, checkIn: $('checkIn').value.replace('T',' '), checkOut: $('checkOut').value.replace('T',' '),
      pax: $('pax').value, additionalFees: $('additionalFees').value, marketer: agentNameVal(),
      referred: referredVal(), agentPct: referredVal() === 'Yes' ? pctVal() : '', agentPay: agentPayVal(),
      feesDetail: $('feesDetail').value, feesTotal: feesTotal(domRows()),
      notes: $('notes').value, proof: proofData && proofData !== proofSent_ ? proofData : '', isUpdate: isUpdate,
      roomsIncluded:$('roomsIncluded').value,extraField1:$('extraField1').value,extraField2:$('extraField2').value,extraField3:$('extraField3').value
    };
    return data;
  }

  /* ---------- update 49: timings and the refresh after a save ----------
   * tnow_/tmark_ record app moments (time to the PIN screen, to the Dashboard, Unlock to Dashboard, Save press to Saved).
   * The website's server bridge sends them to the server with the call timings (window.RD_TIMING_MARK). */
  var TM_ = { pin: false, dash: false, unlockAt: 0 };
  function tnow_() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function tmark_(label, ms) { try { if (window.RD_TIMING_MARK) window.RD_TIMING_MARK(label, ms); } catch (e) {} }
  // "Saved" no longer waits for the lists (about 1 s): the Dashboard, Upcoming list and agents refresh in one background call.
  function refreshAfterSave_(data, res) {
    try { if (res && res.ok !== false) ADMS.chime(); } catch (e) {}      // update 88
    try { if (data && res && res.ok !== false) patchAfterSave_(data, res); } catch (e) {}      // update 63
    if (!(window.google && google.script) || !TOKEN) return;
    var token = TOKEN, fallback = function(){ if (token !== TOKEN) return; dashLoadedAt = 0; loadUpcoming(); loadMarketers(); };
    google.script.run.withSuccessHandler(function(r){ if (token !== TOKEN) return; if (r) applyBookingRefresh(r); else fallback(); })
      .withFailureHandler(function(e){ if (token !== TOKEN || authFail(e)) return; fallback(); })
      .getBookingRefresh(token);
  }

  /* update 63: the Upcoming list, the Dashboard counts and the calendar show the saved booking at once;
   * getBookingRefresh then replaces them with the server's copy. */
  function nowStamp_() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function recountUpcoming_() {
    if (!DASH || !Array.isArray(DASH.upcomingCounts)) return;
    var now = nowStamp_(), counts = {};
    upcoming.forEach(function(b){ if (b.status !== 'Canceled' && b.checkIn > now) counts[b.resort] = (counts[b.resort] || 0) + 1; });
    DASH.upcomingCounts = Object.keys(counts).map(function(nm){ return { name: nm, count: counts[nm] }; });
    renderUpcomingSummary();
  }
  function patchAfterSave_(data, res) {
    var inv = String(res.invoiceNo || data.invoiceNo || ''), old = null, now = nowStamp_();
    var cin = String(data.checkIn || '').replace('T', ' ').slice(0, 16), cout = String(data.checkOut || '').replace('T', ' ').slice(0, 16);
    if (!inv) return;
    upcoming = upcoming.filter(function(b){ if (b.invoiceNo === inv) { old = b; return false; } return true; });
    if (cin && cout && cout >= now) {
      var extra = old ? Number(old.extra) || 0 : 0;
      upcoming.push({ invoiceNo: inv, name: String(data.name || ''), checkIn: cin, checkOut: cout, pax: String(data.pax || ''), balance: Math.max(0, (Number(data.balance) || 0) + extra),
                      status: old ? old.status : 'Active', resort: data.resort, bookType: data.bookType, notes: String(data.notes || '').trim(), extra: extra,
                      proofs: Math.min(6, (old ? Number(old.proofs) || 0 : 0) + (data.proof || data.proofId ? 1 : 0)) });      // update 64
      upcoming.sort(function(a, b){ return a.checkIn < b.checkIn ? -1 : a.checkIn > b.checkIn ? 1 : 0; });
    }
    recountUpcoming_();
    if (res.row && Array.isArray(calList_) && calModel) {
      calList_ = calList_.filter(function(b){ return b.id !== res.row; });
      if ((calModel.multi || data.resort === $('calResort').value) && cin && cout) calList_.push({ id: res.row, checkIn: cin, checkOut: cout, bookType: data.bookType, resort: data.resort });      // update 86: Multi View keeps every resort
      renderCalendar(calList_);
    }
  }
  function saveFlow(withReceipt) {
    if (saving) return;
    var missing = validate();
    if (missing.length) { setStatus('Please fill in: ' + missing.join(', '), 'err'); return; }
    checkConflict();
    if (conflictBlocks_()) { markMissing(['checkIn', 'checkOut']); setStatus(CONFLICT_MSG, 'err'); return; }
    if (OFF.isOn() || OFF.editing()) { OFF.saveOffline(withReceipt); return; }      // update 78: kept on this phone until it syncs

    saving = true; $('btnDownload').disabled = true; $('btnSaveRecord').disabled = true; setStatus('Saving to sheet...');
    var tSave = tnow_(), session = TOKEN, data = collectData($('invoiceNo').value.trim() === savedInvoice && savedInvoice !== '');
    var done = function(msg, cls){ if (TOKEN !== session) return; saving = false; $('btnDownload').disabled = false; $('btnSaveRecord').disabled = false; syncSaveLock_(); setStatus(msg, cls); };

    proofThen_(function(){ if (TOKEN !== session) return; applyProof_(data); setStatus('Saving to sheet...');
    RUN
      .withSuccessHandler(function(res){
        if (TOKEN !== session) return;
        var previousInvoice = $('invoiceNo').value;
        savedInvoice = res.invoiceNo; proofSent_ = proofData;
        if ($('invoiceNo').value !== res.invoiceNo) { $('invoiceNo').value = res.invoiceNo; update(); }
        if (res.renamed) {
          var old = previousInvoice;
          $('invoiceNo').value = res.invoiceNo; update();
          showInvNotice('Invoice No. ' + old + ' already exists. A new random invoice number (' + res.invoiceNo + ') was generated and used.');
        }
        tmark_('@save', tnow_() - tSave); refreshAfterSave_(data, res);
        var inv = res.invoiceNo, extra = res.renamed ? ' (the invoice number you entered already existed, so ' + inv + ' was used)' : '';
        // after a successful save the form goes back to a fresh booking
        var finish = function(msg){ if (TOKEN !== session) return; saving = false; $('btnDownload').disabled = false; $('btnSaveRecord').disabled = false; newBooking(); setStatus(msg, 'ok'); };
        if (!withReceipt) { finish((res.updated ? 'Booking ' + inv + ' was updated in the sheet.' : 'Booking ' + inv + ' was saved to the sheet.') + extra + ' No receipt was downloaded. The form is ready for a new booking.'); return; }
        setStatus('Saved. Creating receipt...');
        downloadImage()
          .then(function(){ finish((res.updated ? 'Booking ' + inv + ' was updated' : 'Booking ' + inv + ' was saved') + ' and the receipt was downloaded.' + extra + ' The form is ready for a new booking.'); })
          .catch(function(e){ done('Saved, but the receipt failed: ' + e.message + ' You can press Save & Download Receipt again.', 'err'); });
      })
      .withFailureHandler(function(e){
        if (TOKEN !== session || authFail(e)) return;
        if (/^Booking access for /.test(e.message)) loadDashboard(true);      // update 99: switched off since the app was opened
        if (/overlap/i.test(e.message)) { markMissing(['checkIn', 'checkOut']); loadUpcoming(); }     // someone else booked these dates first
        if (OFF.isNet(e) && OFF.canOff()) { done('No internet: the booking was not saved. Choose "Yes, Start Offline Booking" to save it on this phone, then save again.', 'err'); return; }      // update 78
        done('Could not save: ' + e.message, 'err');
      })
      .saveBooking(TOKEN, data, false);
    });
  }

  /* ---------- marketer autocomplete ---------- */
  var marketers = [];
  function applyMarketers(list) {
    marketers = list || [];
    $('marketerList').innerHTML = marketers.map(function(m){return '<option value="' + attr(m) + '">';}).join('');
  }
  function loadMarketers() {
    if (!(window.google && google.script)) return;
    RUN.withSuccessHandler(function(list){
      applyMarketers(list);
    }).getMarketers(TOKEN);
  }
  function normalizeMarketer() {
    var v = $('marketer').value.trim().toLowerCase();
    for (var i = 0; i < marketers.length; i++) {
      if (marketers[i].toLowerCase() === v) { $('marketer').value = marketers[i]; break; }
    }
    update();
  }

  /* ---------- modify an existing booking ---------- */
  var editing = null;   // { invoiceNo, original: {...} }
  var DIFF_FIELDS = [
    ['name','Guest Name'], ['contact','Contact #'], ['address','Address'],
    ['dpDate','Down Payment Date'],
    ['bookingFee','Booking Fee'], ['downPayment','Down Payment'], ['balance','Balance'],
    ['bookType','Booking Type'], ['mode','Mode of Payment'], ['checkIn','Check-In'], ['checkOut','Check-Out'],
    ['pax','# of Pax'], ['additionalFees','Additional Fee/s'], ['referred','Referred by Agent'], ['marketer','Agent'],
    ['agentPct','Agent %'], ['agentPay','Agent Pay'], ['notes','Internal Notes'],
    ['roomsIncluded','Rooms included'],['extraField1','Extra field 1'],['extraField2','Extra field 2'],['extraField3','Extra field 3']
  ];
  var MONEY = {bookingFee:1, downPayment:1, balance:1, agentPay:1};
  var SNAP = {referred: referredVal, marketer: agentNameVal, agentPct: function(){ return referredVal() === 'Yes' ? pctVal() : ''; }, agentPay: agentPayVal};
  function snapshot() { var o = {}; DIFF_FIELDS.forEach(function(f){ o[f[0]] = SNAP[f[0]] ? SNAP[f[0]]() : $(f[0]).value; }); return o; }
  function same(k, a, b) {
    if (MONEY[k] || k === 'agentPct') { var x = parseFloat(a), y = parseFloat(b); return (isNaN(x) ? '' : x) === (isNaN(y) ? '' : y); }
    return String(a).trim() === String(b).trim();
  }
  function showVal(k, v) {
    if (v === '' || v === null || v === undefined) return '(blank)';
    if (MONEY[k]) return peso(parseFloat(v)) || '(blank)';
    if (k === 'dpDate') return fmtDate(v);
    if (k === 'checkIn' || k === 'checkOut') return fmtDateTime(v);
    if (k === 'bookType') return typeName(v, $('resort').value) || String(v);
    if (k === 'agentPct') return v + '%';
    return String(v);
  }
  function applyEditUI() {
    var on = !!editing;
    $('resort').disabled = on;
    $('editBanner').style.display = on ? 'block' : 'none';
    rvFormSync_();                                   // update 64
    if (on && editing.closed) $('editBanner').textContent = 'Modifying booking ' + editing.invoiceNo + '. This closed booking is reopened for editing. Booking fee, down payment, add-ons and agent can be changed; the totals update automatically. Saving needs a code sent to the business email.';
    else if (on) $('editBanner').textContent = 'Modifying booking ' + editing.invoiceNo + (editing.wasSettled ? '. This booking is settled. Amounts can be changed; the totals update automatically.' : '. Change the details, then review and save.');
    applyPaymentLock();
    $('btnDownload').style.display = on ? 'none' : '';
    $('btnSaveRecord').style.display = on ? 'none' : '';
    $('btnSaveChanges').style.display = on ? '' : 'none';
    $('btnNew').textContent = on ? 'Cancel Editing' : 'Start New Booking';
  }
  function applyPaymentLock() {
    var locked = !!(editing && editing.financialLocked);
    ['bookingFee','downPayment'].forEach(function(id){ $(id).readOnly = locked; });
    Array.prototype.forEach.call($('feeList').querySelectorAll('input'),function(input){input.disabled=locked;});
  }
  function startEdit(i) {
    var b = upcoming[i]; if (!b) return;
    $('modalBg').style.display = 'none';
    setStatus('');                                    // update 59: the full-screen loader says "Loading booking..."
    RUN
      .withSuccessHandler(function(d){ loadEditForm_(d, false); })
      .withFailureHandler(function(e){ if (authFail(e)) return; setStatus('Could not load booking: ' + e.message, 'err'); })
      .getBooking(TOKEN, b.invoiceNo);
  }
  /* A closed booking: reopened in the sheet, then shown in this same Modify form. */
  function startClosedEdit(inv) {
    if (saving) return;
    $('clMsg').textContent = 'Reopening ' + inv + '...';
    var session = TOKEN;
    RUN
      .withSuccessHandler(function(r){
        if (TOKEN !== session) return;
        if (!r || !r.ok || !r.booking) { $('clMsg').textContent = (r && r.message) || 'That booking could not be reopened.'; return; }
        $('clMsg').textContent = ''; loadEditForm_(r.booking, true);
      })
      .withFailureHandler(function(e){ if (authFail(e)) return; $('clMsg').textContent = 'Could not reopen the booking: ' + e.message; })
      .reopenClosedBooking(TOKEN, inv);
  }
  /* Puts a reopened booking back to closed (Cancel Editing, leaving the form, signing out). */
  function releaseReopen_(inv, then) {
    var done = function(){ if (then) then(); };
    if (!inv || !TOKEN) { done(); return; }
    RUN.withSuccessHandler(done).withFailureHandler(done).releaseReopenedBooking(TOKEN, inv);
  }
  function loadEditForm_(d, closed) {
        if (!d) { setStatus('Booking not found.', 'err'); return; }
        editing = null;
        $('resort').value = d.resort || DEFAULT_RESORT;
        applyResortUI(); mountReceipt($('receipt'), $('resort').value);
        if (d.mode && ![].some.call($('mode').options, function(o){ return o.value === d.mode; })) $('mode').insertAdjacentHTML('beforeend', '<option>' + esc(d.mode) + '</option>');
        FIELDS.forEach(function(f){ if (d[f] !== undefined) $(f).value = d[f]; });
        if (!$('dpDate').value) $('dpDate').value = d.bookingDate || '';
        renderFeeList(feesFor(d.resort), parseDetail(d.feesDetail));
        setReferred(d.referred === 'Yes' ? 'Yes' : 'No'); setPct(d.agentPct === '' ? CFG.settings.agentDefault : d.agentPct);
        clearProof(); toggleProof(); showInvNotice('');
        $('invoiceNo').readOnly = true; $('invoiceNo').classList.add('auto'); markMissing([]);
        if (!$('invoiceNo').disabled) $('invWrap').title = 'The invoice number of a saved booking cannot be changed.';
        var inf = inferType($('checkIn').value, $('checkOut').value);
        $('stayDate').value = $('checkIn').value.slice(0, 10);
        $('bookType').value = d.bookType || inf.type;
        applyBookType(true);
        showScreen('form');
        fitPreview();
        editing = { invoiceNo: d.invoiceNo, financialLocked: false, closed: !!closed, wasSettled: !!d.settledOn || d.reopened === true || d.balanceDue === true,
                    extras: Number(d.extraCharges) || 0, paidLater: Number(d.balancePaidLater) || 0, proofs: Number(d.proofs) || 0, guest: d.name || '' };
        if (editing.financialLocked) {
          editing.financial = {};
          ['bookingFee','downPayment','balance','feesTotal','feesDetail','additionalFees'].forEach(function(key){editing.financial[key]=d[key] === undefined ? '' : d[key];});
        }
        update(); editing.original = snapshot();
        savedInvoice = d.invoiceNo;
        applyEditUI(); checkConflict();
        setStatus('');
        window.scrollTo({top:0, behavior:'smooth'});
  }
  function reviewChanges() {
    if (!editing || saving) return;
    var missing = validate();
    if (missing.length) { setStatus('Please fill in: ' + missing.join(', '), 'err'); return; }
    update();
    if (editing.overpaid) { markMissing(['bookingFee', 'downPayment']); setStatus('Overpaid by ' + peso(editing.overpaid) + '. Check the amounts before saving.', 'err'); return; }
    checkConflict();
    if (conflictBlocks_()) { markMissing(['checkIn', 'checkOut']); setStatus(CONFLICT_MSG, 'err'); return; }
    var now = snapshot(), rows = [];
    DIFF_FIELDS.forEach(function(f){
      var k = f[0];
      if (!same(k, editing.original[k], now[k])) {
        rows.push('<tr><td class="lbl">' + esc(labelFor(f[0], f[1])) + '</td><td class="from">' + esc(showVal(k, editing.original[k])) +
                  '</td><td class="to">' + esc(showVal(k, now[k])) + '</td></tr>');
      }
    });
    if (proofData) rows.push('<tr><td class="lbl">Payment receipt</td><td class="from">' + (editing.proofs ? editing.proofs + ' on file' : 'None') + '</td><td class="to">' +
      (editing.proofs ? 'New screenshot added; the earlier ' + (editing.proofs === 1 ? 'one stays' : 'ones stay') + ' viewable' : 'New screenshot attached') + '</td></tr>');
    if (!rows.length) { setStatus('No changes were made.', 'err'); return; }
    setStatus('');
    $('editSub').textContent = 'Booking ' + editing.invoiceNo + ': ' + rows.length + ' change' + (rows.length > 1 ? 's' : '') + ' to be saved.';
    $('diffBody').innerHTML = rows.join('');
    $('editBg').style.display = 'flex';
  }
  function setEditBusy(b) {
    ['btnSaveGen','btnSaveOnly','btnBackEdit'].forEach(function(id){ $(id).disabled = b; });
    if (!b) syncSaveLock_();
  }
  function commitEdit(generate) {
    if (saving || !editing) return;
    if (conflictBlocks_()) { $('editBg').style.display = 'none'; markMissing(['checkIn', 'checkOut']); setStatus(CONFLICT_MSG, 'err'); return; }
    if (editing.closed && !editing.code) { $('editBg').style.display = 'none'; editing.generate = !!generate; sendClosedCode(false); return; }
    saving = true; setEditBusy(true); setStatus('Saving changes...'); setBusy($('btnClOtpGo'), true, 'Saving...');
    var tSave = tnow_(), session = TOKEN, inv = editing.invoiceNo, closed = !!editing.closed, data = collectData(true);
    if (closed) { data.closedEdit = true; data.closedCode = editing.code; }
    var finish = function(msg, cls, reset) {
      if (TOKEN !== session) return;
      saving = false; setEditBusy(false); setBusy($('btnClOtpGo'), false); $('editBg').style.display = 'none'; $('clOtpBg').style.display = 'none';
      if (reset && closed) { if (editing) editing.done = true; newBooking(); openClosed(msg); }
      else if (reset) { newBooking(); showScreen('menu'); menuNote(msg); }
      else setStatus(msg, cls);
    };
    proofThen_(function(){ if (TOKEN !== session) return; applyProof_(data); setStatus('Saving changes...');
    RUN
      .withSuccessHandler(function(res){
        if (TOKEN !== session) return;
        if (res && res.codeError) {                      // wrong or expired code: ask again, nothing was saved
          saving = false; setEditBusy(false); setBusy($('btnClOtpGo'), false); setStatus('');
          if (editing) editing.code = '';
          $('clOtpMsg').style.color = ''; $('clOtpMsg').textContent = res.message || 'That code does not match.';
          if (res.expired) $('clOtpCode').value = '';
          $('clOtpBg').style.display = 'flex'; $('clOtpCode').focus(); return;
        }
        if (closed) inv += ' (closed again, settled)';
        tmark_(closed ? '@save:closed' : '@save:edit', tnow_() - tSave); refreshAfterSave_(data, res);
        if (!generate) { finish('Changes to ' + inv + ' were saved.', 'ok', true); return; }
        setStatus('Saved. Creating new confirmation image...');
        downloadImage()
          .then(function(){ finish('Changes to ' + inv + ' were saved and the new confirmation image was downloaded.', 'ok', true); })
          .catch(function(e){ finish('Saved, but image failed: ' + e.message, 'err', false); });
      })
      .withFailureHandler(function(e){ if (TOKEN !== session || authFail(e)) return; if (/overlap/i.test(e.message)) { markMissing(['checkIn', 'checkOut']); loadUpcoming(); } finish('Could not save: ' + e.message, 'err', false); })
      .saveBooking(TOKEN, data, false);
    });
  }

  /* ---------- wire up ---------- */
  /* update 82: switches for every tick box, multi-select filter chips */
  SWX.watch('rdsw', '#bioSwitch');
  ['upResort', 'upStatus'].forEach(function(id){ MSF.make(id, {check: true, lab: true}); });      // update 92: checkbox drop-downs
  ['clResort', 'clStatus', 'exfResort', 'exfYear', 'exfMonth', 'exfType'].forEach(function(id){ MSF.make(id, {check: true}); });
  MSF.make('repResort');
  MSF.bar($('upResort').closest('.toolbar')); MSF.bar($('clResort').closest('.rep-filters')); MSF.bar($('exfResort').closest('.rep-filters'));
  $('upStatus').addEventListener('change', renderUpcoming);
  ['clResort', 'clStatus'].forEach(function(id){ $(id).addEventListener('change', renderClosed); });
  FIELDS.forEach(function(f){ $(f).addEventListener('input', function(){ update(); fitPreview(); }); });
  $('resort').addEventListener('change', onResortChange);
  $('upResort').addEventListener('change', renderUpcoming);
  $('btnDownload').addEventListener('click', function(){ saveFlow(true); });
  $('btnSaveRecord').addEventListener('click', function(){ saveFlow(false); });
  $('btnCalDl').addEventListener('click', downloadCalendarImage);
  DL.wire();

  /* ---------- interface choice (update 41): Modern or Classic on this device (UiTheme in <head> swaps the styles) ----------
   * Classic puts the menu back in its old order and wording; the screens stay the same. */
  var UI_DASH_ORDER = {
    modern: ['.menu-top', '#menuSub', '#offHome', '#subBanner', '#menuReferral', '#guestBanner', '#dashMsg', '#upcomingSummary', '#dashCal'],
    classic: ['#subBanner', '#upcomingSummary', '#guestBanner', '#dashMsg', '.menu-top', '#offHome', '#menuReferral', '#menuSub', '#dashCal']
  };
  function uiLayout_() {
    var classic = UiTheme.classic(), wrap = document.querySelector('#menuScreen .menu-wrap'), before = wrap.querySelector('.menu-h');
    UI_DASH_ORDER[classic ? 'classic' : 'modern'].forEach(function(sel){ var el = wrap.querySelector(sel); if (el) wrap.insertBefore(el, before); });
    wrap.querySelector('.menu-top h1').textContent = classic ? 'Main Menu' : 'Dashboard';
    $('btnBackMenu').innerHTML = '&lsaquo; Back to ' + (classic ? 'Main Menu' : 'Dashboard');
    var biz = CFG.settings.businessName || '';
    $('menuSub').textContent = classic ? biz + '. What would you like to do?' : biz;
    Array.prototype.forEach.call(document.querySelectorAll('#uiPanel .ui-opt'), function(b){
      var on = b.getAttribute('data-ui') === UiTheme.mode();
      b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $('menuUi').innerHTML = 'Interface: <b>' + (classic ? 'Classic' : 'Modern') + '</b> &middot; <button type="button" data-ui="' + (classic ? 'modern' : 'classic') + '">Switch to ' + (classic ? 'Modern' : 'Classic') + '</button>';
  }
  function uiSwitch(m) {
    if (DEV_NEW) { DEV_NEW = false; try { localStorage.setItem('rd_dev_def', '1'); } catch (e) {} }      // update 52: chosen by hand
    if (m === UiTheme.mode()) return;
    UiTheme.set(m);
    uiLayout_();
    if (curScreen_) navSync(curScreen_);
    renderBanner();
    if (curScreen_ === 'form') fitPreview();
    notify(m === 'classic' ? 'Switched to the Classic interface on this device.' : 'Switched to the Modern interface on this device.');
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('#uiPanel [data-ui], #menuUi [data-ui]') : null;
    if (b) uiSwitch(b.getAttribute('data-ui'));
  });
  uiLayout_();
  $('btnNew').addEventListener('click', function(){
    if (!(editing && editing.closed)) { newBooking(); return; }
    var inv = editing.invoiceNo; editing.done = true; newBooking();                // Cancel Editing on a reopened booking: back to closed, then to the list
    openClosed('Editing was canceled. ' + inv + ' is closed (settled) again.', inv);
  });
  $('btnUpcoming').addEventListener('click', openUpcoming);
  $('invoiceNo').addEventListener('change', verifyInvoice);
  $('marketer').addEventListener('change', normalizeMarketer);
  Array.prototype.forEach.call(document.querySelectorAll('input[name=referred]'), function(r){ r.addEventListener('change', function(){ update(); fitPreview(); }); });
  $('pctRadios').addEventListener('change', function(){ update(); fitPreview(); });
  $('feeList').addEventListener('change', function(e){
    var el = e.target;
    if (el.classList && el.classList.contains('fee-cb')) {
      var q = el.parentNode.querySelector('.fee-qty');
      q.style.display = el.checked ? '' : 'none'; if (!el.checked) q.value = 1;
    }
    update(); fitPreview();
  });
  $('feeList').addEventListener('input', function(){ update(); });
  $('btnSaveChanges').addEventListener('click', reviewChanges);
  $('btnSaveOnly').addEventListener('click', function(){ commitEdit(false); });
  $('btnSaveGen').addEventListener('click', function(){ commitEdit(true); });
  $('btnBackEdit').addEventListener('click', function(){ $('editBg').style.display = 'none'; });
  $('upSearch').addEventListener('input', deb_(renderUpcoming, 150));      // update 93
  $('btnToggleCanceled').addEventListener('click', function(){ var st = MSF.vals('upStatus'); MSF.set('upStatus', st.indexOf('can') >= 0 ? st.filter(function(x){ return x !== 'can'; }) : st.concat('can')); });
  $('btnKeep').addEventListener('click', function(){ pendingDelete = null; $('confirmBg').style.display = 'none'; });
  $('btnDelete').addEventListener('click', doDelete);
  $('upList').addEventListener('click', function(e){
    var t = e.target;
    if (t && t.classList && t.classList.contains('btn-regen')) regenerate(parseInt(t.getAttribute('data-i'), 10), t);
    if (t && t.classList && t.classList.contains('btn-edit')) startEdit(parseInt(t.getAttribute('data-i'), 10));
    if (t && t.classList && t.classList.contains('btn-cancel')) askDelete(parseInt(t.getAttribute('data-i'), 10));
    if (t && t.classList && t.classList.contains('btn-delperm')) askPermDelete(parseInt(t.getAttribute('data-i'), 10));
  });
  $('btnClose').addEventListener('click', function(){ $('modalBg').style.display = 'none'; });
  $('modalBg').addEventListener('click', function(e){ if (e.target === this) this.style.display = 'none'; });
  $('mode').addEventListener('change', toggleProof);
  $('stayDate').addEventListener('change', function(){ applyBookType(false); holNote_(); });
  $('bookType').addEventListener('change', function(){ applyBookType(false); });
  $('checkIn').addEventListener('change', function(){ if ($('bookType').value === 'custom' && this.value) $('stayDate').value = this.value.slice(0, 10); });
  $('btnCalendar').addEventListener('click', openCalendar);
  $('btnCalClose').addEventListener('click', function(){ $('calBg').style.display = 'none'; dashCalShow_(); });
  $('calBg').addEventListener('click', function(e){ if (e.target === this) { this.style.display = 'none'; dashCalShow_(); } });
  $('calPrev').addEventListener('click', function(){ calMove(-1); });
  $('calNext').addEventListener('click', function(){ calMove(1); });
  /* ---------- month and year picker (update 45): tap the month name on the calendar ---------- */
  var cpY = 0;
  function calPickRender_() {
    var now = new Date();
    $('cpYear').textContent = cpY;
    $('cpMonths').innerHTML = MONTHS.map(function(n, i){
      var cls = (cpY === calY && i === calM) ? ' on' : (cpY === now.getFullYear() && i === now.getMonth()) ? ' now' : '';
      return '<button type="button" class="cp-m' + cls + '" data-m="' + i + '" aria-label="' + n + ' ' + cpY + '">' + n.slice(0, 3) + '</button>';
    }).join('');
  }
  function calPickOpen_(open) {
    var p = $('calPick');
    if (open === undefined) open = p.hidden;
    if (open) { cpY = calY; calPickRender_(); }
    p.hidden = !open;
    $('calTitle').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  $('calTitle').addEventListener('click', function(){ calPickOpen_(); });
  $('cpPrev').addEventListener('click', function(){ cpY--; calPickRender_(); });
  $('cpNext').addEventListener('click', function(){ cpY++; calPickRender_(); });
  $('cpMonths').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-m]') : null; if (!b) return;
    calY = cpY; calM = +b.getAttribute('data-m');
    calPickOpen_(false); loadCalendar();
  });
  document.addEventListener('click', function(e){                // a tap anywhere else closes it
    var p = $('calPick');
    if (!p.hidden && !p.contains(e.target) && !$('calTitle').contains(e.target)) calPickOpen_(false);
  });
  $('calToday').addEventListener('click', function(){ var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); loadCalendar(); });
  $('calResort').addEventListener('change', function(){ fillKey(); loadCalendar(); });
  $('re_shades').addEventListener('input', function(e){
    var k = e.target.getAttribute && e.target.getAttribute('data-shade'); if (!k) return;
    var b = $('re_shades').querySelector('[data-shade-reset="' + k + '"]'); if (b) b.disabled = e.target.value.toLowerCase() === SHADE_DEFAULT[k];
  });
  $('re_shades').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-shade-reset]') : null; if (!b) return;
    var k = b.getAttribute('data-shade-reset'), i = $('re_shades').querySelector('[data-shade="' + k + '"]'); if (i) i.value = SHADE_DEFAULT[k]; b.disabled = true;
  });
  $('re_shadeReset').addEventListener('click', function(){ renderShadeEditor({}); });
  $('checkIn').addEventListener('change', checkConflict);
  $('checkOut').addEventListener('change', checkConflict);
  $('proofFile').addEventListener('change', function(){
    var f = this.files[0];
    if (!f) { clearProof(); return; }
    shrinkImage(f, function(data){ proofData = data; var im = $('proofPrev'); im.src = data; im.style.display = 'block'; startProofUpload_(data); });
  });
  window.addEventListener('resize', fitPreview);
  /* ---------- screens: menu / form / report ---------- */
  function showScreen(n) {
    setTimeout(function(){ try { ADMS.bar(); } catch (e) {} }, 0);      // update 88
    $('menuScreen').style.display = (n === 'menu') ? '' : 'none';
    $('app').style.display = (n === 'form') ? '' : 'none';
    $('reportScreen').style.display = (n === 'report') ? '' : 'none';
    $('expenseScreen').style.display = (n === 'expenses') ? '' : 'none';
    $('closedScreen').style.display = (n === 'closed') ? '' : 'none';
    $('adminScreen').style.display = (n === 'admin') ? '' : 'none';
    curScreen_ = n; navSync(n);
    if (n === 'form') fitPreview();
    if (n === 'menu') { refreshDash(); dashCalShow_(); }              // update 62
    window.scrollTo(0, 0);
    if (Install) Install.later();                                   // update 48: the install card only on the Dashboard
  }
  /* ---------- navigation (update 39): bottom bar on phones, sidebar on computers ----------
   * Each item does what its Dashboard card does; leaving a form with unsaved details still asks first. */
  var NAV_CARD = {'new':'mnNew', cal:'mnCal', up:'mnUp', rep:'mnRep', closed:'mnClosed', quick:'mnQuick', exp:'mnExp', admin:'mnAdmin'};
  var navPending = null, curScreen_ = '';
  function navSync(n) {
    document.documentElement.classList.toggle('has-nav', !UiTheme.classic());   // Classic: no bar, Back buttons instead
    Array.prototype.forEach.call(document.querySelectorAll('#appNav .nv'), function(b){
      var own = (b.getAttribute('data-for') || '').split(' '), also = (b.getAttribute('data-also') || '').split(' ');
      b.classList.toggle('on', own.indexOf(n) > -1);
      b.classList.toggle('on2', also.indexOf(n) > -1);     // phones only: Bookings lights for Closed bookings, Finance for Expenses
      if (b.classList.contains('on')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (window.PhoneFit && PhoneFit.active()) setTimeout(PhoneFit.refresh, 0);
  }
  function navGo(t) {
    if (t === 'lock') { $('btnMenuLock').click(); return; }
    if (isShown_($('app'))) {
      if (t === 'cal' || t === 'up' || t === 'quick') { $(NAV_CARD[t]).click(); return; }   // look-ups open over the form, as its own buttons do
      if (t === 'new') { $('btnNew').click(); return; }
      if (formIsDirty()) { navPending = t; $('leaveBg').style.display = 'flex'; return; }
      newBooking();
    }
    if (t === 'menu') { showScreen('menu'); return; }
    if (NAV_CARD[t]) $(NAV_CARD[t]).click();
  }
  /* Provider view strip (update 40): the page is pushed down by the strip's real height (it wraps on phones) */
  function provPad_() {
    var bar = $('provBar'); if (!bar || bar.style.display === 'none') return;
    document.documentElement.style.setProperty('--prov-h', bar.offsetHeight + 'px');
  }
  window.addEventListener('resize', provPad_);
  function openForm() { newBooking(); showScreen('form'); }
  function formIsDirty() {
    return !!($('name').value.trim() || $('contact').value.trim() || $('bookingFee').value || $('checkIn').value || $('stayDate').value || editing || CUSTOM_FIELD_KEYS.some(function(key){return $(key).value.trim();}));
  }
  function goMenu() { newBooking(); showScreen('menu'); }
  function leaveForm() { if (formIsDirty()) $('leaveBg').style.display = 'flex'; else goMenu(); }
  function menuNote(msg, bad) {
    var m = $('menuMsg'); m.textContent = msg || ''; m.style.color = bad ? '#c0392b' : '';
    if (!msg) dashNote('');
  }

  /* ---------- closed (settled) bookings: view, fix guest details, save with an emailed code ---------- */
  var CLOSED = [], clSeq = 0;
  function openClosed(note, releasing) {
    if (releasing) { showScreen('closed'); $('clList').innerHTML = '<div class="cl-empty">Closing ' + esc(releasing) + ' again...</div>'; releaseReopen_(releasing, function(){ openClosed(note); }); return; }
    showScreen('closed'); $('clMsg').textContent = note || ''; $('clSearch').value = '';
    $('clList').innerHTML = skelCards(3);
    var seq = ++clSeq;
    RUN.withSuccessHandler(function(r){
        if (seq !== clSeq) return;
        CLOSED = (r && r.rows) || [];
        $('clRange').textContent = r && r.from ? 'Settled, check-out since ' + fmtDate(r.from) : '';
        renderClosed();
      })
      .withFailureHandler(function(e){ if (authFail(e)) return; $('clList').innerHTML = ''; $('clMsg').textContent = 'Could not load closed bookings: ' + e.message; })
      .getClosedBookings(TOKEN);
  }
  function clDateText_(v) { return v ? fmtDateTime(String(v).replace(' ', 'T')) : ''; }
  function renderClosed() {
    var q = $('clSearch').value.trim().toLowerCase();
    var rows = CLOSED.filter(function(b){
      if (!MSF.has('clResort', b.resort) || !MSF.has('clStatus', b.reopened ? 'reopened' : b.balanceDue ? 'due' : 'settled')) return false;      // update 82
      if (!q) return true;
      return [b.invoiceNo, b.name, b.resort, b.checkIn, b.checkOut, clDateText_(b.checkIn), clDateText_(b.checkOut), b.settledOn].join(' | ').toLowerCase().indexOf(q) >= 0;
    });
    if (!rows.length) { $('clList').innerHTML = '<div class="cl-empty">' + (CLOSED.length ? 'No closed bookings match these filters or that search.' : 'No settled bookings in the last 3 months.') + '</div>'; return; }
    $('clList').innerHTML = '<table class="cl-table"><thead><tr><th>Invoice no.</th><th>Guest</th><th class="cl-hide">Resort</th><th class="cl-hide">Booking type</th><th>Check-in</th><th class="cl-hide">Check-out</th><th></th></tr></thead><tbody>' +
      rows.map(function(b){
        return '<tr class="cl-row" data-inv="' + esc(b.invoiceNo) + '"><td class="cl-inv">' + esc(b.invoiceNo) + rvBadge_(b.invoiceNo, b.proofs, b.name, true) + (b.reopened ? '<span class="cl-tag">Reopened</span>' : b.balanceDue ? '<span class="cl-tag">Balance due ' + esc(peso(b.balance || 0)) + '</span>' : '') + '</td><td>' + esc(b.name) + '</td><td class="cl-hide">' + esc(b.resort) + '</td>' +
          '<td class="cl-hide">' + esc(b.bookType ? bookingTypeName(b) : (b.typeName || '')) + '</td><td>' + esc(clDateText_(b.checkIn)) + '</td><td class="cl-hide">' + esc(clDateText_(b.checkOut)) + '</td>' +
          (lockOf_(b.resort) ? '<td>' + lockBadge_(b.resort) + ' ' : '<td>') + '<button class="ghost cl-ed-btn" type="button"' + (lockOf_(b.resort) ? ' disabled' : '') + ' data-inv="' + esc(b.invoiceNo) + '">Edit</button></td></tr>';
      }).join('') + '</tbody></table>';
  }
  function sendClosedCode(again) {
    if (!editing || !editing.closed) return;
    var btn = again ? $('btnClOtpResend') : $('btnSaveChanges'), msg = $('clOtpMsg'), inv = editing.invoiceNo;
    setBusy(btn, true, 'Sending code...'); msg.textContent = ''; msg.style.color = '';
    if (!again) setStatus('Sending a code to the business email...');
    RUN.withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r || !r.ok) {
          var m = (r && r.message) || 'The code could not be sent.';
          if (again) msg.textContent = m;
          else if ($('clOtpTo').getAttribute('data-inv') === inv && /just sent/i.test(m)) { setStatus(''); $('clOtpBg').style.display = 'flex'; $('clOtpCode').focus(); }   // a code from a moment ago still works
          else setStatus(m, 'err');
          return;
        }
        setStatus('');
        $('clOtpTo').setAttribute('data-inv', inv);
        $('clOtpTo').textContent = 'We sent a 6-digit code to ' + r.email + '. Enter it to save the changes to ' + inv + '. It works for 10 minutes.';
        $('clOtpCode').value = ''; $('clOtpBg').style.display = 'flex'; $('clOtpCode').focus();
        if (again) { msg.textContent = 'A new code was sent.'; msg.style.color = 'var(--muted)'; }
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; (again ? function(t){ msg.textContent = t; } : function(t){ setStatus(t, 'err'); })('The code could not be sent: ' + e.message); })
      .requestClosedEditCode(TOKEN, inv);
  }
  function closedVerify() {
    if (!editing || !editing.closed || saving) return;
    var code = $('clOtpCode').value.replace(/\D/g, ''), m = $('clOtpMsg');
    m.textContent = ''; m.style.color = '';
    if (code.length !== 6) { m.textContent = 'Enter the 6-digit code from the email.'; $('clOtpCode').focus(); return; }
    editing.code = code; commitEdit(editing.generate);
  }
  function closedOtpBack() { $('clOtpBg').style.display = 'none'; }

  /* ---------- quick date check: resort + date only ---------- */
  var qdSeq = 0;
  function openQuick() {
    $('qdResort').value = $('resort').value || DEFAULT_RESORT;
    $('qdDate').value = '';
    $('qdResult').innerHTML = '<div class="qd-res">Pick a resort and a date. The available booking types and any conflicting bookings show up automatically.</div>';
    $('qdBg').style.display = 'flex';
  }
  function runQuick() {
    var res = $('qdResort').value, day = $('qdDate').value, out = $('qdResult');
    if (!res) { out.innerHTML = '<div class="qd-res bad">Please choose a resort.</div>'; return; }
    if (!day) { out.innerHTML = '<div class="qd-res">Pick a date to see which booking types are available.</div>'; return; }
    var seq = ++qdSeq;
    if (!(window.google && google.script)) { renderQuick(res, day, []); return; }
    out.innerHTML = '<div class="qd-res">Checking...</div>';
    RUN.withSuccessHandler(function(list){ if (seq === qdSeq) renderQuick(res, day, list || []); })
      .withFailureHandler(function(e){ if (authFail(e)) return; if (seq === qdSeq) out.innerHTML = '<div class="qd-res bad">Could not check the date: ' + esc(e.message) + '</div>'; })
      .getBookingsInRange(TOKEN, res, day + ' 00:00', addDays(day, 2) + ' 00:00');
  }
  function qdHit(b, withType) {
    return '<div class="qd-hit"><span class="qd-flag">Conflict</span><b>' + esc(b.name) + '</b> &middot; ' + esc(b.invoiceNo) +
           (withType ? ' &middot; ' + esc(b.bookType ? bookingTypeName(b) : 'Custom') : '') +
           '<br>In: ' + esc(fmtDateTime(b.checkIn.replace(' ', 'T'))) + '<br>Out: ' + esc(fmtDateTime(b.checkOut.replace(' ', 'T'))) + '</div>';
  }
  // list = every booking of the resort that touches the date or the morning after it
  function renderQuick(res, day, list) {
    var T = BT(res), dayS = day + ' 00:00', dayE = addDays(day, 1) + ' 00:00', out = $('qdResult');
    var types = [];
    TYPE_KEYS.forEach(function(k){
      var c = T[k];
      if (!c || c.enabled === false) return;
      var s = day + ' ' + c.inT, e = addDays(day, c.days) + ' ' + c.outT;
      types.push({k: k, c: c, hits: list.filter(function(x){ return s < x.checkOut && e > x.checkIn; })});
    });
    var free = types.filter(function(x){ return !x.hits.length; }).length;
    var h;
    if (!types.length) h = '<div class="qd-res bad"><b class="big">No booking types are enabled for this resort.</b>Turn them on in Admin Settings.</div>';
    else if (free === types.length) h = '<div class="qd-res ok"><b class="big">All ' + types.length + ' booking types are available.</b>' + esc(res) + '<br>' + esc(fmtDate(day)) + '</div>';
    else if (!free) h = '<div class="qd-res bad"><b class="big">No booking type is available on this date.</b>' + esc(res) + '<br>' + esc(fmtDate(day)) + '</div>';
    else h = '<div class="qd-res part"><b class="big">' + free + ' of ' + types.length + ' booking types are available.</b>' + esc(res) + '<br>' + esc(fmtDate(day)) + '</div>';

    types.forEach(function(x){
      var taken = x.hits.length > 0, c = x.c;
      h += '<div class="qd-card' + (taken ? ' taken' : '') + '"><div class="qh"><span>' + esc(x.c.label || slotName_(x.k, x.c)) + '</span>' +
           '<span class="qd-chip ' + (taken ? 'taken' : 'free') + '">' + (taken ? 'Not available' : 'Available') + '</span></div>' +
           '<div class="qt">' + esc(t12(c.inT)) + ' to ' + esc(t12(c.outT)) + (c.days ? ' (next day)' : ' (same day)') + '</div>' +
           x.hits.map(function(b){ return qdHit(b, true); }).join('') + '</div>';
    });

    var onDay = list.filter(function(x){ return dayS < x.checkOut && dayE > x.checkIn; });
    h += '<div class="qd-sec">Bookings on ' + esc(fmtDate(day)) + ' (' + onDay.length + ')</div>';
    if (!onDay.length) h += '<div class="qd-res ok" style="margin-top:8px">No guest is booked on this date.</div>';
    onDay.forEach(function(b){
      var blocks = types.filter(function(x){ return x.hits.indexOf(b) > -1; }).map(function(x){ return x.c.label || slotName_(x.k, x.c); });
      h += '<div class="qd-hit" style="border-color:#dbe6e8;color:var(--ink)"><b>' + esc(b.name) + '</b> &middot; ' + esc(b.invoiceNo) + ' &middot; ' + esc(b.bookType ? bookingTypeName(b) : 'Custom') +
           '<br>In: ' + esc(fmtDateTime(b.checkIn.replace(' ', 'T'))) + '<br>Out: ' + esc(fmtDateTime(b.checkOut.replace(' ', 'T'))) +
           '<br>' + (blocks.length ? '<span class="qd-flag">Blocks</span>' + esc(blocks.join(', ')) : '<span style="color:var(--muted)">Does not block any standard booking type.</span>') + '</div>';
    });
    out.innerHTML = h;
  }

  /* ---------- main menu: in-house guests banner and ended-booking notifications ---------- */
  var DASH = {active: [], alerts: []}, pendingSettle = null, alOpenInv = '';
  function dashNote(msg, cls) {
    var d = $('dashMsg'), ok = !!msg && cls !== 'err' && !UiTheme.classic();   // Classic: the message stays on the menu
    d.textContent = ok ? '' : (msg || ''); d.className = cls === 'err' ? 'err' : '';
    if (ok) notify(msg);                                        // update 39: success shows as a bottom toast
    var m = $('alMsg'); m.textContent = msg || ''; m.className = 'upmsg ' + (cls || '');
  }
  function findDash(inv) {
    var f = null;
    (DASH.active || []).concat(DASH.alerts || []).forEach(function(b){ if (!f && b.invoiceNo === inv) f = b; });
    return f;
  }
  function stampDate(ts) { return new Date(String(ts).replace(' ', 'T')); }
  function coText(ts) {          // "Today, 5:00 PM" / "Tomorrow, 6:00 AM" / full date
    var day = String(ts).slice(0, 10), now = String(DASH.now || '').slice(0, 10);
    var tm = stampDate(ts).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
    if (now && day === now) return 'Today, ' + tm;
    if (now && day === addDays(now, 1)) return 'Tomorrow, ' + tm;
    return fmtDateTime(String(ts).replace(' ', 'T'));
  }
  function agoText(ts) {
    var m = Math.max(0, Math.round((stampDate(DASH.now) - stampDate(ts)) / 60000));
    if (m < 60) return m + ' min ago';
    var h = Math.floor(m / 60);
    if (h < 48) return h + ' hour' + (h === 1 ? '' : 's') + ' ago';
    return Math.floor(h / 24) + ' days ago';
  }
  function renderUpcomingSummary() {
    var box = $('upcomingSummary');
    box.hidden = CFG.settings.showUpcomingBanner === false || !CFG_READY || !DASH || (!DASH.upcomingCounts && !!window.google && !!google.script);
    if (box.hidden) { box.innerHTML = ''; return; }
    var counts = new Map(CFG.resorts.map(function(r){ return [r.name, 0]; })), total = 0;
    (DASH.upcomingCounts || []).forEach(function(r){ counts.set(r.name, r.count); total += r.count; });
    var chips = [];
    counts.forEach(function(count, name){
      if (!(count > 0)) return;
      var resort = CFG.resorts.find(function(r){ return r.name === name; }) || {name:name};
      chips.push('<span>' + logoHTML(resort) + esc(name) + ' <b>' + count + '</b></span>');
    });
    box.innerHTML = '<strong>Upcoming bookings: ' + total + '</strong><div class="up-resorts">' + chips.join('') + '</div>';
  }
  function renderBanner() {
    var box = $('guestBanner'), list = DASH.active || [];
    if (sessionLoading && !DASH.now) { box.innerHTML = skelCards(2); box.style.display = 'block'; return; }   // update 46: placeholders while the app data loads
    if (CFG.settings.showInHouseBanner === false || !list.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
    if (UiTheme.classic()) {                                    // Classic: one line per guest, as before update 39
      box.innerHTML = list.map(function(g){
        var due = g.balance > 0.004;
        return '<div class="gb"><div class="tagline">Guest in-house now</div>' +
          '<span class="who">' + esc(g.name) + '</span><span class="chip2">' + esc(g.resort) + '</span>' + lockBadge_(g.resort) +
          '<span class="meta">Check-out: <b>' + esc(coText(g.checkOut)) + '</b></span><span class="sp"></span>' +
          (due ? '<span class="meta">Balance: <b>' + esc(peso(g.balance)) + '</b></span><button type="button"' + (lockOf_(g.resort) ? ' disabled' : '') + ' data-settle="' + attr(g.invoiceNo) + '">Confirm balance paid</button>'
               : '<span class="paidtag">&#10003; Fully paid</span>') + '</div>';
      }).join('');
      box.style.display = 'block'; return;
    }
    // update 39: cards pinned to the top of the Dashboard, with one-tap Settle balance and Send receipt
    box.innerHTML = '<div class="gb-grid">' + list.map(function(g){
      var due = g.balance > 0.004;
      return '<div class="gb' + (due ? ' due' : '') + '"><div class="gb-top"><span class="tagline">Guest in-house now</span>' +
        (due ? '<span class="gb-pill am">Balance ' + esc(peso(g.balance)) + '</span>' : '<span class="gb-pill em">&#10003; Fully paid</span>') + '</div>' +
        '<span class="who">' + esc(g.name) + '</span>' +
        '<span class="meta">' + esc(g.resort) + ' &middot; Check-out: <b>' + esc(coText(g.checkOut)) + '</b></span>' + lockBadge_(g.resort) +
        '<div class="gb-acts">' + (due ? '<button type="button" class="gb-main"' + (lockOf_(g.resort) ? ' disabled' : '') + ' data-settle="' + attr(g.invoiceNo) + '">Settle balance</button>' : '') +
        '<button type="button" data-send="' + attr(g.invoiceNo) + '">Send receipt</button></div></div>';
    }).join('') + '</div>';
    box.style.display = 'block';
  }
  function renderBell() {
    var n = (DASH.alerts || []).length, btn = $('btnBell');
    $('bellCnt').textContent = n > 99 ? '99+' : String(n);
    btn.classList.toggle('has', n > 0);
    var tip = n ? n + ' ended booking' + (n === 1 ? '' : 's') + ' need attention' : 'No ended bookings need attention';
    btn.title = tip; btn.setAttribute('aria-label', tip);
  }
  function renderAlerts() {
    var box = $('alList'), list = DASH.alerts || [];
    $('btnMarkAllPaid').disabled = !list.some(function(b){ return !b.settledOn && !lockOf_(b.resort); });
    if (!list.length) { box.innerHTML = '<div class="empty">All clear. No ended bookings need attention.</div>'; return; }
    box.innerHTML = list.map(function(b){
      var due = b.balance > 0.004, lk = !!lockOf_(b.resort), dis = lk ? ' disabled' : '';      // update 99: lk, dis
      var xl = (b.extras || []).map(function(x){
        return '<li>' + esc(x.d) + ': ' + esc(peso(x.a)) + (x.on ? ' <span style="color:#8a9a9f">(' + esc(x.on) + ')</span>' : '') + '</li>';
      }).join('');
      return '<div class="bk al' + (due ? '' : ' paid') + '" data-inv="' + attr(b.invoiceNo) + '"><b>' + esc(b.name) + '</b><span class="chip">' + esc(b.resort) + '</span>' + lockBadge_(b.resort) +
        (due ? '<span class="badge pending">Balance due: ' + esc(peso(b.balance)) + '</span>' : '<span class="badge paid">Fully paid</span>') +
        (b.manual ? '<div class="dt as-note">Automatic settlement is off for this resort. Confirm it when everything is paid.</div>' : '') +      // update 87
        '<div class="dt">' + esc(b.invoiceNo) + (b.pax ? ' &middot; ' + esc(b.pax) + ' pax' : '') + '</div>' +
        '<div class="dt">In: ' + esc(fmtDateTime(b.checkIn.replace(' ', 'T'))) + '</div>' +
        '<div class="dt">Out: ' + esc(fmtDateTime(b.checkOut.replace(' ', 'T'))) + ' &middot; ended ' + esc(agoText(b.checkOut)) + '</div>' +
        (b.notes ? '<div class="up-notes"><b>Notes:</b> ' + esc(b.notes) + '</div>' : '') +
        (xl ? '<div class="dt"><b>Extra charges logged (' + esc(peso(b.extra)) + '):</b></div><ul class="xl">' + xl + '</ul>' : '') +
        (!b.extrasLocked && !b.settledOn ? '<div class="xform' + (alOpenInv === b.invoiceNo && !lk ? ' on' : '') + '"><div class="row" style="grid-template-columns:1fr 130px">' +
          '<div><label>What is the charge for?</label><input type="text" maxlength="80" data-xd placeholder="e.g. Late check-out, broken glass"></div>' +
          '<div><label>Amount</label><input type="number" min="0" step="0.01" inputmode="decimal" data-xa placeholder="0.00"></div></div>' +
          '<div style="text-align:right;margin-top:8px"><button type="button" class="btn-xc" data-xadd style="margin-right:0">Add charge</button></div></div>' : '<div class="dt">Extra charges are locked for this settled booking.</div>') +
        '<div class="actions">' + (!b.extrasLocked && !b.settledOn ? '<button type="button" class="btn-xc"' + dis + ' data-xtoggle>Log extra charge</button>' : '') +
        '<button type="button" class="btn-pay"' + dis + ' data-settle="' + attr(b.invoiceNo) + '">' + (due ? 'Confirm payment received' : 'Confirm fully paid') + '</button></div></div>';
    }).join('');
  }
  function resetDash() {
    dashLoadedAt = 0; dashReq++; sessionLoading = false;
    DASH = {active: [], alerts: []}; $('upcomingSummary').hidden = true; pendingSettle = null; alOpenInv = '';
    $('guestBanner').innerHTML = ''; $('guestBanner').style.display = 'none'; $('alList').innerHTML = ''; $('dashMsg').textContent = ''; $('alMsg').textContent = '';
    $('alBg').style.display = $('stlBg').style.display = 'none'; $('bellCnt').textContent = '0'; $('btnBell').classList.remove('has');
  }
  // silent = refresh in the background without blocking the screen (the old data stays visible meanwhile)
  function loadDashboard(silent, cb) {
    if (!(window.google && google.script) || !TOKEN) { if (cb) cb(); return; }
    var runner = silent ? google.script.run : RUN;
    var request = ++dashReq, token = TOKEN;
    runner.withSuccessHandler(function(d){
        if (token !== TOKEN || request !== dashReq) return;
        applyDashboardData(d);
        if ($('alBg').style.display === 'flex') renderAlerts();
        if (cb) cb();
      })
      .withFailureHandler(function(e){ if (token !== TOKEN || request !== dashReq) return; if (authFail(e)) return; if (!silent) menuNote('Could not load the guest status: ' + e.message, true); })
      .getDashboard(TOKEN);
  }
  var dashLoadedAt = 0, dashReq = 0, sessionLoading = false;
  function applyDashboardData(d) {
    DASH = d || {active:[],alerts:[]}; dashLoadedAt = Date.now();
    locksSet_(DASH.resLocks);      // update 99
    renderUpcomingSummary(); renderBanner(); renderBell();
    OFF.keep();      // update 93
  }
  function applyBookingRefresh(refresh) {
    if (Array.isArray(refresh.upcoming)) { upcoming = refresh.upcoming; checkConflict(); }
    if (Array.isArray(refresh.offConf)) OFF.setConf(refresh.offConf);      // update 78
    if (Array.isArray(refresh.marketers)) applyMarketers(refresh.marketers);
    if (refresh.dashboard) { dashReq++; applyDashboardData(refresh.dashboard); }
    OFF.keep();      // update 93: after the dashboard, which the copy keeps too
  }
  function applySessionBootstrap(bundle) {
    if (!bundle || !bundle.config) throw new Error('The app settings could not be loaded. Please retry.');
    var qkHeld = QK.end();      // update 93: the fresh data replaces the copy shown while it loaded
    BOOK_TYPES_ALL = bundle.types || {};
    applyConfig(bundle.config); bizSave_(CFG.settings && CFG.settings.businessName);
    fees = bundle.fees || []; renderFeeList(currentFees(),detailOf(domRows())); update(); fitPreview();
    CAL_PRE = bundle.calendar ? { at: Date.now(), c: bundle.calendar } : null;      // update 63
    applyBookingRefresh(bundle); sessionLoading = false; renderBanner(); menuNote('');
    OFF.slowDone(); OFF.keep(bundle); OFF.fresh(); setTimeout(function(){ OFF.sync(); }, 1500); setTimeout(function(){ OFF.prep(); }, 5000);      // update 78; update 93: the number prep later (it holds the save lock while it runs)
    if (TM_.unlockAt) { tmark_('@unlock:dashboard', tnow_() - TM_.unlockAt); TM_.unlockAt = 0; TM_.dash = true; }      // update 49
    else if (!TM_.dash) { TM_.dash = true; tmark_('@open:dashboard', tnow_()); }
    if (CFG && CFG.setupWizard === true && !PROVIDER) openWizard();      // first sign-in of a new business
    else if (NEW_SIGNUP) welcomeDone_(false);      // update 77
    ldFree_('boot'); Bio.afterBoot();                                    // update 59
    dashCalShow_();                                                      // update 62
    QK.replay(qkHeld);      // update 93: the tap made while it was loading
  }
  function refreshDash() {
    if (OFF.isOn()) return;      // update 78: the figures need the server
    renderUpcomingSummary(); renderBanner(); renderBell();
    if (!sessionLoading && (!dashLoadedAt || Date.now() - dashLoadedAt >= 30000)) loadDashboard(!!DASH.now);
  }
  function openAlerts() {
    dashNote(''); alOpenInv = '';
    renderAlerts();
    $('alBg').style.display = 'flex';
  }
  function askSettle(inv) {
    var b = findDash(inv); if (!b || lockStop_(b.resort)) return;      // update 99
    var due = b.balance > 0.004;
    pendingSettle = {inv: inv, amount: b.balance, name: b.name};
    $('stlTitle').textContent = 'Confirm payment'; $('btnStlGo').textContent = 'Yes, fully paid';
    $('stlNote').textContent = 'The balance is set to zero and the booking is marked as fully paid. Extra charges will be locked after settlement.';
    $('stlText').innerHTML = due
      ? 'Did <b>' + esc(b.name) + '</b> (' + esc(b.invoiceNo) + ', ' + esc(b.resort) + ') pay the remaining balance of <b>' + esc(peso(b.balance)) + '</b>?'
      : '<b>' + esc(b.name) + '</b> (' + esc(b.invoiceNo) + ', ' + esc(b.resort) + ') has nothing left to pay. Confirm that everything is settled?';
    $('stlMsg').textContent = ''; $('btnStlGo').disabled = false;
    $('stlBg').style.display = 'flex';
  }
  function askSettleAll() {
    var list = (DASH.alerts || []).filter(function(b){ return !b.settledOn && !lockOf_(b.resort); });      // update 99: a switched-off resort is left out
    if (!list.length) return;
    var amount = list.reduce(function(sum,b){ return sum + (Number(b.balance) || 0); },0);
    pendingSettle = {bulk:true,amount:amount,items:list.map(function(b){ return {invoiceNo:b.invoiceNo,balance:Number(b.balance)||0,snapshot:b.snapshot,rowNumber:b.rowNumber}; })};
    $('stlTitle').textContent = 'Mark all ended bookings as paid?';
    $('stlText').textContent = 'Mark all ' + list.length + ' ended booking' + (list.length === 1 ? '' : 's') + ' in this list as fully paid and clear the combined remaining balance of ' + peso(amount) + '?';
    $('stlNote').textContent = 'Extra charges will be locked for every booking you settle. Review and log all extra charges before confirming. This marks the recorded balances as paid; it does not collect money.';
    $('stlMsg').textContent = ''; $('btnStlGo').textContent = 'Yes, mark all as paid'; $('btnStlGo').disabled = false;
    $('stlBg').style.display = 'flex';
  }
  function doSettle() {
    var p = pendingSettle; if (!p) return;
    var btn = $('btnStlGo'); btn.disabled = true; $('stlMsg').textContent = '';
    var token = TOKEN;
    var runner = RUN.withSuccessHandler(function(r){
        if (token !== TOKEN) return;
        btn.disabled = false;
        if (r && r.ok) {
          $('stlBg').style.display = 'none'; pendingSettle = null;
          dashNote(p.bulk ? (r.count || 0) + ' ended booking' + (r.count === 1 ? '' : 's') + ' marked as fully paid. Extra charges are locked.' : p.name + ' is now marked as fully paid' + (r.amount > 0 ? ' (' + peso(r.amount) + ' received).' : '.'), 'ok');
          if (r.refresh) { applyBookingRefresh(r.refresh); renderAlerts(); } else loadDashboard(false,renderAlerts);
        } else if (r && r.changed) {
          $('stlBg').style.display = 'none'; pendingSettle = null;
          dashNote(r.message, 'err'); loadDashboard(false);
        } else {
          $('stlMsg').textContent = (r && r.message) || 'Could not confirm the payment.';
        }
      })
      .withFailureHandler(function(e){ if (token !== TOKEN) return; btn.disabled = false; if (authFail(e)) return; $('stlMsg').textContent = 'Could not confirm the payment: ' + e.message; });
    if (p.bulk) runner.settleAllBalances(token,p.items,true);
    else runner.settleBalance(token,p.inv,p.amount,true);
  }
  function addExtra(card) {
    var inv = card.getAttribute('data-inv'), b = findDash(inv); if (!b) return;
    if (b.extrasLocked || b.settledOn) { dashNote('Extra charges are locked for this settled booking.','err'); return; }
    var desc = card.querySelector('[data-xd]').value.trim(), amt = parseFloat(card.querySelector('[data-xa]').value);
    if (!desc) { dashNote('Please enter what the extra charge is for, for example Late check-out.', 'err'); return; }
    if (!(amt > 0)) { dashNote('Please enter the extra charge amount (more than 0).', 'err'); return; }
    dashNote(''); alOpenInv = inv;
    var token = TOKEN;
    RUN.withSuccessHandler(function(r){
        if (token !== TOKEN) return;
        if (!r || !r.ok) {
          if (r && r.locked) { b.extrasLocked=true; alOpenInv=''; renderAlerts(); }
          dashNote((r && r.message) || 'Could not add the charge.', 'err'); return;
        }
        alOpenInv = '';
        dashNote('Added ' + peso(amt) + ' (' + desc + ') to ' + b.name + '. Balance due is now ' + peso(r.balance) + '.', 'ok');
        b.balance = Number(r.balance) || 0; b.extra = Number(r.extra) || 0; (b.extras = b.extras || []).push({ d: desc, a: amt, on: nowStamp_() });      // update 63
        renderAlerts(); renderBanner();
        loadDashboard(true);
      })
      .withFailureHandler(function(e){ if (token !== TOKEN) return; if (authFail(e)) return; dashNote('Could not add the charge: ' + e.message, 'err'); })
      .addExtraCharge(token, inv, desc, amt);
  }
  function anyModalOpen() {
    var m = document.querySelectorAll('.modal-bg');
    for (var i = 0; i < m.length; i++) { if (m[i].style.display === 'flex') return true; }
    return false;
  }
  // keeps the banner current while the menu stays open (a guest checks out, a new one arrives)
  function tickDash() {
    if (!TOKEN || document.hidden || busyN > 0 || $('menuScreen').style.display === 'none' || anyModalOpen()) return;
    loadDashboard(true);
  }

  /* ---------- admin settings ---------- */
  var ADMIN_TOKEN = '', admData = null, admDirty = {times:false, fees:false}, admLastResort = '', admOwnerMasked = '';
  function admMsg(id, text, cls) { var e = $(id); e.textContent = text || ''; e.className = 'adm-msg' + (cls ? ' ' + cls : ''); if (cls === 'ok' && text && !UiTheme.classic()) notify(text); }
  function admFail(e) {
    if (authFail(e)) return true;
    if (e && String(e.message || e).indexOf('ADMIN_EXPIRED') > -1) { ADMIN_TOKEN = ''; showScreen('menu'); promptAdmin('Admin access timed out. Please enter the Admin PIN again.'); return true; }
    return false;
  }
  function admView(v) {
    $('adm_enter').style.display = v === 'enter' ? '' : 'none';
    $('adm_forgot').style.display = v === 'forgot' ? '' : 'none';
    $('adm_setup').style.display = v === 'setup' ? '' : 'none';
  }
  /* First visit with no Admin PIN set: create one (or use the account PIN). Saved on the server and asked for every visit after. */
  function promptAdminSetup(msg) {
    admView('setup');
    $('admNew1').value = $('admNew2').value = ''; admMsg('admSetupMsg', msg || '', 'err');
    $('admBg').style.display = 'flex';
    setTimeout(function(){ try { $('admNew1').focus(); } catch (e) {} }, 50);
  }
  function doAdminSetup(mode) {
    if ($('btnAdmSetupSave').disabled || $('btnAdmUseAccount').disabled) return;
    var p1 = $('admNew1').value, p2 = $('admNew2').value;
    if (mode !== 'account') {
      if (!/^\d{6}$/.test(p1)) { admMsg('admSetupMsg', 'The Admin PIN must be exactly 6 digits.', 'err'); return; }
      if (p1 !== p2) { admMsg('admSetupMsg', 'The two PINs do not match.', 'err'); return; }
    }
    var btn = mode === 'account' ? $('btnAdmUseAccount') : $('btnAdmSetupSave');
    setBusy(btn, true, 'Saving...'); $('btnAdmSetupSave').disabled = $('btnAdmUseAccount').disabled = true;
    RUN
      .withSuccessHandler(function(res){
        setBusy(btn, false); $('btnAdmSetupSave').disabled = $('btnAdmUseAccount').disabled = false;
        if (res.ok) {
          CFG.adminNeedsSetup = false; ADMIN_TOKEN = res.adminToken; $('admBg').style.display = 'none';
          showScreen('admin'); loadAdmin();
          menuNote(res.usesAccount ? 'Admin Settings now open with your Account PIN.' : 'Admin PIN saved. You will be asked for it each time you open Admin Settings.');
        } else if (res.already) { CFG.adminNeedsSetup = false; promptAdmin(res.message); }
        else admMsg('admSetupMsg', res.message, 'err');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); $('btnAdmSetupSave').disabled = $('btnAdmUseAccount').disabled = false; if (authFail(e)) return; admMsg('admSetupMsg', 'Could not save: ' + e.message, 'err'); })
      .adminSetupPin(TOKEN, mode, mode === 'account' ? '' : p1);
  }
  function promptAdmin(msg) {
    admView('enter');
    $('admPw').value = ''; admMsg('admPwMsg', msg || '', 'err');
    $('admBg').style.display = 'flex';
    setTimeout(function(){ try { $('admPw').focus(); } catch (e) {} }, 50);
  }
  function openAdmin() {
    if (!CFG_READY) { menuNote('Still loading the settings. Please try again in a moment.'); return; }
    if (ADMIN_TOKEN) { showScreen('admin'); loadAdmin(); } else if (CFG.adminNeedsSetup === true && !PROVIDER) promptAdminSetup(''); else promptAdmin('');
  }
  function doAdminUnlock() {
    clearTimeout(pinAutoTimers.admPw);
    if ($('btnAdmGo').disabled || $('admBg').style.display !== 'flex' || $('adm_enter').style.display === 'none') return;
    var pw = $('admPw').value;
    if (!pw.trim()) { admMsg('admPwMsg', 'Enter the Admin PIN.', 'err'); return; }
    setBusy($('btnAdmGo'), true, 'Checking...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnAdmGo'), false);
        if (res.ok) { ADMIN_TOKEN = res.adminToken; $('admBg').style.display = 'none'; showScreen('admin'); loadAdmin(); }
        else if (res.needsSetup) { CFG.adminNeedsSetup = true; promptAdminSetup(''); }
        else { admMsg('admPwMsg', res.message, 'err'); $('admPw').value = ''; }
      })
      .withFailureHandler(function(e){ setBusy($('btnAdmGo'), false); if (authFail(e)) return; admMsg('admPwMsg', 'Could not check the PIN: ' + e.message, 'err'); })
      .adminUnlock(TOKEN, pw);
  }

  // ----- change / reset the Admin PIN with an emailed code (used on the Security tab and the "forgot" screen) -----
  function sendAdminCode(btn, msgId, step2Id) {
    setBusy(btn, true, 'Sending...'); admMsg(msgId, '');
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg(msgId, r.message, 'err'); return; }
        admOwnerMasked = r.email;
        Array.prototype.forEach.call(document.querySelectorAll('#secEmail, .secEmailTxt'), function(e){ e.textContent = r.email; });
        $(step2Id).style.display = '';
        admMsg(msgId, 'A code was sent to ' + r.email + '. It works for 10 minutes.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; admMsg(msgId, 'Could not send the code: ' + e.message, 'err'); })
      .adminSendCode(TOKEN, LKEY);
  }
  function applyAdminCode(btn, msgId, codeId, p1Id, p2Id, onDone) {
    var code = $(codeId).value.trim(), p1 = $(p1Id).value, p2 = $(p2Id).value;
    if (code.length !== 6) { admMsg(msgId, 'Enter the 6-digit code from the email.', 'err'); return; }
    if (!/^\d{6}$/.test(p1)) { admMsg(msgId, 'The new Admin PIN must be exactly 6 digits.', 'err'); return; }
    if (p1 !== p2) { admMsg(msgId, 'The two PINs do not match.', 'err'); return; }
    setBusy(btn, true, 'Saving...');
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg(msgId, r.message, 'err'); return; }
        onDone();
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; admMsg(msgId, 'Could not save: ' + e.message, 'err'); })
      .adminSetPinWithCode(TOKEN, code, p1, LKEY);
  }

  // ----- load + tabs -----
  function showAdminTab(t) {
    ['resorts','tf','hol','biz','sec'].forEach(function(k){ $('tab_' + k).style.display = (k === t) ? '' : 'none'; });
    Array.prototype.forEach.call(document.querySelectorAll('#admTabs button'), function(b){ b.classList.toggle('on', b.getAttribute('data-tab') === t); });
    if (t === 'biz' && typeof Bio !== 'undefined') Bio.panel(true);       // update 59: the devices with biometric login
  }
  function loadAdmin() {
    admMsg('resMsg', 'Loading...');
    var got = function(d){
      admData = d; admDirty = {times:false, fees:false}; admLastResort = $('admResort').value; admOwnerMasked = d.email || '';
      admMsg('resMsg', ''); renderAdmin();
    };
    RUN      // update 63: the settings, booking types and fees come in the same answer (was three calls, two of them in a row)
      .withSuccessHandler(function(d){
        if (d && d.config) { applyConfig(d.config); if (d.appTypes) applyTypes_(d.appTypes); if (d.appFees) applyFees_(d.appFees); got(d); return; }
        loadConfig(function(){ got(d); });      // an older server
      })
      .withFailureHandler(function(e){ if (admFail(e)) return; admMsg('resMsg', 'Could not load the settings: ' + e.message, 'err'); })
      .getAdminData(TOKEN, ADMIN_TOKEN, { withConfig: 1 });
  }
  function renderAdmin() {
    renderResortList(); renderTimesAndFees(); renderBiz(); renderSec(); renderHol(true);
    ADMS.after();      // update 88: settings by scope
  }
  /* ---------- update 88: Admin Settings by scope ----------
   * The five tabs become two scopes: Whole account (global, plus "This device" items) and Per resort (a resort pill bar).
   * The existing panels and the resort editor's sections are moved (same ids, same save functions) into collapsible
   * sections; a sticky bar counts unsaved changes and saves them with the existing Save buttons (now hidden).
   * Copy settings uses the existing calls (saveResort, saveTypeTimes, saveFeesForResort). */
  var ADMS = (function(){
    var built = false, SCOPE = 'g', SEL = '', NEWRES = false, DIRTY = {}, OPEN = {}, Q = '';
    var LS_ACC = 'rd_adm_acc', LS_SCOPE = 'rd_adm_scope', LS_RES = 'rd_adm_res';
    var SAVE_BTN = { biz: 'btnSaveBiz', hol: 'btnSaveHol', cmv: 'btnSaveCmv', times: 'btnSaveTimes', fees: 'btnSaveFees', res: 'btnResSave' };
    var MSG = { biz: 'bizMsg', hol: 'admHolMsg', cmv: 'cmvMsg', times: 'admTimesMsg', fees: 'admFeesMsg', res: 'resEdMsg' };
    var PART_NAME = { biz: 'business settings', hol: 'holidays', cmv: 'calendar view', times: 'times', fees: 'add-ons and amenities', res: 'resort details' };
    var RES_PARTS = { res: 1, times: 1, fees: 1 };
    var CHEV = '<svg class="as-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function badge(kind, name) {
      if (kind === 'g') return '<span class="as-b as-bg">Global</span>';
      if (kind === 'd') return '<span class="as-b as-bd">This device</span>';
      return '<span class="as-b as-br" data-asr>Per-resort: ' + esc(name || SEL || '') + '</span>';
    }
    function card(node, kind) {      // a moved panel gets its scope badge at the top
      if (!node || node.__as) return node; node.__as = 1;
      node.classList.add('as-card'); node.setAttribute('data-as-scope', kind);
      var b = el('div', 'as-bl', badge(kind)); node.insertBefore(b, node.firstChild);
      return node;
    }
    function acc(id, title, sub, kind) {
      var d = el('details', 'as-acc'); d.setAttribute('data-acc', id);
      d.innerHTML = '<summary><span class="as-t"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' + badge(kind) + CHEV + '</summary><div class="as-in"></div>';
      var o = OPEN[id]; d.open = o === undefined ? /^(g-acct|r-prof)$/.test(id) : !!o;
      d.addEventListener('toggle', function(){ if (d.__q) return; OPEN[id] = d.open ? 1 : 0; ls(LS_ACC, JSON.stringify(OPEN)); if (d.open && id === 'g-acct') sesLoad(); });
      return d;
    }
    function inner(d) { return d.querySelector('.as-in'); }
    function panelOf(id) { var n = $(id); return n ? (n.closest('.panel') || n) : null; }
    function hideBtn(id) { var b = $(id); if (b) b.classList.add('as-hid'); }
    // The resort editor (#resEdBg .list) split at each h2: {Basics: [nodes], ...}
    function edGroups() {
      var list = document.querySelector('#resEdBg .list'), out = {}, cur = null;
      if (!list) return out;
      Array.prototype.slice.call(list.childNodes).forEach(function(n){
        if (n.nodeType === 1 && n.tagName === 'H2') { cur = n.textContent.trim(); out[cur] = { h: n, nodes: [] }; return; }
        if (cur) out[cur].nodes.push(n);
      });
      return out;
    }
    function group(g, name, kind) {
      var x = g[name]; if (!x) return null;
      var c = el('div', 'panel as-card as-grp'); c.setAttribute('data-as-scope', kind || 'r');
      c.appendChild(el('div', 'as-bl', badge(kind || 'r')));
      c.appendChild(x.h); x.nodes.forEach(function(n){ c.appendChild(n); });
      return c;
    }
    function devLabel() {
      var u = navigator.userAgent || '', os = /iPhone/.test(u) ? 'iPhone' : /iPad|Macintosh.*Mobile/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Device';
      var br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /FxiOS|Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser';
      return os + ' · ' + br + (window.matchMedia && matchMedia('(display-mode: standalone)').matches ? ' (app)' : '');
    }
    function ago(ms) {
      var m = Math.round((Date.now() - ms) / 60000);
      return !ms ? '' : m < 2 ? 'now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago';
    }
    // ---------- build once ----------
    function build() {
      if (built) return; built = true;
      try { OPEN = JSON.parse(ls(LS_ACC) || '{}') || {}; } catch (e) { OPEN = {}; }
      SCOPE = ls(LS_SCOPE) === 'r' ? 'r' : 'g';
      var tabs = $('admTabs'), wrap = tabs.parentNode;
      tabs.classList.add('as-hid');
      var head = el('div', 'as-head',
        '<div class="as-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="asQ" type="search" placeholder="Search settings..." aria-label="Search settings" autocomplete="off"></div>' +
        '<div class="as-seg" role="tablist" aria-label="Settings scope"><button type="button" role="tab" data-as-scope-btn="g">Whole account<small>Global · all resorts</small></button><button type="button" role="tab" data-as-scope-btn="r">Per resort<small id="asSegR"></small></button></div>');
      wrap.insertBefore(head, tabs.nextSibling);
      var G = el('div', 'as-scope'); G.id = 'asG';
      var R = el('div', 'as-scope'); R.id = 'asR';
      head.parentNode.insertBefore(R, head.nextSibling); head.parentNode.insertBefore(G, head.nextSibling);
      G.appendChild(el('p', 'as-lead', badge('g') + ' These apply to your whole account and every resort. Items marked ' + badge('d') + ' change only this phone or computer.'));
      // ---- Whole account: Account, security & access
      var A = acc('g-acct', 'Account, security & access', 'Business name, PINs, signed-in devices, this device', 'g'); G.appendChild(A);
      var bizP = panelOf('bz_name');
      var nameIn = $('bz_name'), nameLb = nameIn.previousElementSibling && nameIn.previousElementSibling.tagName === 'LABEL' ? nameIn.previousElementSibling : null;
      if (nameLb) nameLb.setAttribute('for', 'bz_name');
      var nameCard = el('div', 'panel as-card'); nameCard.setAttribute('data-as-scope', 'g'); nameCard.appendChild(el('div', 'as-bl', badge('g'))); nameCard.appendChild(el('h2', '', 'Business'));
      if (nameLb) nameCard.appendChild(nameLb); nameCard.appendChild(nameIn); inner(A).appendChild(nameCard);
      var pinCard = el('div', 'panel as-card', '<div class="as-bl">' + badge('g') + '</div><h2>Booking PIN</h2><p class="adm-hint">The 6-digit PIN that opens the app on every device. Changing it also removes biometric login on all devices.</p>' +
        '<div class="row"><div><label for="asPinOld">Current PIN</label><input id="asPinOld" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password"></div><div><label for="asPin1">New PIN</label><input id="asPin1" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div><div><label for="asPin2">Confirm new PIN</label><input id="asPin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div></div>' +
        '<div class="adm-btns"><button type="button" class="primary" id="asPinGo">Change booking PIN</button></div><div class="adm-msg" id="asPinMsg"></div>');
      pinCard.setAttribute('data-as-scope', 'g'); inner(A).appendChild(pinCard);
      inner(A).appendChild(card(panelOf('secEmail') || document.querySelector('#tab_sec .panel'), 'g'));
      var ses = el('div', 'panel as-card', '<div class="as-bl">' + badge('g') + '</div><h2>Signed-in devices</h2><p class="adm-hint">Devices signed in to this account. Devices signed in before this update show after their next sign-in.</p><div class="as-ses" id="asSes"><p class="adm-hint">Loading...</p></div>' +
        '<div class="adm-btns"><button type="button" class="ghost" id="asSesOut">Sign out all other devices</button></div><div class="adm-msg" id="asSesMsg"></div>');
      ses.id = 'asSesCard'; ses.setAttribute('data-as-scope', 'g'); inner(A).appendChild(ses);
      inner(A).appendChild(el('h3', 'as-sub', 'This device only'));
      ['bioPanel', 'uiPanel', 'instPanel', 'dlPanel'].forEach(function(id){ if ($(id)) inner(A).appendChild(card($(id), 'd')); });
      // ---- Subscription
      var S = acc('g-sub', 'Subscription & billing', 'Plan, renewal and payment, cancel', 'g'); G.appendChild(S);
      var sub = el('div', 'panel as-card', '<div class="as-bl">' + badge('g') + '</div><h2>Your plan</h2><p class="as-plan" id="asPlan"></p><p class="adm-hint">Renew with the QR payment, see the renewal details, refresh discounts or cancel in the subscription window (also the ⏳ button at the top of the Dashboard).</p>' +
        '<div class="adm-btns"><button type="button" class="primary" id="asSubGo">Open subscription &amp; renewal</button></div>');
      sub.setAttribute('data-as-scope', 'g'); inner(S).appendChild(sub);
      // ---- Defaults
      var D = acc('g-def', 'Booking & display defaults', 'Calendar, offline, alerts, money, receipts, holidays, data', 'g'); G.appendChild(D);
      var sw = function(id, t, h){ return '<div class="as-sw"><span><b>' + t + '</b><small>' + h + '</small></span><input type="checkbox" class="rdsw" role="switch" id="' + id + '" aria-label="' + attr(t) + '"></div>'; };
      var small = el('div', 'panel as-card', '<div class="as-bl">' + badge('g') + '</div><h2>Calendar, offline and alerts</h2>' +
        sw('bz_todayAnim', 'Animated border on today’s date', 'Off: a still teal border.') +
        sw('bz_offline', 'Offline booking safeguard', 'Save bookings on this device when there is no internet and send them later. Off: the form waits for the internet.') +
        sw('bz_bell', 'Bell for ended bookings', 'The Dashboard bell listing ended bookings that need attention.') +
        sw('bz_sound', 'Sound when a booking is saved', 'A short chime on the device that saves it.') +
        '<p class="adm-hint as-old" id="asSmallOld" hidden>These switches need the server update 80.</p>');
      small.id = 'asSmall'; small.setAttribute('data-as-scope', 'g'); inner(D).appendChild(small);
      if ($('cmvPanel')) inner(D).appendChild(card($('cmvPanel'), 'g'));
      inner(D).appendChild(card(bizP, 'g'));
      inner(D).appendChild(card(panelOf('admHol'), 'g'));
      var data = el('div', 'panel as-card', '<div class="as-bl">' + badge('g') + '</div><h2>Data &amp; sync</h2><p class="adm-hint">Your bookings are kept in your Google Sheet. Use these to get a fresh copy now or to send bookings saved while offline.</p>' +
        '<div class="adm-btns"><button type="button" class="ghost" id="asRefresh">Refresh all data</button><button type="button" class="ghost" id="asSync">Sync offline bookings now</button></div><div class="adm-msg" id="asDataMsg"></div>');
      data.setAttribute('data-as-scope', 'g'); inner(D).appendChild(data);
      // ---- Per resort
      R.appendChild(el('div', 'as-rbar',
        '<div class="as-pills" role="tablist" aria-label="Resort" id="asPills"></div>' +
        '<div class="as-ed"><span class="as-b as-br" data-asr id="asEdB"></span><span class="as-edt">Changes here affect only this resort.</span><button type="button" class="ghost as-copy" id="asCopy">⧉ Copy settings…</button></div><div class="rl-box" id="asLock" role="status" hidden></div>'));
      R.appendChild($('resEdMsg'));
      var g = edGroups(), gk = function(n){ return Object.keys(g).filter(function(k){ return k.toLowerCase().indexOf(n.toLowerCase()) === 0; })[0] || n; }, P1 = acc('r-prof', 'Resort profile & identity', 'Name, active, ownership, contact, map, public page', 'r'), P2 = acc('r-rule', 'Booking rules & automation', 'Automatic settlement, double booking, times, numbering, fields', 'r'),
          P3 = acc('r-add', 'Add-ons & amenities', 'Chargeable add-ons and free amenities', 'r'), P4 = acc('r-rcpt', 'Receipts & guest templates', 'Template, colours, terms, field names, preview', 'r');
      [P1, P2, P3, P4].forEach(function(p){ R.appendChild(p); });
      var basics = group(g, 'Basics'); if (basics) inner(P1).appendChild(basics);
      ['Ownership', 'Contact on the receipt', 'Public page', 'Calendar colors'].forEach(function(n){ var c = group(g, gk(n)); if (c) inner(P1).appendChild(c); });
      var contact = inner(P1).querySelector('#re_web'); contact = contact ? contact.closest('.panel') : null;
      if (contact) contact.appendChild(el('div', 'as-map', '<label for="re_map">Google Maps link (optional)</label><input id="re_map" maxlength="300" placeholder="https://maps.app.goo.gl/..."><p class="hint">Used for the Map button on the resort’s public page. Paste the Share link from Google Maps.</p>'));
      var del = el('div', 'adm-btns as-del', '<button type="button" class="btn-cancel" id="asDel">Delete this resort</button>'); inner(P1).appendChild(del);
      var rules = el('div', 'panel as-card as-grp', '<div class="as-bl">' + badge('r') + '</div><h2>Automation</h2>'); rules.setAttribute('data-as-scope', 'r');
      if ($('re_autoW')) rules.appendChild($('re_autoW'));
      rules.appendChild(el('div', 'as-dbl', '<div class="as-dblh"><b>Double-booking protection</b><small>Block: a booking that overlaps another at this resort cannot be saved. Warn only: it shows the overlap but lets you save (for resorts that take several groups).</small></div>' +
        '<div class="as-chips" role="radiogroup" aria-label="Double-booking protection"><label><input type="radio" name="re_dbl" id="re_dblB" value="block"> Block</label><label><input type="radio" name="re_dbl" id="re_dblW" value="warn"> Warn only</label></div>'));
      inner(P2).appendChild(rules);
      inner(P2).appendChild(card(panelOf('admTimes'), 'r'));
      ['Invoice numbering', 'Required booking fields', 'Custom booking fields', 'Fields on booking confirmations'].forEach(function(n){ var c = group(g, gk(n)); if (c) inner(P2).appendChild(c); });
      inner(P3).appendChild(card(panelOf('admFees'), 'r')); inner(P3).appendChild(card(panelOf('admAmen'), 'r'));
      ['Receipt look', 'Terms, notes and extras', 'Field names'].forEach(function(n){ var c = group(g, gk(n)); if (c) inner(P4).appendChild(c); });
      Object.keys(g).forEach(function(n){ if (g[n].h.parentNode && g[n].h.parentNode.classList && !g[n].h.parentNode.classList.contains('as-grp')) { var c = group(g, gk(n)); if (c) inner(P4).appendChild(c); } });      // any other section
      var pv = el('div', 'adm-btns'); pv.appendChild($('btnResPreview')); inner(P4).appendChild(pv);
      // the old tab panels that are now empty or replaced
      var tfFirst = panelOf('admResort'); if (tfFirst) tfFirst.classList.add('as-hid');
      ['tab_resorts', 'tab_tf', 'tab_hol', 'tab_biz', 'tab_sec'].forEach(function(id){ if ($(id)) $(id).classList.add('as-hid'); });
      Object.keys(SAVE_BTN).forEach(function(k){ hideBtn(SAVE_BTN[k]); });
      // events
      head.addEventListener('click', function(e){ var b = e.target.closest('[data-as-scope-btn]'); if (b) scope(b.getAttribute('data-as-scope-btn')); });
      $('asQ').addEventListener('input', deb_(function(){ Q = this.value.trim().toLowerCase(); search(); }, 150));      // update 93
      $('asPills').addEventListener('click', function(e){
        var b = e.target.closest('[data-asp]'); if (!b) return;
        var n = b.getAttribute('data-asp');
        if (n === '+') return want('+');
        if (n !== SEL || NEWRES) want(n);
      });
      $('asPills').addEventListener('keydown', function(e){
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var bs = Array.prototype.slice.call(this.querySelectorAll('[data-asp]')), i = bs.indexOf(document.activeElement); if (i < 0) return;
        e.preventDefault(); bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length].focus();
      });
      $('asCopy').addEventListener('click', copyOpen);
      $('asDel').addEventListener('click', function(){ var b = document.querySelector('#resList [data-del="' + (window.CSS && CSS.escape ? CSS.escape(SEL) : SEL) + '"]'); if (b) b.click(); });
      $('asPinGo').addEventListener('click', pinChange);
      $('asSesOut').addEventListener('click', sesOut);
      $('asSubGo').addEventListener('click', function(){ var b = $('btnSub'); if (b) b.click(); });
      $('asRefresh').addEventListener('click', function(){ admMsg('asDataMsg', 'Refreshing...'); loadAdmin(); try { if (typeof loadDashboard === 'function') loadDashboard(true); } catch (e) {} setTimeout(function(){ admMsg('asDataMsg', 'Refreshed from your Google Sheet.', 'ok'); }, 1500); });
      $('asSync').addEventListener('click', function(){ try { OFF.sync(); admMsg('asDataMsg', 'Sending bookings saved offline (if any)...', 'ok'); } catch (e) { admMsg('asDataMsg', 'Nothing to send.', 'ok'); } });
      // dirty tracking
      var watch = function(node, part){ if (!node) return; ['input', 'change'].forEach(function(t){ node.addEventListener(t, function(e){ if (e.target && e.target.id === 'asQ') return; mark(part); }); }); };
      watch(bizP, 'biz'); watch(nameCard, 'biz'); watch(small, 'biz'); watch(panelOf('admHol'), 'hol'); watch($('cmvPanel'), 'cmv');
      watch(panelOf('admTimes'), 'times'); watch(panelOf('admFees'), 'fees'); watch(panelOf('admAmen'), 'fees');
      [P1, P2, P4].forEach(function(p){ watch(inner(p), 'res'); });
      ['admTimes', 'admFees', 'admAmen', 'admHol'].forEach(function(id){ var n = panelOf(id); if (n) n.addEventListener('click', function(e){ if (e.target.closest('button') && !/^btnSave/.test(e.target.closest('button').id || '')) setTimeout(function(){ mark(id === 'admTimes' ? 'times' : id === 'admFees' ? 'fees' : id === 'admAmen' ? 'fees' : 'hol'); }, 0); }); });
      inner(P1).addEventListener('click', function(e){ if (e.target.closest('button') && e.target.closest('#re_logoBox, #re_bgBox, .pub-box')) setTimeout(function(){ mark('res'); }, 0); });
      var bar = el('div', 'as-bar', '<div class="as-barm"><b><i class="as-dot"></i><span id="asBarN"></span></b><span id="asBarW"></span></div><button type="button" class="ghost" id="asBarX">Discard</button><button type="button" class="primary" id="asBarS">Save</button>');
      bar.id = 'asBar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Unsaved changes'); document.body.appendChild(bar);
      $('asBarS').addEventListener('click', saveAll); $('asBarX').addEventListener('click', discard);
      var sh = el('div', 'modal-bg as-sheet', '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="asShT"><header><h3 id="asShT"></h3><button class="x" type="button" data-as-x aria-label="Close">&times;</button></header><div class="list" id="asShB"></div></div>');
      sh.id = 'asShBg'; document.body.appendChild(sh);
      sh.addEventListener('click', function(e){ if (e.target === sh || e.target.closest('[data-as-x]')) sheet(false); });
      scope(SCOPE, true);
    }
    // ---------- scope, search ----------
    function scope(s, quiet) {
      SCOPE = s === 'r' ? 'r' : 'g'; ls(LS_SCOPE, SCOPE);
      Array.prototype.forEach.call(document.querySelectorAll('[data-as-scope-btn]'), function(b){ var on = b.getAttribute('data-as-scope-btn') === SCOPE; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      search();
      if (!quiet) { var w = document.querySelector('#adminScreen .as-head'); if (w && w.getBoundingClientRect().top < 0) w.scrollIntoView({ block: 'start' }); }
    }
    function search() {
      var G = $('asG'), R = $('asR'); if (!G) return;
      Array.prototype.forEach.call(document.querySelectorAll('.as-qhide'), function(n){ n.classList.remove('as-qhide'); });
      if (!Q) {
        G.hidden = SCOPE !== 'g'; R.hidden = SCOPE !== 'r';
        Array.prototype.forEach.call(document.querySelectorAll('#adminScreen details.as-acc'), function(d){ var o = OPEN[d.getAttribute('data-acc')]; d.__q = 1; d.open = o === undefined ? /^(g-acct|r-prof)$/.test(d.getAttribute('data-acc')) : !!o; setTimeout(function(){ d.__q = 0; }); });
        $('asNoHit') && $('asNoHit').remove(); return;
      }
      G.hidden = R.hidden = false; var hits = 0;
      Array.prototype.forEach.call(document.querySelectorAll('#adminScreen details.as-acc'), function(d){
        var any = 0;
        Array.prototype.forEach.call(d.querySelectorAll('.as-in > .as-card, .as-in > .panel'), function(c){
          var ok = c.textContent.toLowerCase().indexOf(Q) >= 0 || Array.prototype.some.call(c.querySelectorAll('input[placeholder]'), function(i){ return i.placeholder.toLowerCase().indexOf(Q) >= 0; });
          c.classList.toggle('as-qhide', !ok); if (ok) any++;
        });
        d.classList.toggle('as-qhide', !any); d.__q = 1; d.open = !!any; setTimeout(function(){ d.__q = 0; }); hits += any;
      });
      Array.prototype.forEach.call(document.querySelectorAll('#asG > .as-lead, #asR > .as-rbar'), function(n){ n.classList.toggle('as-qhide', !hits); });
      if (!hits && !$('asNoHit')) { var p = el('p', 'as-nohit', 'No settings match. Try another word.'); p.id = 'asNoHit'; $('asR').parentNode.insertBefore(p, $('asR').nextSibling); }
      if (hits && $('asNoHit')) $('asNoHit').remove();
    }
    // ---------- resorts ----------
    function names() { return ((CFG && CFG.resorts) || []).map(function(r){ return r.name; }); }
    function pills() {
      var list = (CFG && CFG.resorts) || [];
      $('asPills').innerHTML = list.map(function(r){
        var on = !NEWRES && r.name === SEL, c = (CFG.calView && CFG.calView.rs && CFG.calView.rs[r.name] && CFG.calView.rs[r.name].c) || '';
        return '<button type="button" role="tab" class="as-pill" data-asp="' + attr(r.name) + '" aria-selected="' + on + '"' + (on ? '' : ' tabindex="-1"') + '>' + (c ? '<i style="background:' + attr(c) + '"></i>' : '') + esc(r.name) + (r.active === false ? ' <small>inactive</small>' : '') + lockBadge_(r.name) + '</button>';
      }).join('') + (NEWRES ? '<button type="button" role="tab" class="as-pill" aria-selected="true">New resort</button>' : '') + '<button type="button" class="as-pill add" data-asp="+">+ Add resort</button>';
      var nm = NEWRES ? 'New resort' : SEL;
      Array.prototype.forEach.call(document.querySelectorAll('[data-asr]'), function(b){ b.textContent = 'Per-resort: ' + nm; });
      $('asSegR').textContent = nm; $('asCopy').hidden = NEWRES || list.length < 2; $('asDel').parentNode.hidden = NEWRES;
      lockR_();
    }
    function lockR_() {      // update 99: the settings of a switched-off resort can be read, not changed
      var n = NEWRES ? '' : SEL, on = !!(n && lockOf_(n));
      lockFill_($('asLock'), n, 'Settings are locked. ');
      Array.prototype.forEach.call(document.querySelectorAll('#asR .as-in'), function(x){ lockInert_(x, on); });
      if (on && resDirty()) { ['res', 'times', 'fees'].forEach(function(k){ delete DIRTY[k]; }); bar(); }
    }
    function select(n) {
      var ns = names();
      if (n === '+') { NEWRES = true; openResortEditor(''); }
      else {
        NEWRES = false; SEL = ns.indexOf(n) >= 0 ? n : (ns.indexOf(ls(LS_RES)) >= 0 ? ls(LS_RES) : ns[0] || '');
        if (SEL) { ls(LS_RES, SEL); openResortEditor(SEL); if ($('admResort')) { $('admResort').value = SEL; admLastResort = SEL; admDirty.times = admDirty.fees = false; renderTimesAndFees(); } }
      }
      ['res', 'times', 'fees'].forEach(function(k){ delete DIRTY[k]; });
      pills(); bar(); edExtras();
    }
    function resDirty() { return Object.keys(DIRTY).some(function(k){ return RES_PARTS[k]; }); }
    function want(n) {
      if (!resDirty()) { select(n); return; }
      var from = NEWRES ? 'the new resort' : SEL;
      sheet(true, 'Save changes to ' + from + ' first?', '<p class="adm-hint">You changed settings for ' + esc(from) + '. Switching now would lose them.</p><div class="adm-btns as-two"><button type="button" class="ghost" id="asSwD">Discard &amp; switch</button><button type="button" class="primary" id="asSwS">Save &amp; switch</button></div>');
      $('asSwD').onclick = function(){ sheet(false); select(n); };
      $('asSwS').onclick = function(){ sheet(false); saveAll(function(ok){ if (ok) select(n); }); };
    }
    function edExtras() {      // the fields this update adds to the resort form
      var r = NEWRES ? null : RESORTS[SEL], has = (CFG.resorts || []).some(function(x){ return 'dblWarn' in x; });
      var m = $('re_map'); if (m) { m.value = (r && r.mapLink) || ''; m.closest('.as-map').hidden = !has; }
      var dw = !!(r && r.dblWarn); $('re_dblB').checked = !dw; $('re_dblW').checked = dw; document.querySelector('.as-dbl').hidden = !has;
    }
    // ---------- dirty / save bar ----------
    function mark(p) { if (!built) return; DIRTY[p] = 1; bar(); }
    function bar() {
      var ks = Object.keys(DIRTY), b = $('asBar'); if (!b) return;
      var vis = ks.length > 0 && $('adminScreen').style.display !== 'none';
      b.classList.toggle('show', vis); document.documentElement.classList.toggle('as-dirty', vis);
      if (!ks.length) return;
      $('asBarN').textContent = ks.length + ' unsaved change' + (ks.length === 1 ? '' : 's');
      var rs = ks.some(function(k){ return RES_PARTS[k]; }), gs = ks.some(function(k){ return !RES_PARTS[k]; }), nm = NEWRES ? 'the new resort' : SEL;
      $('asBarW').textContent = rs && gs ? 'Whole account + ' + nm : rs ? 'Only ' + nm : 'Whole account (all resorts)';
    }
    function saveAll(done) {
      var order = ['biz', 'hol', 'cmv', 'times', 'fees', 'res'].filter(function(k){ return DIRTY[k]; }), bad = [];
      if (!order.length) { if (typeof done === 'function') done(true); return; }
      var sb = $('asBarS'); setBusy(sb, true, 'Saving...');
      (function next(i){
        if (i >= order.length) {
          setBusy(sb, false); bar();
          if (bad.length) notify('Not saved: ' + bad.join(', ') + '. See the message in that section.', 'err');
          else { notify('Saved.', 'ok'); chime(); }
          if (typeof done === 'function') done(!bad.length); return;
        }
        var k = order[i], btn = $(SAVE_BTN[k]);
        if (k === 'res' && !resValid()) { bad.push(PART_NAME[k]); next(i + 1); return; }
        if (!btn) { delete DIRTY[k]; next(i + 1); return; }
        var m = $(MSG[k]); if (m) { m.textContent = ''; m.className = 'adm-msg'; }
        btn.click();
        var t0 = Date.now();
        (function wait(){
          if (btn.disabled && Date.now() - t0 < 90000) { setTimeout(wait, 250); return; }
          setTimeout(function(){
            var mm = $(MSG[k]), err = mm && /err/.test(mm.className);
            if (err) { bad.push(PART_NAME[k]); var a = mm.closest('details'); if (a) a.open = true; } else delete DIRTY[k];
            next(i + 1);
          }, 200);
        })();
      })(0);
    }
    function resValid() {
      var m = $('re_map'), v = m && !m.closest('.as-map').hidden ? m.value.trim() : '';
      if (v && !/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)[^\s<>"']*$/i.test(v) && !/^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(v)) {
        admMsg('resEdMsg', 'The map link must be a Google Maps link (https://maps.app.goo.gl/...) or coordinates.', 'err'); m.focus(); return false;
      }
      return true;
    }
    function discard() {
      var ks = Object.keys(DIRTY); DIRTY = {};
      if (ks.some(function(k){ return k === 'biz' || k === 'cmv'; })) { renderBiz(); }
      if (ks.indexOf('hol') >= 0) renderHol(true);
      if (ks.some(function(k){ return RES_PARTS[k]; })) select(NEWRES ? '' : SEL);
      bar(); notify('Changes discarded.', 'ok');
    }
    function chime() {
      if (!(CFG && CFG.settings && CFG.settings.soundOn)) return;
      try { var A = window.AudioContext || window.webkitAudioContext, c = new A(), o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(880, c.currentTime); o.frequency.setValueAtTime(1320, c.currentTime + .09);
        g.gain.setValueAtTime(.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(.18, c.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .32);
        o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .34); setTimeout(function(){ try { c.close(); } catch (e) {} }, 600); } catch (e) {}
    }
    // ---------- sheets ----------
    function sheet(on, title, html) {
      var bg = $('asShBg'); if (!on) { bg.style.display = 'none'; return; }
      $('asShT').textContent = title; $('asShB').innerHTML = html; bg.style.display = 'flex';
      var f = bg.querySelector('button.primary, button'); if (f) setTimeout(function(){ try { f.focus(); } catch (e) {} }, 30);
    }
    // ---------- Copy settings ----------
    var COPY_RECEIPT = ['style', 'title', 'c1', 'c2', 'terms', 'notes', 'deposit', 'termsHeading', 'exclHeading', 'thanks', 'sigLeft', 'sigRight', 'labels', 'bullets', 'addonMode', 'amenTitle'];
    var COPY_RULES = ['autoSettle', 'dblWarn', 'optional', 'hide', 'custom', 'invoiceMode'];
    function copyOpen() {
      if (resDirty()) { notify('Save or discard your changes to ' + SEL + ' first.', 'err'); return; }
      var others = names().filter(function(n){ return n !== SEL && !lockOf_(n); });      // update 99: not to a switched-off resort
      if (!others.length) { notify('There is no other resort to copy to right now.', 'err'); return; }
      sheet(true, 'Copy settings from ' + SEL,
        '<p class="adm-hint">Pick the resorts to copy to, then what to copy. A resort’s own name, logo, photo, contacts, map, public page, ownership and invoice prefix and next number are never copied.</p>' +
        '<p class="as-shh">Copy to</p><div class="as-tochips">' + others.map(function(n){ return '<button type="button" class="as-pill" aria-pressed="false" data-cpto="' + attr(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' +
        '<p class="as-shh">What to copy</p>' +
        '<label class="as-sw"><span><b>Booking rules</b><small>Automatic settlement, double booking, check-in / check-out times, booking fields, numbering style</small></span><input type="checkbox" class="rdsw" role="switch" id="cpRules" checked></label>' +
        '<label class="as-sw"><span><b>Receipt look &amp; terms</b><small>Template, colours, title, terms, notes, deposit, field names, thank-you and signature lines</small></span><input type="checkbox" class="rdsw" role="switch" id="cpRcpt"></label>' +
        '<label class="as-sw"><span><b>Add-ons &amp; amenities</b><small>Replaces the other resort’s list</small></span><input type="checkbox" class="rdsw" role="switch" id="cpAdd"></label>' +
        '<div class="adm-msg" id="cpMsg"></div><div class="adm-btns as-two"><button type="button" class="ghost" data-as-x>Cancel</button><button type="button" class="primary" id="cpGo">Copy</button></div>');
      if (window.SWX) try { SWX.turn(); } catch (e) {}
      $('asShB').querySelector('.as-tochips').addEventListener('click', function(e){ var b = e.target.closest('[data-cpto]'); if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
      $('cpGo').addEventListener('click', copyGo);
    }
    function copyTimes_(res) {      // the shape saveTimes sends
      var T = admData && admData.types && admData.types[res]; if (!T) return null;
      var t = {}; TYPE_KEYS.forEach(function(k){ var c = T[k] || {}; t[k] = { inT: c.inT, outT: c.outT, days: c.days ? 1 : 0, enabled: c.enabled !== false, label: c.label || '' }; });
      t.custom = { label: (T.custom && T.custom.label) || '' }; return t;
    }
    function copyFees_(res) {      // the shape saveFees sends (add-ons and free amenities)
      return ((admData && admData.fees) || []).filter(function(f){ return f.resort === res; }).map(function(f){ return { name: f.name, amount: Number(f.amount) || 0, desc: f.desc || '', active: f.active !== false }; });
    }
    function copyGo() {
      var to = Array.prototype.map.call(document.querySelectorAll('[data-cpto][aria-pressed=true]'), function(b){ return b.getAttribute('data-cpto'); });
      var pr = { rules: $('cpRules').checked, rcpt: $('cpRcpt').checked, add: $('cpAdd').checked };
      if (!to.length) { admMsg('cpMsg', 'Pick at least one resort to copy to.', 'err'); return; }
      if (!pr.rules && !pr.rcpt && !pr.add) { admMsg('cpMsg', 'Turn on at least one thing to copy.', 'err'); return; }
      var src = RESORTS[SEL] || {}, jobs = [], go = $('cpGo');
      var srcTimes = copyTimes_(SEL);
      to.forEach(function(n){
        var tgt = RESORTS[n]; if (!tgt) return;
        if (pr.rules || pr.rcpt) jobs.push(function(cb){
          var o = JSON.parse(JSON.stringify(tgt)); delete o.row; o.origName = n;
          (pr.rules ? COPY_RULES : []).concat(pr.rcpt ? COPY_RECEIPT : []).forEach(function(k){ if (k in src) o[k] = JSON.parse(JSON.stringify(src[k])); });
          RUN.withSuccessHandler(function(r){ cb(r && r.ok === false ? n + ': ' + r.message : ''); }).withFailureHandler(function(e){ cb(n + ': ' + e.message); }).saveResort(TOKEN, ADMIN_TOKEN, n, o);
        });
        if (pr.rules && srcTimes) jobs.push(function(cb){
          RUN.withSuccessHandler(function(r){ cb(r && r.ok === false ? n + ' times: ' + r.message : ''); }).withFailureHandler(function(e){ cb(n + ' times: ' + e.message); }).saveTypeTimes(TOKEN, ADMIN_TOKEN, n, srcTimes);
        });
        if (pr.add) jobs.push(function(cb){
          var items = copyFees_(SEL);
          RUN.withSuccessHandler(function(r){ cb(r && r.ok === false ? n + ' add-ons: ' + r.message : ''); }).withFailureHandler(function(e){ cb(n + ' add-ons: ' + e.message); }).saveFeesForResort(TOKEN, ADMIN_TOKEN, n, items);
        });
      });
      setBusy(go, true, 'Copying...'); admMsg('cpMsg', '');
      var errs = [];
      (function run(i){
        if (i >= jobs.length) {
          setBusy(go, false);
          if (errs.length) { admMsg('cpMsg', 'Some parts were not copied: ' + errs.join(' · '), 'err'); loadAdmin(); return; }
          sheet(false); notify('Copied from ' + SEL + ' to ' + to.join(', ') + '.', 'ok'); chime(); loadAdmin(); return;
        }
        jobs[i](function(err){ if (err) errs.push(err); run(i + 1); });
      })(0);
    }
    // ---------- account cards ----------
    function pinChange() {
      var o = $('asPinOld').value, n1 = $('asPin1').value, n2 = $('asPin2').value, b = $('asPinGo');
      if (!/^\d{6}$/.test(o)) { admMsg('asPinMsg', 'Enter your current 6-digit PIN.', 'err'); return; }
      if (!/^\d{6}$/.test(n1)) { admMsg('asPinMsg', 'The new PIN must be exactly 6 digits.', 'err'); return; }
      if (n1 !== n2) { admMsg('asPinMsg', 'The new PIN and the confirmation do not match.', 'err'); return; }
      if (n1 === o) { admMsg('asPinMsg', 'The new PIN must be different from the current PIN.', 'err'); return; }
      setBusy(b, true, 'Saving...');
      RUN.withSuccessHandler(function(res){
        setBusy(b, false);
        if (res && res.ok) { try { OFF.pinSet(n1); } catch (e) {} ['asPinOld', 'asPin1', 'asPin2'].forEach(function(id){ $(id).value = ''; }); admMsg('asPinMsg', 'Booking PIN changed. Use the new PIN from now on.', 'ok'); }
        else admMsg('asPinMsg', (res && res.message) || 'The PIN was not changed.', 'err');
      }).withFailureHandler(function(e){ setBusy(b, false); admMsg('asPinMsg', 'Could not change the PIN: ' + e.message, 'err'); }).changePin(o, n1, LKEY);
    }
    function sesLoad() {
      var box = $('asSes'); if (!box || PROVIDER) { if ($('asSesCard')) $('asSesCard').hidden = !!PROVIDER; return; }
      RUN.withSuccessHandler(function(r){
        if (!r || !r.list) { $('asSesCard').hidden = true; return; }
        box.innerHTML = r.list.length ? r.list.map(function(x){ return '<div class="as-sesr"><span>' + esc(x.d || 'Device') + (x.me ? ' <b class="as-me">This device</b>' : '') + '</span><small>' + esc(ago(x.s || x.at)) + '</small></div>'; }).join('') : '<p class="adm-hint">No other devices are listed yet.</p>';
        $('asSesOut').disabled = !r.list.some(function(x){ return !x.me; });
      }).withFailureHandler(function(e){ if (/not a function|Unknown|not found/i.test(e.message || '')) { $('asSesCard').hidden = true; return; } box.innerHTML = '<p class="adm-hint">Could not load the list.</p>'; })
        .listSessions(TOKEN, ADMIN_TOKEN, devLabel());
    }
    function sesOut() {
      var b = $('asSesOut');
      if (!confirm('Sign out every other device? They go back to the PIN screen. This device stays signed in.')) return;
      setBusy(b, true, 'Signing out...');
      RUN.withSuccessHandler(function(r){ setBusy(b, false); if (r && r.ok) { admMsg('asSesMsg', r.count ? 'Signed out ' + r.count + ' other device' + (r.count === 1 ? '' : 's') + '.' : 'No other devices were signed in.', 'ok'); sesLoad(); } else admMsg('asSesMsg', (r && r.message) || 'Not done.', 'err'); })
        .withFailureHandler(function(e){ setBusy(b, false); admMsg('asSesMsg', e.message, 'err'); }).signOutOthers(TOKEN, ADMIN_TOKEN);
    }
    function plan() {
      var p = $('asPlan'); if (!p) return;
      var b = $('btnSub'), t = b && b.textContent ? b.textContent.replace(/^\s*⏳\s*/, '') : '';
      p.textContent = t || (LIC && LIC.lifetime ? 'Lifetime license' : 'See the subscription window for your plan and end date.');
      $('asSubGo').hidden = !b;
    }
    function smallFill() {
      var s = (CFG && CFG.settings) || {}, has = 'todayAnim' in s;
      if (!$('bz_todayAnim')) return;
      $('bz_todayAnim').checked = s.todayAnim !== false; $('bz_offline').checked = s.offlineOn !== false; $('bz_bell').checked = s.bellOn !== false; $('bz_sound').checked = s.soundOn === true;
      ['bz_todayAnim', 'bz_offline', 'bz_bell', 'bz_sound'].forEach(function(id){ $(id).disabled = !has; $(id).setAttribute('aria-checked', String($(id).checked)); });
      $('asSmallOld').hidden = has;
    }
    // ---------- after every Admin Settings load ----------
    function after() {
      build();
      var keep = NEWRES ? '+' : SEL || (resEd && resEd.orig) || '';
      DIRTY = {}; smallFill(); plan(); select(keep); bar();
      if ($('asSesCard') && document.querySelector('details[data-acc="g-acct"]').open) sesLoad();
      if (window.SWX) try { SWX.turn(); } catch (e) {}
      try { if (typeof Bio !== 'undefined') Bio.panel(true); } catch (e) {}
      if (Q) search();
    }
    function saved(n) { NEWRES = false; if (n) { SEL = n; ls(LS_RES, n); } }      // after Save resort (a new or renamed resort stays selected)
    return { lock: function(){ if (built) pills(); }, after: after, saved: saved, inline: function(){ return built; }, mark: mark, bar: bar, chime: chime, smallFill: smallFill, dev: devLabel, saveAll: saveAll };
  })();
  // update 88: the account switches (Settings sheet, server update 80) that change how the app looks or behaves
  function asOpt_(id) { var e = $(id); return e && !e.disabled ? e.checked : undefined; }      // update 88: left out = kept by the server
  function smallApply_() {
    var s = (CFG && CFG.settings) || {}, h = document.documentElement;
    h.classList.toggle('td-still', s.todayAnim === false);
    h.classList.toggle('no-bell', s.bellOn === false);
  }

  // ----- holidays (update 51): one list for all resorts, shown one year at a time; Save sends the whole list -----
  var holEd = [], holDirty = false;
  function holYears_() {
    var ys = {}, now = new Date().getFullYear();
    ys[now] = 1; ys[now + 1] = 1;
    holEd.forEach(function(h){ var y = Number(String(h.d).slice(0, 4)); if (y > 1999) ys[y] = 1; });
    ((admData && admData.holidayYears) || []).forEach(function(x){ ys[x.year] = 1; });
    return Object.keys(ys).map(Number).sort();
  }
  function renderHol(fresh) {
    if (fresh) { holEd = (CFG.holidays || []).map(function(h){ return {d:h.d, n:h.n, t:h.t, on:h.on !== false}; }); holDirty = false; admMsg('admHolMsg', ''); }
    var sel = $('holYear'), cur = Number(sel.value) || new Date().getFullYear(), ys = holYears_();
    if (ys.indexOf(cur) < 0) cur = new Date().getFullYear();
    sel.innerHTML = ys.map(function(y){ return '<option value="' + y + '"' + (y === cur ? ' selected' : '') + '>' + y + '</option>'; }).join('');
    var info = ((admData && admData.holidayYears) || []).filter(function(x){ return x.year === cur; })[0];
    $('btnHolLoad').textContent = 'Load PH holidays for ' + cur;
    $('btnHolLoad').disabled = !info;
    $('holSrc').innerHTML = info
      ? 'Official list: ' + esc(info.source) + '.' + (info.tbc && info.tbc.length ? ' <b>' + esc(info.tbc.join(' and ')) + ':</b> date to be confirmed. They are declared separately each year; add them with + Add date once announced.' : '') + ' Load adds any official date missing from your list and keeps your changes.'
      : 'The official list for ' + cur + ' is not in the app yet (it is usually announced in September of the year before). You can add dates yourself.';
    var rows = [];
    holEd.forEach(function(h, i){ if (String(h.d).slice(0, 4) === String(cur) || (!h.d && h.y === cur)) rows.push(i); });
    rows.sort(function(a, b){ var A = holEd[a].d || '9', B = holEd[b].d || '9'; return A < B ? -1 : A > B ? 1 : a - b; });
    $('admHol').innerHTML = rows.length ? rows.map(function(i){
      var h = holEd[i];
      return '<div class="adm-row hol' + (h.on ? '' : ' off') + '" data-i="' + i + '">' +
        '<input type="date" data-f="d" value="' + esc(h.d || '') + '" aria-label="Date">' +
        '<input class="hn" data-f="n" maxlength="80" value="' + esc(h.n || '') + '" placeholder="Holiday name" aria-label="Holiday name">' +
        '<select data-f="t" aria-label="Type">' + ['R', 'S', 'O'].map(function(k){ return '<option value="' + k + '"' + (h.t === k ? ' selected' : '') + '>' + HOL_TYPE_TXT[k] + '</option>'; }).join('') + '</select>' +
        '<label class="act"><input type="checkbox" data-f="on"' + (h.on ? ' checked' : '') + '>Active</label>' +
        '<button type="button" class="rm" data-hrm="' + i + '" aria-label="Delete this date">&times;</button></div>';
    }).join('') : '<div class="hol-empty">No holidays listed for ' + cur + '.' + (info ? ' Press "Load PH holidays for ' + cur + '" to add the official dates.' : '') + '</div>';
  }
  function holEdited_() { holDirty = true; admMsg('admHolMsg', 'Unsaved changes. Press Save holidays to keep them.'); }
  function saveHol() {
    var bad = -1;
    holEd.forEach(function(h, i){ h.n = String(h.n || '').trim(); if (bad < 0 && (!/^\d{4}-\d{2}-\d{2}$/.test(h.d || '') || !h.n)) bad = i; });
    if (bad >= 0) {
      var y = String(holEd[bad].d || '').slice(0, 4) || String(holEd[bad].y || ''); if (y) $('holYear').value = y; renderHol(false);
      admMsg('admHolMsg', holEd[bad].d ? 'Please enter the name of the holiday on ' + holEd[bad].d + '.' : 'Please pick a date for every row (or delete the empty row).', 'err'); return;
    }
    setBusy($('btnSaveHol'), true, 'Saving...');
    RUN.withSuccessHandler(function(r){
        setBusy($('btnSaveHol'), false);
        if (!r || !r.ok) { admMsg('admHolMsg', (r && r.message) || 'Could not save.', 'err'); return; }
        CFG.holidays = r.holidays; HOLS = holMap_(r.holidays); renderHol(true);
        admMsg('admHolMsg', 'Holidays saved.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy($('btnSaveHol'), false); if (admFail(e)) return; admMsg('admHolMsg', 'Could not save: ' + e.message, 'err'); })
      .saveHolidays(TOKEN, ADMIN_TOKEN, holEd.map(function(h){ return {d:h.d, n:h.n, t:h.t, on:h.on}; }));
  }
  function loadHolYear() {
    var y = Number($('holYear').value);
    if (holDirty) { admMsg('admHolMsg', 'Please save your changes first, then load the official list.', 'err'); return; }
    setBusy($('btnHolLoad'), true, 'Loading...');
    RUN.withSuccessHandler(function(r){
        setBusy($('btnHolLoad'), false);
        if (!r || !r.ok) { admMsg('admHolMsg', (r && r.message) || 'Could not load the list.', 'err'); return; }
        CFG.holidays = r.holidays; HOLS = holMap_(r.holidays); renderHol(true); $('holYear').value = String(y); renderHol(false);
        admMsg('admHolMsg', r.added ? r.added + ' official date' + (r.added > 1 ? 's' : '') + ' added for ' + y + '.' : 'Every official date for ' + y + ' is already on your list.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy($('btnHolLoad'), false); if (admFail(e)) return; admMsg('admHolMsg', 'Could not load the list: ' + e.message, 'err'); })
      .loadHolidayYear(TOKEN, ADMIN_TOKEN, y);
  }

  // ----- resorts list -----
  function termText(v, unit) { v = Number(v) || 0; return v + ' ' + (unit === 'Years' ? (v === 1 ? 'year' : 'years') : (v === 1 ? 'month' : 'months')); }
  function ownershipText(r) {
    if (r.ownership !== 'Rented') return 'Owned by you';
    return 'Rented from another owner: ' + peso(r.rentTotal) + ' for ' + termText(r.rentTermValue, r.rentTermUnit) + (r.rentStart ? ', starting ' + fmtDate(r.rentStart) : '');
  }
  /* update 87: Automatic settlement per resort (Code 79 saveAutoSettle). Hidden with an older server (no autoSettle in the resort). */
  function asSwitch_(r) {
    if (!('autoSettle' in r)) return '';
    var on = r.autoSettle !== false, n = esc(r.name).replace(/"/g, '&quot;');
    return '<label class="as-sw"><input type="checkbox" class="rdsw" role="switch" aria-checked="' + on + '"' + (lockOf_(r.name) ? ' disabled' : '') + ' data-as="' + n + '"' + (on ? ' checked' : '') + ' aria-label="Automatic settlement for ' + n + '"><span>Automatic settlement</span></label>' +
      '<div class="dt as-h">' + (on ? 'On: a fully paid booking is settled 48 hours after check-out.' : 'Off: ended bookings wait in the ended bookings list (bell) until you confirm them.') + '</div>';
  }
  function renderResortList() {
    $('resList').innerHTML = CFG.resorts.map(function(r){
      return '<div class="res-row"><div class="res-logo">' + logoHTML(r) + '</div>' +
        '<div class="res-info"><b>' + esc(r.name) + '</b> <span class="chip">' + esc(rcName_(r.style)) + '</span> ' +
        '<span class="badge ' + (r.active ? 'paid' : 'canceled') + '">' + (r.active ? 'Active' : 'Inactive') + '</span>' + lockBadge_(r.name) + pubChip_(r.name) +
        '<div class="dt">' + esc([r.contactPerson, r.phone].filter(Boolean).join(' / ') || 'No contact set') + '</div><div class="dt">' + esc(r.address || '') + '</div>' +
        '<div class="dt">' + esc(ownershipText(r)) + '</div>' + asSwitch_(r) + '</div>' +
        '<div class="res-btns"><button type="button" class="btn-edit" data-edit="' + esc(r.name).replace(/"/g, '&quot;') + '">Edit</button>' +
        '<button type="button" class="btn-cancel"' + (lockOf_(r.name) ? ' disabled' : '') + ' data-del="' + esc(r.name).replace(/"/g, '&quot;') + '">Delete</button></div></div>';
    }).join('') || '<div class="empty">No resorts yet.</div>';
  }

  // ----- times and fees for one resort -----
  function renderTimesAndFees() {
    var res = $('admResort').value;
    if (!res) { $('admTimes').innerHTML = ''; $('admFees').innerHTML = ''; $('admAmen').innerHTML = ''; return; }
    var T = admData.types[res] || defaultTimes();
    var h = '<tr><th>Booking type</th><th>Display name</th><th>Check-in time</th><th>Check-out time</th><th>Check-out day</th><th>Enabled</th></tr>';
    var nameCell = function(k, std, lab){ return '<td data-label="Display name" class="tt-label"><input type="text" maxlength="40" data-k="' + k + '" data-f="label" value="' + esc(lab || '') + '" placeholder="' + esc(std) + '"><div class="tt-hint" data-tt-hint="' + k + '"></div></td>'; };
    TYPE_KEYS.forEach(function(k){
      var c = T[k];
      h += '<tr><td class="tt-name"><b data-tt-name="' + k + '">' + esc(slotName_(k, c)) + '</b></td>' + nameCell(k, slotName_(k, c), c.label) +
        '<td data-label="Check-in"><input type="time" data-k="' + k + '" data-f="in" value="' + c.inT + '"></td>' +
        '<td data-label="Check-out"><input type="time" data-k="' + k + '" data-f="out" value="' + c.outT + '"></td>' +
        '<td data-label="Check-out day"><select data-k="' + k + '" data-f="days"><option value="0"' + (c.days ? '' : ' selected') + '>Same day</option><option value="1"' + (c.days ? ' selected' : '') + '>Next day</option></select></td>' +
        '<td data-label="Enabled" class="tt-en"><input type="checkbox" data-k="' + k + '" data-f="enabled" style="width:20px;height:20px"' + (c.enabled === false ? '' : ' checked') + '></td></tr>';
    });
    h += '<tr><td class="tt-name"><b>' + esc(TYPE_LABELS.custom) + '</b></td>' + nameCell('custom', TYPE_LABELS.custom, T.custom && T.custom.label) +
         '<td colspan="4" class="tt-na">Times are chosen on each booking.</td></tr>';
    $('admTimes').innerHTML = h;
    ttNames_(); ttHints_();
    $('admFees').innerHTML = ''; $('admAmen').innerHTML = '';
    var shared = [];
    // a 0-priced item is a free amenity: it is listed in its own section
    admData.fees.forEach(function(f){ if (f.resort === res) addFeeRow(f, !(Number(f.amount) > 0)); else if (f.resort === 'Both') shared.push(f.name); });
    emptyNote_('admFees'); emptyNote_('admAmen');
    var sh = $('admShared');
    sh.style.display = shared.length ? '' : 'none';
    sh.textContent = shared.length ? 'Shared with all resorts (set to "Both" in the Fees sheet, change them there): ' + shared.join(', ') : '';
    admDirty = {times:false, fees:false};
  }
  // the 22 Hours names follow the times while they are being edited
  function ttHints_() {
    [].forEach.call(document.querySelectorAll('#admTimes [data-f="label"]'), function(inp){
      var hint = document.querySelector('#admTimes [data-tt-hint="' + inp.getAttribute('data-k') + '"]'), v = inp.value.trim();
      if (hint) hint.textContent = v ? 'Shown as \u201c' + v + '\u201d' : 'Uses the standard name';
    });
  }
  function ttNames_() {
    ['morning22', 'evening22'].forEach(function(k){
      var el = document.querySelector('#admTimes [data-tt-name="' + k + '"]'); if (!el) return;
      var v = function(f){ var x = document.querySelector('#admTimes [data-k="' + k + '"][data-f="' + f + '"]'); return x ? x.value : ''; };
      el.textContent = slotName_(k, {inT:v('in'), outT:v('out'), days:v('days') === '1' ? 1 : 0});
      var inp = document.querySelector('#admTimes [data-k="' + k + '"][data-f="label"]'); if (inp) inp.placeholder = el.textContent;
    });
  }
  function emptyNote_(id) {
    if ($(id).children.length) return;
    $(id).innerHTML = '<div class="adm-none" style="padding:10px 0;color:#5b6f75;font-size:13px">' + (id === 'admAmen' ? 'No free amenities yet for this resort. Use "+ Add amenity".' : 'No chargeable add-ons yet for this resort. Use "+ Add add-on".') + '</div>';
  }
  function addFeeRow(f, free) {
    var box = $(free ? 'admAmen' : 'admFees');
    var none = box.querySelector('.adm-none'); if (none) none.remove();
    var d = document.createElement('div');
    d.className = 'adm-row' + (free ? ' amen' : '') + (f && f.active === false ? ' off' : '');
    d.innerHTML = '<input class="nm" data-f="name" placeholder="' + (free ? 'Amenity name, e.g. Wi-Fi' : 'Add-on name, e.g. LPG') + '" maxlength="60">' +
      '<input class="ds" data-f="desc" placeholder="' + (free ? 'e.g. whole resort (optional)' : 'e.g. per tank (optional)') + '">' +
      (free ? '' : '<input data-f="amount" type="number" min="0.01" step="0.01" placeholder="0.00">') +
      '<label class="act"><input data-f="active" type="checkbox"> Active</label>' +
      '<button type="button" class="rm" title="Remove">&#10005;</button>';
    d.querySelector('[data-f=name]').value = f ? f.name : '';
    if (!free) d.querySelector('[data-f=amount]').value = f ? f.amount : '';
    d.querySelector('[data-f=desc]').value = f ? f.desc : '';
    d.querySelector('[data-f=active]').checked = f ? f.active !== false : true;
    box.appendChild(d);
    return d;
  }
  function renderTimesAndFees_names_(res) {      // after saving, the boxes show what was kept (a name equal to the standard one is cleared)
    var T = admData.types[res] || {};
    TYPE_KEYS.concat(['custom']).forEach(function(k){ var inp = document.querySelector('#admTimes [data-k="' + k + '"][data-f="label"]'); if (inp) inp.value = (T[k] && T[k].label) || ''; });
    ttHints_();
  }
  function markDirty(which) {
    admDirty[which] = true;
    if (which === 'times') admMsg('admTimesMsg', 'You have unsaved changes.', 'dirty');
    else { admMsg('admFeesMsg', 'You have unsaved changes.', 'dirty'); admMsg('admAmenMsg', 'You have unsaved changes.', 'dirty'); }
  }
  function saveTimes() {
    var res = $('admResort').value, t = {};
    TYPE_KEYS.forEach(function(k){
      var q = function(f){ return document.querySelector('#admTimes [data-k=' + k + '][data-f=' + f + ']'); };
      t[k] = {inT: q('in').value, outT: q('out').value, days: parseInt(q('days').value, 10), enabled: q('enabled').checked, label: q('label').value.trim()};
    });
    var cl = document.querySelector('#admTimes [data-k=custom][data-f=label]'); t.custom = {label: cl ? cl.value.trim() : ''};
    setBusy($('btnSaveTimes'), true, 'Saving...'); admMsg('admTimesMsg', '');
    RUN
      .withSuccessHandler(function(r){
        setBusy($('btnSaveTimes'), false);
        if (!r.ok) { admMsg('admTimesMsg', r.message, 'err'); return; }
        admData.types[res] = r.types; admDirty.times = false;
        loadBookingTypes();      // refresh the form, quick check and calendar with the new times
        admMsg('admTimesMsg', 'Times and names saved for ' + res + '. New bookings will use the times; the names show everywhere.', 'ok');
        renderTimesAndFees_names_(res);
      })
      .withFailureHandler(function(e){ setBusy($('btnSaveTimes'), false); if (admFail(e)) return; admMsg('admTimesMsg', 'Could not save: ' + e.message, 'err'); })
      .saveTypeTimes(TOKEN, ADMIN_TOKEN, res, t);
  }
  // Both sections are one list in the Fees sheet (amenities are stored at 0), so either Save button saves both.
  function saveFees(which) {
    var res = $('admResort').value, items = [], seen = {};
    var msgId = which === 'amen' ? 'admAmenMsg' : 'admFeesMsg', btn = $(which === 'amen' ? 'btnSaveAmen' : 'btnSaveFees');
    var other = which === 'amen' ? 'admFeesMsg' : 'admAmenMsg';
    function err(id, t) { admMsg(id, t, 'err'); if (id !== msgId) admMsg(msgId, 'Fix the message in the other section first.', 'err'); }
    var rowsC = $('admFees').querySelectorAll('.adm-row'), rowsF = $('admAmen').querySelectorAll('.adm-row');
    for (var i = 0; i < rowsC.length; i++) {
      var r = rowsC[i], name = r.querySelector('[data-f=name]').value.trim(), amt = r.querySelector('[data-f=amount]').value, desc = r.querySelector('[data-f=desc]').value.trim();
      if (!name && amt === '' && !desc) continue;      // ignore blank rows
      if (!name) return err('admFeesMsg', 'Please enter a name for every add-on.');
      var n = parseFloat(amt);
      if (!(n > 0)) return err('admFeesMsg', '"' + name + '": enter a price above 0. Items included free belong under Free amenities.');
      items.push({name:name, amount:n, desc:desc, active:r.querySelector('[data-f=active]').checked});
    }
    for (var j = 0; j < rowsF.length; j++) {
      var f = rowsF[j], fname = f.querySelector('[data-f=name]').value.trim(), fdesc = f.querySelector('[data-f=desc]').value.trim();
      if (!fname && !fdesc) continue;
      if (!fname) return err('admAmenMsg', 'Please enter a name for every amenity.');
      items.push({name:fname, amount:0, desc:fdesc, active:f.querySelector('[data-f=active]').checked, free:true});
    }
    for (var k = 0; k < items.length; k++) {
      var key = items[k].name.toLowerCase();
      if (seen[key]) return err(items[k].free ? 'admAmenMsg' : 'admFeesMsg', '"' + items[k].name + '" is listed twice. Names must be different, also between add-ons and amenities.');
      seen[key] = 1;
    }
    items = items.map(function(x){ return {name:x.name, amount:x.amount, desc:x.desc, active:x.active}; });
    setBusy(btn, true, 'Saving...'); admMsg('admFeesMsg', ''); admMsg('admAmenMsg', '');
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg(msgId, r.message, 'err'); return; }
        admData.fees = admData.fees.filter(function(f){ return f.resort !== res; })
          .concat(items.map(function(x){ return {name:x.name, amount:x.amount, desc:x.desc, active:x.active, resort:res}; }));
        admDirty.fees = false; renderTimesAndFees();
        loadFees();      // refresh the form's checkboxes
        var nc = items.filter(function(x){ return x.amount > 0; }).length, nf = items.length - nc;
        admMsg(msgId, nc + ' add-on' + (nc === 1 ? '' : 's') + ' and ' + nf + ' amenit' + (nf === 1 ? 'y' : 'ies') + ' saved for ' + res + '. New bookings will use them.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (admFail(e)) return; admMsg(msgId, 'Could not save: ' + e.message, 'err'); })
      .saveFeesForResort(TOKEN, ADMIN_TOKEN, res, items);
  }

  // ----- business settings -----
  function renderBiz() {
    var s = CFG.settings;
    $('bz_words').value = s.taggedWords || '';
    $('bz_color').value = s.tagColor || '#ff0000';
    showBusinessLogo();
    $('bz_name').value = s.businessName; $('bz_cur').value = s.currency; $('bz_prefix').value = s.invoicePrefix;
    $('bz_calendar').checked = s.pinCalendar !== false;
    cmvRender_();      // update 86
    try { ADMS.smallFill(); } catch (e) {}      // update 88
    $('bz_upcoming').checked = s.showUpcomingBanner !== false; $('bz_inhouse').checked = s.showInHouseBanner !== false; $('bz_referral').checked = s.showReferralBanner !== false;
    $('bz_agent').checked = s.agentEnabled; $('bz_pcts').value = s.agentOptions.join(', '); $('bz_pctdef').value = s.agentDefault;
    $('bz_modes').value = (s.paymentModes || []).join(', '); $('bz_proof').value = (s.proofModes || []).join(', ');
    var fs = Math.round(Number(s.boxFontSize)) || 13, preset = [12, 13, 15, 17].indexOf(fs) >= 0;
    $('bz_boxFs').value = preset ? String(fs) : 'c'; $('bz_boxFsPx').value = preset ? '' : fs;
    boxFsToggle();
    bizExample();
  }
  function boxFsToggle() { $('bz_boxFsWrap').style.display = $('bz_boxFs').value === 'c' ? '' : 'none'; }
  function boxFsValue() {
    var v = $('bz_boxFs').value;
    if (v !== 'c') return Number(v);
    var n = Number($('bz_boxFsPx').value);
    return ($('bz_boxFsPx').value.trim() !== '' && n === Math.round(n) && n >= 8 && n <= 22) ? n : null;
  }
  function applyBoxFs() {
    var n = Math.round(Number(CFG && CFG.settings && CFG.settings.boxFontSize)) || 13;
    if (n < 8 || n > 22) n = 13;
    var k = n / 13, st = document.documentElement.style;
    var v = { fs: n, ic: Math.round(n * 1.23), gap: Math.max(4, Math.round(7 * k)), mb: Math.max(2, Math.round(5 * k)),
              pv: Math.round(12 * k), pr: Math.round(14 * k), pl: Math.round(16 * k), mt: Math.round(10 * k), hm: Math.round(8 * k) };
    Object.keys(v).forEach(function(key){ st.setProperty('--rbox-' + key, v[key] + 'px'); });
  }
  function showBusinessLogo() {
    var img = $('bz_logoPrev');
    img.hidden = !CFG.businessLogo;
    if (CFG.businessLogo) img.src = CFG.businessLogo; else img.removeAttribute('src');
    $('bz_removeLogo').hidden = !CFG.businessLogo;
  }
  function updateBusinessLogo(data) {
    RUN.withSuccessHandler(function(result){
      if (!result.ok) { admMsg('bizMsg', result.message, 'err'); return; }
      CFG.businessLogo = data; showBusinessLogo();
      admMsg('bizMsg', data ? 'Business logo saved.' : 'Business logo removed.', 'ok');
    }).withFailureHandler(function(e){ if (!admFail(e)) admMsg('bizMsg', e.message, 'err'); })
      .saveBusinessLogo(TOKEN, ADMIN_TOKEN, data);
  }
  function bizExample() { $('bz_example').textContent = ($('bz_prefix').value || 'INV#') + new Date().getFullYear() + '-00001'; }
  function saveBiz() {
    var boxFs = boxFsValue();
    if (boxFs === null) { admMsg('bizMsg', 'Enter a receipt box text size from 8 to 22 (whole numbers).', 'err'); $('bz_boxFsPx').focus(); return; }
    setBusy($('btnSaveBiz'), true, 'Saving...'); admMsg('bizMsg', '');
    RUN
      .withSuccessHandler(function(r){
        setBusy($('btnSaveBiz'), false);
        if (!r.ok) { admMsg('bizMsg', r.message, 'err'); return; }
        if (r.config) { applyConfig(r.config); renderBiz(); admMsg('bizMsg', 'Business settings saved.', 'ok'); }      // update 63: no second call
        else loadConfig(function(){ renderBiz(); admMsg('bizMsg', 'Business settings saved.', 'ok'); });
      })
      .withFailureHandler(function(e){ setBusy($('btnSaveBiz'), false); if (admFail(e)) return; admMsg('bizMsg', 'Could not save: ' + e.message, 'err'); })
      .saveSettings(TOKEN, ADMIN_TOKEN, {businessName:$('bz_name').value, currency:$('bz_cur').value, invoicePrefix:$('bz_prefix').value,
        pinCalendar:$('bz_calendar').checked, agentEnabled:$('bz_agent').checked, agentOptions:$('bz_pcts').value, agentDefault:parseFloat($('bz_pctdef').value),
        showUpcomingBanner:$('bz_upcoming').checked,showInHouseBanner:$('bz_inhouse').checked,showReferralBanner:$('bz_referral').checked,
        taggedWords:$('bz_words').value, tagColor:$('bz_color').value, boxFontSize:boxFs,
        paymentModes:$('bz_modes').value, proofModes:$('bz_proof').value, todayAnim: asOpt_('bz_todayAnim'), offlineOn: asOpt_('bz_offline'), bellOn: asOpt_('bz_bell'), soundOn: asOpt_('bz_sound')}, { withConfig: 1 });
  }

  // ----- security -----
  function renderSec() {
    $('secDefault').style.display = admData && admData.adminIsDefault ? '' : 'none';
    $('secAccount').style.display = admData && admData.adminUsesAccount ? '' : 'none';
    if (admOwnerMasked) $('secEmail').textContent = admOwnerMasked;
  }

  // ----- resort editor -----
  var resEd = {orig: '', logo: {pending: null, remove: false, cur: ''}, bg: {pending: null, remove: false, cur: ''}};
  function setImgPrev(kind) {
    var st = resEd[kind], box = $(kind === 'logo' ? 're_logoPrev' : 're_bgPrev');
    var src = st.remove ? '' : (st.pending || st.cur);
    box.innerHTML = src ? '<img src="' + src + '" alt="' + (kind === 'logo' ? 'Resort logo preview' : 'Resort background picture preview') + '">' : '<span>No picture</span>';
  }
  function openResortEditor(name) {
    var r = name ? RESORTS[name] : null;
    var d = r || {name:'', active:true, style:'Modern', headerName:'', title:'RESERVATION CONFIRMATION', contactPerson:'', phone:'', address:'', web:'', c1:'#0b93a6', c2:'#7ad45c',
                  terms:'', notes:'', deposit:'', exclHeading:'OPTIONAL ADD-ONS', thanks:'THANK YOU FOR BOOKING WITH US', termsHeading:'Terms and Conditions', sigLeft:'', sigRight:'',
                  labels:{invoiceNo:'Invoice No.', bookingFee:'Booking Fee', downPayment:'Down Payment', pax:'# of Pax', marketer:'Agent', checkIn:'Check-In', checkOut:'Check-Out'}, logo:'', bg:'',
                  ownership:'Owned', rentTotal:0, rentTermValue:0, rentTermUnit:'Months', rentStart:''};
    resEd = {orig: name || '', logo: {pending: null, remove: false, cur: r ? (r.logo || BUILTIN_LOGOS[r.name] || '') : ''}, bg: {pending: null, remove: false, cur: r ? (r.bg || BUILTIN_BG[r.name] || '') : ''}};
    $('resEdTitle').textContent = name ? 'Edit resort: ' + name : 'Add a resort';
    $('re_name').value = d.name; $('re_header').value = d.headerName === d.name ? '' : d.headerName; $('re_active').checked = d.active; $('re_autoSettle').checked = d.autoSettle !== false; $('re_autoW').hidden = !!(r && !('autoSettle' in r));      // update 87
    $('re_style').value = rcStyle_(d.style); rcHint_(); $('re_title').value = d.title; $('re_c1').value = d.c1; $('re_c2').value = d.c2;
    $('re_person').value = d.contactPerson; $('re_phone').value = d.phone; $('re_address').value = d.address; $('re_web').value = d.web;
    pubFill_(name, d);      // update 65: public page
    $('re_termsHead').value = d.termsHeading; $('re_terms').value = d.terms; $('re_notes').value = d.notes; $('re_deposit').value = d.deposit;
    [['re_tb','terms'],['re_nb','notes']].forEach(function(x){
      var st = bulletOf(d, x[1]), b = d.bullets && d.bullets[x[1]] || {};
      $(x[0] + 'On').checked = st !== 'off'; $(x[0] + 'Style').value = st === 'off' ? (b.style || 'disc') : st; $(x[0] + 'Style').disabled = st === 'off';
    });
    $('re_addonMode').value = d.addonMode === 'Availed' ? 'Availed' : 'All'; $('re_amenTitle').value = d.amenTitle || '';
    renderShadeEditor(d.shades || {});
    $('re_excl').value = d.exclHeading; $('re_thanks').value = d.thanks; $('re_sigL').value = d.sigLeft; $('re_sigR').value = d.sigRight;
    $('re_invMode').value = d.invoiceMode || 'Random'; $('re_invPrefix').value = d.invoicePrefix || ''; $('re_invNext').value = d.invoiceNext || 1;
    $('re_requiredFields').innerHTML = Object.keys(REQUIRED_FIELDS).map(function(k){return '<label><input type="checkbox" data-re-required="' + k + '"' + ((d.optional || []).indexOf(k) < 0 ? ' checked' : '') + '>' + esc(REQUIRED_FIELDS[k]) + '</label>';}).join('');
    $('re_visibleFields').innerHTML = Object.keys(RECEIPT_FIELDS).map(function(k){return '<label><input type="checkbox" data-re-field="' + k + '"' + ((d.hide || []).indexOf(k) < 0 ? ' checked' : '') + '>' + esc(RECEIPT_FIELDS[k]) + '</label>';}).join('');
    var custom = customFieldConfig(d);
    $('re_customFields').innerHTML = CUSTOM_FIELD_KEYS.map(function(key){return '<div class="custom-field-setting"><label><input type="checkbox" data-custom-visible="' + key + '"' + (custom[key].visible?' checked':'') + '> ' + esc(CUSTOM_FIELD_LABELS[key]) + '</label><div><label for="custom_label_' + key + '">Display label</label><input id="custom_label_' + key + '" data-custom-label="' + key + '" maxlength="60" value="' + attr(custom[key].label) + '"></div></div>';}).join('');
    resEd.layout = {modern:custom.tableLayout.modern.map(function(i){return {key:i.key,layout:i.layout};}),classic:custom.tableLayout.classic.map(function(i){return {key:i.key,layout:i.layout};})};
    $('re_customHideEmpty').checked = custom.autoHideEmpty;
    var L = d.labels;
    $('re_lInv').value = L.invoiceNo; $('re_lFee').value = L.bookingFee; $('re_lDp').value = L.downPayment; $('re_lPax').value = L.pax;
    $('re_lAgent').value = L.marketer; $('re_lIn').value = L.checkIn; $('re_lOut').value = L.checkOut;
    renderTableLayoutEditor();
    $('re_logoFile').value = ''; $('re_bgFile').value = '';
    setImgPrev('logo'); setImgPrev('bg');
    var own = d.ownership === 'Rented' ? 'Rented' : 'Owned';
    document.querySelector('input[name=reOwn][value="' + own + '"]').checked = true;
    $('re_rentTotal').value = own === 'Rented' && d.rentTotal ? d.rentTotal : '';
    $('re_termVal').value = own === 'Rented' && d.rentTermValue ? d.rentTermValue : '';
    $('re_termUnit').value = d.rentTermUnit === 'Years' ? 'Years' : 'Months';
    $('re_rentStart').value = own === 'Rented' ? (d.rentStart || '') : '';
    $('re_lblRent').textContent = 'Total rent amount (' + CUR + ') *';
    showRentBox();
    admMsg('resEdMsg', '');
    if (!ADMS.inline()) $('resEdBg').style.display = 'flex';      // update 88: shown inline under Per resort
  }
  // ----- booking details table layout (kept for both receipt styles; the list shows the style chosen above) -----
  function tableLayoutEditorName(key) {
    var custom = CUSTOM_FIELD_KEYS.indexOf(key) >= 0;
    if (custom) { var input = document.querySelector('[data-custom-label="' + key + '"]'); return {label:(input && input.value.trim()) || CUSTOM_FIELD_LABELS[key], sub:CUSTOM_FIELD_LABELS[key] + ' (custom)'}; }
    var lbl = {bookingFee:'re_lFee',downPayment:'re_lDp',pax:'re_lPax',marketer:'re_lAgent',checkIn:'re_lIn',checkOut:'re_lOut'}, id = lbl[key], text;
    if (key === 'checkInOut') text = ($('re_lIn').value.trim() || 'Check-In') + ' / ' + ($('re_lOut').value.trim() || 'Check-Out');
    else text = id ? $(id).value.trim() : '';
    return {label:text || TABLE_FIELD_NAMES[key] || key, sub:text && text.toLowerCase() !== String(TABLE_FIELD_NAMES[key]).toLowerCase() ? TABLE_FIELD_NAMES[key] : ''};
  }
  function tableLayoutEditorHidden(key) {
    if (CUSTOM_FIELD_KEYS.indexOf(key) >= 0) { var box = document.querySelector('[data-custom-visible="' + key + '"]'); return box && !box.checked ? 'Not enabled' : ''; }
    var box2 = document.querySelector('[data-re-field="' + key + '"]');
    return box2 && !box2.checked ? 'Hidden' : '';
  }
  function renderTableLayoutEditor(focusKey, focusAction) {
    if (!resEd || !resEd.layout) return;
    var styleName = isClassic_($('re_style').value) ? 'Classic' : 'Modern', list = resEd.layout[tableStyleKey(styleName)];
    $('re_layoutHint').textContent = 'Set the order of the fields in the ' + styleName + ' booking details table with the arrows. Visible fields fill the table two per row in this order; hidden or empty fields are skipped and the next ones move up. If one field is left over, it spans the full row. Each receipt style keeps its own order.';
    $('re_tableLayout').innerHTML = list.map(function(item, i){
      var n = tableLayoutEditorName(item.key), hid = tableLayoutEditorHidden(item.key), id = 'tl_' + item.key;
      return '<div class="table-layout-row' + (hid ? ' is-hidden' : '') + '" role="listitem" data-layout-key="' + item.key + '">' +
        '<span class="pos">' + (i + 1) + '</span>' +
        '<span class="nm" id="' + id + '">' + esc(n.label) + (hid ? '<span class="tag">' + esc(hid) + '</span>' : '') + (n.sub ? '<small>' + esc(n.sub) + '</small>' : '') + '</span>' +
        '<span class="mv"><button type="button" class="ghost" data-layout-move="-1" data-layout-for="' + item.key + '" aria-label="Move ' + attr(n.label) + ' up"' + (i === 0 ? ' disabled' : '') + '>&#9650;</button>' +
        '<button type="button" class="ghost" data-layout-move="1" data-layout-for="' + item.key + '" aria-label="Move ' + attr(n.label) + ' down"' + (i === list.length - 1 ? ' disabled' : '') + '>&#9660;</button></span></div>';
    }).join('');
    if (focusKey) {
      var row = document.querySelector('#re_tableLayout [data-layout-key="' + focusKey + '"]');
      if (row) {
        row.classList.add('flash'); setTimeout(function(){ row.classList.remove('flash'); }, 600);
        var btn = row.querySelector('[data-layout-move="' + focusAction + '"]');
        if (!btn || btn.disabled) btn = row.querySelector('[data-layout-move]:not([disabled])');
        if (btn) btn.focus();
      }
    }
  }
  function moveTableLayoutField(key, step) {
    var list = resEd.layout[tableStyleKey($('re_style').value)], i = -1;
    list.forEach(function(item, n){ if (item.key === key) i = n; });
    var j = i + step;
    if (i < 0 || j < 0 || j >= list.length) return;
    var item = list.splice(i, 1)[0]; list.splice(j, 0, item);
    renderTableLayoutEditor(key, String(step));
  }
  function resetTableLayoutEditor() {
    var style = tableStyleKey($('re_style').value), custom = {};
    CUSTOM_FIELD_KEYS.forEach(function(key){ custom[key] = {layout:'full'}; });
    resEd.layout[style] = tableLayoutDefaults(style, custom).map(function(d){ return {key:d[0],layout:d[1]}; });
    renderTableLayoutEditor();
  }
  function numOrNull(n) { return (typeof n === 'number' && isFinite(n)) ? n : null; }      // an empty box must not be sent as NaN
  function ownVal() { var r = document.querySelector('input[name=reOwn]:checked'); return r ? r.value : 'Owned'; }
  function showRentBox() { $('re_rentBox').style.display = ownVal() === 'Rented' ? '' : 'none'; }
  // calendar colour pickers of the resort editor (one per booking type, each with its own reset)
  function renderShadeEditor(sh) {
    $('re_shades').innerHTML = Object.keys(SHADE_DEFAULT).map(function(k){
      var c = sh && /^#[0-9a-fA-F]{6}$/.test(String(sh[k] || '')) ? String(sh[k]).toLowerCase() : SHADE_DEFAULT[k];
      var nm = typeName(k, (resEd && resEd.orig) || undefined);
      return '<div class="shade-row"><span>' + esc(nm) + '</span><input type="color" data-shade="' + k + '" value="' + c + '" aria-label="' + esc(nm) + ' color">' +
        '<button class="ghost-btn" type="button" data-shade-reset="' + k + '"' + (c === SHADE_DEFAULT[k] ? ' disabled' : '') + '>Reset</button></div>';
    }).join('');
  }
  function shadeEditorValue() {
    var o = {}; Array.prototype.forEach.call(document.querySelectorAll('#re_shades [data-shade]'), function(i){ o[i.getAttribute('data-shade')] = i.value.toLowerCase(); }); return o;
  }
  function editorCfg() {
    var name = $('re_name').value.trim();
    var custom = {autoHideEmpty:$('re_customHideEmpty').checked};
    var styleKey = tableStyleKey($('re_style').value), placed = {};
    resEd.layout[styleKey].forEach(function(item){ placed[item.key] = item.layout; });
    // custom fields keep a plain layout too, so an earlier app version still places them as they appear in the chosen style
    CUSTOM_FIELD_KEYS.forEach(function(key){ custom[key] = {label:document.querySelector('[data-custom-label="'+key+'"]').value.trim() || CUSTOM_FIELD_LABELS[key],visible:document.querySelector('[data-custom-visible="'+key+'"]').checked,layout:placed[key] || 'full'}; });
    custom.tableLayout = {modern:resEd.layout.modern.map(function(i){return {key:i.key,layout:i.layout};}),classic:resEd.layout.classic.map(function(i){return {key:i.key,layout:i.layout};})};
    return {
      customFields:custom,
      invoiceMode: $('re_invMode').value, invoicePrefix: $('re_invPrefix').value.trim(), invoiceNext: Number($('re_invNext').value),
      hide: Array.prototype.filter.call(document.querySelectorAll('[data-re-field]'), function(el){return !el.checked;}).map(function(el){return el.getAttribute('data-re-field');}),
      optional: Array.prototype.filter.call(document.querySelectorAll('[data-re-required]'), function(el){return !el.checked;}).map(function(el){return el.getAttribute('data-re-required');}),
      mapLink: $('re_map') && !$('re_map').closest('.as-map').hidden ? $('re_map').value.trim() : undefined, dblWarn: $('re_dblW') && !$('re_dblW').closest('.as-dbl').hidden ? $('re_dblW').checked : undefined,      // update 88
      name: name, active: $('re_active').checked, autoSettle: $('re_autoSettle').checked, style: $('re_style').value, headerName: $('re_header').value.trim() || name, title: $('re_title').value.trim(),
      contactPerson: $('re_person').value.trim(), phone: $('re_phone').value.trim(), address: $('re_address').value.trim(), web: $('re_web').value.trim(),
      c1: $('re_c1').value, c2: $('re_c2').value, terms: $('re_terms').value, notes: $('re_notes').value, deposit: $('re_deposit').value.trim(),
      bullets: {terms:{on:$('re_tbOn').checked, style:$('re_tbStyle').value}, notes:{on:$('re_nbOn').checked, style:$('re_nbStyle').value}},
      addonMode: $('re_addonMode').value, amenTitle: $('re_amenTitle').value.trim(), shades: shadeEditorValue(),
      exclHeading: $('re_excl').value.trim() || 'OPTIONAL ADD-ONS', thanks: $('re_thanks').value.trim(), termsHeading: $('re_termsHead').value.trim() || 'Terms and Conditions',
      sigLeft: $('re_sigL').value.trim(), sigRight: $('re_sigR').value.trim(),
      ownership: ownVal(), rentTotal: numOrNull(parseFloat($('re_rentTotal').value)), rentTermValue: numOrNull(parseInt($('re_termVal').value, 10)),
      rentTermUnit: $('re_termUnit').value, rentStart: $('re_rentStart').value,
      labels: {invoiceNo: $('re_lInv').value.trim() || 'Invoice No.', bookingFee: $('re_lFee').value.trim() || 'Booking Fee', downPayment: $('re_lDp').value.trim() || 'Down Payment',
               pax: $('re_lPax').value.trim() || '# of Pax', marketer: $('re_lAgent').value.trim() || 'Agent', checkIn: $('re_lIn').value.trim() || 'Check-In', checkOut: $('re_lOut').value.trim() || 'Check-Out'}
    };
  }
  // shrink a chosen picture in the browser before sending it
  // ----- update 91: crop window for the resort logo (1:1, round or square frame) and background photo (Wide 16:9 or Receipt 3:4) -----
  var RCROP = (function(){
    var KIND = {
      logo: { title: 'Crop logo', shapes: [['c', 'Round', 1], ['s', 'Square', 1]], out: 512 },
      bg: { title: 'Crop background photo', shapes: [['w', 'Wide 16:9', 9 / 16], ['r', 'Receipt 3:4', 4 / 3]], out: 900 }
    };
    var M = 10, K = 'logo', SH = 'c', RATIO = 1, S = {base: 1, z: 1, x: 0, y: 0, rot: 0}, W = 0, H = 0, MINZ = 1, P = {}, pinch = null, url = '', done = null, liveT = 0, name = '', back = null, wired = false;
    function el(id) { return document.getElementById(id); }
    function touch() { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { return false; } }
    function st() { return el('rcStage'); } function im() { return el('rcImg'); }
    function dims() { var r = S.rot % 180, i = im(); return {w: r ? i.naturalHeight : i.naturalWidth, h: r ? i.naturalWidth : i.naturalHeight}; }
    function layout() { W = st().clientWidth; H = st().clientHeight; var d = dims(); S.base = Math.max((W - 2 * M) / d.w, (H - 2 * M) / d.h); }
    function fitZ() { var d = dims(), fw = W - 2 * M, fh = H - 2 * M; return (K === 'logo' && SH === 'c' ? fw / Math.hypot(d.w, d.h) : Math.min(fw / d.w, fh / d.h)) / S.base; }
    function clamp() {      // a picture smaller than the frame (a zoomed-out logo) stays inside it; a bigger one always covers it
      var d = dims(), k = S.base * S.z, ex = W - M - d.w * k, ey = H - M - d.h * k;
      S.x = Math.min(Math.max(M, ex), Math.max(Math.min(M, ex), S.x)); S.y = Math.min(Math.max(M, ey), Math.max(Math.min(M, ey), S.y));
    }
    function offs(k) { var i = im(), w = i.naturalWidth * k, h = i.naturalHeight * k, r = S.rot; return {x: r === 90 ? h : r === 180 ? w : 0, y: r === 180 ? h : r === 270 ? w : 0}; }
    function draw() {
      clamp(); var k = S.base * S.z, o = offs(k), i = im();
      i.style.width = i.naturalWidth + 'px'; i.style.height = i.naturalHeight + 'px';
      i.style.transform = 'translate(' + (S.x + o.x) + 'px,' + (S.y + o.y) + 'px) rotate(' + S.rot + 'deg) scale(' + k + ')';
      clearTimeout(liveT); liveT = setTimeout(live, 60);
    }
    function center() { var d = dims(), k = S.base * S.z; S.x = (W - d.w * k) / 2; S.y = (H - d.h * k) / 2; }
    function init(keepRot) {
      if (!keepRot) S.rot = 0;
      layout(); if (W <= 2 * M) return;
      if (K === 'logo') { var d = dims(), fz = fitZ(), cz = Math.min((W - 2 * M) / d.w, (H - 2 * M) / d.h) / S.base; MINZ = Math.max(0.1, Math.min(0.4, fz)); S.z = Math.max(MINZ, Math.min(1, cz)); }      // starts fitted to the frame
      else { MINZ = 1; S.z = 1; }
      el('rcZoom').min = MINZ.toFixed(2); el('rcZoom').value = S.z; center(); draw();
    }
    function zoomTo(z, cx, cy) {
      z = Math.max(MINZ, Math.min(4, z)); if (cx == null) { cx = W / 2; cy = H / 2; }
      var f = z / S.z; S.x = cx - (cx - S.x) * f; S.y = cy - (cy - S.y) * f; S.z = z; el('rcZoom').value = z; draw();
    }
    function shape(s) {
      var sp = KIND[K].shapes.filter(function(x){ return x[0] === s; })[0] || KIND[K].shapes[0]; SH = sp[0]; RATIO = sp[2];
      st().style.setProperty('--ar', String(1 / RATIO)); st().classList.toggle('round', K === 'logo' && SH === 'c');
      Array.prototype.forEach.call(el('rcChips').querySelectorAll('button'), function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-rcs') === SH)); });
      liveFrame(); requestAnimationFrame(function(){ init(true); });
    }
    function liveFrame() {
      var nm = esc(name || 'Your resort');
      el('rcLive').innerHTML = K === 'logo'
        ? '<figure><div class="rc-lg' + (SH === 's' ? ' sq' : '') + '"><canvas id="rcLv1" width="120" height="120"></canvas></div>On receipts</figure><figure><div class="rc-sq"><canvas id="rcLv2" width="120" height="120"></canvas></div>Saved square</figure>'
        : '<figure><div class="rc-hero"><canvas id="rcLv1" width="360" height="148"></canvas><b>' + nm + '</b></div>Public page header</figure><figure><div class="rc-rc"><canvas id="rcLv2" width="132" height="176"></canvas><i></i><u style="top:26px"></u><u style="top:36px;right:22px"></u><u style="top:46px"></u><u style="top:56px;right:30px"></u></div>Receipt</figure>';
    }
    function render(OUT) {      // the framed part at OUT px wide
      var OH = Math.round(OUT * RATIO), c = document.createElement('canvas'); c.width = OUT; c.height = OH;
      var x = c.getContext('2d'), sc = OUT / (W - 2 * M), k = S.base * S.z, o = offs(k);
      if (K === 'bg') { x.fillStyle = '#fff'; x.fillRect(0, 0, OUT, OH); }
      x.imageSmoothingQuality = 'high';
      x.setTransform(sc, 0, 0, sc, (S.x - M) * sc, (S.y - M) * sc); x.translate(o.x, o.y); x.rotate(S.rot * Math.PI / 180); x.scale(k, k);
      x.drawImage(im(), 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
      return c;
    }
    function cover(dst, src) { var g = dst.getContext('2d'), s = Math.max(dst.width / src.width, dst.height / src.height), w = src.width * s, h = src.height * s; g.clearRect(0, 0, dst.width, dst.height); g.drawImage(src, (dst.width - w) / 2, (dst.height - h) / 2, w, h); }
    function live() { if (!W || el('rcBg').style.display === 'none') return; var c = render(K === 'logo' ? 240 : 480); if (el('rcLv1')) cover(el('rcLv1'), c); if (el('rcLv2')) cover(el('rcLv2'), c); }
    function close(res) {
      el('rcBg').style.display = 'none'; document.body.style.overflow = ''; P = {}; pinch = null;
      if (url) { URL.revokeObjectURL(url); url = ''; }
      var d = done; done = null;
      if (back && !touch()) { try { back.focus(); } catch (e) {} } back = null;
      if (d) d(res || null);
    }
    function apply() {
      if (!W || W !== st().clientWidth) init(true);
      if (W <= 2 * M) return;
      var c = render(KIND[K].out);
      if (K === 'bg' && RATIO > 1) { var t = document.createElement('canvas'); t.width = Math.round(900 / RATIO); t.height = 900; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); c = t; }      // a tall photo: 900 px on its long side
      close(c);
    }
    function wire() {
      if (wired) return; wired = true; var s = st();
      el('rcChips').addEventListener('click', function(e){ var b = e.target.closest('button[data-rcs]'); if (b) shape(b.getAttribute('data-rcs')); });
      el('rcZoom').addEventListener('input', function(){ zoomTo(+this.value); });
      el('rcIn').addEventListener('click', function(){ zoomTo(S.z * 1.15); });
      el('rcOut').addEventListener('click', function(){ zoomTo(S.z / 1.15); });
      el('rcRot').addEventListener('click', function(){ S.rot = (S.rot + 90) % 360; init(true); });
      el('rcReset').addEventListener('click', function(){ init(false); });
      el('rcNo').addEventListener('click', function(){ close(null); });
      el('rcGo').addEventListener('click', apply);
      el('rcBg').addEventListener('click', function(e){ if (e.target === el('rcBg')) close(null); });
      document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && el('rcBg').style.display !== 'none') { e.stopPropagation(); close(null); } }, true);
      s.addEventListener('pointerdown', function(e){ try { s.setPointerCapture(e.pointerId); } catch (x) {} P[e.pointerId] = {x: e.clientX, y: e.clientY}; s.classList.add('moving'); pinch = null; });
      s.addEventListener('pointermove', function(e){
        if (!P[e.pointerId]) return;
        var prev = P[e.pointerId]; P[e.pointerId] = {x: e.clientX, y: e.clientY}; var k = Object.keys(P);
        if (k.length >= 2) {
          var a = P[k[0]], b = P[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = s.getBoundingClientRect();
          if (pinch) zoomTo(S.z * d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
          pinch = d; return;
        }
        S.x += e.clientX - prev.x; S.y += e.clientY - prev.y; draw();
      });
      function up(e) { delete P[e.pointerId]; pinch = null; if (!Object.keys(P).length) s.classList.remove('moving'); }
      s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
      s.addEventListener('wheel', function(e){ e.preventDefault(); var r = s.getBoundingClientRect(); zoomTo(S.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top); }, {passive: false});
      s.addEventListener('keydown', function(e){
        var m = {ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10]}[e.key];
        if (m) { e.preventDefault(); S.x += m[0]; S.y += m[1]; draw(); }
        else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(S.z * 1.1); }
        else if (e.key === '-') { e.preventDefault(); zoomTo(S.z / 1.1); }
        else if (e.key === 'Enter') { e.preventDefault(); apply(); }
      });
      window.addEventListener('resize', function(){ if (el('rcBg').style.display !== 'none') init(true); });
    }
    // open(file, 'logo' | 'bg', resort name) → Promise of a canvas (null when cancelled)
    function open(file, kind, resortName) {
      wire(); K = kind === 'bg' ? 'bg' : 'logo'; name = resortName || ''; var cfg = KIND[K];
      el('rcT').textContent = cfg.title;
      el('rcChips').innerHTML = '<span>Frame</span>' + cfg.shapes.map(function(x){ return '<button type="button" data-rcs="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>'; }).join('');
      return new Promise(function(ok, no){
        if (done) close(null);
        back = document.activeElement; if (back && back.blur) back.blur();      // tap only: no keyboard on phones
        url = URL.createObjectURL(file); var i = im();
        i.onload = function(){
          done = ok; el('rcBusy').hidden = true; el('rcBg').style.display = 'flex'; document.body.style.overflow = 'hidden'; W = 0;
          shape(K === 'logo' ? 'c' : 'w');
          if (!touch()) setTimeout(function(){ try { st().focus({preventScroll: true}); } catch (e) {} }, 0);
        };
        i.onerror = function(){ if (url) { URL.revokeObjectURL(url); url = ''; } no(new Error('Could not read that picture. Try a JPEG or PNG.')); };
        el('rcBusy').hidden = false; i.src = url;
      });
    }
    return {open: open, close: function(){ close(null); }, shown: function(){ return el('rcBg').style.display !== 'none'; }};
  })();
  // the cropped canvas → saved picture, with the same limits as readPicture (logo 512 px now)
  function picEncode_(c, kind) {
    var g = c.getContext('2d'), out;
    if (kind === 'logo') {
      out = c.toDataURL('image/png');
      if (out.length > 150000) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; out = c.toDataURL('image/jpeg', .85); }
    } else {      // background photo: washed out so the text on top stays easy to read
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', .72);
    }
    return out;
  }
  function cropPicture(file, kind, cb, messageId, resortName) {
    RCROP.open(file, kind, resortName).then(function(c){ if (c) cb(picEncode_(c, kind)); })
      .catch(function(e){ admMsg(messageId || 'resEdMsg', (e && e.message) || 'Could not read that picture.', 'err'); });
  }
  function readPicture(file, kind, cb, messageId) {
    var rd = new FileReader();
    rd.onload = function(e){
      var img = new Image();
      img.onload = function(){
        var max = kind === 'logo' ? 360 : 900, sc = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        var g = c.getContext('2d'), out;
        if (kind === 'logo') {
          g.drawImage(img, 0, 0, c.width, c.height);
          out = c.toDataURL('image/png');
          if (out.length > 150000) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', .85); }
        } else {      // background photo: washed out so the text on top stays easy to read
          g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, c.width, c.height);
          out = c.toDataURL('image/jpeg', .72);
        }
        cb(out);
      };
      img.onerror = function(){ admMsg(messageId || 'resEdMsg', 'Could not read that picture.', 'err'); };
      img.src = e.target.result;
    };
    rd.onerror = function(){ admMsg(messageId || 'resEdMsg', 'Could not read that picture.', 'err'); };
    rd.readAsDataURL(file);
  }
  function saveResortEditor() {
    var o = editorCfg();
    if (!o.name) { admMsg('resEdMsg', 'Please enter the resort name.', 'err'); return; }
    if (o.ownership === 'Rented') {
      if (!(o.rentTotal > 0)) { admMsg('resEdMsg', 'This resort is rented: please enter the total rent amount.', 'err'); $('re_rentTotal').focus(); return; }
      if (!(o.rentTermValue >= 1)) { admMsg('resEdMsg', 'This resort is rented: please enter the term length, for example 5 months or 2 years.', 'err'); $('re_termVal').focus(); return; }
    }
    setBusy($('btnResSave'), true, 'Saving...'); admMsg('resEdMsg', '');
    var fail = function(e){ setBusy($('btnResSave'), false); if (admFail(e)) return; admMsg('resEdMsg', 'Could not save: ' + (e.message || e), 'err'); };
    RUN
      .withSuccessHandler(function(r){
        if (!r.ok) { setBusy($('btnResSave'), false); admMsg('resEdMsg', r.message, 'err'); return; }
        resEd.orig = o.name;      // update 65: a second Save (after a public page error) finds the resort under its new name
        // then the pictures, one after the other
        var jobs = [];
        if (pubChanged_()) jobs.push(function(next){ RUN.withSuccessHandler(function(x){ if (x && x.ok === false) pubMsg_(x.message, 'err'); next(x); }).withFailureHandler(fail).savePublicPage(TOKEN, ADMIN_TOKEN, o.name, pubCollect_()); });      // update 65
        ['logo', 'bg'].forEach(function(k){
          var st = resEd[k];
          if (st.pending) jobs.push(function(next){ RUN.withSuccessHandler(next).withFailureHandler(fail).saveResortImage(TOKEN, ADMIN_TOKEN, o.name, k, st.pending); });
          else if (st.remove) jobs.push(function(next){ RUN.withSuccessHandler(next).withFailureHandler(fail).removeResortImage(TOKEN, ADMIN_TOKEN, o.name, k); });
        });
        (function run(i){
          if (i >= jobs.length) {
            setBusy($('btnResSave'), false); $('resEdBg').style.display = 'none'; ADMS.saved(o.name);      // update 88
            loadAdmin(); admMsg('resMsg', 'Saved "' + o.name + '".', 'ok'); return;
          }
          jobs[i](function(res){ if (res && res.ok === false) { setBusy($('btnResSave'), false); admMsg('resEdMsg', res.message, 'err'); return; } run(i + 1); });
        })(0);
      })
      .withFailureHandler(fail)
      .saveResort(TOKEN, ADMIN_TOKEN, resEd.orig, o);
  }
  // ----- update 66: the "Public Link" chip on the resort list and the calendar -----
  // The page names come from the settings (server update 48: CFG.pubPages = {resort: page}, only pages that are on);
  // with an older server, from Admin Settings (admData.pubPages). Nothing is shown when the page is off or the resort inactive.
  var PUB_GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  function pubLink_(resort) {
    var r = typeof RESORTS === 'object' && RESORTS ? RESORTS[resort] : null, p = '';
    if (!resort || !r || r.active === false) return '';
    if (CFG && CFG.pubPages) p = CFG.pubPages[resort] || '';
    else if (admData && admData.pubPages) { var c = admData.pubPages[resort]; p = c && c.on && c.page ? c.page : ''; }
    if (!p) return '';
    var b = (CFG && CFG.pubBase) || (admData && admData.pubBase) || 'https://rdbookingms.com/';
    return (/\/$/.test(b) ? b : b + '/') + p;
  }
  function pubChip_(resort) { return pubChipUrl_(resort, pubLink_(resort)); }
  function pubChipUrl_(resort, u) {
    if (!u) return '';
    return '<span class="pub-link"><a href="' + attr(u) + '" target="_blank" rel="noopener" title="Open ' + attr(u.replace(/^https?:\/\//, '')) + '">' + PUB_GLOBE + '<span>Public Link</span></a>' +
      '<button type="button" data-pub-share="' + attr(u) + '" data-pub-name="' + attr(resort) + '" aria-label="' + (navigator.share ? 'Share' : 'Copy') + ' the public link of ' + attr(resort) + '">' + (navigator.share ? 'Share' : 'Copy') + '</button></span>';
  }
  // update 68: the PIN page calendar; the server sends pubUrl for the shown resort when its page is on (Code update 50)
  function pcPubSync_(r) {
    var el = $('pcPub'); if (!el) return;
    var u = r && r.ok && r.enabled && /^https:\/\/[^\s"'<>]+$/.test(String(r.pubUrl || '')) ? String(r.pubUrl) : '';
    el.innerHTML = u ? pubChipUrl_(r.resort, u) + '<span class="cal-pub-u">' + esc(u.replace(/^https?:\/\//, '')) + '</span>' : '';
    el.hidden = !u; el.setAttribute('data-r', u ? r.resort : '');
  }
  function calPubSync_() {
    lockCal_();      // update 99
    var el = $('calPub'), sel = $('calResort'); if (!el || !sel) return;
    if (MV.live()) { el.hidden = true; return; }      // update 86
    var u = pubLink_(sel.value);
    el.innerHTML = u ? pubChip_(sel.value) + '<span class="cal-pub-u">' + esc(u.replace(/^https?:\/\//, '')) + '</span>' : '';
    el.hidden = !u;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pub-share]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var u = b.getAttribute('data-pub-share'), n = b.getAttribute('data-pub-name') || '';
    if (navigator.share) { navigator.share({ title: n + ' - open dates', text: n + ': see the open dates and contact us', url: u }).catch(function () {}); return; }
    var done = function () { notify('Link copied: ' + u); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, function () { window.prompt('Copy this link:', u); });
    else window.prompt('Copy this link:', u);
  }, true);
  $('calResort').addEventListener('change', calPubSync_);
  // ----- update 65: the resort's public page (rdbookingms.com/<page name>) -----
  var PUB = { orig: '', saved: '', savedOn: false, chk: 0, chk2: 0, timer: null };
  function pubBase_() { var b = (admData && admData.pubBase) || 'https://rdbookingms.com/'; return /\/$/.test(b) ? b : b + '/'; }
  function pubSlug_(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-+/, '').slice(0, 40); }
  function pubFill_(name, d) {
    var has = !!(admData && admData.pubPages), all = has ? admData.pubPages : {}, c = name && all[name] ? all[name] : null;
    $('re_pubWrap').style.display = has ? '' : 'none';      // an older server has no public pages
    var msgr = /facebook\.com|fb\.com|m\.me|messenger\.com/i.test(d.web || '') ? d.web : '';
    var v = c || { page: '', on: false, desc: '', phone: d.phone || '', msgr: msgr, email: '', addr: d.address || '', sp: true, sm: true, se: true, sa: true };
    $('re_pubWa').value = v.wa || ''; $('re_pubVb').value = v.vb || ''; $('re_pubSw').checked = v.sw !== false; $('re_pubSv').checked = v.sv !== false;      // update 67
    pubXphRows_(Array.isArray(v.xph) ? v.xph : []);
    $('re_pubBase').textContent = pubBase_().replace(/^https?:\/\//, '');
    $('re_pubOn').checked = !!v.on; $('re_pubName').value = v.page || ''; $('re_pubDesc').value = v.desc || '';
    $('re_pubPhone').value = v.phone || ''; $('re_pubMsgr').value = v.msgr || ''; $('re_pubEmail').value = v.email || ''; $('re_pubAddr').value = v.addr || '';
    $('re_pubSp').checked = v.sp !== false; $('re_pubSm').checked = v.sm !== false; $('re_pubSe').checked = v.se !== false; $('re_pubSa').checked = v.sa !== false;
    PUB.saved = c ? c.page : ''; PUB.savedOn = !!(c && c.on); PUB.orig = JSON.stringify(pubCollect_());
    pubMsg_('', ''); pubState_();
  }
  function pubCollect_() {
    return { page: pubSlug_($('re_pubName').value).replace(/-+$/, ''), on: $('re_pubOn').checked, desc: $('re_pubDesc').value.trim(),
             phone: $('re_pubPhone').value.trim(), msgr: $('re_pubMsgr').value.trim(), email: $('re_pubEmail').value.trim(), addr: $('re_pubAddr').value.trim(),
             sp: $('re_pubSp').checked, sm: $('re_pubSm').checked, se: $('re_pubSe').checked, sa: $('re_pubSa').checked,
             xph: [].map.call(document.querySelectorAll('#re_pubXph .pub-xin'), function(i){ return i.value.trim(); }).filter(Boolean),      // update 67
             wa: $('re_pubWa').value.trim(), vb: $('re_pubVb').value.trim(), sw: $('re_pubSw').checked, sv: $('re_pubSv').checked };
  }
  // update 67: up to 3 more mobile numbers (some resorts have several)
  var PUB_XPH_MAX = 3;
  function pubXphBtn_() {
    var rows = $('re_pubXph').children;
    $('re_pubAddPh').style.display = rows.length >= PUB_XPH_MAX ? 'none' : '';
    [].forEach.call(rows, function(r, i){ r.firstChild.setAttribute('aria-label', 'Mobile number ' + (i + 2)); });
  }
  function pubXphAdd_(v) {
    var box = $('re_pubXph'); if (box.children.length >= PUB_XPH_MAX) return null;
    var d = document.createElement('div'); d.className = 'pub-xrow';
    d.innerHTML = '<input type="text" class="pub-xin" maxlength="40" inputmode="tel" placeholder="0918 765 4321"><button type="button" class="ghost sm pub-xdel" aria-label="Remove this number">&#10005;</button>';
    d.firstChild.value = typeof v === 'string' ? v : '';
    box.appendChild(d); pubXphBtn_();
    return d.firstChild;
  }
  function pubXphRows_(list) { $('re_pubXph').innerHTML = ''; list.slice(0, PUB_XPH_MAX).forEach(function(x){ pubXphAdd_(String(x || '')); }); pubXphBtn_(); }
  $('re_pubAddPh').addEventListener('click', function(){ var i = pubXphAdd_(''); if (i) i.focus(); });
  $('re_pubXph').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.pub-xdel'); if (!b) return;
    b.parentNode.parentNode.removeChild(b.parentNode); pubXphBtn_(); $('re_pubAddPh').focus();
  });
  function pubChanged_() { return $('re_pubWrap').style.display !== 'none' && JSON.stringify(pubCollect_()) !== PUB.orig; }
  function pubMsg_(t, cls) { var e = $('re_pubMsg'); e.textContent = t || ''; e.className = 'pub-msg' + (cls ? ' ' + cls : ''); }
  function pubUrl_(p) { return pubBase_() + p; }
  function pubState_() {
    var el = $('re_pubState'), p = PUB.saved, my = ++PUB.chk;
    if (!p || !PUB.savedOn) { el.textContent = p ? 'The page is turned off. Tick "Show this resort\'s public page" and save to turn it on.' : 'Not set up yet. Choose a page name, tick the box above and save.'; return; }
    el.innerHTML = '<b class="ok">&#10003; Link works now:</b> ' + esc(pubUrl_(p)) + '<br><span id="re_pubReal">Checking Google and link previews&hellip;</span>';
    fetch('/' + p + '/', { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.ok; }, function () { return false; }).then(function (ok) {
      if (my !== PUB.chk || !$('re_pubReal')) return;
      $('re_pubReal').innerHTML = ok ? '<b class="ok">&#10003; Google and link previews: ready</b>' : '<b class="wait">&#8987; Google and link previews: ready within an hour</b>';
    });
  }
  function pubCheck_() {
    clearTimeout(PUB.timer);
    var el = $('re_pubName'), raw = el.value, p = pubSlug_(raw), my = ++PUB.chk2;
    if (p !== raw) { var pos = Math.max(0, (el.selectionStart || p.length) - (raw.length - p.length)); el.value = p; try { el.setSelectionRange(pos, pos); } catch (e) {} }
    p = p.replace(/-+$/, '');
    if (!p) { pubMsg_($('re_pubOn').checked ? 'Choose a page name.' : '', 'err'); return; }
    if (p.length < 3) { pubMsg_('Use at least 3 letters or numbers.', 'err'); return; }
    if (p === PUB.saved) { pubMsg_('\u2713 This is this resort\'s page name.', 'ok'); return; }
    pubMsg_('Checking\u2026', '');
    PUB.timer = setTimeout(function () {
      RUN.withSuccessHandler(function (r) { if (my !== PUB.chk2) return; if (r && r.free) pubMsg_('\u2713 This name is free', 'ok'); else pubMsg_((r && r.message) || 'That name is taken. Try another.', 'err'); })
         .withFailureHandler(function (e) { if (my !== PUB.chk2) return; if (admFail(e)) return; pubMsg_('', ''); })
         .checkPageName(TOKEN, resEd.orig || '', p);
    }, 450);
  }
  function pubNeedSaved_() { if (PUB.saved && PUB.savedOn) return PUB.saved; pubMsg_('Save the resort with its public page turned on first.', 'err'); return ''; }
  function pubCopy_() {
    var p = pubNeedSaved_(); if (!p) return;
    var url = pubUrl_(p), done = function () { notify('Link copied: ' + url); pubMsg_('\u2713 Link copied', 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
    else window.prompt('Copy this link:', url);
  }
  function pubQrLib_(cb) {
    if (window.qrcode) return cb();
    var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    sc.onload = function () { cb(); }; sc.onerror = function () { sc.remove(); cb(new Error('QR')); }; document.head.appendChild(sc);
  }
  function pubQr_() {
    var p = pubNeedSaved_(); if (!p) return;
    var url = pubUrl_(p), name = resEd.orig || $('re_name').value.trim();
    $('pubQrUrl').textContent = url; admMsg('pubQrMsg', ''); $('pubQrBg').style.display = 'flex'; $('btnPubQrDl').disabled = true;
    pubQrLib_(function (err) {
      if (err || !window.qrcode) { admMsg('pubQrMsg', 'The QR code could not be made. Check your connection and try again.', 'err'); return; }
      var q = qrcode(0, 'M'); q.addData(url); q.make();
      var n = q.getModuleCount(), W = 600, cell = Math.floor(520 / n), size = cell * n, off = Math.floor((W - size) / 2), top = 30, H = top + size + 120;
      var cv = $('pubQrCanvas'), x = cv.getContext('2d'); cv.width = W; cv.height = H;
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#0f172a';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(off + c * cell, top + r * cell, cell, cell);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      var fs = 34; do { x.font = 'bold ' + fs + 'px Arial, Helvetica, sans-serif'; fs -= 2; } while (x.measureText(name).width > W - 40 && fs > 14);
      x.fillText(name, W / 2, top + size + 52);
      fs = 22; do { x.font = fs + 'px Arial, Helvetica, sans-serif'; fs -= 1; } while (x.measureText(url.replace(/^https?:\/\//, '')).width > W - 40 && fs > 11);
      x.fillStyle = '#334155'; x.fillText(url.replace(/^https?:\/\//, ''), W / 2, top + size + 92);
      $('btnPubQrDl').disabled = false;
    });
  }
  // ----- receipt preview with the settings in the editor -----
  function previewReceiptCfg(cfg) {
    var root = document.createElement('div'); root.className = 'receipt';
    var logoSt = resEd.logo, bgSt = resEd.bg;
    cfg.logo = logoSt.remove ? '' : (logoSt.pending || logoSt.cur);
    cfg.bg = bgSt.remove ? '' : (bgSt.pending || bgSt.cur);
    var shown = {};
    for (var k in cfg) shown[k] = cfg[k];
    // BUILTIN images are matched by name, so give the preview its pictures directly
    shown.name = cfg.name || 'Sample Resort';
    mountReceiptCfg(root, shown);
    var t = new Date(), iso = t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate());
    var d = addDays(iso, 14);
    fillMap(root, receiptMap({name:'Juan Dela Cruz', contact:'0917 123 4567', address:'Quezon City', invoiceNo:(CFG.settings.invoicePrefix || 'INV#') + t.getFullYear() + '-00001',
      dpDate:iso, bookingFee:5000, downPayment:1500, balance:3800, mode:'GCash', bookType:'day', resort:shown.name, checkIn:d + 'T08:00', checkOut:d + 'T17:00', pax:8, marketer:'Ana',roomsIncluded:'Rooms 1 and 2',extraField1:'Sample detail',extraField2:'',extraField3:''}));
    var rows = [{name:'Extra item', p:300, d:'per item', q:1, on:true}, {name:'Another item', p:500, d:'', q:1, on:false}, {name:'Wi-Fi', p:0, d:'Free', q:1, on:true}, {name:'Pool access', p:0, d:'Free', q:1, on:true}];
    renderReceiptFees(root, rows); setFeeCell(root, rows, '');
    return root;
  }
  function showPreview() {
    var cfg = editorCfg();
    if (!cfg.name) cfg.name = 'Sample Resort';
    var root = previewReceiptCfg(cfg);
    $('prevScaler').innerHTML = ''; $('prevScaler').appendChild(root);
    $('prevBg').style.display = 'flex'; rcHint_();
    var w = $('prevWrap').clientWidth || 700, s = Math.min(1, w / 800);
    $('prevScaler').style.transform = 'scale(' + s + ')';
    $('prevWrap').style.height = (root.offsetHeight * s) + 'px';
  }

  // update 96: the preview as a picture, drawn by the same code as a guest's receipt, with the settings now in the editor (saved or not)
  function prevFile_(name) {
    var s = String(name || ''); if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return (s.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'Resort') + '-Receipt-Preview.png';
  }
  function downloadPreview_() {
    var root = $('prevScaler').firstElementChild, b = $('btnPrevDl'); if (!root || b.disabled) return;
    var name = $('re_name').value.trim() || 'Sample Resort';
    var busy = function(on){
      b.disabled = on; $('prevTpl').disabled = on; b.setAttribute('aria-busy', on ? 'true' : 'false');
      $('btnPrevDlT').textContent = on ? 'Preparing your receipt...' : 'Download Preview Receipt';
    };
    var told = function(msg, kind){ told.up(); notify(msg, kind); };
    told.up = function(){ var h = document.documentElement; h.classList.add('prev-toast'); clearTimeout(downloadPreview_.t); downloadPreview_.t = setTimeout(function(){ h.classList.remove('prev-toast'); }, 12100); };
    busy(true);
    DLO.run('Preview receipt', function(){ return receiptPng_(root, 'preview', name).then(function(r){ return DL.save(r.blob, prevFile_(name)); }); }, downloadPreview_)      // update 97
        .then(function(s){ busy(false); told(s && s.where === 'folder' ? 'Preview receipt downloaded to ' + s.folder + '.' : 'Preview receipt downloaded.'); })
        .catch(function(){ busy(false); told.up(); });      // the Try again message shows above the button
  }

  /* ---------- financial report ---------- */
  var repReq = 0, repData = null, repYearsFilled = false, repLoadedFilters = null;
  function fillMonthSelect() {
    var h = '', n = new Date().getMonth();
    MONTHS.forEach(function(m, i){ h += '<option value="' + (i + 1) + '"' + (i === n ? ' selected' : '') + '>' + m + '</option>'; });
    $('repMonth').innerHTML = h;
  }
  function repMode() { return document.querySelector('input[name=repMode]:checked').value; }
  function openReport() {
    if (!$('repMonth').innerHTML) fillMonthSelect();
    showScreen('report');
    loadReport();
  }
  var REP_VIEWS = {all:'Income, expenses and return of investment', ie:'Income and expenses', inc:'Income only', exp:'Expenses only', roi:'Return of investment only'};
  function repFilters() {
    var rr = MSF.vals('repResort');      // update 82: one resort = resort, several = multi (a list for getReportData)
    return {resort:rr.length === 1 ? rr[0] : '', multi:rr.length > 1 ? rr : null, mode:repMode(), year:$('repYear').value, month:$('repMonth').value, from:$('repFrom').value,to:$('repTo').value,basis:$('repBasis').value, view:$('repView').value};
  }
  function syncRepView() { $('repBasisWrap').style.display = $('repView').value === 'roi' ? 'none' : ''; }
  function loadReport() {
    var req = ++repReq, mode = repMode();
    $('repMonthWrap').style.display = mode === 'month' ? '' : 'none';
    $('repYearWrap').style.display = mode === 'range' ? 'none' : ''; $('repRangeWrap').hidden = mode !== 'range';
    if (!$('repFrom').value) $('repFrom').value = dstr(new Date().getFullYear(),new Date().getMonth(),1);
    if (!$('repTo').value) $('repTo').value = todayIso();
    repData = null; repLoadedFilters = null; $('btnRepDl').disabled = true;
    if (mode === 'range' && (!$('repFrom').value || !$('repTo').value || $('repFrom').value > $('repTo').value)) { $('repMsg').textContent = 'Choose valid start and end dates, then Apply dates.'; return; }
    syncRepView();
    var year = $('repYear').value || String(new Date().getFullYear());
    var filters = repFilters(); filters.year = year; filters.month = filters.month || String(new Date().getMonth()+1);
    $('repMsg').textContent = 'Building the report...';
    var rc = $('repContent');                                   // update 39: placeholder cards (first load) or a soft pulse (reload)
    if (!rc.children.length || rc.querySelector('.sk')) rc.innerHTML = '<div aria-hidden="true"><span class="sk h" style="height:22px;width:45%"></span><span class="sk s" style="margin-top:10px"></span><div class="sk-kpis"><span class="sk"></span><span class="sk"></span><span class="sk"></span></div><span class="sk" style="height:140px;margin-top:14px;border-radius:12px"></span></div>';
    else rc.classList.add('loading');
    RUN
      .withSuccessHandler(function(d){
        if (req !== repReq) return;
        $('repMsg').textContent = ''; $('repContent').classList.remove('loading');
        if (!repYearsFilled || $('repYear').options.length !== d.years.length) {
          var cur = $('repYear').value || year;
          $('repYear').innerHTML = d.years.map(function(y){ return '<option>' + y + '</option>'; }).join('');
          $('repYear').value = d.years.indexOf(cur) > -1 ? cur : d.years[0];
          repYearsFilled = true;
        }
        repData = d; repLoadedFilters = filters; renderReport(d, filters); $('btnRepDl').disabled = false;
      })
      .withFailureHandler(function(e){ var c = $('repContent'); c.classList.remove('loading'); if (c.querySelector('.sk')) c.innerHTML = ''; if (authFail(e)) return; $('repMsg').textContent = 'Could not build the report: ' + e.message; })
      .getReportData(TOKEN, filters.multi || filters.resort, mode, year, filters.month, filters.basis, filters.from, filters.to);
  }
  function pesoE(v) { return esc(peso(v || 0)); }
  function emptyRow(cols, text) { return '<tr><td colspan="' + cols + '" style="color:#5b6f75">' + text + '</td></tr>'; }

  /* return of investment of the rented resorts (always "from the rent start date until today", whatever period is chosen) */
  function roiHTML(d, f) {
    var h = '<div class="rsec"><h4>Return of investment (rented resorts)</h4>', list = d.roi || [];
    if (!list.length) {
      h += '<div class="rnote2">' + (f.resort
        ? esc(f.resort) + ' is not marked as rented, so there is no rent to recover. To track a return of investment, edit the resort in Admin Settings and choose "Rented from another owner".'
        : 'No resort is marked as rented yet. In Admin Settings, edit a resort and choose "Rented from another owner" to see here whether its rent has been recovered.') + '</div></div>';
      return h;
    }
    list.forEach(function(x){
      var pct = Math.max(0, Math.min(100, x.recoveredPct));
      var stateTxt = x.state === 'notstarted' ? ' (the rent period has not started yet)' : (x.state === 'ended' ? ' (the rent term has ended)' : '');
      h += '<div class="roi-card ' + (x.recovered ? 'ok' : 'no') + '">' +
        '<h5>' + esc(x.resort) + ' <span class="badge ' + (x.recovered ? 'paid' : 'pending') + '">' + (x.recovered ? 'Investment recovered' : 'Not yet recovered') + '</span></h5>' +
        '<div class="roi-msg">' + (x.recovered
          ? 'Net income so far is ' + pesoE(x.surplus) + ' above the total rent of ' + pesoE(x.rentTotal) + ', a return of investment of ' + x.roiPct + '%.'
          : pesoE(x.remaining) + ' more net income is needed to cover the total rent of ' + pesoE(x.rentTotal) + '.') + '</div>' +
        '<div style="font-size:12px;font-weight:600;margin-bottom:3px">Rent recovered: ' + x.recoveredPct + '%</div>' +
        '<div class="bar big"><i class="' + (x.recovered ? '' : 'warn') + '" style="width:' + pct + '%"></i></div>';
      if (x.start) {
        h += '<div style="font-size:12px;font-weight:600;margin:10px 0 3px">Rent term used: ' + x.elapsedPct + '%</div>' +
             '<div class="bar big"><i class="term" style="width:' + Math.max(0, Math.min(100, x.elapsedPct)) + '%"></i></div>';
      }
      h += '<table class="rt" style="margin-top:10px">' +
        '<tr><td>Total rent and term</td><td class="r">' + pesoE(x.rentTotal) + ' for ' + esc(x.termLabel) + '</td></tr>' +
        '<tr><td>Rent period</td><td class="r">' + (x.start ? esc(fmtDate(x.start)) + ' to ' + esc(fmtDate(x.end)) + esc(stateTxt) : 'No start date set, so every record is counted') + '</td></tr>' +
        '<tr><td>Income to date (' + x.bookings + ' booking' + (x.bookings === 1 ? '' : 's') + ' already started)</td><td class="r">' + pesoE(x.income) + '</td></tr>' +
        '<tr><td>Agent pay</td><td class="r">' + pesoE(x.agentPay) + '</td></tr>' +
        '<tr><td>Other expenses paid</td><td class="r">' + pesoE(x.expenses) + '</td></tr>' +
        '<tr class="tot"><td>Net income to date</td><td class="r">' + pesoE(x.net) + '</td></tr></table></div>';
    });
    return h + '</div>';
  }

  /* ---------- update 40: occupancy (days booked out of the days in the period, per resort and per day of the week) ---------- */
  var DOW_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function occupancyHTML(o, kpi) {
    function bar(p) { return '<div class="bar"><i class="occ" style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; }
    var unitWord = o.units === 1 ? 'days' : 'resort-days';
    var h = '<div class="rsec"><h4>Occupancy</h4><div class="kpis">' +
      kpi('', 'Occupancy', o.pct + '%', o.booked + ' of ' + o.avail + ' ' + unitWord + ' booked') +
      kpi('', 'Busiest day', o.busiest < 0 ? '-' : DOW_NAMES[o.busiest], o.busiest < 0 ? 'No stays in this period' : o.dow[o.busiest].pct + '% booked') +
      kpi('', 'Quietest day', o.quietest < 0 ? '-' : DOW_NAMES[o.quietest], o.quietest < 0 ? 'Not enough stays to compare' : o.dow[o.quietest].pct + '% booked: a good day for promos') +
      '</div></div>';
    var bDow = '<h4>Occupancy by day of the week</h4><table class="rt"><tr><th>Day</th><th class="r">Booked</th><th class="r">Occupancy</th><th style="width:34%"></th></tr>';
    [1, 2, 3, 4, 5, 6, 0].forEach(function(i){ var x = o.dow[i]; bDow += '<tr><td>' + DOW_NAMES[i] + '</td><td class="r">' + x.booked + ' of ' + x.avail + '</td><td class="r">' + x.pct + '%</td><td>' + bar(x.pct) + '</td></tr>'; });
    bDow += '</table>';
    var bRes = '';
    if (o.resorts.length > 1) {
      bRes = '<h4>Occupancy by resort</h4><table class="rt"><tr><th>Resort</th><th class="r">Booked days</th><th class="r">Occupancy</th><th style="width:34%"></th></tr>';
      o.resorts.forEach(function(r){ bRes += '<tr><td>' + esc(r.resort) + '</td><td class="r">' + r.booked + ' of ' + r.days + '</td><td class="r">' + r.pct + '%</td><td>' + bar(r.pct) + '</td></tr>'; });
      bRes += '<tr class="tot"><td>All resorts</td><td class="r">' + o.booked + ' of ' + o.avail + '</td><td class="r">' + o.pct + '%</td><td></td></tr></table>';
    }
    return h + (bRes ? '<div class="rsec cols2"><div>' + bRes + '</div><div>' + bDow + '</div></div>' : '<div class="rsec">' + bDow + '</div>');
  }

  function renderReport(d, f) {
    var T = d.totals, pesoN = pesoE;
    var V = f.view || 'all';
    var showInc = V === 'all' || V === 'ie' || V === 'inc';
    var showExp = V === 'all' || V === 'ie' || V === 'exp';
    var showRoi = V === 'all' || V === 'roi';
    var showNet = showInc && showExp, showPeriod = showInc || showExp;
    var period = f.mode === 'range' ? f.from + ' to ' + f.to : (f.mode === 'month' ? MONTHS[f.month - 1] + ' ' : '') + f.year;
    var rows = f.mode === 'range' ? (d.trend || []) : (f.mode === 'year' ? d.byMonth : d.byWeek);
    function kpi(cls, l, v, sub) { return '<div class="kpi ' + cls + '"><div class="l">' + l + '</div><div class="v">' + v + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div>'; }
    function pair(blocks) {      // two blocks side by side, a last single block takes the full width
      blocks = blocks.filter(Boolean);
      var out = '';
      for (var i = 0; i < blocks.length; i += 2) {
        out += blocks[i + 1] ? '<div class="rsec cols2"><div>' + blocks[i] + '</div><div>' + blocks[i + 1] + '</div></div>' : '<div class="rsec">' + blocks[i] + '</div>';
      }
      return out;
    }
    var sub = [esc(f.multi ? f.multi.join(', ') : (f.resort || 'All Resorts'))];
    if (showPeriod) sub.push(esc(period));
    if (showPeriod) sub.push('bookings by ' + (f.basis === 'booking' ? 'down payment date' : 'check-in date'));
    if (showExp) sub.push('expenses by date paid');
    if (showRoi && !showPeriod) sub.push('from the rent start date until today');
    sub.push(esc(REP_VIEWS[V] || ''));
    var logos = f.resort ? [RESORTS[f.resort]] : f.multi ? f.multi.map(function(n){ return RESORTS[n]; }) : CFG.resorts;
    var sources = !f.resort && logos.length > 1 && CFG.businessLogo ? [CFG.businessLogo] : logos.filter(Boolean).map(logoSrcOf).filter(Boolean);
    var rpLogo = sources.length ? '<div class="rp-logos">' + sources.map(function(src){ return '<img class="rp-lg" src="' + attr(src) + '" alt="">'; }).join('') + '</div>' : '';
    var h = '<div class="rp-h"><div class="ttl">' + rpLogo + '<div><h3>Financial Report</h3><div class="sub">' + sub.join(' &middot; ') + '</div></div></div>' +
            '<div class="gen">Generated ' + esc(new Date().toLocaleString('en-US', {month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit'})) + '</div></div>';

    // ---- key numbers ----
    var k = '';
    if (showInc) k += kpi('inc', 'Total income (billed)', pesoN(T.billed), 'Booking fees ' + pesoN(T.bookingFees) + ' + additional fees ' + pesoN(T.addFees) + (T.extraCharges ? ' + extra charges ' + pesoN(T.extraCharges) : ''));
    if (showExp) k += kpi('exp', 'Total expenses', pesoN(T.totalCosts), 'Agent pay ' + pesoN(T.agentPay) + ' + other expenses ' + pesoN(T.expenses) + (showInc ? ' &middot; ' + T.costPct + '% of income' : ''));
    if (showNet) k += kpi('net', 'Net income', pesoN(T.net), 'Income minus agent pay and other expenses');
    if (showInc) {
      k += kpi('', 'Bookings', String(T.bookings), T.pax + ' guests &middot; avg ' + T.avgPax + ' per booking') +
           kpi('', 'Average booking value', pesoN(T.avgBooking), 'Referral share ' + T.referralShare + '% of bookings') +
           kpi('caution', 'Balance still to collect', pesoN(T.pendingUpcoming), 'On upcoming bookings. Down payments received: ' + pesoN(T.downPayments));
    }
    if (showExp) {
      k += kpi('', 'Agent pay', pesoN(T.agentPay), T.referred + ' referred booking' + (T.referred === 1 ? '' : 's') + ' &middot; ' + T.agentCostPct + '% of income') +
           kpi('', 'Other expenses recorded', pesoN(T.expenses), T.expCount + ' record' + (T.expCount === 1 ? '' : 's') + ' &middot; Products ' + pesoN(T.expProduct) + ' &middot; Services ' + pesoN(T.expService));
    }
    if (k) h += '<div class="kpis">' + k + '</div>';

    // ---- trend ----
    if (showPeriod) {
      var cols = [];
      if (showInc) { cols.push({h:'Bookings', f:function(r){ return r.count; }, t:T.bookings}); cols.push({h:'Income', f:function(r){ return pesoN(r.billed); }, t:pesoN(T.billed)}); }
      if (showExp) { cols.push({h:'Agent pay', f:function(r){ return pesoN(r.agentPay); }, t:pesoN(T.agentPay)}); cols.push({h:'Other expenses', f:function(r){ return pesoN(r.expenses); }, t:pesoN(T.expenses)}); }
      if (showExp && !showInc) cols.push({h:'Total expenses', f:function(r){ return pesoN(r.agentPay + r.expenses); }, t:pesoN(T.totalCosts)});
      if (showNet) cols.push({h:'Net', f:function(r){ return pesoN(r.billed - r.agentPay - r.expenses); }, t:pesoN(T.net)});
      var barOf = showInc ? function(r){ return r.billed; } : function(r){ return r.agentPay + r.expenses; };
      var maxB = 0; rows.forEach(function(r){ if (barOf(r) > maxB) maxB = barOf(r); });
      h += '<div class="rsec"><h4>' + (f.mode === 'month' ? 'Weekly trend' : 'Monthly trend') + '</h4><table class="rt"><tr><th>' + (f.mode === 'month' ? 'Days' : 'Month') + '</th>' +
           cols.map(function(c){ return '<th class="r">' + c.h + '</th>'; }).join('') + '<th style="width:22%">' + (showInc ? 'Income' : 'Expenses') + '</th></tr>';
      rows.forEach(function(r, i){
        var label = f.mode === 'range' ? r.label : f.mode === 'year' ? MONTHS[i].slice(0, 3) : 'Day ' + r.label;
        if (f.mode === 'month' && i === 4 && !r.count && !r.expenses) return;
        h += '<tr><td>' + label + '</td>' + cols.map(function(c){ return '<td class="r">' + c.f(r) + '</td>'; }).join('') +
             '<td><div class="bar"><i class="' + (showInc ? '' : 'pay') + '" style="width:' + (maxB ? Math.round(barOf(r) * 100 / maxB) : 0) + '%"></i></div></td></tr>';
      });
      h += '<tr class="tot"><td>Total</td>' + cols.map(function(c){ return '<td class="r">' + c.t + '</td>'; }).join('') + '<td></td></tr></table></div>';
    }

    // ---- agent ranking (agent pay is an expense) ----
    if (showExp) {
      h += '<div class="rsec"><h4>Agent ranking (by referrals)</h4>';
      if (!d.agents.length) h += '<div style="color:#5b6f75;font-size:13px">No agent referrals in this period.</div>';
      else {
        h += '<table class="rt"><tr><th>Rank</th><th>Agent</th><th class="r">Referrals</th><th class="r">Booking fees referred</th><th class="r">Avg %</th><th class="r">Agent pay</th></tr>';
        d.agents.forEach(function(a, i){
          h += '<tr><td><span class="medal' + (i < 3 ? ' m' + (i + 1) : '') + '">' + (i + 1) + '</span></td><td><b>' + esc(a.name) + '</b></td><td class="r">' + a.count +
               '</td><td class="r">' + pesoN(a.fees) + '</td><td class="r">' + (a.avgPct === '' ? '-' : a.avgPct + '%') + '</td><td class="r">' + pesoN(a.pay) + '</td></tr>';
        });
        h += '<tr class="tot"><td></td><td>Total</td><td class="r">' + T.referred + '</td><td></td><td></td><td class="r">' + pesoN(T.agentPay) + '</td></tr></table>';
      }
      h += '</div>';
    }

    // ---- income blocks ----
    var bResort = '';
    if (!f.resort && showPeriod) {
      var rc = [];
      if (showInc) { rc.push(['Bookings', function(r){ return r.count; }]); rc.push(['Income', function(r){ return pesoN(r.billed); }]); }
      if (showExp) { rc.push(['Agent pay', function(r){ return pesoN(r.agentPay); }]); rc.push(['Other expenses', function(r){ return pesoN(r.expenses); }]); }
      if (showNet) rc.push(['Net', function(r){ return pesoN(r.billed - r.agentPay - r.expenses); }]);
      bResort = '<h4>By resort</h4><table class="rt"><tr><th>Resort</th>' + rc.map(function(c){ return '<th class="r">' + c[0] + '</th>'; }).join('') + '</tr>';
      d.byResort.forEach(function(r){ bResort += '<tr><td>' + esc(r.resort) + '</td>' + rc.map(function(c){ return '<td class="r">' + c[1](r) + '</td>'; }).join('') + '</tr>'; });
      if (!d.byResort.length) bResort += emptyRow(rc.length + 1, 'No records.');
      bResort += '</table>';
    }
    var incBlocks = [];
    if (showInc) {
      var bType = '<h4>By booking type</h4><table class="rt"><tr><th>Type</th><th class="r">Bookings</th><th class="r">Income</th></tr>';
      d.byType.forEach(function(t){ bType += '<tr><td>' + esc(t.label) + '</td><td class="r">' + t.count + '</td><td class="r">' + pesoN(t.billed) + '</td></tr>'; });
      if (!d.byType.length) bType += emptyRow(3, 'No bookings.');
      bType += '</table>';
      var bPay = bResort;
      if (f.resort) {
        bPay = '<h4>Payments received</h4><table class="rt"><tr><th>Mode of payment</th><th class="r">Bookings</th><th class="r">Down payments</th></tr>';
        d.modes.forEach(function(m){ bPay += '<tr><td>' + esc(m.mode) + '</td><td class="r">' + m.count + '</td><td class="r">' + pesoN(m.dp) + '</td></tr>'; });
        if (!d.modes.length) bPay += emptyRow(3, 'No bookings.');
        bPay += '</table>';
      }
      var bFees = '<h4>Additional fees earned</h4><table class="rt"><tr><th>Fee</th><th class="r">Qty</th><th class="r">Amount</th></tr>';
      d.fees.forEach(function(x){ bFees += '<tr><td>' + esc(x.name) + '</td><td class="r">' + x.qty + '</td><td class="r">' + pesoN(x.amount) + '</td></tr>'; });
      if (!d.fees.length) bFees += emptyRow(3, 'None.');
      bFees += '</table>';
      var bCancel = '<h4>Cancellations and collections</h4><table class="rt">' +
         '<tr><td>Canceled bookings</td><td class="r">' + T.canceled + '</td></tr>' +
         '<tr><td>Value of canceled bookings</td><td class="r">' + pesoN(T.canceledValue) + '</td></tr>' +
         '<tr><td>Down payments received</td><td class="r">' + pesoN(T.downPayments) + '</td></tr>' +
         '<tr><td>Balance payments confirmed</td><td class="r">' + pesoN(T.balancePaid) + '</td></tr>' +
         '<tr><td>Extra charges logged after stays</td><td class="r">' + pesoN(T.extraCharges) + '</td></tr>' +
         '<tr><td>Total balance on bookings</td><td class="r">' + pesoN(T.balance) + '</td></tr>' +
         '<tr><td>Balance on upcoming bookings</td><td class="r">' + pesoN(T.pendingUpcoming) + '</td></tr></table>';
      incBlocks = [bType, bPay, bFees, bCancel];
    }
    h += pair(incBlocks);
    if (showInc && d.occupancy) h += occupancyHTML(d.occupancy, kpi);      // update 40

    // ---- expense blocks ----
    if (showExp) {
      var bET = '<h4>Other expenses by type</h4><table class="rt"><tr><th>Type</th><th class="r">Records</th><th class="r">Amount</th><th class="r">Share</th></tr>';
      d.expByType.forEach(function(t){ bET += '<tr><td>' + esc(t.type) + '</td><td class="r">' + t.count + '</td><td class="r">' + pesoN(t.amount) + '</td><td class="r">' + (T.expenses ? Math.round(t.amount * 1000 / T.expenses) / 10 : 0) + '%</td></tr>'; });
      if (!d.expByType.length) bET += emptyRow(4, 'No expenses recorded in this period.');
      else bET += '<tr class="tot"><td>Total</td><td class="r">' + T.expCount + '</td><td class="r">' + pesoN(T.expenses) + '</td><td></td></tr>';
      bET += '</table>';
      var bEI = '<h4>Biggest expenses by item</h4><table class="rt"><tr><th>Item</th><th>Type</th><th class="r">Records</th><th class="r">Amount</th></tr>';
      d.expItems.forEach(function(x){ bEI += '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.type) + '</td><td class="r">' + x.count + '</td><td class="r">' + pesoN(x.amount) + '</td></tr>'; });
      if (!d.expItems.length) bEI += emptyRow(4, 'No expenses recorded in this period.');
      bEI += '</table>';
      h += pair([!showInc ? bResort : '', bET, bEI]);

      var showRes = !f.resort;
      h += '<div class="rsec"><h4>Expense details</h4><table class="rt"><tr><th>Date paid</th>' + (showRes ? '<th>Resort</th>' : '') + '<th>Description</th><th>Paid to</th><th>Type</th><th class="r">Amount</th></tr>';
      d.expList.forEach(function(x){
        h += '<tr><td>' + esc(fmtDate(x.date)) + '</td>' + (showRes ? '<td>' + esc(x.resort) + '</td>' : '') + '<td>' + esc(x.description) + '</td><td>' + esc(x.paidTo) + '</td><td>' + esc(x.type) + '</td><td class="r">' + pesoN(x.amount) + '</td></tr>';
      });
      if (!d.expList.length) h += emptyRow(showRes ? 6 : 5, 'No expenses recorded in this period. Add them from Resort Expenses on the main menu.');
      else h += '<tr class="tot"><td colspan="' + (showRes ? 5 : 4) + '">Total of other expenses' + (d.expListMore ? ' (' + d.expListMore + ' older records are not listed but are counted)' : '') + '</td><td class="r">' + pesoN(T.expenses) + '</td></tr>';
      h += '</table></div>';
    }

    // ---- return of investment ----
    if (showRoi) h += roiHTML(d, f);

    var notes = [];
    if (showInc && d.occupancy) notes.push('Occupancy counts a day as booked when a stay uses it: from the check-in date up to the day before the check-out date, and at least the check-in date. Each resort counts as one unit, stay dates are used whatever the report basis, canceled bookings are left out, and days still ahead in the period count as open until they are booked.');
    if (showInc) notes.push('Income is the booking fee plus additional fees plus any extra charges logged after the stay, for active bookings (canceled bookings are excluded). The refundable security deposit is not counted.');
    if (showExp) notes.push('Expenses are the agent pay on referred bookings plus the expenses recorded under Resort Expenses, which are counted by the date they were paid.');
    if (showNet) notes.push('Net income is income minus all expenses.');
    if (showRoi) notes.push('Return of investment compares the net income of a rented resort, from its rent start date until today (every record if no start date is set), with the total rent. It does not depend on the report dates chosen above. The rent itself is not counted as an expense, so do not record rent payments under Resort Expenses.');
    h += '<div class="rnote">' + notes.join(' ') + '</div>';
    $('repContent').innerHTML = h;
    Array.prototype.forEach.call($('repContent').querySelectorAll('table.rt'),function(table){
      var wrap=document.createElement('div');wrap.className='report-table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Financial report table');
      table.parentNode.insertBefore(wrap,table);wrap.appendChild(table);
    });
  }
  // PDF generation uses the report already on screen; exporting makes no Sheets requests.
  var pdfLibraries = null;
  function loadPdfLibraries() {
    if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) return Promise.resolve();
    if (pdfLibraries) return pdfLibraries;
    function script(src) { return new Promise(function(resolve,reject){ var tag=document.createElement('script'); tag.src=src; tag.onload=resolve; tag.onerror=function(){tag.remove();reject(new Error('PDF tools could not load. Check your connection and try again.'));}; document.head.appendChild(tag); }); }
    pdfLibraries = (window.jspdf && window.jspdf.jsPDF ? Promise.resolve() : script('https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js'))
      .then(function(){return script('https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.7/dist/jspdf.plugin.autotable.min.js');})
      .catch(function(e){pdfLibraries=null;throw e;});
    return pdfLibraries;
  }
  function pdfText(value) {
    return String(value || '').replace(/₱/g,'PHP ').replace(/[–—−]/g,'-').replace(/·/g,' | ').replace(/≥/g,'>=').replace(/≤/g,'<=');
  }
  function downloadReportPdf() {
    if (!repData || !repLoadedFilters || !$('repContent').innerHTML) { $('repMsg').textContent='Build the report first.'; return; }
    var root=$('repContent').cloneNode(true), filters=Object.assign({},repLoadedFilters), button=$('btnRepDl');
    button.disabled=true; $('repMsg').textContent='Creating PDF…';
    DLO.run('Financial report (PDF)',function(){ return loadPdfLibraries().then(function(){      // update 97
      var doc=new window.jspdf.jsPDF({orientation:'portrait',unit:'pt',format:'a4',compress:true});
      var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),margin=40,y=76;
      function textOf(node){return pdfText((node.innerText || node.textContent || '').replace(/\s+/g,' ').trim());}
      function room(height){if(y+height>H-46){doc.addPage();y=54;}}
      function paragraph(value,heading){
        if(!value)return;var size=heading?11:9;doc.setFont('helvetica',heading?'bold':'normal');doc.setFontSize(size);var lines=doc.splitTextToSize(pdfText(value),W-margin*2);
        room(heading?Math.max(50,lines.length*14+12):lines.length*13+10);
        doc.setFont('helvetica',heading?'bold':'normal');doc.setFontSize(size);doc.setTextColor(heading?11:55,heading?109:75,heading?121:82);
        lines.forEach(function(line){room(14);doc.text(line,margin,y);y+=13;});y+=heading?9:8;
      }
      function table(head,body){
        if(!body.length&&!head.length)return;room(48);
        doc.autoTable({head:head,body:body,startY:y,margin:{top:54,left:margin,right:margin,bottom:44},theme:'striped',
          styles:{font:'helvetica',fontSize:8.5,cellPadding:5,overflow:'linebreak',textColor:[23,51,58],lineColor:[220,231,233],lineWidth:.2},
          headStyles:{fillColor:[8,117,129],textColor:255,fontStyle:'bold'},alternateRowStyles:{fillColor:[244,249,249]},rowPageBreak:'avoid'});
        y=doc.lastAutoTable.finalY+16;
      }
      var subtitle=root.querySelector('.rp-h .sub');paragraph(subtitle?textOf(subtitle):'');
      var generated=root.querySelector('.rp-h .gen');paragraph(generated?textOf(generated):'');
      function walk(container){Array.prototype.forEach.call(container.children,function(node){
        if(node.matches('.rp-h,.bar'))return;
        if(node.matches('.kpis')){
          table([['Metric','Value','Details']],Array.prototype.map.call(node.children,function(k){return [textOf(k.querySelector('.l')),textOf(k.querySelector('.v')),k.querySelector('.s')?textOf(k.querySelector('.s')):''];}));
        }else if(node.tagName==='TABLE'){
          var rows=Array.prototype.slice.call(node.rows),omit={};
          rows.forEach(function(row){Array.prototype.forEach.call(row.cells,function(cell,i){if(cell.querySelector('.bar'))omit[i]=true;});});
          var head=[],body=[];
          rows.forEach(function(row){var cells=Array.prototype.filter.call(row.cells,function(_,i){return !omit[i];}).map(function(cell){return {content:textOf(cell),colSpan:cell.colSpan||1,styles:{halign:cell.classList.contains('r')?'right':'left',fontStyle:row.classList.contains('tot')?'bold':'normal'}};});if(row.querySelector('th'))head.push(cells);else body.push(cells);});
          table(head,body);
        }else if(/^H[3-5]$/.test(node.tagName)){paragraph(textOf(node),true);}
        else if(node.querySelector('table,.kpis,h4,h5'))walk(node);
        else paragraph(textOf(node),false);
      });}
      walk(root);
      var pages=doc.getNumberOfPages();
      for(var i=1;i<=pages;i++){
        doc.setPage(i);doc.setFont('helvetica','bold');doc.setFontSize(i===1?19:10);doc.setTextColor(23,51,58);
        doc.text('Financial Report',margin,i===1?42:30);doc.setDrawColor(220,231,233);doc.line(margin,H-32,W-margin,H-32);
        doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(91,111,117);doc.text('Page '+i+' of '+pages,W-margin,H-19,{align:'right'});
      }
      var period=filters.mode==='range'?filters.from+'_to_'+filters.to:filters.year+(filters.mode==='month'?'-'+pad2(filters.month):'');
      var name='Financial-Report_'+(filters.multi?filters.multi.join('-'):(filters.resort||'All-Resorts')).replace(/[^a-z0-9]+/gi,'-')+'_'+period+'_'+filters.view+'.pdf';
      return DL.save(doc.output('blob'),name).then(function(r){$('repMsg').textContent=r.where==='folder'?'PDF saved to '+r.folder+' ('+r.file+').':'PDF downloaded.';dlDone_(r,'PDF downloaded.');});
    });},downloadReportPdf).catch(function(e){$('repMsg').textContent='Could not create the PDF: '+e.message;}).finally(function(){button.disabled=!repData;});
  }

  /* ---------- resort expenses ---------- */
  var EXPENSES = [], exEdit = null, exPendingDel = null, EX_MAX = 8;
  function exMsg(t, c) { admMsg('exMsg', t, c); }
  function todayIso() { var t = new Date(); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); }
  function exFind(id) { var f = null; EXPENSES.forEach(function(x){ if (x.id === id) f = x; }); return f; }
  function exInitFilters() {
    var h = '<option value="">All months</option>';
    MONTHS.forEach(function(m, i){ h += '<option value="' + (i + 1) + '">' + m + '</option>'; });
    $('exfMonth').innerHTML = h;
    $('exfYear').innerHTML = '<option value="">All years</option>';
  }
  function fillExYears() {
    var ys = {}, cur = $('exfYear').value;
    ys[String(new Date().getFullYear())] = 1;
    EXPENSES.forEach(function(e){ if (e.datePaid) ys[e.datePaid.slice(0, 4)] = 1; });
    var list = Object.keys(ys).sort().reverse();
    $('exfYear').innerHTML = '<option value="">All years</option>' + list.map(function(y){ return '<option>' + y + '</option>'; }).join('');
    $('exfYear').value = list.indexOf(cur) > -1 ? cur : '';
  }
  function topValues(key) {       // previously used descriptions / payees, most used first (for the suggestions)
    var c = {}, canon = {};
    EXPENSES.forEach(function(e){ var v = e[key]; if (!v) return; var k = v.toLowerCase(); if (!canon[k]) canon[k] = v; c[k] = (c[k] || 0) + 1; });
    return Object.keys(c).sort(function(a, b){ return c[b] - c[a] || (canon[a] < canon[b] ? -1 : 1); }).slice(0, 60).map(function(k){ return canon[k]; });
  }
  function fillExLists() {
    var opt = function(v){ return '<option value="' + attr(v) + '">'; };
    $('exDescList').innerHTML = topValues('description').map(opt).join('');
    $('exPayeeList').innerHTML = topValues('paidTo').map(opt).join('');
  }
  function exMatches(e) {
    var q = $('exfSearch').value.trim().toLowerCase();      // update 82: every filter takes several choices
    if (!MSF.has('exfResort', e.resort)) return false;
    if (!MSF.has('exfYear', String(e.datePaid).slice(0, 4))) return false;
    if (!MSF.has('exfMonth', String(Number(String(e.datePaid).slice(5, 7))))) return false;
    if (!MSF.has('exfType', e.type)) return false;
    if (q && (e.description + ' ' + e.paidTo).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }
  function renderExpenses() {
    var rows = EXPENSES.filter(exMatches), tot = 0, prod = 0, svc = 0;
    rows.forEach(function(e){ tot += e.amount; if (e.type === 'Service') svc += e.amount; else prod += e.amount; });
    var kp = function(cls, l, v, s){ return '<div class="kpi ' + cls + '"><div class="l">' + l + '</div><div class="v">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '</div>'; };
    $('exSum').innerHTML = kp('exp', 'Total spent', pesoE(tot), rows.length + ' record' + (rows.length === 1 ? '' : 's')) +
      kp('', 'Products', pesoE(prod), 'Things bought') + kp('', 'Services', pesoE(svc), 'Repairs, bills and other services');
    if (!rows.length) {
      $('exList').innerHTML = '<div class="empty">' + (EXPENSES.length ? 'No expenses match these filters.' : 'No expenses recorded yet. Press "+ Add Expense" to record the first one.') + '</div>';
      return;
    }
    $('exList').innerHTML = rows.map(function(e){
      var svcCls = e.type === 'Service';
      return '<div class="exp-card' + (svcCls ? ' svc' : '') + '"><div class="exp-main"><b>' + esc(e.description) + '</b> <span class="chip">' + esc(e.resort) + '</span>' +
        '<span class="badge ' + (svcCls ? 'svc' : 'prod') + '">' + esc(e.type) + '</span>' +
        '<div class="exp-meta">Paid to: ' + esc(e.paidTo) + '<br>Date paid: ' + esc(fmtDate(e.datePaid)) + ' &middot; ' + esc(e.id) + '</div>' +
        '<div class="actions">' +
          (e.photos ? '<button type="button" class="btn-photos" data-ex-photos="' + attr(e.id) + '">View photos (' + e.photos + ')</button>' : '') +
          '<button type="button" class="btn-edit" data-ex-edit="' + attr(e.id) + '">Edit</button>' +
          '<button type="button" class="btn-cancel" data-ex-del="' + attr(e.id) + '">Delete</button>' +
        '</div></div><div class="exp-amt">' + esc(peso(e.amount)) + '</div></div>';
    }).join('');
  }
  function loadExpenses(cb) {
    if (!(window.google && google.script)) { EXPENSES = []; renderExpenses(); return; }
    exMsg('');                                        // update 59: shown by the loader
    var xl = $('exList');                                       // update 39: placeholder cards (first load) or a soft pulse (reload)
    if (!xl.children.length || xl.querySelector('.sk')) xl.innerHTML = skelCards(3); else xl.classList.add('loading');
    RUN
      .withSuccessHandler(function(list){ $('exList').classList.remove('loading'); EXPENSES = list || []; exMsg(''); fillExYears(); fillExLists(); renderExpenses(); if (cb) cb(); })
      .withFailureHandler(function(e){ var x = $('exList'); x.classList.remove('loading'); if (x.querySelector('.sk')) x.innerHTML = ''; if (authFail(e)) return; exMsg('Could not load the expenses: ' + e.message, 'err'); })
      .getExpenses(TOKEN);
  }
  function openExpenses() {
    if (!$('exfMonth').innerHTML) exInitFilters();
    showScreen('expenses');
    exMsg('');
    loadExpenses();
  }

  // ----- add / edit form -----
  function exTypeVal() { var r = document.querySelector('input[name=exType]:checked'); return r ? r.value : ''; }
  function renderExPhotos() {
    $('ex_photos').innerHTML = exEdit.items.map(function(p, i){
      var inner = p.data ? '<img src="' + p.data + '" alt="Photo ' + (i + 1) + '">' : (p.missing ? 'Not found in Drive' : (p.failed ? 'Could not load' : 'Loading...'));
      return '<div class="ph">' + inner + '<button type="button" class="rmx" data-rm="' + i + '" title="Remove this photo">&times;</button></div>';
    }).join('');
    $('ex_photoHint').textContent = exEdit.items.length + ' of ' + EX_MAX + ' photos attached. Tap the x on a photo to remove it.';
  }
  function openExpenseForm(id) {
    var e = id ? exFind(id) : null;
    if (id && !e) return;
    var my = exEdit = {id: id || '', items: []};
    $('exTitle').textContent = e ? 'Edit expense' : 'Add expense';
    $('ex_lblAmt').textContent = 'Amount paid (' + CUR + ') *';
    var def = e ? e.resort : ($('exfResort').value || $('resort').value || DEFAULT_RESORT);
    if (CFG.resorts.some(function(r){ return r.name === def; })) $('ex_resort').value = def;
    $('ex_desc').value = e ? e.description : '';
    $('ex_date').value = e ? e.datePaid : todayIso();
    $('ex_amt').value = e ? e.amount : '';
    $('ex_to').value = e ? e.paidTo : '';
    Array.prototype.forEach.call(document.querySelectorAll('input[name=exType]'), function(r){ r.checked = !!e && r.value === e.type; });
    $('ex_files').value = ''; admMsg('exFormMsg', '');
    if (e && e.photoIds.length) {
      my.items = e.photoIds.map(function(pid){ return {old: true, id: pid, data: ''}; });
      RUN
        .withSuccessHandler(function(list){
          if (exEdit !== my) return;
          (list || []).forEach(function(p){ my.items.forEach(function(it){ if (it.old && it.id === p.id) { it.data = p.data || ''; it.missing = !!p.missing; } }); });
          renderExPhotos();
        })
        .withFailureHandler(function(){ if (exEdit !== my) return; my.items.forEach(function(it){ if (it.old && !it.data) it.failed = true; }); renderExPhotos(); })
        .getExpensePhotos(TOKEN, id);
    }
    renderExPhotos();
    $('btnExSave').disabled = false;
    $('exBg').style.display = 'flex';
  }
  function closeExpenseForm() {
    var my = exEdit;
    if (my) {      // update 74: photos uploaded for this form but not saved with it go to the bin
      var gone = (my.dropped || []).concat(my.saved ? [] : my.items.filter(function(it){ return it.fid; }).map(function(it){ return it.fid; }));
      exDrop_(gone);
    }
    $('exBg').style.display = 'none'; exEdit = null; $('ex_photos').innerHTML = '';
  }
  /* Update 74 (server: Code update 61): each new photo is uploaded as soon as it is attached, so Save only writes the
   * row. An older server (no uploadExpensePhoto) or a failed upload sends the picture with Save, as before. */
  var EX_UP_OFF = false;
  function exUp_(my, it) {
    if (EX_UP_OFF || !(window.google && google.script) || !TOKEN) return;
    it.up = 1;
    google.script.run
      .withSuccessHandler(function(r){
        it.up = 0;
        if (!(r && r.ok && r.id)) return;
        it.fid = r.id;
        if (exEdit !== my || my.items.indexOf(it) < 0) { if (!my.saved) exDrop_([r.id]); }      // removed or closed meanwhile
      })
      .withFailureHandler(function(e){ it.up = 0; if (/unknown|not (found|allowed)|is not a function/i.test(String((e && e.message) || e))) EX_UP_OFF = true; })
      .uploadExpensePhoto(TOKEN, it.data);
  }
  function exDrop_(ids) {
    if (!ids || !ids.length || !TOKEN || !(window.google && google.script)) return;
    google.script.run.withFailureHandler(function(){}).dropExpensePhotos(TOKEN, ids);
  }
  // shrink a chosen photo in the browser before it is sent (keeps uploads small and fast)
  function exShrink(file, cb) {
    var rd = new FileReader();
    rd.onerror = function(){ cb(''); };
    rd.onload = function(ev){
      var img = new Image();
      img.onload = function(){
        var sc = Math.min(1, 1100 / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = function(){ cb(''); };
      img.src = ev.target.result;
    };
    rd.readAsDataURL(file);
  }
  function addExFiles(fileList) {
    if (!exEdit) return;
    var files = Array.prototype.slice.call(fileList || []), room = EX_MAX - exEdit.items.length, my = exEdit;
    if (!files.length) return;
    if (files.length > room) {
      admMsg('exFormMsg', 'You can attach up to ' + EX_MAX + ' photos to one expense. ' + (room > 0 ? 'Only the first ' + room + ' were added.' : 'Remove a photo first.'), 'err');
      files = files.slice(0, Math.max(room, 0));
    } else { admMsg('exFormMsg', ''); }
    var done = 0, got = [];
    files.forEach(function(f, i){
      exShrink(f, function(data){
        got[i] = data;
        if (++done < files.length || exEdit !== my) return;
        var added = 0;
        got.forEach(function(d){ if (d) { var it = {old: false, data: d}; my.items.push(it); exUp_(my, it); added++; } });      // update 74: upload at once
        if (added < got.length) admMsg('exFormMsg', 'Some files could not be read as pictures and were skipped.', 'err');
        renderExPhotos();
      });
    });
  }
  function saveExpenseForm() {
    if (!exEdit) return;
    var my = exEdit;
    var d = {id: my.id, resort: $('ex_resort').value, description: $('ex_desc').value.trim(), datePaid: $('ex_date').value,
             amount: parseFloat($('ex_amt').value), paidTo: $('ex_to').value.trim(), type: exTypeVal(), keep: [], add: [], addIds: []};
    var msg = '';
    if (!d.resort) msg = 'Please choose the resort.';
    else if (!d.description) msg = 'Please enter the description or name of the expense, for example Electricity.';
    else if (!d.datePaid) msg = 'Please enter the date paid.';
    else if (!(d.amount > 0)) msg = 'Please enter the amount paid (more than 0).';
    else if (!d.paidTo) msg = 'Please enter who the payment was made to.';
    else if (!d.type) msg = 'Please choose the expense type: Product or Service.';
    if (msg) { admMsg('exFormMsg', msg, 'err'); return; }
    var btn = $('btnExSave'), waited = 0;
    admMsg('exFormMsg', '');
    var go = function(){
      if (exEdit !== my) return;
      if (my.items.some(function(it){ return it.up; }) && waited < 90000) {      // update 74: photos still uploading
        setBusy(btn, true, 'Uploading photos...'); waited += 250; setTimeout(go, 250); return;
      }
      my.items.forEach(function(it){ if (it.old) d.keep.push(it.id); else if (it.fid) d.addIds.push(it.fid); else d.add.push(it.data); });
      setBusy(btn, true, d.add.length ? 'Uploading...' : 'Saving...');
      send();
    };
    var send = function(){ RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { d.keep = []; d.add = []; d.addIds = []; admMsg('exFormMsg', r.message, 'err'); return; }
        my.saved = true; closeExpenseForm();
        var verb = d.id ? 'updated' : 'added';
        loadExpenses(function(){
          var saved = exFind(r.id);
          if (saved && !exMatches(saved)) exMsg('Expense ' + verb + ', but your filters hide it. Set the filters to "All" to see it.', 'ok');
          else exMsg('Expense ' + verb + '.', 'ok');
        });
      })
      .withFailureHandler(function(e){ setBusy(btn, false); d.keep = []; d.add = []; d.addIds = []; if (authFail(e)) return; admMsg('exFormMsg', 'Could not save: ' + e.message, 'err'); })
      .saveExpense(TOKEN, d); };
    go();
  }

  // ----- view photos / delete -----
  function openExPhotos(id) {
    var e = exFind(id);
    if (!e) return;
    $('exPhTitle').textContent = 'Photos: ' + e.description;
    $('exPhBody').innerHTML = '';                     // update 59: shown by the loader
    $('exPhBg').style.display = 'flex';
    RUN
      .withSuccessHandler(function(list){
        $('exPhBody').innerHTML = (list && list.length) ? list.map(function(p, i){
          return '<div class="ph-big">' + (p.data ? '<img src="' + p.data + '" alt="Photo ' + (i + 1) + '">' : '<div class="empty">This photo is no longer in Google Drive.</div>') +
                 (p.url ? '<div style="margin-top:4px"><a href="' + attr(p.url) + '" target="_blank" rel="noopener">Open photo ' + (i + 1) + ' in Google Drive</a></div>' : '') + '</div>';
        }).join('') : '<div class="empty">No photos attached.</div>';
      })
      .withFailureHandler(function(er){ if (authFail(er)) return; $('exPhBody').innerHTML = '<div class="empty">Could not load the photos: ' + esc(er.message) + '</div>'; })
      .getExpensePhotos(TOKEN, id);
  }
  function askDeleteExpense(id) {
    var e = exFind(id);
    if (!e) return;
    exPendingDel = e;
    $('exDelText').textContent = e.description + ', ' + peso(e.amount) + ', paid to ' + e.paidTo + ' on ' + fmtDate(e.datePaid) + ' (' + e.resort + ').';
    $('exDelMsg').textContent = ''; $('btnExDelGo').disabled = false;
    $('exDelBg').style.display = 'flex';
  }
  function doDeleteExpense() {
    if (!exPendingDel) return;
    var id = exPendingDel.id, btn = $('btnExDelGo');
    setBusy(btn, true, 'Deleting...'); $('exDelMsg').textContent = '';
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { $('exDelMsg').textContent = r.message; return; }
        $('exDelBg').style.display = 'none'; exPendingDel = null;
        loadExpenses(function(){ exMsg('Expense deleted.', 'ok'); });
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; $('exDelMsg').textContent = 'Could not delete: ' + e.message; })
      .deleteExpense(TOKEN, id);
  }

  /* ---------- PIN page ---------- */
  var TOKEN = '', resetToken = '', pinChecking = false, pinAttemptSeq = 0;
  function pinMsg(m, cls) { var e = $('pinMsg'); e.textContent = m || ''; e.className = cls || ''; }
  function onlyDigits(el) { el.value = el.value.replace(/\D/g, '').slice(0, 6); }
  function pinState(st) {
    ['enter','change','forgot','reset','admreset'].forEach(function(n){ $('pin_' + n).style.display = (n === st) ? '' : 'none'; });
    ['pinEnter','pinOld','pinNew1','pinNew2','pinAdmin','rstNew1','rstNew2','prCode','prPin1','prPin2'].forEach(function(id){ $(id).value = ''; });
    $('prStep2').style.display = 'none'; admMsg('prMsg', '');
    pinMsg('');
    var first = {enter:'pinEnter', change:'pinOld', forgot:'pinAdmin', reset:'rstNew1', admreset:'btnPrSend'}[st];
    setTimeout(function(){ try { if (!$(first).disabled) $(first).focus({preventScroll:true}); } catch (e) {} }, 50);
  }
  function setBusy(btn, on, label) { btn.disabled = on; if (on) { btn.setAttribute('data-l', btn.textContent); btn.textContent = label; } else if (btn.getAttribute('data-l')) { btn.textContent = btn.getAttribute('data-l'); } }
  function showPin(msg) {
    $('app').style.display = 'none'; $('menuScreen').style.display = 'none'; $('reportScreen').style.display = 'none'; $('expenseScreen').style.display = 'none'; $('adminScreen').style.display = 'none'; $('closedScreen').style.display = 'none'; $('pinScreen').style.display = 'flex';
    document.documentElement.classList.remove('has-nav'); curScreen_ = '';
    pinState('enter'); if (msg) pinMsg(msg, 'err');
    $('pinOffNote').hidden = !OFF.isOn();      // update 78
    $('bioScreen').hidden = true; pcShown_ = false;                       // update 59
    Bio.pinShow();                                                      // update 62
    loadPinCalendar();
    if (Install) Install.later();                                   // update 48
    if (!TM_.pin) { TM_.pin = true; TM_.dash = true; tmark_('@open:pin', tnow_()); }     // update 49 (a later Dashboard is an unlock)
  }
  function lockApp(msg, deferPin) { DLO.reset();
    if (editing && editing.closed && !editing.done && TOKEN) { editing.done = true; releaseReopen_(editing.invoiceNo); }
    clearSession_();                                  // signing out / session ended: forget it on this device too
    QK.end();      // update 93
    TOKEN = ''; ADMIN_TOKEN = '';
    ldFree_('boot'); ldFree_('auth'); ldFree_('pc');                       // update 59
    pinAttemptSeq++; pinChecking = false; saving = false; editing = null; savedInvoice = '';
    ['btnUnlock','btnAdmGo','btnAdmin'].forEach(function(id){setBusy($(id),false);});
    upcoming = []; marketers = []; fees = []; $('marketerList').innerHTML = '';
    ['btnDownload','btnSaveRecord','btnSaveGen','btnSaveOnly','btnBackEdit'].forEach(function(id){$(id).disabled=false;});
    $('subBg').style.display = 'none';
    $('admBg').style.display = $('resEdBg').style.display = $('prevBg').style.display = $('delResBg').style.display = $('resLimBg').style.display = $('cancelBg').style.display = 'none';
    FIELDS.forEach(function(f){ $(f).value = ''; });
    $('modalBg').style.display = $('confirmBg').style.display = $('editBg').style.display = $('calBg').style.display = $('leaveBg').style.display = $('qdBg').style.display = $('dayBg').style.display = 'none';
    $('exBg').style.display = $('exPhBg').style.display = $('exDelBg').style.display = $('delBkBg').style.display = 'none';
    $('clOtpBg').style.display = 'none'; CLOSED = []; $('clList').innerHTML = ''; $('clOtpCode').value = ''; $('clOtpTo').removeAttribute('data-inv');
    $('repContent').innerHTML = ''; $('menuMsg').textContent = '';
    EXPENSES = []; exEdit = null; pendingPermDelete = null; permCode = '';          // nothing from the expenses or delete screens stays in memory
    $('exList').innerHTML = ''; $('exSum').innerHTML = ''; $('ex_photos').innerHTML = ''; $('exPhBody').innerHTML = ''; $('delBkCode').textContent = '------'; $('delBkInput').value = '';
    resetDash(); qdSeq++;
    $('calGrid').innerHTML = ''; calModel = null; calY = 0;            // update 62
    $('qdResult').innerHTML = ''; $('qdDate').value = '';
    if (deferPin) {
      pcRequest++; pcLoading = false;
      ['app','menuScreen','reportScreen','expenseScreen','adminScreen','pinScreen'].forEach(function(id){$(id).style.display='none';});
      pinState('enter');
    } else showPin(msg);                                                // update 62: the PIN screen has the biometric button
  }
  function authFail(e) {
    if (e && String(e.message || e).indexOf('LICENSE_BLOCKED') > -1) { lockApp(''); bootLicense(false); return true; }
    if (e && String(e.message || e).indexOf('SESSION_EXPIRED') > -1) { lockApp('Your session expired. Please enter your PIN again.'); return true; }
    return false;
  }
  function unlock(token, bootstrap) {
    TOKEN = token;
    $('pinScreen').style.display = 'none';
    startApp(bootstrap);
    showScreen('menu');
    saveSession_();                                   // stay signed in on this device (see PHONE APP below)
  }
  function startApp(bootstrap) {
    CFG_READY = false;
    menuNote('');
    if (window.google && google.script) {
      sessionLoading = true;
      ldHold_('boot', 'Loading your settings...', 3);                    // update 59: full screen until the Dashboard is ready
      if (bootstrap) { applySessionBootstrap(bootstrap); return; }
      var token = TOKEN;
      // Update 46: the Dashboard shows at once with placeholder cards while the data loads in the background (no
      // full-screen loader); buttons that need the settings wait for them (needCfg). When reopening the app, the data
      // was already asked for together with the subscription check (EARLY_BOOT), so it is usually here already.
      OFF.slow('boot');      // update 78: no answer within 8 seconds asks about an offline booking
      var failed = function(e){ if (QK.on()) { QK.end(); CFG_READY = false; }      // update 93
        OFF.slowDone(); if (OFF.isNet(e)) setTimeout(function(){ OFF.down(e); }, 0); ldFree_('boot'); ldFree_('wiz'); NEW_SIGNUP = null; if (TOKEN !== token) return; sessionLoading = false; renderBanner(); if (!authFail(e)) menuNote('Could not load the app: ' + (e && e.message ? e.message : e), true); };
      var fetchNow = function(){
        google.script.run.withSuccessHandler(function(bundle){ if (TOKEN !== token) return; try { applySessionBootstrap(bundle); } catch (x) { failed(x); } })
          .withFailureHandler(failed).getSessionBootstrap(token, bootOpts_());
      };
      var early = EARLY_BOOT; EARLY_BOOT = null;
      if (early && early.token === token) {
        var take = function(){
          if (TOKEN !== token) return;
          if (early.ok) { try { applySessionBootstrap(early.val); } catch (x) { failed(x); } return; }
          var msg = String((early.err && early.err.message) || early.err || '');
          if (/SESSION_EXPIRED|LICENSE_BLOCKED/.test(msg)) failed(early.err); else fetchNow();      // a network hiccup: ask once more
        };
        if (early.done) take(); else { early.wait = take; QK.start(early, token); }      // update 93: the copy on this phone meanwhile
        return;
      }
      fetchNow();
    } else {      // opened outside Google (local preview only): a single sample resort, no data
      applyConfig({settings: CFG.settings, defaultResort: 'My Resort', resorts: [{name:'My Resort', active:true, style:'Modern', headerName:'My Resort', title:'RESERVATION CONFIRMATION',
        contactPerson:'', phone:'', address:'', web:'', c1:'#0b93a6', c2:'#7ad45c', terms:'Full payment must be settled upon arrival.', notes:'', deposit:'', exclHeading:'OPTIONAL ADD-ONS', thanks:'THANK YOU', termsHeading:'Terms and Conditions',
        sigLeft:'', sigRight:'', labels:{invoiceNo:'Invoice No.', bookingFee:'Booking Fee', downPayment:'Down Payment', pax:'# of Pax', marketer:'Agent', checkIn:'Check-In', checkOut:'Check-Out'}, logo:'', bg:''}]});
      menuNote('');
    }
  }
  function doUnlock() {
    clearTimeout(pinAutoTimers.pinEnter);
    if (TOKEN || pinChecking || $('btnUnlock').disabled || $('pinScreen').style.display === 'none' || $('pin_enter').style.display === 'none') return;
    var pin = $('pinEnter').value;
    if (!/^\d{6}$/.test(pin)) { pinMsg('Enter your 6-digit PIN.', 'err'); return; }
    if (OFF.pinMode()) { OFF.pinUnlock(pin); return; }      // update 78: offline, the PIN is checked on this phone
    OFF.notePin(pin); OFF.slow('pin');
    pinChecking = true; syncPinEntry(); TM_.unlockAt = tnow_();
    var attempt = ++pinAttemptSeq, key = LKEY;
    setBusy($('btnUnlock'), true, 'Checking...');
    ldHold_('auth', 'Signing in...', 2);                                  // update 59
    RUN
      .withSuccessHandler(function(res){
        ldFree_('auth'); OFF.slowDone(); OFF.notePin('');
        if (attempt !== pinAttemptSeq || key !== LKEY) return;
        setBusy($('btnUnlock'), false);
        pinChecking = false; syncPinEntry();
        if (res.ok) OFF.pinSet(pin);      // update 78: the PIN check value for an offline sign-in
        if (res.ok) { Bio.fromPin(); unlock(res.token, res.bootstrap); }
        else { pinMsg(res.message, 'err'); $('pinEnter').value = ''; $('pinEnter').focus(); }
      })
      .withFailureHandler(function(e){ ldFree_('auth'); OFF.slowDone(); if (attempt !== pinAttemptSeq || key !== LKEY) return; setBusy($('btnUnlock'), false); pinChecking = false; syncPinEntry(); pinMsg('Could not check the PIN: ' + e.message, 'err'); if (!OFF.isNet(e)) OFF.notePin(''); })
      .verifyPin(pin, LKEY, true, bootOpts_());
  }
  function doChange() {
    var o = $('pinOld').value, n1 = $('pinNew1').value, n2 = $('pinNew2').value;
    if (o.length !== 6) { pinMsg('Enter your old 6-digit PIN.', 'err'); return; }
    if (n1.length !== 6) { pinMsg('The new PIN must be exactly 6 digits.', 'err'); return; }
    if (n1 !== n2) { pinMsg('The new PIN and the confirmation do not match.', 'err'); return; }
    if (n1 === o) { pinMsg('The new PIN must be different from the old PIN.', 'err'); return; }
    setBusy($('btnChange'), true, 'Saving...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnChange'), false);
        if (res.ok) { OFF.pinSet(n1); pinState('enter'); pinMsg('PIN changed. Use your new PIN from now on.', 'ok'); }
        else { pinMsg(res.message, 'err'); }
      })
      .withFailureHandler(function(e){ setBusy($('btnChange'), false); pinMsg('Could not change the PIN: ' + e.message, 'err'); })
      .changePin(o, n1, LKEY);
  }
  function doAdmin() {
    clearTimeout(pinAutoTimers.pinAdmin);
    if ($('btnAdmin').disabled || $('pin_forgot').style.display === 'none') return;
    var pw = $('pinAdmin').value;
    if (!pw.trim()) { pinMsg('Enter the Admin PIN.', 'err'); return; }
    setBusy($('btnAdmin'), true, 'Checking...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnAdmin'), false);
        if (res.ok) { resetToken = res.resetToken; pinState('reset'); }
        else { pinMsg(res.message, 'err'); $('pinAdmin').value = ''; }
      })
      .withFailureHandler(function(e){ setBusy($('btnAdmin'), false); pinMsg('Could not check the Admin PIN: ' + e.message, 'err'); })
      .verifyAdmin(pw, LKEY);
  }
  function doReset() {
    var n1 = $('rstNew1').value, n2 = $('rstNew2').value;
    if (n1.length !== 6) { pinMsg('The new PIN must be exactly 6 digits.', 'err'); return; }
    if (n1 !== n2) { pinMsg('The new PIN and the confirmation do not match.', 'err'); return; }
    setBusy($('btnReset'), true, 'Saving...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnReset'), false);
        if (res.ok) { resetToken = ''; OFF.pinForget(); pinState('enter'); pinMsg('New PIN saved. Enter it to continue.', 'ok'); }
        else if (res.expired) { pinState('forgot'); pinMsg(res.message, 'err'); }
        else { pinMsg(res.message, 'err'); }
      })
      .withFailureHandler(function(e){ setBusy($('btnReset'), false); pinMsg('Could not save the PIN: ' + e.message, 'err'); })
      .resetPin(resetToken, n1, LKEY);
  }
  function onEnter(id, fn) { $(id).addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }
  var pinAutoTimers = {};
  function autoVerifyPin(id, action) {
    $(id).addEventListener('input', function(e){
      clearTimeout(pinAutoTimers[id]);
      var input = this, value = input.value;
      if (!e.isComposing && /^\d{6}$/.test(value)) pinAutoTimers[id] = setTimeout(function(){ if (input.value === value && !input.disabled && input.getClientRects().length) action(); }, 140);
    });
  }

  ['pinEnter','pinOld','pinNew1','pinNew2','rstNew1','rstNew2'].forEach(function(id){ $(id).addEventListener('input', function(){ onlyDigits(this); }); });
  autoVerifyPin('pinEnter', doUnlock);
  autoVerifyPin('admPw', doAdminUnlock);
  autoVerifyPin('pinAdmin', doAdmin);
  $('btnUnlock').addEventListener('click', doUnlock);
  $('btnChange').addEventListener('click', doChange);
  $('btnAdmin').addEventListener('click', doAdmin);
  $('btnReset').addEventListener('click', doReset);
  $('lnkChange').addEventListener('click', function(){ pinState('change'); });
  $('lnkForgot').addEventListener('click', function(){ pinState('forgot'); });
  $('lnkPrAdm').addEventListener('click', function(){ pinState('admreset'); });
  $('lnkPrBack').addEventListener('click', function(){ pinState('forgot'); });
  $('btnPrSend').addEventListener('click', function(){ sendAdminCode($('btnPrSend'), 'prMsg', 'prStep2'); });
  $('btnPrApply').addEventListener('click', function(){
    applyAdminCode($('btnPrApply'), 'prMsg', 'prCode', 'prPin1', 'prPin2', function(){
      pinState('forgot'); pinMsg('Admin PIN changed. Enter the new Admin PIN to create a new booking PIN.', 'ok');
    });
  });
  ['prCode', 'prPin1', 'prPin2'].forEach(function(id){ $(id).addEventListener('input', function(){ this.value = this.value.replace(/\D/g, '').slice(0, 6); }); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-back]'), function(a){ a.addEventListener('click', function(){ resetToken = ''; pinState('enter'); }); });
  onEnter('pinEnter', doUnlock); onEnter('pinOld', function(){ $('pinNew1').focus(); }); onEnter('pinNew1', function(){ $('pinNew2').focus(); });
  onEnter('pinNew2', doChange); onEnter('pinAdmin', doAdmin); onEnter('rstNew1', function(){ $('rstNew2').focus(); }); onEnter('rstNew2', doReset);
  $('btnLock').addEventListener('click', function(){ lockApp(); });
  $('btnMenuLock').addEventListener('click', function(){ lockApp(); });
  $('btnMenu').addEventListener('click', leaveForm);
  $('btnBackMenu').addEventListener('click', leaveForm);
  $('btnStay').addEventListener('click', function(){ navPending = null; $('leaveBg').style.display = 'none'; });
  $('btnLeave').addEventListener('click', function(){
    var t = navPending; navPending = null;
    $('leaveBg').style.display = 'none'; goMenu();
    if (t && t !== 'menu') navGo(t);                 // the tab that was tapped on the form
  });
  $('appNav').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-go]') : null;
    if (b) navGo(b.getAttribute('data-go'));
  });
  $('modalBg').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-upgo]') : null; if (!b) return;
    $('modalBg').style.display = 'none'; navGo(b.getAttribute('data-upgo'));
  });
  $('btnRepExp').addEventListener('click', function(){ navGo('exp'); });
  $('btnExRep').addEventListener('click', function(){ navGo('rep'); });
  function needCfg() { if (CFG_READY) return false; menuNote('Still loading your settings. Please try again in a moment.'); return true; }
  $('mnNew').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openForm(); });
  $('mnCal').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openCalendar(); });
  $('mnUp').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openUpcoming(); });
  $('mnClosed').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openClosed(); });
  $('btnClBack').addEventListener('click', function(){ showScreen('menu'); });
  $('clSearch').addEventListener('input', deb_(renderClosed, 150));      // update 93
  $('clList').addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-inv]'); if (t && CLOSED.some(function(b){ return b.invoiceNo === t.getAttribute('data-inv') && lockStop_(b.resort); })) return; if (t) startClosedEdit(t.getAttribute('data-inv')); });
  $('btnClOtpX').addEventListener('click', closedOtpBack); $('btnClOtpBack').addEventListener('click', closedOtpBack);
  $('btnClOtpResend').addEventListener('click', function(){ sendClosedCode(true); });
  $('btnClOtpGo').addEventListener('click', closedVerify);
  $('clOtpCode').addEventListener('input', function(){ this.value = this.value.replace(/\D/g, '').slice(0, 6); $('clOtpMsg').textContent = ''; });
  $('clOtpCode').addEventListener('keydown', function(e){ if (e.key === 'Enter') closedVerify(); });
  $('mnRep').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openReport(); });
  $('mnAdmin').addEventListener('click', function(){ menuNote(''); openAdmin(); });
  $('btnAdmBack').addEventListener('click', function(){ showScreen('menu'); });
  $('btnAdmLock').addEventListener('click', function(){ ADMIN_TOKEN = ''; showScreen('menu'); menuNote('Admin access closed.'); });
  $('btnAdmCancel').addEventListener('click', function(){ $('admBg').style.display = 'none'; });
  $('btnAdmGo').addEventListener('click', doAdminUnlock);
  $('admPw').addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); doAdminUnlock(); } });
  $('lnkAdmForgot').addEventListener('click', function(){ admView('forgot'); $('fgStep2').style.display = 'none'; admMsg('fgMsg', ''); });
  $('lnkFgBack').addEventListener('click', function(){ admView('enter'); });
  $('btnFgSend').addEventListener('click', function(){ sendAdminCode($('btnFgSend'), 'fgMsg', 'fgStep2'); });
  $('btnFgApply').addEventListener('click', function(){
    applyAdminCode($('btnFgApply'), 'fgMsg', 'fgCode', 'fgPin1', 'fgPin2', function(){
      admView('enter'); admMsg('admPwMsg', 'Admin PIN changed. Enter the new Admin PIN to continue.', 'ok');
      ['fgCode', 'fgPin1', 'fgPin2'].forEach(function(i){ $(i).value = ''; });
    });
  });
  $('btnSecSend').addEventListener('click', function(){ sendAdminCode($('btnSecSend'), 'secMsg', 'secStep2'); });
  $('btnSecApply').addEventListener('click', function(){
    applyAdminCode($('btnSecApply'), 'secMsg', 'secCode', 'secPin1', 'secPin2', function(){
      ['secCode', 'secPin1', 'secPin2'].forEach(function(i){ $(i).value = ''; });
      $('secStep2').style.display = 'none'; if (admData) admData.adminIsDefault = false; renderSec();
      admMsg('secMsg', 'The Admin PIN was changed. Use the new one next time.', 'ok');
    });
  });
  $('btnAdmSetupSave').addEventListener('click', function(){ doAdminSetup('new'); });
  $('btnAdmUseAccount').addEventListener('click', function(){ doAdminSetup('account'); });
  $('btnAdmSetupCancel').addEventListener('click', function(){ $('admBg').style.display = 'none'; });
  $('admNew2').addEventListener('keydown', function(e){ if (e.key === 'Enter') doAdminSetup('new'); });
  ['secCode', 'secPin1', 'secPin2', 'fgCode', 'fgPin1', 'fgPin2', 'admNew1', 'admNew2'].forEach(function(id){ $(id).addEventListener('input', function(){ this.value = this.value.replace(/\D/g, '').slice(0, 6); }); });
  $('admTabs').addEventListener('click', function(e){ var t = e.target.getAttribute && e.target.getAttribute('data-tab'); if (t) showAdminTab(t); });
  $('holYear').addEventListener('change', function(){ renderHol(false); });
  $('btnHolLoad').addEventListener('click', loadHolYear);
  $('btnSaveHol').addEventListener('click', saveHol);
  $('btnAddHol').addEventListener('click', function(){
    var y = Number($('holYear').value) || new Date().getFullYear();
    holEd.push({d:'', n:'', t:'O', on:true, y:y}); renderHol(false); holEdited_();
    var rows = $('admHol').querySelectorAll('.adm-row'), last = rows[rows.length - 1];
    if (last) { var di = last.querySelector('[data-f="d"]'); di.min = y + '-01-01'; di.max = y + '-12-31'; di.focus(); }
  });
  $('admHol').addEventListener('input', function(e){
    var f = e.target.getAttribute && e.target.getAttribute('data-f'), row = e.target.closest && e.target.closest('.adm-row'); if (!f || !row) return;
    var h = holEd[Number(row.getAttribute('data-i'))]; if (!h) return;
    if (f === 'on') { h.on = e.target.checked; row.classList.toggle('off', !h.on); } else h[f] = e.target.value;
    holEdited_();
  });
  $('admHol').addEventListener('change', function(e){
    var f = e.target.getAttribute && e.target.getAttribute('data-f'), row = e.target.closest && e.target.closest('.adm-row'); if (!f || !row) return;
    var h = holEd[Number(row.getAttribute('data-i'))]; if (!h) return;
    if (f === 'on') h.on = e.target.checked; else h[f] = e.target.value;
    holEdited_();
  });
  $('admHol').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-hrm]'); if (!b) return;
    holEd.splice(Number(b.getAttribute('data-hrm')), 1); renderHol(false); holEdited_();
  });
  $('admResort').addEventListener('change', function(){
    if (admDirty.times || admDirty.fees) {
      $('admResort').value = admLastResort;
      admMsg(admDirty.fees ? 'admFeesMsg' : 'admTimesMsg', 'Please save your changes before switching to another resort.', 'err'); return;
    }
    admLastResort = $('admResort').value; admMsg('admTimesMsg', ''); admMsg('admFeesMsg', ''); renderTimesAndFees();
  });
  $('admTimes').addEventListener('input', function(){ markDirty('times'); ttNames_(); ttHints_(); });
  $('admTimes').addEventListener('change', function(){ markDirty('times'); ttNames_(); });
  ['admFees', 'admAmen'].forEach(function(id){
    $(id).addEventListener('input', function(){ markDirty('fees'); });
    $(id).addEventListener('change', function(e){
      markDirty('fees');
      if (e.target && e.target.getAttribute('data-f') === 'active') e.target.closest('.adm-row').classList.toggle('off', !e.target.checked);
    });
    $(id).addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.rm') : null;
      if (b) { b.closest('.adm-row').remove(); markDirty('fees'); emptyNote_(id); }
    });
  });
  $('btnAddFee').addEventListener('click', function(){ var r = addFeeRow(null, false); markDirty('fees'); r.querySelector('[data-f=name]').focus(); });
  $('btnAddAmen').addEventListener('click', function(){ var r = addFeeRow(null, true); markDirty('fees'); r.querySelector('[data-f=name]').focus(); });
  $('btnSaveAmen').addEventListener('click', function(){ saveFees('amen'); });
  $('btnSaveTimes').addEventListener('click', saveTimes);
  $('btnSaveFees').addEventListener('click', function(){ saveFees('fees'); });
  $('bz_logo').addEventListener('change', function(){
    var file = this.files[0]; this.value = '';
    if (file) readPicture(file, 'logo', updateBusinessLogo, 'bizMsg');
  });
  $('bz_removeLogo').addEventListener('click', function(){ updateBusinessLogo(''); });
  $('btnSaveBiz').addEventListener('click', saveBiz);
  $('bz_prefix').addEventListener('input', bizExample);
  $('bz_boxFs').addEventListener('change', function(){ boxFsToggle(); if ($('bz_boxFs').value === 'c' && !$('bz_boxFsPx').value) { $('bz_boxFsPx').value = 14; $('bz_boxFsPx').focus(); } });
  // The plan includes a number of resorts; more need the provider's approval and add a monthly fee to the subscription.
  function resortsLeft(rs) { return !rs || rs.unlimited || !rs.limit || CFG.resorts.length < rs.limit; }
  function showResLimit(rs) {
    var asked = !!rs.requested;
    $('resLimText').textContent = 'Your plan includes ' + rs.limit + ' resort' + (rs.limit === 1 ? '' : 's') + (rs.extra ? ' (' + rs.included + ' + ' + rs.extra + ' extra)' : '') +
      ' and you have ' + CFG.resorts.length + '. An extra resort needs your provider\'s approval.';
    $('resLimFee').textContent = rs.feeText ? 'Cost: ' + rs.feeText + ', added to your subscription total for every month of your plan once it is approved.' : '';
    admMsg('resLimMsg', asked ? 'Your request was sent and is waiting for approval. You can add the resort as soon as it is approved.' : '', asked ? 'ok' : '');
    $('btnResLimGo').style.display = asked ? 'none' : ''; setBusy($('btnResLimGo'), false);
    $('resLimBg').style.display = 'flex';
  }
  function addResortClicked() {
    var rs = LIC && LIC.resorts;
    if (resortsLeft(rs)) { openResortEditor(null); return; }
    // at the limit: ask the server for the latest allowance (it may have been approved a moment ago)
    setBusy($('btnAddResort'), true, 'Checking...');
    RUN
      .withSuccessHandler(function(r){
        setBusy($('btnAddResort'), false);
        if (!r.ok) { admMsg('resMsg', r.message, 'err'); return; }
        if (LIC) LIC.resorts = r.resorts;
        if (r.allowed) { openResortEditor(null); return; }
        showResLimit(r.resorts);
      })
      .withFailureHandler(function(e){ setBusy($('btnAddResort'), false); if (admFail(e)) return; admMsg('resMsg', 'Could not check your plan: ' + e.message, 'err'); })
      .getResortAllowance(TOKEN, ADMIN_TOKEN);
  }
  $('btnAddResort').addEventListener('click', addResortClicked);
  $('btnResLimNo').addEventListener('click', function(){ $('resLimBg').style.display = 'none'; });
  $('btnResLimGo').addEventListener('click', function(){
    var btn = this; setBusy(btn, true, 'Sending...'); admMsg('resLimMsg', '');
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg('resLimMsg', r.message, 'err'); return; }
        if (LIC) { LIC.resorts = r.resorts; renderSub(LIC); }
        if (r.allowed) { $('resLimBg').style.display = 'none'; openResortEditor(null); return; }
        showResLimit(r.resorts);
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (admFail(e)) return; admMsg('resLimMsg', 'Could not send the request: ' + e.message, 'err'); })
      .requestExtraResort(TOKEN, ADMIN_TOKEN);
  });
  $('resList').addEventListener('change', function(e){      // update 87: Automatic settlement switch
    var t = e.target; if (!t || !t.hasAttribute || !t.hasAttribute('data-as')) return;
    var name = t.getAttribute('data-as'), on = t.checked;
    function back(m) { t.disabled = false; t.checked = !on; t.setAttribute('aria-checked', String(!on)); notify(m || 'Could not save the automatic settlement setting.', 'err'); }
    t.disabled = true;
    google.script.run.withSuccessHandler(function(res){
      if (!res || !res.ok) { back(res && res.message); return; }
      CFG.resorts.forEach(function(x){ if (x.name === name) x.autoSettle = on; });
      if (typeof RESORTS === 'object' && RESORTS[name]) RESORTS[name].autoSettle = on;
      renderResortList(); notify('Automatic settlement turned ' + (on ? 'on' : 'off') + ' for ' + name + '.', 'ok');
    }).withFailureHandler(function(err){ back(err && err.message === 'ADMIN_EXPIRED' ? 'Your Admin session ended. Open Admin Settings again.' : (err && err.message)); }).saveAutoSettle(TOKEN, ADMIN_TOKEN, name, on);
  });
  $('resList').addEventListener('click', function(e){
    var ed = e.target.getAttribute && e.target.getAttribute('data-edit'), del = e.target.getAttribute && e.target.getAttribute('data-del');
    if (ed) openResortEditor(ed);
    if (del) { $('delResText').textContent = 'Delete the resort "' + del + '"?'; $('delResMsg').textContent = ''; $('btnDelResGo').setAttribute('data-name', del); $('btnDelResGo').disabled = false; $('delResBg').style.display = 'flex'; }
  });
  $('btnDelResNo').addEventListener('click', function(){ $('delResBg').style.display = 'none'; });
  $('btnDelResGo').addEventListener('click', function(){
    var name = this.getAttribute('data-name'); setBusy(this, true, 'Deleting...');
    var btn = this;
    RUN
      .withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { $('delResMsg').textContent = r.message; return; }
        $('delResBg').style.display = 'none'; loadAdmin(); admMsg('resMsg', 'Deleted "' + name + '".', 'ok');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (admFail(e)) return; $('delResMsg').textContent = 'Could not delete: ' + e.message; })
      .deleteResort(TOKEN, ADMIN_TOKEN, name);
  });
  $('btnResEdClose').addEventListener('click', function(){ $('resEdBg').style.display = 'none'; });
  $('btnResCancel').addEventListener('click', function(){ $('resEdBg').style.display = 'none'; });
  $('btnResSave').addEventListener('click', saveResortEditor);
  $('re_pubName').addEventListener('input', pubCheck_);      // update 65: public page
  $('re_pubOn').addEventListener('change', function () { if (this.checked && !$('re_pubName').value.trim()) { $('re_pubName').value = pubSlug_($('re_name').value).replace(/-+$/, ''); } if (this.checked) pubCheck_(); });
  $('re_pubCopy').addEventListener('click', pubCopy_);
  $('re_pubQr').addEventListener('click', pubQr_);
  $('re_pubOpen').addEventListener('click', function () { var p = pubNeedSaved_(); if (p) window.open(pubUrl_(p), '_blank', 'noopener'); });
  $('btnPubQrX').addEventListener('click', function () { $('pubQrBg').style.display = 'none'; });
  $('btnPubQrDl').addEventListener('click', function () { qrSave_(PUB.saved); });
  function qrSave_(p) {      // update 97
    DLO.run('QR code', function () { return canvasBlob_($('pubQrCanvas'), 'image/png').then(function (b) { return DL.save(b, p + '-qr-code.png'); }); }, function () { qrSave_(p); })
      .then(function (s) { dlDone_(s, 'QR code downloaded.'); }, function () {});
  }
  $('btnResPreview').addEventListener('click', showPreview);
  $('btnPrevDl').addEventListener('click', downloadPreview_);
  $('re_tableLayout').addEventListener('click', function(e){
    var btn = e.target.closest('[data-layout-move]'); if (!btn || btn.disabled) return;
    moveTableLayoutField(btn.getAttribute('data-layout-for'), Number(btn.getAttribute('data-layout-move')));
  });
  $('re_tableLayout').addEventListener('change', function(e){
    var sel = e.target.closest('[data-layout-select]'); if (!sel) return;
    var key = sel.getAttribute('data-layout-select');
    resEd.layout[tableStyleKey($('re_style').value)].forEach(function(item){ if (item.key === key && TABLE_LAYOUTS.indexOf(sel.value) >= 0) item.layout = sel.value; });
  });
  $('re_layoutReset').addEventListener('click', resetTableLayoutEditor);
  ['re_tb', 're_nb'].forEach(function(id){ $(id + 'On').addEventListener('change', function(){ $(id + 'Style').disabled = !this.checked; }); });
  $('re_style').addEventListener('change', function(){ rcHint_(); renderTableLayoutEditor(); });
  $('prevTpl').addEventListener('change', function(){      // update 60: quick switch in the receipt preview pop-up
    $('re_style').value = this.value; $('re_style').dispatchEvent(new Event('change')); showPreview();
  });
  ['re_customFields', 're_visibleFields'].forEach(function(id){ $(id).addEventListener('change', function(){ renderTableLayoutEditor(); }); });
  ['re_customFields', 're_lFee', 're_lDp', 're_lPax', 're_lAgent', 're_lIn', 're_lOut'].forEach(function(id){
    var timer; $(id).addEventListener('input', function(){ clearTimeout(timer); timer = setTimeout(function(){ renderTableLayoutEditor(); }, 250); });
  });
  $('btnPrevClose').addEventListener('click', function(){ $('prevBg').style.display = 'none'; });
  [['re_logoFile', 'logo'], ['re_bgFile', 'bg']].forEach(function(p){
    $(p[0]).addEventListener('change', function(){
      var f = this.files[0]; if (!f) return;
      this.value = '';      // update 91: crop first; the same file can be picked again after Cancel
      cropPicture(f, p[1], function(data){ resEd[p[1]].pending = data; resEd[p[1]].remove = false; setImgPrev(p[1]); }, 'resEdMsg', ($('re_name').value || '').trim());
    });
  });
  $('re_logoRm').addEventListener('click', function(){ resEd.logo.pending = null; resEd.logo.remove = true; $('re_logoFile').value = ''; setImgPrev('logo'); });
  $('re_bgRm').addEventListener('click', function(){ resEd.bg.pending = null; resEd.bg.remove = true; $('re_bgFile').value = ''; setImgPrev('bg'); });
  $('mnQuick').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openQuick(); });
  $('btnQdClose').addEventListener('click', function(){ $('qdBg').style.display = 'none'; });
  $('qdBg').addEventListener('click', function(e){ if (e.target === this) this.style.display = 'none'; });
  $('qdGo').addEventListener('click', runQuick);
  ['qdResort', 'qdDate'].forEach(function(id){ $(id).addEventListener('change', runQuick); });
  // ----- in-house guests banner, notification bell -----
  $('btnBell').addEventListener('click', openAlerts);
  /* dark mode button (update 44): sun/moon beside the bell, remembered on this device (DarkMode in <head>) */
  function themeBtnSync_() {
    var d = DarkMode.on(), b = $('btnTheme');
    b.setAttribute('aria-pressed', d ? 'true' : 'false');
    b.title = d ? 'Switch to light mode' : 'Switch to dark mode'; b.setAttribute('aria-label', b.title);
  }
  $('btnTheme').addEventListener('click', function(){ DarkMode.toggle(); themeBtnSync_(); });
  themeBtnSync_();
  $('btnAlClose').addEventListener('click', function(){ $('alBg').style.display = 'none'; });
  $('btnMarkAllPaid').addEventListener('click', askSettleAll);
  $('alBg').addEventListener('click', function(e){ if (e.target === this) this.style.display = 'none'; });
  $('guestBanner').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-settle]') : null;
    if (b) askSettle(b.getAttribute('data-settle'));
    var s = e.target.closest ? e.target.closest('[data-send]') : null;
    if (s) sendReceipt(s.getAttribute('data-send'), s);
  });
  $('alList').addEventListener('click', function(e){
    var btn = e.target.closest ? e.target.closest('button') : null; if (!btn) return;
    var card = btn.closest('.bk');
    if (btn.hasAttribute('data-settle')) askSettle(btn.getAttribute('data-settle'));
    else if (btn.hasAttribute('data-xtoggle') && card) {
      var f = card.querySelector('.xform'), on = !f.classList.contains('on');
      Array.prototype.forEach.call($('alList').querySelectorAll('.xform'), function(x){ x.classList.remove('on'); });
      f.classList.toggle('on', on); alOpenInv = on ? card.getAttribute('data-inv') : '';
      if (on) card.querySelector('[data-xd]').focus();
    }
    else if (btn.hasAttribute('data-xadd') && card) addExtra(card);
  });
  $('btnStlNo').addEventListener('click', function(){ $('stlBg').style.display = 'none'; pendingSettle = null; });
  $('btnStlGo').addEventListener('click', doSettle);
  setInterval(tickDash, 120000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) tickDash(); });
  $('btnRepBack').addEventListener('click', function(){ showScreen('menu'); });
  $('btnRepDl').addEventListener('click', downloadReportPdf);
  $('btnRepRange').addEventListener('click', loadReport);
  ['repFrom','repTo'].forEach(function(id){$(id).addEventListener('change',function(){repReq++;repData=null;repLoadedFilters=null;$('btnRepDl').disabled=true;$('repMsg').textContent='Apply dates to update the report.';});});
  ['repResort','repYear','repMonth','repBasis'].forEach(function(id){ $(id).addEventListener('change', loadReport); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name=repMode]'), function(r){ r.addEventListener('change', loadReport); });

  // ----- resort expenses -----
  $('mnExp').addEventListener('click', function(){ if (needCfg()) return; menuNote(''); openExpenses(); });
  $('btnExBack').addEventListener('click', function(){ showScreen('menu'); });
  $('btnExAdd').addEventListener('click', function(){ openExpenseForm(''); });
  ['exfResort', 'exfYear', 'exfMonth', 'exfType'].forEach(function(id){ $(id).addEventListener('change', renderExpenses); });
  $('exfSearch').addEventListener('input', deb_(renderExpenses, 150));      // update 93
  $('exList').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.hasAttribute('data-ex-edit')) openExpenseForm(b.getAttribute('data-ex-edit'));
    else if (b.hasAttribute('data-ex-del')) askDeleteExpense(b.getAttribute('data-ex-del'));
    else if (b.hasAttribute('data-ex-photos')) openExPhotos(b.getAttribute('data-ex-photos'));
  });
  $('btnExClose').addEventListener('click', closeExpenseForm);
  $('btnExCancel').addEventListener('click', closeExpenseForm);
  $('btnExSave').addEventListener('click', saveExpenseForm);
  $('ex_files').addEventListener('change', function(){ var fl = Array.prototype.slice.call(this.files || []); this.value = ''; addExFiles(fl); });
  $('ex_photos').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-rm]') : null;
    if (!b || !exEdit) return;
    var gone = exEdit.items.splice(parseInt(b.getAttribute('data-rm'), 10), 1)[0];
    if (gone && gone.fid) (exEdit.dropped = exEdit.dropped || []).push(gone.fid);      // update 74: binned when the form closes
    admMsg('exFormMsg', ''); renderExPhotos();
  });
  $('btnExPhClose').addEventListener('click', function(){ $('exPhBg').style.display = 'none'; $('exPhBody').innerHTML = ''; });
  $('exPhBg').addEventListener('click', function(e){ if (e.target === this) { this.style.display = 'none'; $('exPhBody').innerHTML = ''; } });
  $('btnExDelNo').addEventListener('click', function(){ $('exDelBg').style.display = 'none'; exPendingDel = null; });
  $('btnExDelGo').addEventListener('click', doDeleteExpense);
  // ----- permanent delete of a booking -----
  $('btnDelBkNo').addEventListener('click', closePermDelete);
  $('btnDelBkGo').addEventListener('click', doPermDelete);
  $('delBkInput').addEventListener('input', function(){ onlyDigits(this); $('delBkMsg').textContent = ''; permDeleteReady(); });
  onEnter('delBkInput', function(){ if (!$('btnDelBkGo').disabled) doPermDelete(); });
  // ----- resort ownership, report view -----
  Array.prototype.forEach.call(document.querySelectorAll('input[name=reOwn]'), function(r){ r.addEventListener('change', showRentBox); });
  $('repView').addEventListener('change', function(){ syncRepView(); if (repData && repLoadedFilters) {repLoadedFilters.view=$('repView').value;renderReport(repData,repLoadedFilters);} });

  /* =====================================================================
   * SUBSCRIPTION + GOOGLE SIGN-IN
   * The page asks the server where the subscription stands before it shows the PIN page.
   * Blocked (not signed in, wrong account, no key, expired, access off): the gate screen stays up.
   * No key yet: enter one, or start the one-time 7-day demo (the admin system adds this business by itself).
   * Allowed: the PIN page opens, and the days remaining, prices and renewal details show on the menu.
   * The page also locks by itself at the exact moment the subscription ends.
   * ===================================================================== */
  // Hosted app: this browser remembers the client's license key and sends it with every request before the PIN.
  var LKEY = '';
  try { LKEY = (window.localStorage && localStorage.getItem('bk_license_key')) || ''; } catch (e) { LKEY = ''; }
  function setKey(k) {
    LKEY = String(k || '');
    try { if (LKEY) localStorage.setItem('bk_license_key', LKEY); else localStorage.removeItem('bk_license_key'); } catch (e) {}
    if (typeof OFF !== 'undefined') OFF.load();      // update 78
  }
  var PROVIDER = false;      // true when the provider opened this client's dashboard from the License Admin (no PIN)
  /* Update 52: a device that signs in for the first time uses the provider's defaults once (License Admin >
   * System & Holidays > Defaults for new devices): Modern or Classic, and where pictures and PDFs are saved.
   * A device that already had a license key when this update arrived, or where either setting was chosen, is left alone. */
  var DEV_NEW = false;
  try {
    DEV_NEW = !LKEY && !localStorage.getItem('rd_dev_def') && !localStorage.getItem('rd_ui') && !localStorage.getItem('rd_dl_mode');
    if (!DEV_NEW) localStorage.setItem('rd_dev_def', '1');
  } catch (e) { DEV_NEW = false; }
  function devDefaults_(l) {
    if (!DEV_NEW || PROVIDER || !l || !l.allowed || !l.deviceDefaults) return;
    var d = l.deviceDefaults;
    DEV_NEW = false;
    try { localStorage.setItem('rd_dev_def', '1'); } catch (e) {}
    if (d.dl === 'browser') { try { if (!localStorage.getItem('rd_dl_mode')) localStorage.setItem('rd_dl_mode', 'browser'); } catch (e) {} }
    if (d.ui === 'classic' && UiTheme.mode() !== 'classic') uiSwitch('classic');
  }
  var LIC = null, licMode = '', licTimer = null, licReq = 0;      // licReq: answers to older license checks are ignored after switching keys      // licMode: '' | 'key' (typing a different key) | 'reg' (demo sign-up form) | 'new' (replace a lost sheet)
  var LIC_MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function licDate(s) { var p = String(s || '').split('-'); return p.length === 3 ? LIC_MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] : ''; }
  function licDays(l) {
    if (l.lifetime) return 'Lifetime';
    if (l.daysLeft === null || l.daysLeft === undefined) return '';
    return l.daysLeft <= 0 ? 'Ends today' : l.daysLeft + ' day' + (l.daysLeft === 1 ? '' : 's') + ' left';
  }
  function licMsg(m) { $('licMsg').textContent = m || ''; }
  // the price list and how to reach the provider, both set in the admin system
  function renewHtml(r, pricing, l) {
    var h = '', plans = pricing && pricing.plans ? pricing.plans : [];
    r = r || {}; l = l || LIC || {};
    // the payment flow: QR code + receipt upload (hosted app only; the browser knows the license key)
    if (LKEY && l.hosted !== false && !PROVIDER) {
      if (l.pendingReceipt) h += '<div class="pay-ok">Your payment receipt from ' + esc(l.pendingReceipt.at) + ' is being checked' + (l.pay && l.pay.hours ? ' (within ' + l.pay.hours + ' hours)' : '') + '. Access is extended as soon as it is confirmed.' + contactLine(l) + '</div>';
      else h += '<button class="rn-btn pay-btn" type="button" data-paynow>Pay now - scan the QR code and upload your receipt</button>';
    }
    if (r.note) h += '<div class="rn-note">' + esc(r.note) + '</div>';
    if (plans.length) h += '<div class="rn-plans">' + plans.map(function(p){ return '<div><span>' + esc(p.tier) + '</span><span><b>' + esc(p.text) + '</b> ' + esc(p.period) + '</span></div>'; }).join('') + '</div>';
    if (plans.length && pricing.extraNote) h += '<div class="lic-hint" style="margin:0 0 8px">' + esc(pricing.extraNote) + '</div>';
    if (r.url && /^https?:\/\//i.test(r.url)) h += '<a class="rn-btn" target="_blank" rel="noopener" href="' + esc(r.url) + '">Renew online</a>';
    if (r.phone) h += '<a class="rn-row" target="_blank" href="tel:' + esc(String(r.phone).replace(/[^\d+]/g, '')) + '"><span class="k">Phone</span><span>' + esc(r.phone) + '</span></a>';
    if (r.email) h += '<a class="rn-row" target="_blank" href="mailto:' + esc(r.email) + '"><span class="k">Email</span><span>' + esc(r.email) + '</span></a>';
    return h ? '<div class="rn-box"><div class="rn-h">' + (plans.length ? 'Plans and how to renew' : 'How to renew') + '</div>' + h + '</div>' : '';
  }
  function contactLine(l) {
    var c = (l && l.pay && l.pay.contact) || (l && l.renewal) || {}, parts = [];
    if (c.email) parts.push('<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>');
    if (c.phone) parts.push('<a href="tel:' + esc(String(c.phone).replace(/[^\d+]/g, '')) + '">' + esc(c.phone) + '</a>');
    return parts.length ? ' Need access right away? Contact us: ' + parts.join(' / ') + '.' : '';
  }
  function licGate(l) {
    var r = l.reason, T = '', P = '', icon = '&#128274;', key = false, renew = false, sign = '', retry = '', other = false, demo = false, setup = '', fresh = false, em = false;
    if (r === 'loading') { icon = PZ_HTML; T = 'Checking your subscription...'; P = 'One moment please.'; }
    else if (r === 'activate') {
      icon = '&#128273;'; demo = true;
      if (licMode === 'reg') { T = 'Start your free 7-day demo'; P = l.hosted === false ? 'Tell us who you are and the app opens straight away. One demo per email address.' : 'Tell us who you are and the app opens straight away. Your license key is also emailed to you for safekeeping. One demo per email address.'; }
      else if (l.hosted !== false && licMode !== 'key') { T = 'Sign in on this device'; P = 'Use the email you registered with and your 6-digit PIN.'; em = true; }      // update 75
      else { T = 'Activate this app'; P = l.hosted === false ? 'Enter the license key you received. You only need to do this once.' : 'Enter the license key you received by email. This device remembers it, so you only do this once per device.'; key = true; }
    }
    else if (r === 'invalid') { T = 'License key not recognised'; P = 'The license key saved in this app is no longer valid. Please contact your provider, or enter a new key.'; retry = 'Check again'; other = true; }
    else if (r === 'unreachable') { icon = '&#128268;'; T = 'Could not check your subscription'; P = 'The subscription server could not be reached. Check your internet connection and try again in a few minutes.'; retry = 'Try again'; renew = true; }
    else if (r === 'signin') { icon = '&#128100;'; T = 'Sign in with Google'; P = 'This app opens only for the Google account registered to its subscription' + (l.registered ? ' (' + l.registered + ')' : '') + '. Sign in with that account to continue.'; sign = 'Sign in with Google'; retry = 'I have signed in - check again'; }
    else if (r === 'wrongaccount') { icon = '&#128100;'; T = 'Wrong Google account'; P = 'This app is registered to ' + (l.registered || 'a different Google account') + '. Switch to that account to continue.'; sign = 'Switch Google account'; retry = 'Check again'; }
    else if (r === 'disabled') { T = 'Access is turned off'; P = 'Access to this app has been turned off by your provider. Your bookings and records are safe. Please get in touch to turn it back on.'; renew = true; retry = 'Check again'; other = true; }
    else if (r === 'expired') {
      icon = '&#9203;'; renew = true; retry = 'I have renewed - check again'; other = true;
      T = l.tier === 'Demo' ? 'Your free demo has ended' : 'Your subscription has ended';
      P = (l.tier === 'Demo' ? 'Your 7-day demo ended' : 'Your ' + (l.tier ? l.tier + ' ' : '') + 'plan ended') + (l.expiry ? ' on ' + licDate(l.expiry) : '') +
          ' and access stopped automatically. Your bookings and records are safe and will be here when you ' + (l.tier === 'Demo' ? 'choose a plan.' : 'renew.');
    }
    else if (r === 'setup') {
      icon = '&#128273;';
      if (!l.isRegistered) { T = 'Not set up yet'; P = 'The owner of this subscription (' + (l.registered || 'the registered Google account') + ') has to open the app first and finish setting it up.'; retry = 'Check again'; }
      else if (l.pinOnly) { T = 'Choose your PIN'; P = 'Your booking sheet is ready. Choose the 6-digit PIN that opens the app.'; setup = 'Save my PIN'; }
      else { T = 'Finish setting up'; P = 'Choose the 6-digit PIN that opens the app. Your own private booking sheet is then created for you.'; setup = 'Create my booking sheet'; other = true; }
    }
    else if (r === 'nosheet') {
      icon = '&#128196;'; T = 'Your booking sheet could not be opened'; retry = 'Check again';
      if (l.isRegistered) { P = 'The sheet that holds your bookings could not be opened. Please contact your provider - your records can usually be restored - then check again.'; fresh = true; other = true; if (licMode === 'new') setup = 'Create a new empty sheet'; }
      else P = 'Ask the owner (' + (l.registered || 'the registered Google account') + ') to share the booking sheet with your Google account as Editor, then check again.';
    }
    else if (r === 'marketer') {      // update 69
      icon = '&#128247;'; other = !l.fresh;
      T = l.fresh ? 'Check your email' : 'This is a Resort Marketer account';
      P = l.fresh ? 'Your license key was emailed to you. Open your Marketer page and sign in with the key and the PIN you chose.' :
        'Resort Marketer accounts are managed on the Marketer page: your profile, the resorts you promote and their photo showcase.';
    }
    else { T = 'This app is locked'; P = 'Please reload the page.'; retry = 'Check again'; }
    $('licSetupBox').style.display = setup ? '' : 'none'; if (setup) $('btnLicSetup').textContent = setup;
    $('lnkLicNew').style.display = (fresh && licMode !== 'new') ? 'block' : 'none';
    $('licIcon').innerHTML = icon; $('licTitle').textContent = T; $('licText').textContent = P;
    if (licMode === 'reg' && r === 'activate') regRoleSync_();      // update 81: the Marketer wording from the first frame (no wait for the sign-up info)
    $('licAcct').textContent = l.signedInAs ? 'Signed in as ' + l.signedInAs : '';
    $('licRenew').innerHTML = renew ? renewHtml(l.renewal, l.pricing, l) : r === 'marketer' ? '<a class="mk-go" href="' + mkPortal_() + '" target="_blank" rel="noopener">Open my Marketer page</a>' : '';
    $('licKeyBox').style.display = (key || licMode === 'key') ? '' : 'none';
    $('licEmBox').style.display = em ? '' : 'none'; if (!em) $('licPick').hidden = true;      // update 75
    $('licKeyLine').style.display = em ? '' : 'none';      // update 77
    $('lnkLicUseEm').style.display = (r === 'activate' && licMode === 'key' && l.hosted !== false) ? 'block' : 'none';
    $('licRegBox').style.display = (demo && licMode === 'reg') ? '' : 'none';
    $('lnkLicDemo').style.display = (demo && licMode !== 'reg') ? 'block' : 'none';
    if (demo && licMode === 'reg') {
      var em = $('regEmail');
      if (l.signedInAs) { em.value = l.signedInAs; em.readOnly = true; } else em.readOnly = false;
    }
    var a = $('licSignIn');
    if (sign && l.appUrl) { a.style.display = 'block'; a.textContent = sign; a.href = 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(l.appUrl); }
    else { a.style.display = 'none'; if (sign) $('licText').textContent = P + ' Sign in to Google in this browser, then open the app link again.'; }
    $('btnLicRetry').style.display = retry ? '' : 'none'; $('btnLicRetry').textContent = retry || 'Check again';
    $('lnkLicKey').style.display = (other && licMode !== 'key') ? 'inline-block' : 'none';
  }

  /* announcement from the provider (Code 71): {t, to: all|owners|marketers, end, id}; closed ones stay closed on this device */
  function annShow_(a) {
    var bar = document.getElementById('annBar'); if (!bar) return;
    var x = ''; try { x = localStorage.getItem('rd_ann_x') || ''; } catch (e) {}
    var ok = a && a.t && a.id && (a.to === 'all' || a.to === 'owners') && x !== a.id;
    bar.hidden = !ok; if (!ok) return;
    document.getElementById('annT').textContent = a.t;
    document.getElementById('annX').onclick = function () { try { localStorage.setItem('rd_ann_x', a.id); } catch (e) {} bar.hidden = true; };
  }
  function applyLicense(l) {
    LIC = l || {enabled: false, allowed: true};
    if (l && 'ann' in l) annShow_(l.ann);      // update 80
    clearTimeout(licTimer); licTimer = null;
    licRemember_(LIC);                                                  // update 63
    if (!LIC.allowed) { $('licScreen').style.display = 'flex'; licGate(LIC); return; }
    if (LIC.role === 'Marketer' && !LIC.adminView && !PROVIDER) { licMode = ''; $('licScreen').style.display = 'flex'; licGate({reason: 'marketer'}); return; }      // update 69
    licMode = '';
    $('licScreen').style.display = 'none';
    if (!LIC.shell) renderSub(LIC);                                     // update 63: the remembered answer only opens the PIN screen
    if (!TOKEN && !resumeSession_()) showPin();      // update 62: no automatic biometric prompt; "Login with Biometrics" is on the PIN screen
  }
  function bootLicense(force) {
    licMode = ''; licMsg('');
    $('licScreen').style.display = 'flex'; licGate({reason: 'loading'});
    $('bioScreen').hidden = true; ldHold_('lic', 'Checking your subscription...', 1);     // update 59
    var req = ++licReq, pcA = TOKEN ? null : pcArgs_();              // update 63: the PIN calendar month comes in the same answer
    google.script.run
      .withSuccessHandler(function(l){ if (req === licReq) { ldFree_('lic'); pcTake_(l, pcA); applyLicense(l); } })
      .withFailureHandler(function(e){ if (req !== licReq) return; ldFree_('lic'); licGate({reason: 'unreachable'}); licMsg(e && e.message ? e.message : String(e)); OFF.down(e); })
      .getLicenseStatus(!!force, LKEY, pcA);
  }
  function doActivate() {
    var k = $('licKey').value.trim();
    if (k.length < 8) { licMsg('Enter the license key you received.'); return; }
    licMsg(''); setBusy($('btnLicAct'), true, 'Checking...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnLicAct'), false);
        if (!res.ok) { licMsg(res.message); return; }
        if (res.key) setKey(res.key);
        $('licKey').value = ''; licMode = ''; applyLicense(res.state);
        if (res.fresh && res.state && res.state.allowed) pinMsg('Your booking sheet is ready. Enter the PIN you chose when you signed up.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy($('btnLicAct'), false); licMsg('Could not check the key: ' + e.message); })
      .activateLicense(k);
  }
  /* update 75: email + PIN sign-in (emailSignIn). One match signs in straight to the Dashboard; several accounts on the
   * same email (with the same PIN) get a "Which one?" list; an ended plan saves the key and shows the renewal screen. */
  function licEmIn_(res) {
    if (res && res.ok && res.token && /^\d{6}$/.test($('licPin').value)) setTimeout(function(){ OFF.pinSet($('licPin').value); }, 0);      // update 78 (after the key is set)
    if (!res || !res.ok) { licMsg((res && res.message) || 'That email and PIN do not match.'); if (res && res.field === 'email') $('licEmail').focus(); else { $('licPin').value = ''; $('licPin').focus(); } return; }
    if (res.pick) {
      var box = $('licPick');
      box.innerHTML = '<b>This email has ' + res.pick.length + ' accounts. Which one?</b>' + res.pick.map(function (p) {
        return '<button type="button" data-pk="' + p.i + '"><span>' + esc(p.n || 'Account ' + (p.i + 1)) + '</span><small>' + esc(p.r || '') + '</small></button>';
      }).join('');
      box.hidden = false; licMsg('');
      box.onclick = function (e) {
        var b = e.target.closest('[data-pk]'); if (!b) return;
        box.hidden = true; licEmCall_('emailSignInPick', [res.ticket, Number(b.getAttribute('data-pk')), true, bootOpts_()]);
      };
      return;
    }
    $('licPin').value = ''; $('licPick').hidden = true; licMsg('');
    if (res.key) setKey(res.key);
    licMode = '';
    if (!res.token) { applyLicense(res.state); return; }      // the plan ended or the account is not ready: that screen takes over
    TOKEN = res.token; applyLicense(res.state); TOKEN = '';      // TOKEN first, so applyLicense does not open the PIN screen
    Bio.fromPin(); unlock(res.token, res.bootstrap);
  }
  function licEmCall_(fn, args) {
    licMsg(''); setBusy($('btnLicEm'), true, 'Signing in...'); ldHold_('auth', 'Signing in...', 2);
    RUN
      .withSuccessHandler(function (res) { ldFree_('auth'); setBusy($('btnLicEm'), false); licEmIn_(res); })
      .withFailureHandler(function (e) { ldFree_('auth'); setBusy($('btnLicEm'), false); licMsg('Could not sign in: ' + e.message); })
      [fn].apply(null, args);
  }
  function doEmailSignIn() {
    var em = $('licEmail').value.trim().toLowerCase(), pin = $('licPin').value.trim();
    $('licPick').hidden = true;
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(em)) { licMsg('Enter the email address you registered with.'); $('licEmail').focus(); return; }
    if (!/^\d{6}$/.test(pin)) { licMsg('Enter your 6-digit PIN.'); $('licPin').focus(); return; }
    licEmCall_('emailSignIn', [em, pin, 'owner', true, bootOpts_()]);
  }
  // Terms and Conditions a new client must accept (set by the provider in the License Admin)
  var SIGNUP = null;
  function showTerms() {
    var t = SIGNUP && SIGNUP.terms, need = !!(t && t.required);
    $('regTermsBox').style.display = need ? 'flex' : 'none';
    if (need && t.url) $('regTermsLink').href = t.url;
    var rf = SIGNUP && SIGNUP.referral, enabled = !!(rf && rf.on);
    $('regReferralBanner').hidden = $('regReferralBox').hidden = !enabled;
    $('regReferralText').textContent = enabled ? (rf.banner || 'Have an invitation? Add the referral code below and reward the person who invited you.') : '';
    $('regPromoBox').hidden = !(SIGNUP && SIGNUP.promo && SIGNUP.promo.on) && !$('regPromo').value;     // shown while the provider has an active promo code
    // update 79: no Owner / Marketer choice on the form: the link that opened it decides (REG_MK)
    $('regRole').hidden = true;
    var mk0 = document.querySelector('input[name=regRole][value=' + (REG_MK ? 'Marketer' : 'Owner') + ']'); if (mk0) mk0.checked = true;
    regRoleSync_();
  }
  // update 69: Resort Owner (the booking app) or Resort Marketer (profile + photo showcase at /marketer)
  function regRole_() { return REG_MK ? 'Marketer' : 'Owner'; }      // update 79: from the link (/marketer, /marketers-list = Marketer; anything else = Owner)
  function regMkClosed_() { return REG_MK && !!SIGNUP && !(SIGNUP.marketer && SIGNUP.marketer.on); }
  function regRoleSync_() {
    var mk = regRole_() === 'Marketer';
    $('regNameLbl').textContent = mk ? 'Marketer name' : 'Business name';
    $('regName').setAttribute('autocomplete', mk ? 'name' : 'organization');
    $('regRoleNote').hidden = !mk;
    if (licMode === 'reg') { $('licTitle').textContent = mk ? 'Start your free Resort Marketer demo' : 'Start your free 7-day demo';      // update 72 (79: always)
      if (!(LIC && LIC.hosted === false)) $('licText').textContent = mk ? 'Tell us who you are and your Marketer page opens straight away. Your license key is also emailed to you for safekeeping. One demo per email address.' : 'Tell us who you are and the app opens straight away. Your license key is also emailed to you for safekeeping. One demo per email address.'; }
    // update 71: the referral program is for Resort Owners only, so a Marketer sign-up has no referral code
    var rfOn = !!(SIGNUP && SIGNUP.referral && SIGNUP.referral.on);
    $('regReferralBanner').hidden = $('regReferralBox').hidden = mk || !rfOn;
    var tl = $('regTermsLink'), tu = SIGNUP && SIGNUP.terms && SIGNUP.terms.url;      // update 79: Marketers open the Marketer section of the Terms
    if (tl && tu) tl.href = mk && /terms\.html/.test(tu) ? tu.replace(/#.*$/, '') + '#marketers' : tu;
    if (tl) tl.textContent = mk ? 'Terms and Conditions (including the Resort Marketer terms)' : 'Terms and Conditions';
    $('btnLicReg').textContent = mk ? 'Start my free Marketer demo' : 'Start my free 7-day demo';
    if (regMkClosed_()) licMsg('Resort Marketer sign-ups are closed right now. Please try again later.');
  }
  function mkPortal_() { return '/marketer/'; }      // update 73: opened with target=_blank, so it never loads inside the installed RD Booking window
  // promo code on the registration form: checked when "Apply" is pressed (and again by the server on submit)
  var promoOk = '';
  function promoMsg(text, cls) { var e = $('regPromoMsg'); e.textContent = text || ''; e.className = 'promo-msg' + (cls ? ' ' + cls : ''); }
  function checkPromo(then) {
    var code = $('regPromo').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    $('regPromo').value = code;
    if (!code) { promoOk = ''; promoMsg(''); if (then) then(true); return; }
    if (code === promoOk) { if (then) then(true); return; }
    if (!(window.google && google.script)) { if (then) then(true); return; }
    setBusy($('btnPromoApply'), true, 'Checking...');
    google.script.run
      .withSuccessHandler(function(r){
        setBusy($('btnPromoApply'), false);
        if (r && r.valid) { promoOk = code; promoMsg(r.message, 'ok'); if (then) then(true); }
        else { promoOk = ''; promoMsg((r && r.message) || 'That promo code could not be checked.', 'err'); if (then) then(false); }
      })
      .withFailureHandler(function(e){ setBusy($('btnPromoApply'), false); promoOk = ''; promoMsg('Could not check the promo code: ' + e.message, 'err'); if (then) then(false); })
      .checkPromoCode(code);
  }
  function loadSignupInfo() {
    if (SIGNUP || !(window.google && google.script)) { showTerms(); return; }
    google.script.run.withSuccessHandler(function(o){ SIGNUP = o || null; showTerms(); }).withFailureHandler(function(){}).getSignupInfo();
  }
  // self-registration: the admin system adds this business, makes its key and starts the one-time demo
  var regOpenedAt = 0;      // update 47: when the demo form was opened (robots send it at once)
  // update 72: "Start a free demo" on /marketer opens rdbookingms.com/?signup=marketer: the sign-up form at once, Resort Marketer chosen
  var SIGNUP_MK = /[?&]signup=marketer(&|$)/.test(location.search);
  var REG_MK = SIGNUP_MK;      // update 81: set before anything is drawn (signupMkOpen_ sets it again)      // update 79: this sign-up is for a Resort Marketer (opened from /marketer or /marketers-list)
  function signupMkOpen_() {
    if (!SIGNUP_MK || TOKEN || PROVIDER) return false;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}      // a reload or Back to sign-in acts normally
    regOpenedAt = Date.now(); licMode = 'reg'; REG_MK = true; licMsg(''); $('licRenew').innerHTML = '';
    $('licScreen').style.display = 'flex'; licGate(activateState_()); loadSignupInfo();      // over the PIN screen the page shows at start
    return true;
  }
  function doRegister() {
    var n = $('regName').value.trim(), em = $('regEmail').value.trim();
    var role = regRole_();      // update 69
    if (regMkClosed_()) { licMsg('Resort Marketer sign-ups are closed right now. Please try again later.'); return; }      // update 79
    if (!n) { licMsg(role === 'Marketer' ? 'Please enter your marketer name.' : 'Please enter your business name.'); return; }
    if (!em) { licMsg('Please enter your email address.'); return; }
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(em)) { licMsg('Please enter a valid email address, like name@example.com.'); $('regEmail').focus(); return; }   // update 47
    if (SIGNUP && SIGNUP.terms && SIGNUP.terms.required && !$('regTerms').checked) { licMsg('Please read and accept the Terms and Conditions to register.'); return; }
    var pin = pinPair('regPin1', 'regPin2'); if (!pin) return;
    var promo = $('regPromo').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (promo && promo !== promoOk) {            // not checked yet: check it first, then continue (or stop with the reason)
      checkPromo(function(ok){ if (ok) doRegister(); else { licMsg('Fix or remove the promo code, then try again.'); $('regPromo').focus(); } });
      return;
    }
    licMsg(''); setBusy($('btnLicReg'), true, 'Starting your demo...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnLicReg'), false);
        if (res.ok) {
          $('regName').value = ''; $('regPhone').value = ''; $('regPin1').value = ''; $('regPin2').value = ''; $('regTerms').checked = false; $('regPromo').value = ''; promoOk = ''; promoMsg('');
          if (res.role === 'Marketer' && res.token && res.key) {      // update 75: straight into the Marketer page, already signed in
            try { localStorage.setItem('rd_mk_key', res.key); sessionStorage.setItem('rd_mk_tok', res.token); } catch (x) {}
            var su = res.signup || {};      // update 84: the sign-up details travel with the Marketer page (fills the link step and Profile & Link)
            try { sessionStorage.setItem('rd_mk_reg', JSON.stringify({ k: res.key, n: su.n || n, ph: su.ph || '', em: su.em || em, at: Date.now() })); } catch (x2) {}
            $('regEmail').value = ''; licGate({reason: 'loading'}); location.href = mkPortal_();
            return;
          }
          if (res.role === 'Marketer') {      // update 69: a Marketer signs in on the Marketer page
            $('regEmail').value = ''; licMode = ''; licGate({reason: 'marketer', fresh: true}); licMsg(res.message || 'Your Resort Marketer demo is registered. Your license key was emailed to you.');
            return;
          }
          if (res.emailed) {       // the key is in their inbox: show the key box and say so
            $('regEmail').value = ''; licMode = ''; licGate({reason: 'activate', hosted: true}); licMsg(res.message); $('licKey').focus();
            return;
          }
          if (res.key) setKey(res.key);
          if (res.token && res.state && res.state.allowed) {      // update 75: signed in at once, straight to the Dashboard
            $('regEmail').value = ''; licMode = '';
            TOKEN = res.token; applyLicense(res.state); TOKEN = '';
            NEW_SIGNUP = { name: n };      // update 77: the setup opens at once, with a welcome (no Dashboard toast)
            Bio.fromPin();                 // the fingerprint / Face ID offer comes after the setup
            unlock(res.token, null);
            ldHold_('wiz', 'Signed in. Opening your resort setup...', 3);
            return;
          }
          applyLicense(res.state);
          if (res.setupError) licMsg('Your subscription was registered, but workspace setup needs attention: ' + res.setupError);
          if (res.state && res.state.allowed) pinMsg('Your demo is active and your booking sheet is ready. Enter the PIN you chose.', 'ok');
          return;
        }
        if (res.code === 'exists') { licMode = ''; licGate(activateState_()); }       // they already have a key: back to the key box
        if (res.code === 'terms') { SIGNUP = null; loadSignupInfo(); $('regTermsBox').style.display = 'flex'; }
        if (res.code === 'demo_used' || res.code === 'closed') $('licRenew').innerHTML = renewHtml(res.renewal, res.pricing, {hosted: false});
        if (/^promo/.test(res.code || '')) { promoOk = ''; promoMsg(res.message, 'err'); $('regPromoBox').hidden = false; $('regPromo').focus(); }
        licMsg(res.message);
      })
      .withFailureHandler(function(e){ setBusy($('btnLicReg'), false); licMsg('Could not start the demo: ' + e.message); })
      .registerDemo(n, $('regPhone').value.trim(), em, pin, $('regTerms').checked, role === 'Marketer' ? '' : $('regReferral').value.trim(), promo, { hp: $('regWebsite').value, ms: Date.now() - (regOpenedAt || 0) }, role);   // update 47: anti-spam checks (the server decides); update 69: role
  }
  // the PIN is typed twice; returns it, or '' after showing what is wrong
  function pinPair(a, b) {
    var p1 = $(a).value, p2 = $(b).value;
    if (!/^\d{6}$/.test(p1)) { licMsg('Choose a PIN of exactly 6 digits.'); $(a).focus(); return ''; }
    if (p1 !== p2) { licMsg('The two PINs do not match. Please type them again.'); $(b).value = ''; $(b).focus(); return ''; }
    if (p1 === '123456' || p1 === '654321' || p1 === '012345' || /^(\d)\1{5}$/.test(p1)) { licMsg('That PIN is too easy to guess. Choose a different one.'); $(a).focus(); return ''; }
    return p1;
  }
  // "Finish setting up": the client's own sheet is created (in the provider's Google Drive) and their PIN is saved in it
  function doSetup() {
    var pin = pinPair('setPin1', 'setPin2'); if (!pin) return;
    licMsg(''); setBusy($('btnLicSetup'), true, 'Setting up...');
    RUN
      .withSuccessHandler(function(res){
        setBusy($('btnLicSetup'), false);
        if (!res.ok) { licMsg(res.message); return; }
        $('setPin1').value = ''; $('setPin2').value = '';
        applyLicense(res.state);
        if (res.state && res.state.allowed) pinMsg('All set. Enter the PIN you just chose.', 'ok');
      })
      .withFailureHandler(function(e){ setBusy($('btnLicSetup'), false); licMsg('Could not finish setting up: ' + e.message); })
      .setupWorkspace(pin, licMode === 'new', LKEY);
  }
  // the days remaining, prices and renewal details: PIN page, menu button, reminder banner and the "Your subscription" box
  function renderSub(l) {
    LIC = l; renderClientReferral(l && l.allowed ? l.referral : null);
    devDefaults_(l);                                   // update 52
    var on = !!(l && l.enabled && l.allowed), days = on ? licDays(l) : '';
    $('lnkPinKey').style.display = (on && l.hosted && !PROVIDER) ? 'inline-block' : 'none';
    $('pinSub').textContent = !on ? '' : [l.signedInAs ? 'Signed in as ' + l.signedInAs : '', l.tier ? l.tier + ' plan' : '', l.lifetime ? '' : days].filter(Boolean).join('  |  ');
    var b = $('btnSub');
    b.style.display = on ? '' : 'none';
    clearTimeout(licTimer); licTimer = null;
    if (!on) { $('subBanner').innerHTML = ''; $('subBody').innerHTML = ''; return; }
    // lock this page at the exact moment the subscription ends (the server refuses every call from then on anyway)
    if (l.expiresAt && !l.adminView) {
      var ms = l.expiresAt - (l.now || Date.now());
      if (ms < 2000000000) licTimer = setTimeout(function(){ lockApp(''); bootLicense(true); }, Math.max(ms, 0) + 1500);
    }
    b.innerHTML = '&#9203; ' + esc(days || 'Subscription'); b.className = 'sub-btn' + (l.warn ? ' lic-soon' : '');
    var what = l.tier === 'Demo' ? 'Your free demo' : 'Your ' + esc(l.tier) + ' plan';
    $('subBanner').innerHTML = !l.warn ? '' :
      '<div class="sub-warn"><b>' + what + (l.daysLeft <= 0 ? ' ends today.' : ' ends in ' + l.daysLeft + ' day' + (l.daysLeft === 1 ? '' : 's') + '.') + '</b> ' +
      'After ' + esc(licDate(l.expiry)) + ' the app locks automatically until ' + (l.tier === 'Demo' ? 'you choose a plan' : 'it is renewed') + '.' +
      (l.tierPrice ? ' Renewal: <b>' + esc(l.tierPrice) + '</b>.' : '') + ' <a id="lnkSubRenew">' + (l.tier === 'Demo' ? 'See plans and prices' : 'See how to renew') + '</a>' +
      (LKEY && l.hosted !== false && !PROVIDER && !l.pendingReceipt ? ' &middot; <a data-paynow style="cursor:pointer;font-weight:700">Pay now</a>' : '') +
      (l.pendingReceipt ? ' Your receipt from ' + esc(l.pendingReceipt.at) + ' is being checked.' : '') + '</div>';
    var pp = l.priceParts, rs = l.resorts;
    var rows = [['Plan', (l.tier || '') + (pp ? ' - ' + pp.baseText + ' ' + pp.period : (l.tierPrice ? ' - ' + l.tierPrice : ''))], ['Status', l.offline ? 'Active (server not reached, using the last check)' : 'Active'],
                ['Valid until', l.lifetime ? 'Never expires' : licDate(l.expiry)]];
    if (rs && rs.unlimited) rows.push(['Resorts','Unlimited · no extra charge']);
    else if (rs && rs.limit) {
      rows.push(['Resorts', rs.limit + ' (' + rs.included + ' included' + (rs.extra ? ' + ' + rs.extra + ' extra' : '') + ')']);
      if (rs.extra && pp) rows.push(['Extra resorts', pp.extraText + ' ' + pp.period + (rs.feeText ? ' (' + rs.feeText + ')' : '')]);
      else if (rs.extra && rs.monthlyExtraText) rows.push(['Extra resorts', rs.monthlyExtraText + ' per month' + (rs.feeText ? ' (' + rs.feeText + ')' : '')]);
      if (pp) rows.push(['Subscription total', pp.totalText + ' ' + pp.period]);
      if (rs.requested) rows.push(['Extra resort request', 'Waiting for approval']);
    }
    if (l.referral) { rows.push(['Referral code', l.referral.code]); rows.push(['Active referrals', l.referral.active + ' (' + l.referral.perPct + '% each, up to ' + l.referral.maxPct + '%)']); rows.push(['Referral discount', l.referral.pct + '% on recurring plans']); if (pp && pp.discount) rows.push(['Referral savings this period', pp.discountText]); }
    if (l.clientDiscount) {
      var cd = l.clientDiscount;
      rows.push(['Your discount', cd.text + (cd.promo ? ' (promo ' + cd.promo + ')' : '')]);
      if (pp && pp.clientDiscount) rows.push(['Discount savings this period', pp.clientDiscountText]);
    }
    if (l.cancelled) rows.splice(2, 0, ['Renewal', 'Cancelled on ' + l.cancelled.slice(0, 10) + ' - no more renewal notices']);
    if (l.business) rows.unshift(['Business', l.business]);
    if (l.registered) rows.push(['Registered email', (l.isRegistered && l.signedInAs) ? l.signedInAs : l.registered]);
    if (l.signedInAs && !l.isRegistered) rows.push(['Signed in as', l.signedInAs]);
    var hosted = l.hosted !== false && !PROVIDER, acts = '<button class="rn-btn ghost-btn" type="button" id="btnSubRefresh">Refresh subscription and discounts</button>';
    if (hosted) {
      acts += '<button class="rn-btn ghost-btn" type="button" id="btnDataDl">Download my data (CSV files)</button>';
      if (!l.lifetime) acts += l.cancelled
        ? '<button class="rn-btn ghost-btn" type="button" id="btnCancelSub" data-undo="1">Undo cancellation (get renewal notices again)</button>'
        : '<button class="rn-btn danger-btn" type="button" id="btnCancelSub">Cancel subscription</button>';
    }
    $('subBody').innerHTML =
      '<div class="sub-days' + (l.warn ? ' lic-soon' : '') + '"><b>' + (l.lifetime ? '&infin;' : l.daysLeft) + '</b>' + (l.lifetime ? 'Lifetime access' : 'day' + (l.daysLeft === 1 ? '' : 's') + ' remaining') + '</div>' +
      '<div class="sub-rows">' + rows.map(function(r){ return '<div><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '</div>' +
      (l.cancelled ? '<div class="lic-hint" style="margin:0 0 10px">You cancelled. The app stays open until ' + esc(licDate(l.expiry)) + ', your records stay, and you can download them below. You can undo this any time before then.</div>' : '') +
      acts + (l.lifetime ? '' : renewHtml(l.renewal, l.pricing, l));
    renderFoot(l);
  }
  // small footer links on the main menu: the Terms and Conditions and how to reach the provider
  function renderFoot(l) {
    var f = $('menuFoot'), c = (l && l.renewal) || {}, parts = [];
    if (l && l.termsUrl) parts.push('<a href="' + esc(l.termsUrl) + '" target="_blank" rel="noopener noreferrer">Terms and Conditions</a>');
    parts.push('<a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>');     // update 47
    if (Install && Install.footLink()) parts.push('<a href="#" data-inst="1">Install app</a>');    // update 48
    var bioL = typeof Bio !== 'undefined' && Bio.footLink(); if (bioL) parts.push('<a href="#" data-bio="1">' + esc(bioL) + '</a>');     // update 59
    if (c.email) parts.push('<a href="mailto:' + esc(c.email) + '">Contact admin: ' + esc(c.email) + '</a>');
    if (c.phone) parts.push('<a href="tel:' + esc(String(c.phone).replace(/[^\d+]/g, '')) + '">' + esc(c.phone) + '</a>');
    if (c.url && /^https?:\/\//i.test(c.url)) parts.push('<a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">Provider page</a>');
    f.innerHTML = parts.join('<span aria-hidden="true">&middot;</span>');
  }

  // ----- cancel / undo (Admin PIN) -----
  function openCancel() {
    var undo = !!(LIC && LIC.cancelled);
    $('cancelTitle').textContent = undo ? 'Undo the cancellation?' : 'Cancel your subscription?';
    $('cancelText').textContent = undo ? 'You will get renewal notices again and can renew as usual. Nothing else changes.'
      : 'You keep using the app until ' + licDate(LIC.expiry) + '. After that it locks. You will get no more renewal notices. Your records stay and you can download them any time before then. You can undo this later.';
    $('btnCancelGo').textContent = undo ? 'Undo cancellation' : 'Cancel subscription';
    $('cancelPin').value = ''; admMsg('cancelMsg', '');
    var needPin = !PROVIDER; $('cancelPin').style.display = needPin ? '' : 'none'; $('cancelPin').previousElementSibling.style.display = needPin ? '' : 'none';
    $('cancelBg').style.display = 'flex'; if (needPin) setTimeout(function(){ $('cancelPin').focus(); }, 50);
  }
  function doCancel() {
    var undo = !!(LIC && LIC.cancelled), pin = $('cancelPin').value;
    if (!PROVIDER && !/^\d{6}$/.test(pin)) { admMsg('cancelMsg', 'Enter the 6-digit Admin PIN.', 'err'); return; }
    var btn = $('btnCancelGo'); setBusy(btn, true, 'Saving...');
    RUN.withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg('cancelMsg', r.message, 'err'); $('cancelPin').value = ''; return; }
        $('cancelBg').style.display = 'none'; LIC = r.state; renderSub(LIC);
        menuNote(undo ? 'Your cancellation was undone. Renewal notices are back on.' : 'Your subscription is cancelled. The app stays open until ' + licDate(LIC.expiry) + '.');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); if (authFail(e)) return; admMsg('cancelMsg', 'Could not save: ' + e.message, 'err'); })
      .cancelSubscription(TOKEN, pin, undo);
  }
  // ----- download all records as CSV files -----
  function downloadData() {
    var btn = $('btnDataDl'); if (!btn) return; setBusy(btn, true, 'Preparing...');
    DLO.run('All records', function(){ return new Promise(function(done, no){      // update 97
    RUN.withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok || !r.files || !r.files.length) { menuNote('There is nothing to download yet.'); done(); return; }
        var base = String(r.business || 'Booking').replace(/[^a-z0-9]+/gi, '_') + '_' + r.date + '_';
        r.files.forEach(function(f, i){
          setTimeout(function(){
            var blob = new Blob(['\ufeff' + f.csv], {type: 'text/csv;charset=utf-8'}), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = base + f.name; document.body.appendChild(a); a.click();
            setTimeout(function(){ URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 2000);
          }, i * 500);
        });
        setTimeout(done, (r.files.length - 1) * 500 + 100);      // closes when the last file has started
        menuNote(r.files.length + ' files are downloading (' + r.files.map(function(f){ return f.name.replace('.csv', '') + ' ' + f.rows; }).join(', ') + ' rows). Open them with Excel or Google Sheets.');
      })
      .withFailureHandler(function(e){ setBusy(btn, false); no(authFail(e) ? DLO.quiet(e.message) : e); })
      .getDataExport(TOKEN);
    }); }, downloadData).catch(function(){ setBusy(btn, false); });
  }

  // ----- paying: QR code, receipt upload, 48-hour notice -----
  var payFile = '', payInfo = null;
  function payAuth() { return TOKEN ? {token: TOKEN} : {pin: $('payPin') ? $('payPin').value : ''}; }
  function openPay() {
    payFile = ''; payInfo = null;
    $('payBg').style.display = 'flex';
    if (TOKEN) loadPay();
    else $('payBody').innerHTML = '<p class="pay-note">Enter the 6-digit PIN of this booking app to see the payment details.</p>' +
      '<input class="pin-input" id="payPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="------">' +
      '<div class="adm-msg" id="payMsg"></div><button class="primary" id="btnPayPin" type="button" style="width:100%;margin-top:8px">Continue</button>';
  }
  function loadPay() {
    clearTimeout(payPinTimer);
    var b = $('btnPayPin'); if (b && b.disabled) return; if (b) setBusy(b, true, 'Checking...');
    if (!TOKEN && !/^\d{6}$/.test($('payPin').value)) { if (b) setBusy(b, false); admMsg('payMsg', 'Enter your 6-digit PIN.', 'err'); return; }
    var auth = payAuth();
    RUN.withSuccessHandler(function(r){
        if (!r.ok) { if (b) setBusy(b, false); admMsg('payMsg', r.message, 'err'); if ($('payPin')) $('payPin').value = ''; return; }
        payInfo = r; payInfo.auth = auth; renderPay();
      })
      .withFailureHandler(function(e){ if (b) setBusy(b, false); admMsg('payMsg', 'Could not load the payment details: ' + e.message, 'err'); })
      .getPayInfo(LKEY, auth);
  }
  function renderPay() {
    var p = payInfo, h = '';
    if (p.pending) {
      h += '<div class="pay-ok">Your receipt from ' + esc(p.pending.at) + ' is being checked (within ' + esc(p.hours) + ' hours). Access is extended as soon as it is confirmed.' + contactLine({pay: p}) + '</div>';
      $('payBody').innerHTML = h; return;
    }
    h += p.amount ? '<p class="pay-note">Amount due: <b>' + esc(p.amount) + '</b></p>' : '';
    h += p.qr ? '<img class="pay-qr" src="' + p.qr + '" alt="Payment QR code">' : '<p class="pay-note">No QR code has been set up yet. Pay using the contact details below, then upload your receipt here.</p>';
    if (p.note) h += '<p class="pay-note">' + esc(p.note) + '</p>';
    var c = p.contact || {}, cl = [];
    if (c.url && /^https?:\/\//i.test(c.url)) cl.push('<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.url) + '</a>');
    if (c.phone) cl.push(esc(c.phone)); if (c.email) cl.push(esc(c.email));
    if (cl.length) h += '<p class="pay-note" style="color:var(--muted);font-size:12.5px">' + cl.join(' &middot; ') + '</p>';
    h += '<label style="display:block;font-size:12px;font-weight:700;margin:12px 0 4px">Receipt screenshot (JPG or PNG)</label><input type="file" id="payFile" accept="image/*"><img class="pay-prev" id="payPrev" alt="">' +
         '<div style="display:flex;gap:8px"><div style="flex:1"><label style="display:block;font-size:12px;font-weight:700;margin:10px 0 4px">Amount paid</label><input id="payAmt" inputmode="decimal" placeholder="' + esc((p.amount || '').replace(/ .*$/, '')) + '"></div>' +
         '<div style="flex:1"><label style="display:block;font-size:12px;font-weight:700;margin:10px 0 4px">Reference no. (optional)</label><input id="payRef" maxlength="80"></div></div>' +
         '<div class="adm-msg" id="payMsg"></div><button class="primary" id="btnPaySend" type="button" style="width:100%;margin-top:6px">Upload receipt</button>' +
         '<div class="pay-disc">Receipts are checked within <b>' + esc(p.hours) + ' hours</b>; your access is extended once the payment is confirmed.' + contactLine({pay: p}) + '</div>';
    $('payBody').innerHTML = h;
  }
  function sendPay() {
    if (!payFile) { admMsg('payMsg', 'Choose a picture of your receipt first.', 'err'); return; }
    var btn = $('btnPaySend'); setBusy(btn, true, 'Uploading...');
    RUN.withSuccessHandler(function(r){
        setBusy(btn, false);
        if (!r.ok) { admMsg('payMsg', r.message, 'err'); if (r.pending) { payInfo.pending = r.pending; renderPay(); } return; }
        payInfo.pending = {at: r.at}; payInfo.hours = r.hours; renderPay();
        if (LIC) { LIC.pendingReceipt = {at: r.at}; if (LIC.allowed) renderSub(LIC); else licGate(LIC); }
      })
      .withFailureHandler(function(e){ setBusy(btn, false); admMsg('payMsg', 'Could not upload: ' + e.message, 'err'); })
      .submitPaymentReceipt(LKEY, payInfo.auth, payFile, $('payAmt').value, $('payRef').value, '');
  }
  $('payBody').addEventListener('click', function(e){
    if (e.target.id === 'btnPayPin') loadPay();
    else if (e.target.id === 'btnPaySend') sendPay();
  });
  $('payBody').addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.id === 'payPin') loadPay(); });
  $('payBody').addEventListener('change', function(e){
    if (e.target.id !== 'payFile') return;
    var f = e.target.files && e.target.files[0]; if (!f) return;
    shrinkImage(f, function(data){ payFile = data; var pv = $('payPrev'); if (pv) { pv.src = data; pv.style.display = 'block'; } });
  });
  var payPinTimer;
  $('payBody').addEventListener('input', function(e){
    if (e.target.id !== 'payPin') return;
    onlyDigits(e.target); clearTimeout(payPinTimer);
    var input = e.target, value = input.value;
    if (!e.isComposing && /^\d{6}$/.test(value)) payPinTimer = setTimeout(function(){ if ($('payPin') === input && input.value === value && $('payBg').style.display === 'flex') loadPay(); }, 140);
  });
  $('btnPayX').addEventListener('click', function(){ $('payBg').style.display = 'none'; });
  $('payBg').addEventListener('click', function(e){ if (e.target === this) this.style.display = 'none'; });
  ['licRenew', 'subBody', 'subBanner'].forEach(function(id){ $(id).addEventListener('click', function(e){ var b = e.target.closest ? e.target.closest('[data-paynow]') : null; if (b) openPay(); }); });
  $('subBody').addEventListener('click', function(e){
    if (e.target.id === 'btnSubRefresh') bootLicense(true);
    else if (e.target.id === 'btnCancelSub') openCancel();
    else if (e.target.id === 'btnDataDl') downloadData();
  });
  $('btnCancelNo').addEventListener('click', function(){ $('cancelBg').style.display = 'none'; });
  $('btnCancelGo').addEventListener('click', doCancel);
  $('cancelPin').addEventListener('input', function(){ onlyDigits(this); });
  $('cancelPin').addEventListener('keydown', function(e){ if (e.key === 'Enter') doCancel(); });
  $('btnLicAct').addEventListener('click', doActivate);
  $('btnLicEm').addEventListener('click', doEmailSignIn);      // update 75
  $('licPin').addEventListener('input', function(){ onlyDigits(this); });
  $('licPin').addEventListener('keydown', function(e){ if (e.key === 'Enter') doEmailSignIn(); });
  $('licEmail').addEventListener('keydown', function(e){ if (e.key === 'Enter') $('licPin').focus(); });
  $('lnkLicUseKey').addEventListener('click', function(){ licMode = 'key'; licMsg(''); licGate(activateState_()); $('licKey').focus(); });
  $('lnkLicUseEm').addEventListener('click', function(){ licMode = ''; licMsg(''); licGate(activateState_()); $('licEmail').focus(); });
  $('lnkLicForgot').addEventListener('click', function(){ licMode = 'key'; licGate(activateState_()); licMsg('Your license key is in your welcome email. Enter it here, then use "Forgot PIN?" on the PIN screen to get a temporary PIN by email.'); $('licKey').focus(); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name=regRole]'), function (x) { x.addEventListener('change', regRoleSync_); });      // update 69
  $('licKey').addEventListener('keydown', function(e){ if (e.key === 'Enter') doActivate(); });
  $('btnLicReg').addEventListener('click', doRegister);
  $('btnPromoApply').addEventListener('click', function(){ checkPromo(); });
  $('regPromo').addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); checkPromo(); } });
  $('regPromo').addEventListener('input', function(){ if (promoOk) { promoOk = ''; promoMsg(''); } });
  $('btnLicSetup').addEventListener('click', doSetup);
  ['regPin1', 'regPin2', 'setPin1', 'setPin2'].forEach(function(id){ $(id).addEventListener('input', function(){ onlyDigits(this); }); });
  $('setPin2').addEventListener('keydown', function(e){ if (e.key === 'Enter') doSetup(); });
  $('lnkLicNew').addEventListener('click', function(){ licMode = 'new'; licMsg('A new, empty sheet will be used from now on. The old sheet is not deleted, but the app will no longer read it.'); licGate(LIC || {reason: 'nosheet'}); $('setPin1').focus(); });
  // The key / demo screens always open as the activation step. LIC can still hold an "active" answer of the business this
  // device was using (after "Use a different license key"), which the lock screen has no screen for ("This app is locked").
  function activateState_() {
    if (LIC && LIC.reason === 'activate') return LIC;
    return { reason: 'activate', hosted: !(LIC && LIC.hosted === false), signedInAs: LIC && LIC.signedInAs || '', appUrl: LIC && LIC.appUrl || '' };
  }
  // Leaving the current business to enter another key or start a demo: drop the remembered license answer and stop the
  // background checks (expiry timer, a check still on its way) so they cannot reopen the previous business on top of
  // the form. The saved key itself stays until a new key is activated or a demo is registered, so a reload still
  // opens the current business if the switch is abandoned.
  function resetLicenseState_() {
    clearTimeout(licTimer); licTimer = null; licReq++;
    LIC = null; licMsg(''); $('licRenew').innerHTML = '';
  }
  // update 47: one-time note about what this app keeps on the device (shown until OK is pressed)
  (function () {
    var n = $('storeNote'); if (!n) return;
    var seen = false; try { seen = localStorage.getItem('rd_store_ok') === '1'; } catch (e) { seen = true; }
    if (!seen) n.hidden = false;
    $('btnStoreOk').addEventListener('click', function () { try { localStorage.setItem('rd_store_ok', '1'); } catch (e) {} n.hidden = true; Install.later(); });
  })();

  /* ---------- install as an app (update 48) ----------
   * Android and computers (Chrome, Edge): a card with "Install app" once the browser offers it (window.__bip, kept by
   * the small script in <head>); the button opens the browser's own install dialog.
   * iPhone and iPad: a sheet with the Share > Add to Home Screen steps (Safari; Chrome and Edge use their Share button).
   * Messenger, Facebook, Instagram and other in-app browsers cannot install: a card says to open the page in Safari
   * (or Chrome on Android), with Copy link. Mac Safari: File > Add to Dock. Firefox on computers cannot install.
   * Shown by itself only on the PIN screen and the Dashboard, after the storage note was closed, never while a pop-up
   * is open, never when the app is already open as the installed app. Not now = 14 days; Don't show again = for good
   * (localStorage rd_inst_snooze / rd_inst_never). Admin Settings > Business > Install the app opens it any time. */
  var Install = (function () {
    var ua = navigator.userAgent || '';
    var iPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var iOS = iPad || /iPhone|iPod/.test(ua);
    var android = /Android/i.test(ua);
    var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|MessengerLite|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/.test(ua);
    var appName = /Instagram/.test(ua) ? 'Instagram' : /Messenger|MessengerLite|FB_IAB\/MESSENGER/i.test(ua) ? 'Messenger' : /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? 'Facebook' : 'this app';
    var iosChrome = iOS && /CriOS/.test(ua), iosOther = iOS && /FxiOS|EdgiOS|OPiOS/.test(ua);
    var macSafari = !iOS && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg\/|Firefox|OPR\//.test(ua);
    var firefoxPc = !android && !iOS && /Firefox\//.test(ua);
    var SNOOZE_DAYS = 14, timer = null, autoOpen = false;
    var ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
    var ICON_ADD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
    var ICON_COMPASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
    function installed() {
      try {
        if (navigator.standalone === true) return true;
        return ['standalone', 'window-controls-overlay', 'minimal-ui', 'fullscreen'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; });
      } catch (e) { return false; }
    }
    function installedHere() { return installed() || ls('rd_inst_done') === '1'; }      // or installed from this browser
    function quiet() { return ls('rd_inst_never') === '1' || Number(ls('rd_inst_snooze') || 0) > Date.now(); }
    // what this device can do: 'native' (the browser's install dialog), 'ios', 'inapp', 'mac', or '' (nothing to offer)
    function kind() {
      if (inApp) return 'inapp';
      if (iOS) return 'ios';                                     // iPhone and iPad never offer the install dialog
      if (window.__bip) return 'native';
      if (macSafari) return 'mac';
      return '';
    }
    function k(icon, text) { return '<span class="is-k">' + icon + esc(text) + '</span>'; }
    // the steps for each browser (the sheet)
    function steps(which) {
      if (which === 'ios') {
        var where = iosChrome ? 'at the right of the address bar' : iosOther ? 'in the browser&rsquo;s menu' : iPad ? 'at the top of Safari' : 'at the bottom of Safari (on newer iPhones, tap &middot;&middot;&middot; first)';
        return { title: 'Add RD Booking to your Home Screen', sub: 'It opens full screen, like an app.',
          steps: ['Tap ' + k(ICON_SHARE, 'Share') + ' ' + where, 'Scroll and tap ' + k(ICON_ADD, 'Add to Home Screen'), 'Tap <b>Add</b> at the top right'],
          hint: iosOther ? '' : (iPad || iosChrome) ? 'up' : 'down' };
      }
      if (which === 'inapp') return { title: iOS ? 'Open in Safari to install' : 'Open in Chrome to install', sub: 'This page opened inside ' + esc(appName) + ', which cannot install apps.',
        steps: ['Tap the <b>&middot;&middot;&middot;</b> or <b>&#8942;</b> menu of ' + esc(appName), 'Choose <b>' + (iOS ? 'Open in Safari' : 'Open in Chrome') + '</b> (or <b>Open in browser</b>)', iOS ? 'Then add it to your Home Screen from Safari' : 'Then tap <b>Install app</b> there'],
        copy: true };
      if (which === 'mac') return { title: 'Add RD Booking to your Dock', sub: 'It opens in its own window, like an app (macOS Sonoma or later).',
        steps: ['In the menu bar, choose <b>File</b> &rsaquo; <b>Add to Dock</b>', 'Click <b>Add</b>'] };
      if (android) return { title: 'Install RD Booking', sub: 'Put it on your home screen. It opens full screen, like an app.',
        steps: ['Open the browser menu: <b>&#8942;</b> at the top right (Samsung Internet: <b>&#8801;</b> at the bottom)', 'Tap <b>Install app</b> or <b>Add to Home screen</b>', 'Tap <b>Install</b> (or <b>Add</b>)'] };
      if (firefoxPc) return { title: 'Install RD Booking', sub: 'Firefox on computers cannot install web apps.',
        steps: ['Open <b>rdbookingms.com</b> in <b>Chrome</b> or <b>Edge</b>', 'Click the install icon at the right of the address bar', 'Click <b>Install</b>'] };
      return { title: 'Install RD Booking', sub: 'It opens in its own window, with a desktop icon.',
        steps: ['Click the install icon at the right of the address bar, or open the browser menu (<b>&#8942;</b> or <b>&middot;&middot;&middot;</b>)', 'Chrome: <b>Cast, save and share</b> &rsaquo; <b>Install page</b>. Edge: <b>Apps</b> &rsaquo; <b>Install this site as an app</b>', 'Click <b>Install</b>'] };
    }
    function openSheet(which, auto) {
      var s = steps(which); autoOpen = !!auto;
      $('instShTitle').textContent = s.title; $('instShSub').innerHTML = s.sub;
      $('instSteps').innerHTML = s.steps.map(function (t, i) { return '<li><span class="is-n">' + (i + 1) + '</span><span>' + t + '</span></li>'; }).join('');
      $('instShNote').hidden = true;
      var hint = iOS ? s.hint : '';                              // the arrow only on the iPhone or iPad itself
      $('instHintUp').hidden = hint !== 'up'; $('instHintDown').hidden = hint !== 'down';
      $('instHintUp').innerHTML = '<span>&#8593;</span> ' + (iosChrome ? 'Share is up here' : 'Share is up at the top');
      $('instHintDown').innerHTML = '<span>&#8595;</span> Share is down here';
      $('btnInstShNever').style.display = auto ? '' : 'none';
      $('btnInstShOk').textContent = s.copy ? 'Copy link' : 'Got it';
      $('btnInstShOk').setAttribute('data-copy', s.copy ? '1' : '');
      try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}   // no keyboard over the steps
      $('instBg').style.display = 'flex';
    }
    function closeSheet(snooze) { $('instBg').style.display = 'none'; if (snooze && autoOpen) ls('rd_inst_snooze', String(Date.now() + SNOOZE_DAYS * 864e5)); autoOpen = false; }
    function hideCard() { $('instCard').hidden = true; }
    function showCard(which) {
      var phone = android || iOS || matchMedia('(max-width:959px)').matches;
      var t = which === 'native' ? ['Install RD Booking', phone ? 'Opens full screen from your home screen, faster.' : 'Its own window and a desktop icon.', 'Install app']
        : which === 'inapp' ? [iOS ? 'Open in Safari to install' : 'Open in Chrome to install', 'This page opened inside ' + appName + '. Tap ··· or ⋮ and choose ' + (iOS ? 'Open in Safari' : 'Open in Chrome') + ', then install it there.', 'Copy link']
        : ['Add RD Booking to your Dock', 'In Safari, choose File › Add to Dock.', 'Got it'];
      $('instIco').innerHTML = which === 'inapp' ? ICON_COMPASS : '<img src="/icon-192.png" alt="" width="44" height="44">';
      $('instTitle').textContent = t[0]; $('instSub').textContent = t[1]; $('btnInstGo').textContent = t[2];
      $('instCard').setAttribute('data-kind', which); $('instCard').hidden = false;
    }
    // the browser's own install dialog (Chrome, Edge); without it, the steps for this browser
    function install(fromSettings) {
      var e = window.__bip;
      if (!e) { openSheet(inApp ? 'inapp' : iOS ? 'ios' : macSafari ? 'mac' : '', false); return; }
      hideCard();
      try {
        e.prompt();
        (e.userChoice || Promise.resolve({})).then(function (c) {
          window.__bip = null;                                   // it can be used only once; Chrome offers a new one later
          if (c && c.outcome === 'accepted') { ls('rd_inst_done', '1'); notify('Installing RD Booking. Open it from your home screen or app list.', 'ok'); }
          else if (!fromSettings) ls('rd_inst_snooze', String(Date.now() + SNOOZE_DAYS * 864e5));
          panel();
        });
      } catch (err) { openSheet('', false); }
    }
    function copyLink(btn) {
      var url = location.origin + location.pathname, done = function () { var o = btn.textContent; btn.textContent = 'Link copied'; setTimeout(function () { btn.textContent = o; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      else window.prompt('Copy this link:', url);
    }
    // where the prompt may show by itself: the PIN screen or the Dashboard, nothing on top
    function goodMoment() {
      if (typeof PROVIDER !== 'undefined' && PROVIDER) return false;
      if (!$('storeNote').hidden || !$('bioScreen').hidden) return false;
      if ($('wizBg').style.display === 'flex') return false;      // update 77
      if (isShown_($('loadBlock')) || isShown_($('licScreen'))) return false;
      if (!(isShown_($('pinScreen')) || isShown_($('menuScreen')))) return false;
      return !topPopup_() && !isShown_($('instBg'));
    }
    function check() {
      timer = null;
      if (installedHere() || quiet()) return;
      if (isShown_($('loadBlock'))) { timer = setTimeout(check, 1500); return; }   // still loading: look again shortly
      if (!goodMoment()) return;
      var w = kind(); if (!w) return;
      if (w === 'ios') openSheet('ios', true); else showCard(w);
    }
    // called when the screen changes: hide the card away from the PIN screen and Dashboard, look again a little later
    function later() {
      if (!$('instCard').hidden && !goodMoment()) hideCard();
      clearTimeout(timer); timer = setTimeout(check, 1500);
    }
    // Admin Settings > Business > Install the app
    function panel() {
      var inst = installed(), here = !inst && ls('rd_inst_done') === '1';
      $('instPanelOk').hidden = !(inst || here);
      $('instPanelOkTxt').textContent = inst ? 'Installed on this device. You are using the installed app.' : 'Installed from this browser. Open it from your home screen or app list.';
      $('instPanelBtns').style.display = inst || (here && !window.__bip) ? 'none' : '';
      $('btnInstPanel').textContent = window.__bip ? 'Install app' : inApp ? 'How to install' : 'Show install steps';
      $('lnkInstIos').style.display = inst || iOS ? 'none' : '';
    }
    $('btnInstGo').addEventListener('click', function () {
      var w = $('instCard').getAttribute('data-kind');
      if (w === 'native') install(false);
      else if (w === 'inapp') copyLink(this);
      else { hideCard(); ls('rd_inst_snooze', String(Date.now() + SNOOZE_DAYS * 864e5)); }
    });
    function notNow() { hideCard(); ls('rd_inst_snooze', String(Date.now() + SNOOZE_DAYS * 864e5)); }
    $('btnInstNo').addEventListener('click', notNow);
    $('btnInstX').addEventListener('click', notNow);
    $('btnInstShX').addEventListener('click', function () { closeSheet(true); });
    $('btnInstShOk').addEventListener('click', function () { if (this.getAttribute('data-copy')) { copyLink(this); return; } closeSheet(true); });
    $('btnInstShNever').addEventListener('click', function () { ls('rd_inst_never', '1'); closeSheet(false); });
    $('btnInstPanel').addEventListener('click', function () { install(true); });
    $('lnkInstIos').addEventListener('click', function () { openSheet('ios', false); });
    $('menuFoot').addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-inst]') : null; if (!a) return;
      e.preventDefault(); install(true);
    });
    document.addEventListener('rd-bip', function () { panel(); later(); });
    document.addEventListener('rd-installed', function () { hideCard(); closeSheet(false); panel(); });
    try { matchMedia('(display-mode: standalone)').addEventListener('change', function () { hideCard(); panel(); }); } catch (e) {}
    panel();
    return { later: later, panel: panel, installed: installed, footLink: function () { return !installed() && !firefoxPc; } };
  })();
  /* ---------- BIOMETRIC LOGIN (update 59; Booking App Code update 43) ----------
   * Phones and tablets only (iPhone, iPad, Android) with Face ID, Touch ID or a fingerprint / face unlock: after a
   * PIN sign-in the app offers to turn it on; the phone makes a key in its secure chip and the server keeps the
   * public half. With it on, opening the app starts the phone's biometric prompt at once; the server checks the
   * signed one-time challenge and starts a session. "Use PIN instead" always opens the PIN screen. Computers keep
   * the PIN. Saved on this device: rd_bio {k: license key, id: key id, n: business name}; "Not now": rd_bio_no. */
  var Bio = (function () {
    var ua = navigator.userAgent || '';
    var iPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var iPhone = /iPhone|iPod/.test(ua), android = /Android/i.test(ua);
    var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|MessengerLite|Line\/|MicroMessenger|TikTok|Snapchat|; wv\)/.test(ua);
    var mobile = (iPad || iPhone || android) && !inApp;
    var webauthn = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.isSecureContext !== false);
    var avail = false, canP = null, fromPin = false, chal = null, regChal = null, sheetMode = '', busy = false, autoAt = 0, listSeq = 0;
    var tall = Math.max(screen.width || 0, screen.height || 0) >= 812;
    var NAME = iPhone ? (tall ? 'Face ID' : 'Touch ID') : iPad ? 'Face ID or Touch ID' : 'fingerprint';
    var SHORT = iPad ? 'biometric login' : android ? 'fingerprint login' : NAME;
    var FACE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1.2M15 9.5v1.2M12 9.5v3.8h-1"/><path d="M9.3 16c1.5 1.1 3.9 1.1 5.4 0"/></svg>';
    var FINGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 11c0 3.5-1 6.5-3 9"/><path d="M8.5 8.6A4.5 4.5 0 0 1 16.5 11c0 2.5-.4 5-1.3 7.3"/><path d="M6 12.5c0-1.6.4-3.1 1.2-4.4"/><path d="M5 17c.7-1.3 1-2.8 1-4.5"/><path d="M18.9 15c.1-1.3.1-2.6.1-4A7 7 0 0 0 9.5 4.5"/><path d="M12.6 14.5c-.1 1.6-.5 3.2-1.1 4.7"/></svg>';
    var ICON = android ? FINGER : FACE;
    $('bioIco').innerHTML = ICON; $('bioGoIco').innerHTML = ICON;
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
    function rec() { try { var r = JSON.parse(ls('rd_bio') || 'null'); return r && r.id && r.k && r.k === LKEY ? r : null; } catch (e) { return null; } }
    function forget() { ls('rd_bio', null); panel(false); if (LIC) renderFoot(LIC); }
    function b2u(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function u2b(t) { t = String(t).replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
    function devName() { return iPhone ? 'iPhone' : iPad ? 'iPad' : /Mobile/.test(ua) ? 'Android phone' : 'Android tablet'; }
    function prov() { return typeof PROVIDER !== 'undefined' && PROVIDER; }
    function can() {
      if (!canP) canP = (mobile && webauthn && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable)
        ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (v) { return !!v; }, function () { return false; }) : Promise.resolve(false);
      return canP;
    }
    function supported() { return mobile && webauthn && avail; }
    function on() { return mobile && webauthn && !prov() && !!rec(); }

    /* ----- the screen shown when the app opens ----- */
    function setMsg(t) { $('bioMsg').textContent = t || ''; }
    function goBtn(label, enabled) { var b = $('btnBioGo'); b.disabled = !enabled; b.lastChild.textContent = label; }
    function hide() { $('bioScreen').hidden = true; chal = null; }
    function launch(msg, auto) {
      var r = rec();
      if (!on() || !(window.google && google.script) || !r) return false;
      ['app','menuScreen','reportScreen','expenseScreen','adminScreen','closedScreen','pinScreen'].forEach(function (id) { if ($(id)) $(id).style.display = 'none'; });
      document.documentElement.classList.remove('has-nav');
      $('bioBiz').textContent = r.n || bizName_() || 'RD Booking';
      $('bioScreen').hidden = false; setMsg(msg || '');
      getChallenge(auto ? function () { autoAt = Date.now(); go(); } : null);
      return true;
    }
    function getChallenge(then) {
      var r = rec(); if (!r) { hide(); showPin(); return; }
      chal = null; goBtn('Getting ready...', false);
      google.script.run
        .withSuccessHandler(function (res) {
          if ($('bioScreen').hidden) return;
          if (!res || !res.ok) { setMsg((res && res.message) || 'Could not reach the server.'); goBtn('Try again', true); return; }
          if (!res.known) { forget(); hide(); showPin('Biometric login was turned off for this device. Sign in with your PIN.'); return; }
          chal = { ch: res.challenge, rpId: res.rpId, at: Date.now(), sec: Number(res.seconds) || 180 };
          goBtn('Unlock with ' + NAME, true);
          if (then) then();
        })
        .withFailureHandler(function () { if ($('bioScreen').hidden) return; setMsg('Could not reach the server. Check your connection and try again.'); goBtn('Try again', true); })
        .bioLoginBegin(LKEY, r.id);
    }
    function go() {
      var r = rec(); if (!r || busy) return;
      if (!chal || Date.now() - chal.at > (chal.sec - 20) * 1000) { getChallenge(go); return; }
      var c = chal, started = Date.now(); chal = null; busy = true; goBtn('Waiting for ' + NAME + '...', false); setMsg('');
      navigator.credentials.get({ publicKey: { challenge: u2b(c.ch), rpId: c.rpId, timeout: 60000, userVerification: 'required',
        allowCredentials: [{ type: 'public-key', id: u2b(r.id), transports: ['internal'] }] } })
        .then(function (a) {
          busy = false;
          if (!a || !a.response) throw new Error('none');
          var data = { id: b2u(a.rawId), ad: b2u(a.response.authenticatorData), cdj: b2u(a.response.clientDataJSON), sig: b2u(a.response.signature) };
          TM_.unlockAt = tnow_(); ldHold_('auth', 'Signing in...', 2);
          RUN.withSuccessHandler(function (res) {
              ldFree_('auth');
              if (res && res.ok) { hide(); unlock(res.token, res.bootstrap); return; }
              if (res && res.gone) { forget(); hide(); showPin(res.message); return; }
              setMsg((res && res.message) || 'Biometric sign-in could not be confirmed.');
              getChallenge();
            })
            .withFailureHandler(function (e) { ldFree_('auth'); setMsg('Could not sign in: ' + (e && e.message ? e.message : e)); getChallenge(); })
            .bioLogin(LKEY, data, true, bootOpts_());
        })
        .catch(function (err) {
          busy = false;
          var quick = autoAt && Date.now() - started < 700; autoAt = 0;
          if (quick) setMsg('Tap “Unlock with ' + NAME + '” to continue.');      // the browser wants a tap first (some iPhones)
          else if (err && err.name === 'InvalidStateError') setMsg('This device’s key is missing. Use your PIN, then turn ' + SHORT + ' on again.');
          else setMsg(NAME.charAt(0).toUpperCase() + NAME.slice(1) + ' was canceled or did not match. Try again, or use your PIN.');
          getChallenge();
        });
    }
    $('btnBioGo').addEventListener('click', function () { autoAt = 0; if (!chal) getChallenge(go); else go(); });
    $('btnBioPin').addEventListener('click', function () { hide(); showPin(); });
    $('lnkBio').addEventListener('click', function () { launch('', true); });

    /* ----- the sheet: turn on (after a PIN sign-in, from Settings or the Dashboard link) or turn off ----- */
    function sheetMsg(t) { $('bioAskMsg').textContent = t || ''; }
    function fetchReg() {
      regChal = null; $('btnBioOn').disabled = true;
      google.script.run
        .withSuccessHandler(function (c) { if (c && c.ok) { regChal = c; regChal.at = Date.now(); $('btnBioOn').disabled = false; } else sheetMsg((c && c.message) || 'Could not get ready. Close this and try again.'); })
        .withFailureHandler(function (e) { if (authFail(e)) { closeSheet(); return; } sheetMsg('Could not reach the server. Close this and try again.'); })
        .bioRegisterBegin(TOKEN);
    }
    function openSheet(mode) {
      sheetMode = mode; sheetMsg('');
      $('bioAskIco').innerHTML = ICON;
      if (mode === 'off') {
        $('bioAskT').textContent = 'Turn off ' + SHORT + '?';
        $('bioAskP').textContent = 'This ' + (iPad ? 'iPad' : android ? 'device' : 'iPhone') + ' will show only the PIN on the sign-in screen.';
        $('btnBioOn').textContent = 'Turn off'; $('btnBioOn').disabled = false; $('btnBioNo').textContent = 'Cancel'; $('bioAskHint').hidden = true;
      } else {
        $('bioAskT').textContent = 'Sign in with ' + (android ? 'your fingerprint' : NAME) + '?';
        $('bioAskP').textContent = 'Next time, tap \u201cLogin with Biometrics\u201d on the sign-in screen and use ' + (android ? 'your fingerprint or face unlock' : NAME) + ' instead of typing your PIN. Your PIN still works.';
        $('btnBioOn').textContent = 'Turn on ' + (android ? 'fingerprint login' : NAME); $('btnBioNo').textContent = 'Not now'; $('bioAskHint').hidden = false;
        fetchReg();
      }
      $('bioAskBg').style.display = 'flex';
    }
    function closeSheet() { $('bioAskBg').style.display = 'none'; regChal = null; sheetMode = ''; }
    function turnOn() {
      var c = regChal, btn = $('btnBioOn');
      if (!c || Date.now() - c.at > (Number(c.seconds) - 20) * 1000) { sheetMsg('Getting ready again. Tap the button once more.'); fetchReg(); return; }
      regChal = null; btn.disabled = true; sheetMsg('');
      navigator.credentials.create({ publicKey: { challenge: u2b(c.challenge), rp: { id: c.rpId, name: 'RD Booking' },
          user: { id: u2b(c.userId), name: c.userName, displayName: c.userName }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged', requireResidentKey: false },
          timeout: 60000, attestation: 'none' } })
        .then(function (cred) {
          if (!cred || !cred.response) throw new Error('none');
          RUN.withSuccessHandler(function (res) {
              if (!res || !res.ok) { sheetMsg((res && res.message) || 'Could not turn it on.'); fetchReg(); return; }
              ls('rd_bio', JSON.stringify({ k: LKEY, id: res.id, n: bizName_(), at: Date.now() })); ls('rd_bio_no', null);
              closeSheet(); panel(true); if (LIC) renderFoot(LIC);
              notify((android ? 'Fingerprint login' : NAME) + ' is on. Tap \u201cLogin with Biometrics\u201d next time.');
            })
            .withFailureHandler(function (e) { if (authFail(e)) { closeSheet(); return; } sheetMsg('Could not turn it on: ' + e.message); fetchReg(); })
            .bioRegister(TOKEN, { id: b2u(cred.rawId), att: b2u(cred.response.attestationObject), cdj: b2u(cred.response.clientDataJSON), name: devName() });
        })
        .catch(function (err) {
          sheetMsg(err && err.name === 'NotAllowedError' ? 'It was canceled. Tap the button to try again.' : 'This device could not turn it on (' + ((err && (err.name || err.message)) || 'unknown') + ').');
          fetchReg();
        });
    }
    function turnOff(cb) {
      var r = rec(); if (!r) { forget(); if (cb) cb(); return; }
      RUN.withSuccessHandler(function (res) { forget(); if (res && res.devices) paintDevices(res.devices); if (cb) cb(); })
        .withFailureHandler(function (e) { if (authFail(e)) return; forget(); if (cb) cb(); })
        .bioRemove(TOKEN, r.id);
    }
    $('btnBioOn').addEventListener('click', function () {
      if (sheetMode === 'off') { closeSheet(); turnOff(function () { notify('Biometric login is off. The app asks for your PIN.'); }); return; }
      turnOn();
    });
    $('btnBioNo').addEventListener('click', function () {
      var was = sheetMode; closeSheet();
      if (was === 'on' && fromPin === 'asked') { ls('rd_bio_no', LKEY); notify('You can turn on ' + SHORT + ' anytime in Settings.'); }
      fromPin = false; panel(false);
    });

    /* ----- after a PIN sign-in: offer it once on this device ----- */
    function afterBoot() {
      if (!fromPin) return;
      if (CFG && CFG.setupWizard === true) return;      // update 77: wait; wizClose calls this again
      fromPin = false;
      can().then(function (ok) {
        avail = ok;
        if (!ok || !mobile || prov() || rec() || ls('rd_bio_no') === LKEY || !TOKEN) return;
        setTimeout(function () {
          if (!TOKEN || topPopup_() || !$('storeNote').hidden || isShown_($('loadBlock')) || (CFG && CFG.setupWizard === true)) return;
          fromPin = 'asked'; openSheet('on');
        }, 500);
      });
    }

    /* ----- Admin Settings > Business > Biometric login ----- */
    function paintDevices(list) {
      var r = rec(), h = '';
      if (list && list.length) {
        h = '<div class="bd-h">Devices with biometric login (' + list.length + ')</div>' + list.map(function (d) {
          var me = r && r.id === d.id;
          return '<div class="bd-row"><span><b>' + esc(d.name || 'Device') + '</b>' + (me ? '<span class="bd-me">This device</span>' : '') + '<br><small>Added ' + esc(d.at || '') + '</small></span>' +
            '<button type="button" data-bio-rm="' + esc(d.id) + '">Remove</button></div>';
        }).join('');
      }
      $('bioDevs').innerHTML = h;
    }
    function panel(load) {
      if (!$('bioPanel')) return;
      $('bioPanel').hidden = prov();
      var sup = supported();
      $('bioSwRow').hidden = !sup;
      $('bioSwitch').checked = !!rec();
      $('bioSwLbl').textContent = 'Use ' + (android ? 'fingerprint or face unlock' : NAME) + ' to sign in';
      $('bioPanelHint').textContent = sup
        ? 'Sign in with ' + (android ? 'your fingerprint or face unlock' : NAME) + ' from the \u201cLogin with Biometrics\u201d button instead of typing your PIN. Your PIN still works. Changing the Booking PIN turns it off on every device.'
        : 'Biometric login works on phones and tablets (Face ID, Touch ID or fingerprint): turn it on from the phone itself. Changing the Booking PIN turns it off on every device.';
      if (load && TOKEN && !prov() && window.google && google.script) {
        var seq = ++listSeq;
        google.script.run.withSuccessHandler(function (res) { if (seq === listSeq && res && res.ok) { paintDevices(res.devices); if (rec() && !res.devices.some(function (d) { return d.id === rec().id; })) forget(); } })
          .withFailureHandler(function () {}).bioList(TOKEN);
      }
    }
    $('bioSwitch').addEventListener('change', function () {
      var want = this.checked; this.checked = !want;        // the switch moves only when it is done
      if (want) { fromPin = false; openSheet('on'); } else openSheet('off');
    });
    $('bioDevs').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-bio-rm]') : null; if (!b) return;
      var id = b.getAttribute('data-bio-rm'), r = rec();
      RUN.withSuccessHandler(function (res) { if (r && r.id === id) forget(); if (res && res.devices) paintDevices(res.devices); notify('Device removed.'); })
        .withFailureHandler(function (e2) { if (!authFail(e2)) notify('Could not remove it: ' + e2.message, 'err'); })
        .bioRemove(TOKEN, id);
    });
    $('menuFoot').addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-bio]') : null; if (!a) return;
      e.preventDefault(); fromPin = false; openSheet(rec() ? 'off' : 'on');
    });
    /* ----- update 62: "Login with Biometrics" on the PIN screen. Nothing starts by itself: the challenge is fetched while the
     * PIN screen shows (and renewed before it expires), so a tap goes straight to Face ID / Touch ID / fingerprint. ----- */
    var pinChal = null, pinSeq = 0, pinTimer = null;
    var BTN_TXT = 'Login with Biometrics';
    function pinBtn(label, enabled) { $('btnPinBio').disabled = !enabled; $('pinBioTxt').textContent = label; }
    function pinOff() { pinSeq++; pinChal = null; clearTimeout(pinTimer); $('btnPinBio').hidden = $('pinBioOr').hidden = true; }
    function pinShow() {
      $('lnkBio').hidden = true;
      if (!on() || !(window.google && google.script) || TOKEN) { pinOff(); return; }
      $('btnPinBio').hidden = $('pinBioOr').hidden = false;
      $('pinBioIco').innerHTML = ICON; $('btnPinBio').setAttribute('aria-label', BTN_TXT + ' (' + NAME + ')');
      pinPrep();
    }
    function pinPrep(then) {
      var r = rec(), seq = ++pinSeq; clearTimeout(pinTimer);
      if (!r) { pinOff(); return; }
      pinChal = null; pinBtn('Getting ready...', false);
      google.script.run
        .withSuccessHandler(function (res) {
          if (seq !== pinSeq || TOKEN) return;
          if (!res || !res.ok) { pinBtn(BTN_TXT, true); if (then) pinMsg((res && res.message) || 'Could not reach the server.', 'err'); return; }
          if (!res.known) { forget(); pinOff(); pinMsg('Biometric login was turned off for this device. Sign in with your PIN.', 'err'); return; }
          var sec = Number(res.seconds) || 180;
          pinChal = { ch: res.challenge, rpId: res.rpId, at: Date.now(), sec: sec };
          pinBtn(BTN_TXT, true);
          pinTimer = setTimeout(function () { if (!TOKEN && !busy && isShown_($('pinScreen')) && !$('btnPinBio').hidden) pinPrep(); }, Math.max(30, sec - 30) * 1000);
          if (then) then();
        })
        .withFailureHandler(function () { if (seq !== pinSeq) return; pinBtn(BTN_TXT, true); if (then) pinMsg('Could not reach the server. Check your connection and try again.', 'err'); })
        .bioLoginBegin(LKEY, r.id);
    }
    function pinGo(again) {
      var r = rec(); if (!r || busy) return;
      if (!pinChal || Date.now() - pinChal.at > (pinChal.sec - 20) * 1000) { pinPrep(function () { pinGo(true); }); return; }
      var c = pinChal, started = Date.now(); pinChal = null; busy = true; clearTimeout(pinTimer);
      pinBtn('Waiting for ' + NAME + '...', false); pinMsg('');
      navigator.credentials.get({ publicKey: { challenge: u2b(c.ch), rpId: c.rpId, timeout: 60000, userVerification: 'required',
        allowCredentials: [{ type: 'public-key', id: u2b(r.id), transports: ['internal'] }] } })
        .then(function (a) {
          busy = false;
          if (!a || !a.response) throw new Error('none');
          var data = { id: b2u(a.rawId), ad: b2u(a.response.authenticatorData), cdj: b2u(a.response.clientDataJSON), sig: b2u(a.response.signature) };
          TM_.unlockAt = tnow_(); ldHold_('auth', 'Signing in...', 2); pinBtn('Signing in...', false);
          RUN.withSuccessHandler(function (res) {
              ldFree_('auth');
              if (res && res.ok) { pinOff(); unlock(res.token, res.bootstrap); return; }
              if (res && res.gone) { forget(); pinOff(); pinMsg(res.message || 'Sign in with your PIN.', 'err'); return; }
              pinMsg((res && res.message) || 'Biometric sign-in could not be confirmed.', 'err'); pinPrep();
            })
            .withFailureHandler(function (e) { ldFree_('auth'); pinMsg('Could not sign in: ' + (e && e.message ? e.message : e), 'err'); pinPrep(); })
            .bioLogin(LKEY, data, true, bootOpts_());
        })
        .catch(function (err) {
          busy = false;
          if (again && Date.now() - started < 700) pinMsg('Tap \u201c' + BTN_TXT + '\u201d again to continue.', 'err');   // the browser wants a fresh tap (some iPhones)
          else if (err && err.name === 'InvalidStateError') pinMsg('This device\u2019s key is missing. Sign in with your PIN, then turn ' + SHORT + ' on again.', 'err');
          else pinMsg(NAME.charAt(0).toUpperCase() + NAME.slice(1) + ' was canceled or did not match. Try again, or enter your PIN.', 'err');
          pinPrep();
        });
    }
    $('btnPinBio').addEventListener('click', function () { pinGo(false); });

    can().then(function (ok) { avail = ok; panel(false); if (ok && LIC) renderFoot(LIC); });
    return {
      pinShow: pinShow, pinOff: pinOff,
      on: on, launch: launch, hide: hide, panel: panel, afterBoot: afterBoot,
      fromPin: function () { fromPin = true; },
      name: function () { return NAME; },
      footLink: function () { return supported() && !prov() ? (rec() ? 'Turn off ' : 'Turn on ') + SHORT : ''; },
      supported: supported
    };
  })();
  $('lnkLicDemo').addEventListener('click', function(){ regOpenedAt = Date.now(); licMode = 'reg'; REG_MK = false;      // update 79: "No account yet?" = Resort Owner
    licMsg(''); $('licRenew').innerHTML = ''; licGate(activateState_()); loadSignupInfo(); $('regName').focus(); });
  $('lnkLicHaveKey').addEventListener('click', function(){ licMode = ''; licMsg(''); $('licRenew').innerHTML = ''; licGate(activateState_()); $('licKey').focus(); });
  $('btnLicRetry').addEventListener('click', function(){ bootLicense(true); });
  $('lnkLicKey').addEventListener('click', function(){ licMode = 'key'; licMsg(''); $('licKeyBox').style.display = ''; this.style.display = 'none'; $('licKey').focus(); });
  // hosted app: a device used for another business can switch to that business's license key
  $('lnkPinKey').addEventListener('click', function(){
    lockApp(''); resetLicenseState_(); $('pinScreen').style.display = 'none'; $('licScreen').style.display = 'flex';
    licMode = 'key';
    licGate({reason: 'activate', hosted: true});
    licMsg('Enter the other license key. The key of this business stays valid - you can enter it again any time.');
    $('licKey').focus();
  });
  $('btnSub').addEventListener('click', function(){ $('subBg').style.display = 'flex'; });
  $('btnSubX').addEventListener('click', function(){ $('subBg').style.display = 'none'; });
  $('subBg').addEventListener('click', function(e){ if (e.target === this) this.style.display = 'none'; });
  $('subBanner').addEventListener('click', function(e){ if (e.target && e.target.id === 'lnkSubRenew') $('subBg').style.display = 'flex'; });

  var clientLinkSeq = 0;
  function clientEnter(link) {
    var request = ++clientLinkSeq;
    lockApp('',true); PROVIDER = false; $('provBar').style.display = 'none'; document.documentElement.classList.remove('prov'); setKey('');
    $('licScreen').style.display = 'flex'; licGate({reason:'loading'}); $('licTitle').textContent = 'Opening your booking workspace...';
    google.script.run.withSuccessHandler(function(res){
      if (request !== clientLinkSeq) return;
      if (!res || !res.ok || !res.key || !res.state) {
        LIC = {allowed:false,reason:'activate',hosted:true}; licGate(LIC);
        licMsg((res && res.message) || 'This client link could not be opened. Ask your provider for a new link or use your license key.');
        return;
      }
      setKey(res.key); applyLicense(res.state);
    }).withFailureHandler(function(e){
      if (request !== clientLinkSeq) return;
      LIC = {allowed:false,reason:'activate',hosted:true}; licGate(LIC);
      licMsg('Could not open this client link. Check your connection and try the link again, or use your license key.');
    }).enterClientLink(String(link || ''));
  }
  function providerEnter(ticket) {
    $('licScreen').style.display = 'flex'; licGate({reason: 'loading'}); $('licTitle').textContent = 'Opening the client\'s dashboard...';
    google.script.run
      .withSuccessHandler(function(res){
        if (!res || !res.ok) {       // an old or used link: fall back to the normal first screen
          bootLicense(false);
          setTimeout(function(){ licMsg((res && res.message) || 'This provider link could not be opened.'); }, 1500);
          return;
        }
        if (res.state && res.state.role === 'Marketer') {      // update 87: a Marketer's dashboard is the Marketer page (this tab only)
          try { sessionStorage.setItem('rd_mk_prov', JSON.stringify({ t: res.token, k: res.key || '', n: res.state.business || '' })); } catch (eP) {}
          location.replace('/marketer/'); return;
        }
        PROVIDER = true; LKEY = res.key || '';                  // kept in memory only: this device's own key is not replaced
        LIC = res.state; $('licScreen').style.display = 'none'; renderSub(LIC);
        var bar = $('provBar'); bar.textContent = 'Provider view: ' + (LIC.business || 'client') + ' - opened without the client\'s PIN. Close this tab when you are done.'; bar.style.display = 'block';
        document.documentElement.classList.add('prov'); provPad_(); setTimeout(provPad_, 300);
        unlock(res.token); ADMIN_TOKEN = res.adminToken || 'provider';
      })
      .withFailureHandler(function(e){ bootLicense(false); setTimeout(function(){ licMsg('This provider link could not be opened: ' + (e && e.message ? e.message : e)); }, 1500); })
      .adminEnter(ticket);
  }
  function renderClientReferral(r) {
    var box = $('menuReferral'); box.hidden = CFG.settings.showReferralBanner === false || !r; if (box.hidden) {box.innerHTML = ''; return;}
    box.innerHTML = '<strong>Invite a resort. Save every month.</strong><p>' + r.perPct + '% off per active referral, up to ' + r.maxPct + '%. Your discount: <b>' + r.pct + '%</b> · ' + r.active + ' active.</p><code>' + esc(r.code) + '</code><button class="copy-code" id="copyReferral" type="button" aria-label="Copy referral code" title="Copy referral code">⧉ Copy</button><span id="refCopyStatus" role="status"></span>';
    $('copyReferral').onclick = function(){
      function fallback(){ var input = document.createElement('textarea'); input.value = r.code; document.body.appendChild(input); input.select(); var ok = document.execCommand('copy'); input.remove(); $('refCopyStatus').textContent = ok ? ' Copied!' : ' Select the code to copy it.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(r.code).then(function(){$('refCopyStatus').textContent=' Copied!';}).catch(fallback); else fallback();
    };
  }
  var pcDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1), pcRequest = 0, pcLoading = false, pcModel = null, pcShown_ = false;
  function syncPinEntry() {
    $('pinEnter').disabled = pinChecking;                // update 63: the PIN never waits for the calendar
    $('btnUnlock').disabled = pinChecking;
    $('pinLoadStatus').hidden = true;                 // update 59: the full-screen loader shows instead
    $('pinCalendar').setAttribute('aria-busy', String(pcLoading));
    $('pcDownload').disabled = pcLoading || !pcModel;
  }
  /* ---------- update 63: the PIN screen opens without waiting ----------
   * Kept on this device: the last subscription answer (only that the app may open, the plan's end date and the
   * business name: no key, email or payment details) and the last PIN-calendar month (booked times only, no guest
   * details). Reopening the app shows the PIN screen and the calendar from them at once; the server's answer (ONE
   * call that also brings the calendar month) replaces them a moment later. The server still checks the
   * subscription and the PIN on every call. */
  var LIC_MEM_KEY = 'rd_lic_mem', PCAL_MEM_KEY = 'rd_pcal_mem', LIC_SHELL = false, PC_WAIT = false, PC_PRE = null;
  function todayYmd_() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function licRemember_(l) {
    try {
      if (!l || l.shell || !LKEY || PROVIDER) return;
      if (l.role === 'Marketer') { localStorage.removeItem(LIC_MEM_KEY); return; }      // update 69: never opens the PIN screen from memory
      if (!l.allowed || l.adminView) { if (!l.allowed && l.reason !== 'unreachable') localStorage.removeItem(LIC_MEM_KEY); return; }
      localStorage.setItem(LIC_MEM_KEY, JSON.stringify({ k: LKEY, at: Date.now(), enabled: !!l.enabled, hosted: !!l.hosted, lifetime: !!l.lifetime,
        expiresAt: Number(l.expiresAt) || 0, expiry: String(l.expiry || ''), business: String(l.business || '').slice(0, 80) }));
    } catch (e) {}
  }
  function licShell_() {
    try {
      if (!LKEY || PROVIDER) return null;
      var m = JSON.parse(localStorage.getItem(LIC_MEM_KEY) || 'null');
      if (!m || m.k !== LKEY || Date.now() - Number(m.at || 0) > 7 * 86400000) return null;
      if (!m.lifetime && ((m.expiresAt && m.expiresAt <= Date.now()) || (!m.expiresAt && m.expiry && m.expiry < todayYmd_()))) return null;
      return { shell: true, enabled: !!m.enabled, allowed: true, hosted: !!m.hosted, lifetime: !!m.lifetime, expiresAt: m.expiresAt, expiry: m.expiry, business: m.business };
    } catch (e) { return null; }
  }
  function pcMemRaw_() { try { var m = JSON.parse(localStorage.getItem(PCAL_MEM_KEY) || 'null'); return m && m.k === LKEY ? m : null; } catch (e) { return null; } }
  function pcMem_(y, m, resort) {
    var x = pcMemRaw_();
    return x && x.y === y && x.m === m && (!resort || x.resort === resort) && Date.now() - Number(x.at || 0) < 7 * 86400000 ? x.r : null;
  }
  function pcRemember_(r, y, m) {
    try {
      if (r && r.ok && !r.enabled) { localStorage.removeItem(PCAL_MEM_KEY); return; }
      if (r && r.ok && r.enabled && LKEY && !PROVIDER) localStorage.setItem(PCAL_MEM_KEY, JSON.stringify({ k: LKEY, y: y, m: m, resort: r.resort, at: Date.now(), r: r }));
    } catch (e) {}
  }
  function pcArgs_() {
    var y = pcDate.getFullYear(), m = pcDate.getMonth(), mem = pcMemRaw_();
    return { y: y, m: m, resort: $('pcResort').value || (mem && mem.resort) || '', from: addDays(dstr(y, m, 1), -2) + ' 00:00', to: addDays(dstr(y, m + 1, 1), 2) + ' 00:00' };
  }
  function pcTake_(l, a) {
    PC_PRE = (a && l && l.pcal) ? { k: LKEY, y: a.y, m: a.m, asked: a.resort, at: Date.now(), r: l.pcal } : null;
    if (l) delete l.pcal;
  }
  /** First open of the app: the remembered answer shows the PIN screen at once, the real one follows. */
  function bootStart_() {
    if (signupMkOpen_()) return;      // update 72
    var sh = licShell_();
    if (!sh) { bootLicense(false); return; }
    LIC_SHELL = true; PC_WAIT = true;
    var eb = EARLY_BOOT;      // update 93: taken before applyLicense (resuming the session uses it up)
    applyLicense(sh);
    var req = ++licReq, a = TOKEN ? null : pcArgs_();
    if (!a) PC_WAIT = false;
    var ask = function(){
      google.script.run
        .withSuccessHandler(function(l){ if (req !== licReq) return; PC_WAIT = false; pcTake_(l, a); applyLicenseFresh_(l); })
        .withFailureHandler(function(e){ if (req !== licReq) return; PC_WAIT = false; LIC_SHELL = false; if (isShown_($('pinScreen')) && !TOKEN) loadPinCalendar(); OFF.down(e); })
        .getLicenseStatus(false, LKEY, a);
    };
    if (!a && eb && TOKEN && eb.token === TOKEN) {      // update 93: the reopened session's app data brings the subscription status (one call, not two)
      eb.onLic = function(l){ if (req !== licReq) return; if (l) applyLicenseFresh_(l); else ask(); };
      if (eb.done) earlyLic_(eb);
      return;
    }
    ask();
  }
  function applyLicenseFresh_(l) {
    LIC_SHELL = false;
    if (l && 'ann' in l) annShow_(l.ann);      // update 80
    if (!l || !l.allowed || (l.role === 'Marketer' && !l.adminView && !PROVIDER)) { if (TOKEN) lockApp('', true); applyLicense(l); return; }      // update 69: a Marketer key
    LIC = l; licRemember_(l); clearTimeout(licTimer); licTimer = null; renderSub(LIC);
    if (isShown_($('pinScreen')) && !TOKEN) loadPinCalendar();
  }
  function pcShow_(r, year, month) {
    var box = $('pinCalendar');
    if (r && r.ok && !r.enabled) { box.hidden = true; pcPubSync_(null); pcRemember_(r, year, month); return; }
    if (!r || !r.ok) { $('pcStatus').textContent = r && r.busy ? 'Please wait a minute, then refresh. You can still sign in below.' : 'Calendar unavailable. Refresh to try again, or sign in below.'; return; }
    try {
      $('pcStatus').textContent = ''; $('pcResort').innerHTML = r.resorts.map(function(nm){return '<option value="' + attr(nm) + '">' + esc(nm) + ((r.off || []).indexOf(nm) >= 0 ? ' (Not available)' : '') + '</option>';}).join(''); $('pcResort').value = r.resort;
      var poff = (r.off || []).filter(function(n){ return (r.multi && r.multi.on) || n === r.resort; });      // update 99: marked without the reason
      if (poff.length) $('pcStatus').textContent = (r.multi && r.multi.on ? poff.join(', ') + ': not' : 'Not') + ' accepting bookings right now.';
      $('pcGrid').classList.toggle('rl-dim', poff.length > 0 && !(r.multi && r.multi.on));
      $('pcHeading').textContent = r.business ? r.business + ' · Booking calendar' : 'Booking calendar'; bizSave_(r.business);
      var pmv = !!(r.multi && r.multi.on);      // update 86: Calendar Multi View
      $('pcResort').hidden = pmv; $('pcMvChips').hidden = !pmv; $('pcLegend').classList.toggle('mvon', pmv); $('pcGrid').classList.toggle('mv-grid', pmv);
      PC_LAST = { r: r, y: year, m: month };
      if (pmv) {
        $('pcResort').value = ''; pcPubSync_(null);
        pcModel = MV.model(r.list || [], { y: year, m: month, hol: holMap_(r.holidays), rs: r.multi.rs, order: r.resorts, resorts: r.resorts, pin: true }); pcModel.biz = r.business;
        $('pcGrid').innerHTML = MV.html(pcModel);
        $('pcMvChips').innerHTML = MV.chipsHtml(pcModel); $('pcKey').innerHTML = MV.keyHtml(pcModel);
        $('pcLegend').hidden = false;
        pcRemember_(r, year, month);
        return;
      }
      pcPubSync_(r);      // update 68
      var times = (r.types || {})[r.resort] || defaultTimes();
      pcModel = buildCalModel(r.list || [], {y:year, m:month, resort:r.resort, types:times, shades:r.shades || null, hol:holMap_(r.holidays)}); pcModel.types = times; pcModel.c1 = r.c1; pcModel.c2 = r.c2;      // update 97 (Code 85)
      $('pcGrid').innerHTML = calendarHtml(pcModel);
      $('pcKey').innerHTML = keyHtml_(r.resort, times);
      $('pcLegend').hidden = false;
      pcRemember_(r, year, month);
    } catch (e) {
      pcModel = null;
      $('pcGrid').innerHTML = ''; $('pcLegend').hidden = true;
      $('pcStatus').textContent = 'Could not display the calendar. Refresh to try again, or sign in below.';
    }
  }
  function loadPinCalendar() {
    var box = $('pinCalendar'), seq = ++pcRequest, key = LKEY, year = pcDate.getFullYear(), month = pcDate.getMonth();
    if (!(window.google && google.script) || (LIC && !LIC.allowed)) { box.hidden = true; pcLoading = false; syncPinEntry(); return; }
    box.hidden = false; pcModel = null;
    $('pcMonth').textContent = MONTHS[month] + ' ' + year;
    var want = $('pcResort').value, pre = PC_PRE; PC_PRE = null;
    if (want && $('pcPub').getAttribute('data-r') && $('pcPub').getAttribute('data-r') !== want) pcPubSync_(null);      // update 68
    function finish() { pcLoading = false; pcShown_ = true; syncPinEntry(); }
    if (pre && pre.k === key && pre.y === year && pre.m === month && (!want || pre.asked === want) && Date.now() - pre.at < 120000) { pcShow_(pre.r, year, month); finish(); return; }
    var mem = pcMem_(year, month, want);
    if (mem) pcShow_(mem, year, month);
    else { $('pcGrid').innerHTML = ''; $('pcLegend').hidden = true; $('pcStatus').textContent = 'Loading the calendar...'; }
    pcLoading = !mem; syncPinEntry();
    if (PC_WAIT) return;                                  // the subscription answer brings this month
    RUN.withSuccessHandler(function(r){
      if (seq !== pcRequest || key !== LKEY) return;
      pcShow_(r, year, month); finish();
    }).withFailureHandler(function(){ if(seq !== pcRequest || key !== LKEY) return; if (!mem) { box.hidden=false; $('pcGrid').innerHTML=''; $('pcStatus').textContent='Could not load the calendar. Refresh to try again, or sign in below.'; } finish(); })
      .getPublicCalendar(key, want || (pcMemRaw_() || {}).resort || '', addDays(dstr(year, month, 1), -2) + ' 00:00', addDays(dstr(year, month+1, 1), 2) + ' 00:00');
  }
  $('pcPrev').onclick = function(){pcDate.setMonth(pcDate.getMonth()-1); loadPinCalendar();}; $('pcNext').onclick = function(){pcDate.setMonth(pcDate.getMonth()+1); loadPinCalendar();}; $('pcResort').onchange = loadPinCalendar; $('pcRefresh').onclick = loadPinCalendar;
  $('pcToday').onclick = function(){ var now = new Date(); pcDate = new Date(now.getFullYear(), now.getMonth(), 1); loadPinCalendar(); };
  $('pcDownload').onclick = function(){ if (pcModel && !pcLoading) calPicture_(pcModel, pcLogo_(pcModel.multi ? '*' : pcModel.resort)); };
  // update 98: the PIN screen's picture gets its logo when Download is tapped (Code 86); kept until the page closes. None or an older server = no logo
  var PC_LOGO = {};
  function pcLogo_(resort) {
    var key = LKEY, id = key + '|' + resort;
    return function () {
      if (PC_LOGO[id] !== undefined) return PC_LOGO[id];
      return new Promise(function (ok) {
        google.script.run.withSuccessHandler(function (r) { if (r && r.ok) PC_LOGO[id] = r.logo || ''; ok(r && r.logo || ''); }).withFailureHandler(function () { ok(''); }).getPublicCalendarLogo(key, resort);
      });
    };
  }
  /* ---------- DAY DETAILS: tap a date on either calendar ----------
   * Signed in: guest names, exact times, type, payment status and notes come from getDayDetails.
   * PIN-page calendar (not signed in): only the booked times and types are shown, never guest details. */
  function hrTxt_(h) {
    var mins = Math.round(h * 60), hh = Math.floor(mins / 60) % 24, mm = mins % 60;
    return (hh % 12 || 12) + ':' + pad2(mm) + ' ' + (hh >= 12 ? 'PM' : 'AM');
  }
  function fullDT_(str) {
    var d = pdate(str);
    return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate() + ', ' + d.getFullYear() + ' · ' + hrTxt_(d.getHours() + d.getMinutes() / 60);
  }
  var dayReq = 0;
  function dayBar_(items) {
    $('dayBar').innerHTML = '<span class="noon"></span>' + items.map(function(x){
      return '<i style="left:' + (x.a / 24 * 100).toFixed(2) + '%;width:' + ((x.z - x.a) / 24 * 100).toFixed(2) + '%;background:' + (TYPE_COLORS[x.type] || TYPE_COLORS.custom) + '" title="' + esc(hrTxt_(x.a) + ' - ' + hrTxt_(x.z)) + '"></i>';
    }).join('');
  }
  function typeChip_(t, b) { t = TYPE_COLORS[t] ? t : 'custom'; return '<span class="dd-type" style="background:' + TYPE_COLORS[t] + ';color:' + TYPE_TEXT[t] + '">' + esc(b ? bookingTypeName({bookType:t, checkIn:b.checkIn, checkOut:b.checkOut}, b.resort) : TYPE_LABELS[t]) + '</span>'; }
  function openDayDetails(model, ds, signedIn) {
    if (model && model.multi) { MV.openDay(model, ds, signedIn); return; }      // update 86
    if (model && model.shades) applyShades(model.shades);
    var cell = null; (model && model.cells || []).forEach(function(c){ if (c.ds === ds) cell = c; });
    if (!cell) return;
    var d = pdate(ds + ' 00:00'), list = cell.list || [];
    $('dayTitle').textContent = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    $('daySub').textContent = model.resort + ' · ' + (list.length ? list.length + ' booking' + (list.length > 1 ? 's' : '') + ' on this date' : 'No bookings on this date');
    var dh = $('dayHol');      // update 51: the holiday name above the bookings
    dh.innerHTML = (cell.hol || []).map(function(h){ return '<div><b>' + esc(h.n) + '</b><small>' + esc(HOL_TYPE_TXT[h.t] || HOL_TYPE_TXT.O) + '</small></div>'; }).join('');
    dh.hidden = !(cell.hol && cell.hol.length);
    dayBar_(list);
    $('dayBg').style.display = 'flex';
    if (!list.length) { $('dayList').innerHTML = '<div class="dd-empty">This date is open all day.</div>'; return; }
    function timeRows(x) {
      return '<dt>Check-in</dt><dd>' + esc(fullDT_(x.checkIn)) + '</dd><dt>Check-out</dt><dd>' + esc(fullDT_(x.checkOut)) + '</dd>' +
             '<dt>On this date</dt><dd>' + esc(hrTxt_(x.a) + ' – ' + (x.z >= 24 ? '11:59 PM' : hrTxt_(x.z))) + '</dd>';
    }
    if (!signedIn) {
      $('dayList').innerHTML = list.map(function(x){
        return '<div class="dd-card" style="border-left-color:' + (TYPE_COLORS[x.type] || TYPE_COLORS.custom) + '"><h4>Guest ' + (x.guest || '?') + '</h4>' + typeChip_(x.type, x) +
               '<dl class="dd-grid">' + timeRows(x) + '</dl></div>';
      }).join('') + '<div class="dd-empty" style="padding:8px 0;font-size:12.5px">Guest names and payment details are shown after you sign in with your PIN.</div>';
      return;
    }
    $('dayList').innerHTML = skelCards(2);
    var req = ++dayReq;
    RUN.withSuccessHandler(function(rows){
        if (req !== dayReq) return;
        rows = rows || [];
        if (!rows.length) { $('dayList').innerHTML = '<div class="dd-empty">No active bookings were found for this date.</div>'; return; }
        $('dayList').innerHTML = rows.map(function(r){
          var t = TYPE_COLORS[r.bookType] ? r.bookType : 'custom', seg = dayHours_({s:pdate(r.checkIn), e:pdate(r.checkOut)}, ds) || [0, 0];
          var g = null; list.forEach(function(x){ if (x.checkIn === r.checkIn && x.checkOut === r.checkOut && !g) g = x; });
          var x = {checkIn:r.checkIn, checkOut:r.checkOut, a:seg[0], z:seg[1]};
          var paid = r.settled ? '<span class="dd-badge ok">Fully paid</span>' : '<span class="dd-badge due">Balance due ' + esc(peso(r.balance)) + '</span>';
          var rowsHtml = timeRows(x) +
            (r.pax ? '<dt>Guests (pax)</dt><dd>' + esc(r.pax) + '</dd>' : '') +
            (r.contact ? '<dt>Contact #</dt><dd>' + esc(r.contact) + '</dd>' : '') +
            '<dt>Booking fee</dt><dd>' + esc(peso(r.bookingFee)) + (r.additionalFees ? ' + ' + esc(peso(r.additionalFees)) + ' fees' : '') + (r.extraCharges ? ' + ' + esc(peso(r.extraCharges)) + ' extra' : '') + '</dd>' +
            '<dt>Down payment</dt><dd>' + esc(peso(r.downPayment)) + (r.mode ? ' · ' + esc(r.mode) : '') + '</dd>' +
            (r.paidLater ? '<dt>Paid later</dt><dd>' + esc(peso(r.paidLater)) + '</dd>' : '') +
            '<dt>Payment</dt><dd>' + paid + '</dd>' +
            (r.marketer ? '<dt>Referred by</dt><dd>' + esc(r.marketer) + '</dd>' : '');
          return '<div class="dd-card" style="border-left-color:' + TYPE_COLORS[t] + '"><h4>' + esc(r.name || 'Guest') + ' <small>' + (g && g.guest ? 'Guest ' + g.guest + ' · ' : '') + 'Invoice ' + esc(r.invoiceNo) + '</small></h4>' +
                 typeChip_(t, r) + '<dl class="dd-grid">' + rowsHtml + '</dl>' + (r.notes ? '<div class="dd-notes">' + esc(r.notes) + '</div>' : '') + '</div>';
        }).join('');
      })
      .withFailureHandler(function(e){ if (req !== dayReq) return; if (authFail(e)) return; $('dayList').innerHTML = '<div class="dd-empty">Could not load the details: ' + esc(e.message) + '</div>'; })
      .getDayDetails(TOKEN, model.resort, ds);
  }
  function wireDayCells_(gridId, getModel, signedIn) {
    var grid = $(gridId); if (!grid) return;
    function go(e) { var c = e.target.closest && e.target.closest('.cal-cell[data-ds], .mv-hit[data-ds]'); if (c && grid.contains(c)) openDayDetails(getModel(), c.getAttribute('data-ds'), signedIn()); }
    grid.addEventListener('click', go);
    grid.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
  }
  wireDayCells_('calGrid', function(){ return calModel; }, function(){ return !!TOKEN; });
  wireDayCells_('pcGrid', function(){ return pcModel; }, function(){ return false; });
  $('btnDayClose').addEventListener('click', function(){ dayReq++; $('dayBg').style.display = 'none'; });
  $('dayBg').addEventListener('click', function(e){ if (e.target === this) { dayReq++; this.style.display = 'none'; } });

  /* ---------- MODAL SCROLL LOCK ----------
   * While any popup (every .modal-bg) is showing, the page behind it can't scroll; it unlocks when the last one closes. */
  (function () {
    var root = document.documentElement, queued = false;
    function sync() {
      queued = false;
      var open = false, all = document.querySelectorAll('.modal-bg');
      for (var i = 0; i < all.length && !open; i++) { if (all[i].style.display && all[i].style.display !== 'none') open = getComputedStyle(all[i]).display !== 'none'; }
      root.classList.toggle('modal-open', open);
    }
    function later() { if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(sync); } }
    try { new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); } catch (e) {}
    sync();
    window.RD_syncScrollLock = sync;
  })();

  /* ---------- KEYBOARD: keep the field you are typing in visible ----------
   * On phones (and the Android app) the on-screen keyboard covers the lower half of the screen. When a field gets
   * focus, and again when the keyboard finishes opening, the field is scrolled to the middle of what is still visible. */
  (function () {
    var root = document.documentElement, vv = window.visualViewport, t1 = null;
    function isField(el) {
      if (!el || !el.tagName) return false;
      var tag = el.tagName, type = (el.type || '').toLowerCase();
      return tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && ['checkbox','radio','button','submit','file','color','range','hidden'].indexOf(type) < 0) || el.isContentEditable;
    }
    function touch() { return (navigator.maxTouchPoints || 0) > 0 || (window.matchMedia && matchMedia('(pointer: coarse)').matches); }
    function keyboardOpen() { return !!(vv && vv.height < window.innerHeight * 0.78); }
    function reveal() {
      var el = document.activeElement; if (!isField(el)) return;
      try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); } catch (e) { try { el.scrollIntoView(false); } catch (e2) {} }
    }
    function sync() { root.classList.toggle('kb-open', isField(document.activeElement) && (keyboardOpen() || !vv)); }
    document.addEventListener('focusin', function (e) {
      if (!touch() || !isField(e.target)) return;
      root.classList.add('kb-open');                       // make room first, then scroll (twice: before and after the keyboard opens)
      clearTimeout(t1); setTimeout(reveal, 60); t1 = setTimeout(function () { sync(); reveal(); }, 420);
    });
    document.addEventListener('focusout', function () { setTimeout(sync, 120); });
    if (vv) vv.addEventListener('resize', function () { sync(); if (keyboardOpen()) reveal(); });
  })();

  /* ---------- PHONE APP: stay signed in + Back button ----------
   * Stay signed in: after the PIN, this device keeps the session (with its license key) in localStorage, so closing
   * and reopening the app (or the phone clearing it from memory) continues where it was. The server still decides:
   * a session ends after SESSION_SECONDS without use (6 hours in Code.gs) and then the PIN is asked again.
   * Lock, an expired session or another license key removes it. Provider dashboards are never kept.
   * Back button / back gesture: closes the open pop-up (with its own Cancel/Close button), then returns from a screen
   * to the menu (the booking form asks first when it has unsaved changes), then "Press back again to exit".
   * Keep this block when updating Index.html. */
  var SESSION_STORE_KEY = 'bk_session', SESSION_KEEP_DAYS = 7, SESSION_SERVER_HOURS = 6;
  function saveSession_() {
    setTimeout(function () {
      try { if (TOKEN && TOKEN !== 'dev' && TOKEN !== 'offline' && !PROVIDER && LKEY) localStorage.setItem(SESSION_STORE_KEY, JSON.stringify({ t: TOKEN, k: LKEY, at: Date.now() })); } catch (e) {}
    }, 0);
  }
  function clearSession_() { try { localStorage.removeItem(SESSION_STORE_KEY); } catch (e) {} }
  /** The saved session of this device if it can still be used, else null (and an unusable one is forgotten). */
  function savedSession_() {
    try {
      if (TOKEN || PROVIDER || /[?&]admin=/.test(location.search)) return null;
      var s = JSON.parse(localStorage.getItem(SESSION_STORE_KEY) || 'null');
      if (!s || !s.t || s.k !== LKEY || Date.now() - Number(s.at || 0) > SESSION_KEEP_DAYS * 86400000) { clearSession_(); return null; }
      if (typeof Bio !== 'undefined' && Bio.on()) { clearSession_(); return null; }      // update 59: biometric login asks every time the app opens
      // The server forgets a session after 6 hours without use; an older one would only fail, so go straight to the PIN.
      if (Date.now() - Number(s.at || 0) > SESSION_SERVER_HOURS * 3600000) { clearSession_(); return null; }
      return s;
    } catch (e) { return null; }
  }
  function resumeSession_() {
    var s = savedSession_(); if (!s) return false;
    unlock(String(s.t));                              // the server checks it: if it has ended, the PIN screen comes back
    return true;
  }
  /* Update 46: reopening the app asks for the subscription status AND the app data at the same time (they used to come
   * one after the other, a whole extra wait). The data is only used once the subscription check says the app may open;
   * if the session has ended, the PIN screen comes as before. */
  var EARLY_BOOT = null;
  function earlyBootstrap_() {
    var s = savedSession_(); if (!s || !(window.google && google.script)) return;
    var e = EARLY_BOOT = { token: String(s.t), done: false };
    google.script.run
      .withSuccessHandler(function(b){ e.done = true; e.ok = true; e.val = b; if (e.wait) e.wait(); earlyLic_(e); })
      .withFailureHandler(function(err){ e.done = true; e.ok = false; e.err = err; if (e.wait) e.wait(); earlyLic_(e); })
      .getSessionBootstrap(e.token, (function(){ var o = bootOpts_(); o.lic = 1; return o; })());      // update 93: lic = the subscription status too (Code 82)
  }
  /** update 93: hands the subscription status that came with the app data to bootStart_ (null = ask for it as before) */
  function earlyLic_(e) { var f = e.onLic; if (!f) return; e.onLic = null; f(e.ok && e.val && e.val.lic && typeof e.val.lic === 'object' ? e.val.lic : null); }
  document.addEventListener('visibilitychange', function () {       // keep the "last used" time fresh while the app is in use
    if (document.visibilityState === 'hidden' && TOKEN) saveSession_();
  });

  /* ---------- payment receipt viewer (update 64; server: getProofImage, Code update 46) ----------
   * Rows of the Bookings list and Closed bookings show a receipt badge when the booking has payment screenshots
   * (b.proofs); the edit form shows "View receipt". The viewer loads one picture at a time, keeps the ones it has
   * loaded while it is open and fetches the next one in the background. Prev/next with the arrows, the keyboard or a
   * sideways swipe; zoom with the button, a double-tap/double-click, a pinch or the mouse wheel (drag to move around);
   * rotate in quarter turns; Download goes through DL.save (the saved download folder); Open original shows the full
   * picture in a new tab. On phones in the Modern interface, dragging the sheet down closes it. */
  var RV_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 7.5h6M9 11.5h6M9 15.5h3.5"/></svg>';
  function rvBadge_(inv, n, name, small) {
    n = Number(n) || 0; if (n < 1 || !inv) return '';
    var what = n === 1 ? 'payment receipt' : n + ' payment receipts';
    return '<button type="button" class="rv-badge' + (small ? ' sm' : '') + '" data-rv="' + attr(inv) + '" data-rvn="' + n + '" data-rvname="' + attr(name || '') + '" title="View ' + what + '" aria-label="View ' + what + ' for ' + attr(inv) + '">' +
      RV_ICON + (small ? (n > 1 ? n : '') : (n > 1 ? n + ' receipts' : 'Receipt')) + '</button>';
  }
  function rvFormSync_() {
    var n = editing && editing.proofs || 0;
    $('rvForm').style.display = n ? 'flex' : 'none';
    if (n) { $('rvFormTxt').textContent = n === 1 ? 'Payment receipt on file' : n + ' payment receipts on file'; $('btnRvForm').textContent = n === 1 ? 'View receipt' : 'View receipts'; }
  }
  var RV = (function () {
    var st = null, PHONE = window.matchMedia ? matchMedia('(max-width:640px)') : null;
    var ARROW = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    function img() { return $('rvImg'); }
    function blobOf(b64, mime) { var bin = atob(b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); }
    function msg(t, spin) { $('rvMsg').innerHTML = t ? (spin ? '<span class="rv-spin"></span>' : '') + esc(t) : ''; }
    function open(inv, n, name) {
      if (!inv || !TOKEN) return;
      if (st) close();
      st = { inv: String(inv), name: name || '', n: Math.max(1, Number(n) || 1), i: 0, img: {}, z: 1, rot: 0, tx: 0, ty: 0 };
      $('rvCard').style.transform = ''; $('rvBg').style.backgroundColor = '';
      $('rvBg').style.display = 'flex';
      go(0);
      setTimeout(function () { try { $('btnRvX').focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
    function close() {
      if (st) Object.keys(st.img).forEach(function (k) { if (st.img[k].url) URL.revokeObjectURL(st.img[k].url); });
      st = null; $('rvBg').style.display = 'none'; img().removeAttribute('src'); msg('');
    }
    function go(i) {
      if (!st) return;
      st.i = Math.max(0, Math.min(st.n - 1, i)); st.z = 1; st.rot = 0; st.tx = st.ty = 0;
      put();
      if (!st.img[st.i]) load(st.i);
      if (st.i + 1 < st.n) load(st.i + 1);                      // the next one, so it shows at once
    }
    function load(i) {
      if (!st || st.img[i]) return;
      var s = st; s.img[i] = { loading: true };
      RUN.withSuccessHandler(function (r) {
          if (st !== s) return;
          if (r && r.n) s.n = r.n;
          if (!r || !r.ok) s.img[i] = { err: (r && r.message) || 'This receipt could not be loaded.' };
          else { var b = blobOf(r.data, r.mime || 'image/jpeg'); s.img[i] = { url: URL.createObjectURL(b), blob: b, name: r.name, at: r.at, mime: r.mime }; }
          if (s.i === i) put(); else paint();
        })
        .withFailureHandler(function (e) {
          if (st !== s) return;
          if (authFail(e)) { close(); return; }
          s.img[i] = { err: 'This receipt could not be loaded. ' + ((e && e.message) || '') };
          if (s.i === i) put();
        })
        .getProofImage(TOKEN, s.inv, i);
    }
    function cur() { return st && st.img[st.i]; }
    function paint() {
      var it = cur(), ok = !!(it && it.url);
      $('rvTitle').textContent = st.n > 1 ? 'Payment receipt ' + (st.i + 1) + ' of ' + st.n : 'Payment receipt';
      $('rvSub').textContent = [st.inv, st.name, it && it.at ? 'Uploaded ' + fmtDateTime(String(it.at).replace(' ', 'T')) : ''].filter(Boolean).join(' · ');
      $('btnRvPrev').hidden = st.i <= 0; $('btnRvNext').hidden = st.i >= st.n - 1;
      var d = ''; if (st.n > 1) for (var k = 0; k < st.n; k++) d += '<i' + (k === st.i ? ' class="on"' : '') + '></i>';
      $('rvDots').innerHTML = d;
      $('btnRvZoom').disabled = $('btnRvRot').disabled = $('btnRvDl').disabled = !ok;
      $('rvOpen').classList.toggle('off', !ok); $('rvOpen').href = ok ? it.url : '#';
      $('btnRvZoom').querySelector('span').textContent = st.z > 1 ? 'Fit' : 'Zoom';
    }
    function put() {
      var it = cur(), im = img();
      paint();
      if (!it || it.loading) { msg('Loading receipt...', true); im.style.visibility = 'hidden'; return; }
      if (it.err) { msg(it.err); im.style.visibility = 'hidden'; im.removeAttribute('src'); return; }
      msg('');
      if (im.getAttribute('src') !== it.url) { im.style.visibility = 'hidden'; im.onload = function () { im.style.visibility = ''; apply(false); }; im.src = it.url; }
      else { im.style.visibility = ''; apply(false); }
    }
    // the picture's size on screen: fitted to the stage, turned, zoomed and moved
    function fit() {
      var s = $('rvStage'), im = img(), W = s.clientWidth, H = s.clientHeight, w = im.offsetWidth || 1, h = im.offsetHeight || 1, odd = st.rot % 180 !== 0;
      var f = odd ? Math.min(W / h, H / w) : 1;
      return { W: W, H: H, w: (odd ? h : w) * f * st.z, h: (odd ? w : h) * f * st.z, f: f };
    }
    function clamp() {
      var m = fit(), mx = Math.max(0, (m.w - m.W) / 2), my = Math.max(0, (m.h - m.H) / 2);
      st.tx = Math.max(-mx, Math.min(mx, st.tx)); st.ty = Math.max(-my, Math.min(my, st.ty));
      return m;
    }
    function apply(anim, extraX) {
      if (!st) return;
      var m = clamp(), im = img();
      im.classList.toggle('anim', !!anim);
      im.style.transform = 'translate(' + (st.tx + (extraX || 0)) + 'px,' + st.ty + 'px) rotate(' + st.rot + 'deg) scale(' + (m.f * st.z) + ')';
      $('rvStage').classList.toggle('zoomed', st.z > 1);
      $('btnRvZoom').querySelector('span').textContent = st.z > 1 ? 'Fit' : 'Zoom';
      var zl = $('rvZl'); zl.textContent = Math.round(st.z * 100) + '%'; zl.classList.toggle('on', st.z > 1);
    }
    function zoomTo(z, cx, cy) {                                  // cx, cy: the point to keep still, from the stage centre
      var z0 = st.z; z = Math.max(1, Math.min(5, z));
      if (cx !== undefined) { st.tx = cx - (cx - st.tx) * z / z0; st.ty = cy - (cy - st.ty) * z / z0; }
      st.z = z; if (z === 1) { st.tx = st.ty = 0; }
    }
    function fromCentre(x, y) { var r = $('rvStage').getBoundingClientRect(); return [x - r.left - r.width / 2, y - r.top - r.height / 2]; }
    function toggleZoom(x, y) { if (!cur() || !cur().url) return; if (st.z > 1) zoomTo(1); else { var c = x === undefined ? [0, 0] : fromCentre(x, y); zoomTo(2.5, c[0], c[1]); } apply(true); }
    function rotate() { if (!cur() || !cur().url) return; st.rot = (st.rot + 90) % 360; st.z = 1; st.tx = st.ty = 0; apply(true); }
    function download() {
      var it = cur(); if (!it || !it.blob) return;
      var ext = /png/.test(it.mime) ? 'png' : /webp/.test(it.mime) ? 'webp' : /gif/.test(it.mime) ? 'gif' : 'jpg';
      var name = 'Receipt_' + st.inv.replace(/[^\w.-]+/g, '') + (st.n > 1 ? '_' + (st.i + 1) : '') + '.' + ext;
      var go = function () { DLO.run('Payment receipt', function () { return DL.save(it.blob, name); }, go).then(function (s) { dlDone_(s, 'Payment receipt downloaded.'); }, function () {}); };      // update 97
      go();
    }
    // ----- touch: pinch, pan, swipe sideways (next/previous), drag down (close; Modern, phones), double-tap -----
    var T = null, lastTap = 0;
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy) || 1; }
    function downOk() { return !UiTheme.classic() && PHONE && PHONE.matches; }
    function dragCard(dy) {
      var c = $('rvCard'); c.style.transition = 'none'; c.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
      $('rvBg').style.backgroundColor = dy ? 'rgba(2,6,23,' + Math.max(0, .8 - dy / c.offsetHeight * .8).toFixed(3) + ')' : '';
    }
    function endCard(close_) {
      var c = $('rvCard'); c.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
      if (close_) { c.style.transform = 'translateY(100%)'; setTimeout(function () { c.style.transition = ''; $('btnRvX').click(); c.style.transform = ''; $('rvBg').style.backgroundColor = ''; }, 200); }
      else { c.style.transform = ''; $('rvBg').style.backgroundColor = ''; setTimeout(function () { c.style.transition = ''; }, 230); }
    }
    function tStart(e) {
      if (!st) return;
      var t = e.touches;
      if (t.length === 2) { T = { pinch: true, d0: dist(t), z0: st.z, c: fromCentre((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2), tx0: st.tx, ty0: st.ty }; return; }
      if (t.length !== 1) return;
      var inHead = !!e.target.closest('header,.rv-grip');
      T = { x0: t[0].clientX, y0: t[0].clientY, tx0: st.tx, ty0: st.ty, t0: Date.now(), mode: inHead ? (downOk() ? 'down' : 'none') : '', dx: 0, dy: 0 };
    }
    function tMove(e) {
      if (!st || !T) return;
      var t = e.touches;
      if (T.pinch && t.length === 2) {
        st.z = T.z0; st.tx = T.tx0; st.ty = T.ty0; zoomTo(T.z0 * dist(t) / T.d0, T.c[0], T.c[1]); apply(false);
        if (e.cancelable) e.preventDefault(); return;
      }
      if (T.pinch || t.length !== 1) return;
      T.dx = t[0].clientX - T.x0; T.dy = t[0].clientY - T.y0;
      if (!T.mode) {
        if (Math.abs(T.dx) < 8 && Math.abs(T.dy) < 8) return;
        T.mode = st.z > 1 ? 'pan' : Math.abs(T.dx) > Math.abs(T.dy) ? (st.n > 1 ? 'swipe' : 'none') : (T.dy > 0 && downOk() ? 'down' : 'none');
      }
      if (T.mode === 'pan') { st.tx = T.tx0 + T.dx; st.ty = T.ty0 + T.dy; apply(false); }
      else if (T.mode === 'swipe') apply(false, T.dx * ((T.dx > 0 && st.i === 0) || (T.dx < 0 && st.i === st.n - 1) ? .3 : 1));
      else if (T.mode === 'down') dragCard(Math.max(0, T.dy));
      if (T.mode !== 'none' && e.cancelable) e.preventDefault();
    }
    function tEnd(e) {
      if (!st || !T) return;
      var g = T; if (e.touches.length) { if (g.pinch) T = null; return; }
      T = null;
      if (g.pinch) { if (st.z < 1.05) { zoomTo(1); apply(true); } return; }
      var quick = Date.now() - g.t0 < 250;
      if (g.mode === 'swipe') {
        if (g.dx < -60 && st.i < st.n - 1) go(st.i + 1); else if (g.dx > 60 && st.i > 0) go(st.i - 1); else apply(true);
      } else if (g.mode === 'down') {
        endCard(g.dy > $('rvCard').offsetHeight * .25 || (g.dy > 40 && g.dy / Math.max(1, Date.now() - g.t0) > .6));
      } else if (!g.mode && quick && !e.target.closest('button,a')) {             // a tap: two quick ones zoom
        var now = Date.now();
        if (now - lastTap < 300) { lastTap = 0; toggleZoom(g.x0, g.y0); if (e.cancelable) e.preventDefault(); } else lastTap = now;
      }
    }
    // ----- mouse: double-click zoom, drag to move when zoomed, wheel zoom -----
    var M = null;
    function init() {
      $('btnRvPrev').innerHTML = ARROW('M15 5l-7 7 7 7'); $('btnRvNext').innerHTML = ARROW('M9 5l7 7-7 7');
      var card = $('rvCard'), stage = $('rvStage');
      card.addEventListener('touchstart', tStart, { passive: true });
      card.addEventListener('touchmove', tMove, { passive: false });
      card.addEventListener('touchend', tEnd); card.addEventListener('touchcancel', tEnd);
      stage.addEventListener('dblclick', function (e) { if (e.target.closest('button')) return; toggleZoom(e.clientX, e.clientY); });
      stage.addEventListener('mousedown', function (e) { if (!st || st.z <= 1 || e.button !== 0 || e.target.closest('button')) return; M = { x: e.clientX, y: e.clientY, tx: st.tx, ty: st.ty }; e.preventDefault(); });
      window.addEventListener('mousemove', function (e) { if (!M || !st) return; st.tx = M.tx + e.clientX - M.x; st.ty = M.ty + e.clientY - M.y; apply(false); });
      window.addEventListener('mouseup', function () { M = null; });
      stage.addEventListener('wheel', function (e) {
        if (!st || !cur() || !cur().url) return; e.preventDefault();
        var c = fromCentre(e.clientX, e.clientY); zoomTo(st.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), c[0], c[1]); apply(false);
      }, { passive: false });
      $('btnRvPrev').addEventListener('click', function () { if (st) go(st.i - 1); });
      $('btnRvNext').addEventListener('click', function () { if (st) go(st.i + 1); });
      $('btnRvZoom').addEventListener('click', function () { toggleZoom(); });
      $('btnRvRot').addEventListener('click', rotate);
      $('btnRvDl').addEventListener('click', download);
      $('btnRvX').addEventListener('click', close);
      $('rvBg').addEventListener('click', function (e) { if (e.target === this) close(); });
      document.addEventListener('keydown', function (e) {
        if (!st || $('rvBg').style.display === 'none') return;
        if (e.key === 'Escape') { close(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { go(st.i - 1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { go(st.i + 1); e.preventDefault(); }
        else if (e.key === '+' || e.key === '=') { zoomTo(st.z * 1.25); apply(true); }
        else if (e.key === '-') { zoomTo(st.z / 1.25); apply(true); }
      });
      window.addEventListener('resize', function () { if (st && cur() && cur().url) apply(false); });
      // the badge anywhere (Bookings list, Closed bookings): open the viewer instead of the row's own action
      document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.rv-badge'); if (!b) return;
        e.preventDefault(); e.stopPropagation();
        open(b.getAttribute('data-rv'), b.getAttribute('data-rvn'), b.getAttribute('data-rvname'));
      }, true);
      $('btnRvForm').addEventListener('click', function () { if (editing && editing.proofs) open(editing.invoiceNo, editing.proofs, editing.guest); });
    }
    init();
    return { open: open, close: close };
  })();

  /* ---------- OFFLINE BOOKINGS (update 78; server: Code update 69) ----------
   * With no internet, or when the server takes longer than SLOW_MS, the owner is asked whether to start an offline
   * booking (#offAskBg). In offline mode (html.offmode) only a new booking with its receipt and the Waiting to sync list
   * work; any other button opens the online-only page (#offBlkBg), which opens that feature by itself once the
   * connection is strong again.
   * Kept on this phone: the last app data (IndexedDB rd_offline, store 'snap', one per license key: settings, booking
   * types, fees, the upcoming list, agents), the queued bookings (store 'pendingOfflineBookings'), a PIN check value
   * (PBKDF2 with a random salt; never the PIN), this phone's id and its set-aside invoice numbers (offlinePrep).
   * A queued booking keeps a one-time id (cid), so a retry never saves it twice. It is sent with syncOfflineBookings
   * when the connection is back; overlaps are saved and shown as a Double-Booking Conflict on every phone. */
  var OFF = (function(){
    var SLOW_MS = 8000, DBN = 'rd_offline', QS = 'pendingOfflineBookings', SS = 'snap', PIN_KEY = 'rd_off_pin', INV_KEY = 'rd_off_inv', DEV_KEY = 'rd_off_dev';
    var on = false, asked = false, fromSnap = false, snap = null, queue = [], conf = [], pinMem = '', lastPin = '';
    var syncing = false, slowT = null, probeT = null, blkEl = null, editCid = '', dbp = null, keepId = '';
    var NAMES = { mnCal: 'The calendar', mnUp: 'Upcoming bookings', mnClosed: 'Closed bookings', mnQuick: 'Quick date check', mnExp: 'Expenses',
                  mnRep: 'Reports', mnAdmin: 'Admin Settings', btnSub: 'Your subscription', btnBell: 'Notifications', cal: 'The calendar', up: 'Upcoming bookings',
                  rep: 'Reports', closed: 'Closed bookings', quick: 'Quick date check', exp: 'Expenses', admin: 'Admin Settings', rvForm: 'Payment receipts' };
    function realTok_() { return !!TOKEN && TOKEN !== 'offline' && TOKEN !== 'dev'; }
    function isNet(e) { var m = String(e && (e.message || e) || ''); return !!e && (e.name === 'NetworkError' || /NetworkError|Failed to fetch|Load failed|network connection|timed? ?out/i.test(m)); }
    function dev() {
      try { var d = localStorage.getItem(DEV_KEY); if (d && /^[a-z0-9]{8,40}$/i.test(d)) return d;
        d = ''; var a = new Uint8Array(12); crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) d += ('0' + a[i].toString(16)).slice(-2);
        localStorage.setItem(DEV_KEY, d); return d; } catch (e) { return ''; }
    }
    /* ---- storage ---- */
    function idb() {
      if (dbp) return dbp;
      dbp = new Promise(function(res, rej){
        if (!window.indexedDB) { rej(new Error('No storage')); return; }
        var r = indexedDB.open(DBN, 1);
        r.onupgradeneeded = function(){ var d = r.result; if (!d.objectStoreNames.contains(SS)) d.createObjectStore(SS); if (!d.objectStoreNames.contains(QS)) d.createObjectStore(QS, { keyPath: 'cid' }); };
        r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); };
      });
      dbp.catch(function(){ dbp = null; });
      return dbp;
    }
    function tx(store, mode, fn) {
      return idb().then(function(d){ return new Promise(function(res, rej){
        var t = d.transaction(store, mode), out, r = fn(t.objectStore(store));
        if (r) r.onsuccess = function(){ out = r.result; };
        t.oncomplete = function(){ res(out); }; t.onerror = t.onabort = function(){ rej(t.error); };
      }); });
    }
    var tried = false, readyP = null;
    function load() {
      if (!LKEY) { tried = true; return Promise.resolve(); }
      var k = LKEY;
      return Promise.all([tx(SS, 'readonly', function(s){ return s.get(k); }), tx(QS, 'readonly', function(s){ return s.getAll(); })]).then(function(v){
        if (k !== LKEY) return;
        snap = v[0] || null; queue = (v[1] || []).filter(function(x){ return x && x.k === k; }).sort(function(a, b){ return a.at - b.at; });
        paint();
      }).catch(function(){}).then(function(){ tried = true; });
    }
    var keepT = null;
    function keep(bundle) {                                  // the app data as it was last seen online
      if (!LKEY || PROVIDER || !realTok_()) return;
      if (typeof QK !== 'undefined' && QK.on()) return;      // update 93: never re-save the copy that is being shown
      if (bundle) snap = { k: LKEY, at: Date.now(), cfg: bundle.config, types: bundle.types || {}, fees: bundle.fees || [], up: [], mk: [], cal: bundle.calendar || null };
      if (!snap) return;
      snap.up = (upcoming || []).filter(function(b){ return !b.off; }); snap.mk = marketers || []; snap.dash = DASH; snap.at = Date.now();      // update 93: dash
      clearTimeout(keepT); keepT = setTimeout(function(){ var s = snap; tx(SS, 'readwrite', function(st){ return st.put(s, s.k); }).catch(function(){}); }, 400);
    }
    /* ---- PIN check value ---- */
    function hex(b) { return [].map.call(new Uint8Array(b), function(x){ return ('0' + x.toString(16)).slice(-2); }).join(''); }
    function pbk(pin, salt) {
      var enc = new TextEncoder(), sb = new Uint8Array(salt.match(/../g).map(function(h){ return parseInt(h, 16); }));
      return crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits'])
        .then(function(k){ return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sb, iterations: 120000, hash: 'SHA-256' }, k, 256); }).then(hex);
    }
    function pinSet(pin) {
      if (!LKEY || PROVIDER || !/^\d{6}$/.test(String(pin)) || !(window.crypto && crypto.subtle)) return;
      var a = new Uint8Array(16), k = LKEY; crypto.getRandomValues(a); var salt = hex(a);
      pbk(pin, salt).then(function(h){ try { localStorage.setItem(PIN_KEY, JSON.stringify({ k: k, s: salt, h: h, n: 0 })); } catch (e) {} }).catch(function(){});
    }
    function pinRec() { try { var p = JSON.parse(localStorage.getItem(PIN_KEY) || 'null'); return p && p.k === LKEY && p.h ? p : null; } catch (e) { return null; } }
    function pinForget() { try { localStorage.removeItem(PIN_KEY); } catch (e) {} }
    /* ---- set-aside invoice numbers ---- */
    function invRec() { try { var r = JSON.parse(localStorage.getItem(INV_KEY) || 'null'); return r && r.k === LKEY ? r : null; } catch (e) { return null; } }
    function invUsed() { var u = {}; queue.forEach(function(q){ if (q.inv) u[q.inv] = 1; }); return u; }
    function invLeft(resort) { var r = invRec(), u = invUsed(); return ((r && r.inv && r.inv[resort]) || []).filter(function(x){ return !u[x]; }); }
    function prep(force) {
      if (!realTok_() || PROVIDER || on || !(window.google && google.script)) return;
      var r = invRec(), stale = !r || Date.now() - (r.at || 0) > 6 * 3600000 || force;
      if (!stale && CFG && CFG.resorts) stale = CFG.resorts.some(function(x){ return x.active !== false && x.invoiceMode !== 'Manual' && invLeft(x.name).length < 10; });
      if (!stale) return;
      var k = LKEY, tok = TOKEN, d = dev(); if (!d) return;
      google.script.run.withSuccessHandler(function(res){
        if (k !== LKEY || tok !== TOKEN || !res || !res.ok) return;
        try { localStorage.setItem(INV_KEY, JSON.stringify({ k: k, at: Date.now(), inv: res.inv || {} })); } catch (e) {}
        if (Array.isArray(res.conf)) setConf(res.conf);
      }).withFailureHandler(function(){}).offlinePrep(tok, d);
    }
    /* ---- the prompt ---- */
    function canOff() { var st = (CFG && CFG.settings) || (snap && snap.cfg && snap.cfg.settings) || {}; if (st.offlineOn === false) return false;      // update 88: Offline booking safeguard off
      return !PROVIDER && !!snap && snap.k === LKEY && !!snap.cfg && (realTok_() || TOKEN === 'offline' || !!pinRec()); }
    function ask(why) {
      if (!tried && readyP) { readyP.then(function(){ ask(why); }); return true; }
      if (on || asked || !canOff()) return false;
      if (isShown_($('offAskBg'))) return true;
      asked = true; $('offAskSt').textContent = why === 'slow' ? 'The server is taking longer than usual.' : 'This phone is not connected to the internet.';
      $('offAskBg').style.display = 'flex'; setTimeout(function(){ $('btnOffYes').focus(); }, 50);
      return true;
    }
    function askClose() { $('offAskBg').style.display = 'none'; }
    function down(e, why) { if (e && !isNet(e)) return false; return ask(why || 'offline'); }
    function slow(what) { clearTimeout(slowT); slowT = setTimeout(function(){ slowT = null; if (!on) ask('slow'); }, SLOW_MS); }
    function slowDone() { clearTimeout(slowT); slowT = null; }
    function retry() {                                       // Keep Waiting / Retry Sync
      askClose();
      if (realTok_() && !sessionLoading && CFG_READY) { ping(); return; }
      if (realTok_() && !sessionLoading && !CFG_READY) { startApp(); return; }
      slow('retry');                                         // still waiting for the server: ask again after SLOW_MS
    }
    /* ---- update 93: the copy the Dashboard opens from while the fresh data loads ---- */
    function quickSnap() {
      return !on && !PROVIDER && snap && snap.k === LKEY && snap.cfg && snap.dash && Array.isArray(snap.up) && Date.now() - (snap.at || 0) < 7 * 864e5 ? snap : null;
    }
    /* ---- offline mode ---- */
    function applySnap() {
      BOOK_TYPES_ALL = snap.types || {};
      applyConfig(snap.cfg);
      fees = snap.fees || []; renderFeeList(currentFees(), detailOf(domRows())); update(); fitPreview();
      applyMarketers(snap.mk || []);
      sessionLoading = false; renderBanner(); menuNote(''); fromSnap = true;
    }
    function localList() {
      var base = (snap && snap.up ? snap.up : upcoming.filter(function(b){ return !b.off; })).slice();
      queue.forEach(function(q){ base.push({ off: 1, invoiceNo: q.inv || ('offline-' + q.cid), name: q.name, checkIn: q.d.checkIn.replace('T', ' '), checkOut: q.d.checkOut.replace('T', ' '), resort: q.resort, status: '' }); });
      return base;
    }
    function enter() {
      askClose(); slowDone();
      if (!canOff()) return;
      on = true; document.documentElement.classList.add('offmode');
      ['boot', 'auth', 'lic', 'wiz', 'pc'].forEach(function(h){ ldFree_(h); });
      if (NEW_SIGNUP) NEW_SIGNUP = null;
      if (!TOKEN) {                                          // PIN screen (or the subscription check never answered)
        pinAttemptSeq++; pinChecking = false; setBusy($('btnUnlock'), false); syncPinEntry();
        if (!isShown_($('pinScreen'))) { $('licScreen').style.display = 'none'; showPin(''); }
        $('pinOffNote').hidden = false; $('pinEnter').disabled = false; $('btnUnlock').disabled = false;
        if (/^\d{6}$/.test(lastPin)) pinUnlock(lastPin); else pinMsg('No internet: enter your PIN to make an offline booking.', '');
      } else {
        if (!CFG_READY || sessionLoading) applySnap();
        upcoming = localList(); showScreen(curScreen_ === 'form' ? 'form' : 'menu');
      }
      paint(); probeStart();
    }
    function pinMode() { return on && !TOKEN; }
    function pinUnlock(pin) {
      var p = pinRec();
      if (!p) { pinMsg('Sign in once with the internet on this phone before using it offline.', 'err'); return; }
      if (!(window.crypto && crypto.subtle)) { pinMsg('This browser cannot check the PIN offline.', 'err'); return; }
      pbk(pin, p.s).then(function(h){
        lastPin = '';
        if (h !== p.h) {
          p.n = (p.n || 0) + 1;
          if (p.n >= 5) { pinForget(); pinMsg('Too many wrong PINs. Connect to the internet to sign in.', 'err'); }
          else { try { localStorage.setItem(PIN_KEY, JSON.stringify(p)); } catch (e) {} pinMsg('Wrong PIN. ' + (5 - p.n) + ' tries left offline.', 'err'); }
          $('pinEnter').value = ''; return;
        }
        if (p.n) { p.n = 0; try { localStorage.setItem(PIN_KEY, JSON.stringify(p)); } catch (e) {} }
        pinMem = pin; $('pinEnter').value = ''; pinMsg(''); $('pinOffNote').hidden = true;
        TOKEN = 'offline'; $('pinScreen').style.display = 'none';
        applySnap(); upcoming = localList(); showScreen('menu'); paint();
      }).catch(function(){ pinMsg('Could not check the PIN on this phone.', 'err'); });
    }
    function exit() {
      if (!on) return;
      on = false; asked = false; document.documentElement.classList.remove('offmode'); clearInterval(probeT); probeT = null;
      $('pinOffNote').hidden = true; askClose();
      var reopen = isShown_($('offBlkBg')) ? blkEl : null; $('offBlkBg').style.display = 'none'; blkEl = null;
      notify('Connected. You are back online.');
      if (realTok_()) {
        if (fromSnap) { fromSnap = false; startApp(); }      // the data shown came from this phone: load it fresh
        else refreshLists_();
      }
      paint();
      if (reopen) setTimeout(function(){ try { reopen.click(); } catch (e) {} }, 400);
    }
    function refreshLists_() {
      if (!realTok_()) return;
      var t = TOKEN;
      google.script.run.withSuccessHandler(function(r){ if (t === TOKEN && r) { applyBookingRefresh(r); dashLoadedAt = 0; if (curScreen_ === 'menu') { refreshDash(); dashCalShow_(); } } })
        .withFailureHandler(function(){}).getBookingRefresh(t);
    }
    function probeStart() { clearInterval(probeT); probeT = setInterval(ping, 15000); }
    function ping() {                                         // is the server reachable again?
      if (navigator.onLine === false || !(window.google && google.script)) return;
      if (TOKEN === 'offline') {
        if (!pinMem) return;
        google.script.run.withSuccessHandler(function(res){
          if (TOKEN !== 'offline') return;
          if (res && res.ok) { pinSet(pinMem); pinMem = ''; TOKEN = res.token; saveSession_(); fromSnap = false; on = true; exitWith_(res.bootstrap); }
          else { pinMem = ''; on = true; exit(); lockApp('Your PIN was changed on another device. Sign in to send your offline bookings.'); }
        }).withFailureHandler(function(){}).verifyPin(pinMem, LKEY, true, bootOpts_());
        return;
      }
      if (realTok_()) { google.script.run.withSuccessHandler(function(r){ up(); if (r && Array.isArray(r.conflicts)) setConf(r.conflicts); }).withFailureHandler(function(e){ if (!isNet(e)) up(); }).getOfflineConflicts(TOKEN); return; }
      google.script.run.withSuccessHandler(function(){ up(); }).withFailureHandler(function(){}).getLicenseStatus(false, LKEY);
    }
    function exitWith_(bootstrap) {                         // signed in again after an offline PIN unlock
      on = false; asked = false; document.documentElement.classList.remove('offmode'); clearInterval(probeT); probeT = null; askClose();
      notify('Connected. You are back online.');
      startApp(bootstrap); paint();
    }
    function up() {                                          // a server call worked
      slowDone();
      if (isShown_($('offAskBg'))) { askClose(); notify('Connected.'); }
      asked = false;
      if (on && TOKEN !== 'offline') exit();
      if (queue.length && realTok_()) setTimeout(sync, 300);
    }
    /* ---- the online-only page ---- */
    function nameOf(el) {
      if (NAMES[el.id]) return NAMES[el.id];
      var g = el.getAttribute && el.getAttribute('data-go'); if (g && NAMES[g]) return NAMES[g];
      var t = (el.getAttribute && (el.getAttribute('aria-label') || el.title)) || el.textContent || '';
      t = t.replace(/\s+/g, ' ').trim(); return t && t.length < 42 ? '“' + t + '”' : 'This feature';
    }
    function blockedEl(t) {
      if (!t || !t.closest) return null;
      var need = t.closest('[data-off-need]'); if (need) return need;
      if (t.closest('#offHome, #offAskBg, #offBlkBg, #offQBg, #offKeepBg, #dlToast, #shareBg, [data-off-ok]')) return null;
      var nv = t.closest('#appNav [data-go]');
      if (nv) { var g = nv.getAttribute('data-go'); return (g === 'new' || g === 'menu' || g === 'lock') ? null : nv; }
      var m = t.closest('#menuScreen button, #menuScreen a, #menuScreen [role="button"], #menuScreen select, #rvForm, .rv-badge');
      if (m && m.id !== 'btnTheme' && m.id !== 'mnNew') return m;
      return null;
    }
    document.addEventListener('click', function(e){
      if (!on) return;
      var el = blockedEl(e.target); if (!el) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      block(el);
    }, true);
    function block(el) {
      blkEl = el; $('offBlkName').textContent = nameOf(el);
      $('offBlkBg').style.display = 'flex'; setTimeout(function(){ $('btnOffBlkNew').focus(); }, 50);
    }
    function blkClose() { $('offBlkBg').style.display = 'none'; blkEl = null; }
    /* ---- the queue ---- */
    function newCid() { var a = new Uint8Array(6); crypto.getRandomValues(a); return 'o' + Date.now().toString(36) + '-' + hex(a); }
    function saveOffline(withReceipt) {
      var old = editCid ? queue.filter(function(q){ return q.cid === editCid; })[0] : null, resort = $('resort').value, manual = RC().invoiceMode === 'Manual';
      var inv = old ? old.inv : manual ? $('invoiceNo').value.trim() : (invLeft(resort)[0] || '');      // the next number set aside for this phone
      if (!inv && !manual) showInvNotice('No invoice numbers are set aside on this phone. The receipt says Provisional; the booking gets its number when it syncs.');
      $('invoiceNo').value = inv || 'Provisional'; update();
      var data = collectData(false), prov = !inv;
      if (!data.proof && proofData) data.proof = proofData;
      if (old && !data.proof && old.d.proof) data.proof = old.d.proof;
      if (prov) data.invoiceNo = '';
      var item = { cid: old ? old.cid : newCid(), k: LKEY, at: old ? old.at : Date.now(), d: data, inv: prov ? '' : inv, resort: data.resort, name: data.name, st: 'wait', msg: '' };
      saving = true; $('btnDownload').disabled = true; $('btnSaveRecord').disabled = true; setStatus('Saving on this phone...');
      tx(QS, 'readwrite', function(s){ return s.put(item); }).then(function(){
        queue = queue.filter(function(q){ return q.cid !== item.cid; }); queue.push(item);
        upcoming = localList(); paint();
        var n = queue.length, msg = (withReceipt ? 'Receipt saved. ' : 'Booking saved on this phone. ') + n + (n === 1 ? ' booking' : ' bookings') + ' waiting to sync.';
        var finish = function(m, cls){ saving = false; $('btnDownload').disabled = false; $('btnSaveRecord').disabled = false; editCid = ''; newBooking(); setStatus(m, cls || 'ok'); notify(m); };
        if (!withReceipt) { finish(msg); return; }
        setStatus('Saved on this phone. Creating receipt...');
        downloadImage().then(function(){ finish(msg); }).catch(function(e){ finish('Saved on this phone, but the receipt failed: ' + e.message + ' Open Waiting to sync to make it again.', 'err'); });
      }).catch(function(e){ saving = false; $('btnDownload').disabled = false; $('btnSaveRecord').disabled = false; syncSaveLock_(); setStatus('Could not save on this phone: ' + (e && e.message || e), 'err'); });
    }
    function del(cid) { return tx(QS, 'readwrite', function(s){ return s.delete(cid); }).then(function(){ queue = queue.filter(function(q){ return q.cid !== cid; }); if (on) upcoming = localList(); paint(); }); }
    function qReceipt(q, btn) {
      var d = {}; for (var k in q.d) d[k] = q.d[k];
      d.invoiceNo = q.inv || 'Provisional';
      var root = document.createElement('div'); root.className = 'receipt';
      mountReceipt(root, d.resort || DEFAULT_RESORT); fillReceipt(root, d);
      btn.disabled = true;
      downloadImage(root, d.invoiceNo, d.name).then(function(){ btn.disabled = false; notify('Receipt for ' + d.invoiceNo + ' was downloaded.'); })
        .catch(function(e){ btn.disabled = false; notify('Could not create the receipt: ' + e.message, 'err'); });
    }
    function qEdit(q) {
      $('offQBg').style.display = 'none';
      newBooking();
      $('resort').value = q.resort || DEFAULT_RESORT; applyResortUI(); mountReceipt($('receipt'), $('resort').value);
      if (q.d.mode && ![].some.call($('mode').options, function(o){ return o.value === q.d.mode; })) $('mode').insertAdjacentHTML('beforeend', '<option>' + esc(q.d.mode) + '</option>');
      FIELDS.forEach(function(f){ if (q.d[f] !== undefined && $(f)) $(f).value = q.d[f]; });
      $('invoiceNo').value = q.inv || 'Provisional'; $('invoiceNo').readOnly = true;
      renderFeeList(feesFor(q.resort), parseDetail(q.d.feesDetail));
      setReferred(q.d.referred === 'Yes' ? 'Yes' : 'No'); if (q.d.agentPct !== '' && q.d.agentPct !== undefined) setPct(q.d.agentPct);
      var inf = inferType($('checkIn').value, $('checkOut').value);
      if (inf && inf.type) { $('bookType').value = inf.type; if ($('stayDate')) $('stayDate').value = String($('checkIn').value).slice(0, 10); }
      applyBookType(true);
      editCid = q.cid; showScreen('form'); update(); fitPreview(); checkConflict();
      setStatus('Editing an offline booking. Save it again to keep the changes.', '');
    }
    function formReset() { editCid = ''; }
    // update 99: a booking for a switched-off resort stays here until access is back (q.hold: asked again after 15 minutes at the earliest)
    function sendable(q) { return q.k === LKEY && q.st !== 'bad' && !lockOf_(q.resort) && !(q.hold > Date.now()); }
    function unlock() { if (!queue.length) return; queue.forEach(function(q){ if (!lockOf_(q.resort)) q.hold = 0; }); paint(); setTimeout(sync, 1500); }
    function sync() {
      if (syncing || on || !realTok_() || PROVIDER || navigator.onLine === false || !(window.google && google.script)) return;
      var wait = queue.filter(sendable); if (!wait.length) return;
      var batch = wait[0].d.proof ? [wait[0]] : wait.filter(function(q){ return !q.d.proof; }).slice(0, 10);
      var tok = TOKEN, d = dev(); if (!d) return;
      syncing = true; paint();
      google.script.run.withSuccessHandler(function(r){
        if (tok !== TOKEN || !r) { syncing = false; return; }
        var jobs = [];
        (r.results || []).forEach(function(x){
          var q = queue.filter(function(z){ return z.cid === x.cid; })[0]; if (!q) return;
          if (x.ok) { SYNC_N.ok++; if (x.conflict) SYNC_N.conf++; jobs.push(del(q.cid)); }
          else if (x.locked) { SYNC_N.lock++; q.hold = Date.now() + 900000; }
          else { SYNC_N.bad++; q.st = 'bad'; q.msg = x.message || 'Could not save this booking.'; jobs.push(tx(QS, 'readwrite', function(s){ return s.put(q); }).catch(function(){})); }
        });
        if (Array.isArray(r.conflicts)) setConf(r.conflicts);
        var hold = SYNC_N.lock; SYNC_N.lock = 0; if (hold) { setTimeout(function(){ locksSet_(r.resLocks); }, 0); notify(hold + (hold === 1 ? ' offline booking stays' : ' offline bookings stay') + ' on this phone until booking access is back.'); }
        Promise.all(jobs).then(function(){
          syncing = false; paint();
          if (queue.some(sendable)) { setTimeout(sync, 300); return; }
          var n = SYNC_N; SYNC_N = { ok: 0, conf: 0, bad: 0, lock: 0 };
          if (n.ok || n.bad) {
            var look = n.conf + n.bad;
            notify('Back online. ' + n.ok + (n.ok === 1 ? ' offline booking' : ' offline bookings') + ' synced' + (look ? ', ' + look + (look === 1 ? ' needs' : ' need') + ' a look.' : '.'), look ? 'err' : '');
            refreshLists_(); prep(true);
          }
        });
      }).withFailureHandler(function(e){ syncing = false; paint(); if (tok === TOKEN && !isNet(e)) authFail(e); }).syncOfflineBookings(tok, d, batch.map(function(q){ return { cid: q.cid, at: q.at, d: q.d }; }));
    }
    var SYNC_N = { ok: 0, conf: 0, bad: 0, lock: 0 };
    setInterval(function(){ if (queue.length) sync(); }, 60000);
    window.addEventListener('online', function(){ setTimeout(on ? ping : sync, 800); });
    window.addEventListener('offline', function(){ if (TOKEN || isShown_($('pinScreen'))) ask('offline'); });
    /* ---- the Double-Booking Conflict alerts ---- */
    function setConf(list) { conf = Array.isArray(list) ? list : []; paint(); if (calModel && curScreen_) { try { renderCalendar(calList_ || []); } catch (e) {} } }
    function confDay(ds, resort) {
      return conf.some(function(c){ var a = String(c.cin).slice(0, 10), z = String(c.cout).slice(0, 10); return c.resort === resort && (ds === a || (ds > a && ds < z)); });
    }
    function dt(s) { s = String(s || ''); return s ? fmtDateTime(s.replace(' ', 'T')) : ''; }
    function openInv(inv) {
      if (!realTok_() || !inv) return;
      RUN.withSuccessHandler(function(d){ loadEditForm_(d, false); })
        .withFailureHandler(function(e){ if (!authFail(e)) notify('Could not open the booking: ' + e.message, 'err'); }).getBooking(TOKEN, inv);
    }
    /* ---- painting ---- */
    function paint() {
      var box = $('offHome'); if (!box) return;
      var mine = queue.filter(function(q){ return q.k === LKEY; }), bad = mine.filter(function(q){ return q.st === 'bad'; }).length;
      $('offPill').hidden = !on;
      $('offNew').hidden = !on;
      $('offWait').hidden = !mine.length;
      $('offWaitT').textContent = syncing ? 'Syncing ' + mine.length + '…' : (on ? 'Waiting to sync (' + mine.length + ')' : '⟳ ' + mine.length + ' waiting to sync') + (bad ? ' · ' + bad + ' needs a look' : '');
      $('offConf').innerHTML = conf.map(function(c){
        var w = (c.w || []).map(function(x){ return '<li><b>' + esc(x.name || 'Guest') + '</b> · ' + esc(x.inv) + '<br><span>' + esc(dt(x.cin)) + ' to ' + esc(dt(x.cout)) + '</span></li>'; }).join('');
        return '<div class="off-conf" role="alert"><div class="oc-h">⚠️ Double-Booking Conflict</div>' +
          '<p><b>' + esc(c.name || 'Guest') + '</b> · ' + esc(c.inv) + ' (' + esc(c.resort) + ') was made offline and overlaps:</p>' +
          '<ul><li class="oc-me"><b>' + esc(c.name || 'Guest') + '</b> · ' + esc(c.inv) + ' <i>offline</i><br><span>' + esc(dt(c.cin)) + ' to ' + esc(dt(c.cout)) + '</span></li>' + w + '</ul>' +
          '<div class="oc-b"><button type="button" data-off-need="1" data-oc-edit="' + attr(c.inv) + '">Change dates</button>' +
          ((c.w && c.w[0]) ? '<button type="button" data-off-need="1" data-oc-edit="' + attr(c.w[0].inv) + '">Open other booking</button>' : '') +
          '<button type="button" class="oc-keep" data-off-need="1" data-oc-keep="' + attr(c.id) + '">Keep both</button></div></div>';
      }).join('');
      box.hidden = !(on || mine.length || conf.length);
      if (isShown_($('offQBg'))) qPaint();
      var strip = $('offStrip'); if (strip) strip.hidden = !on;
    }
    function qPaint() {
      var mine = queue.filter(function(q){ return q.k === LKEY; });
      $('offQSync').hidden = on || !mine.length || !realTok_();
      $('offQList').innerHTML = mine.length ? mine.map(function(q){
        return '<div class="oq-it' + (q.st === 'bad' ? ' bad' : '') + '"><div><b>' + esc(q.name || 'Guest') + '</b> · ' + esc(q.inv || 'Provisional') + '<br><span>' + esc(q.resort || '') + ' · ' + esc(dt(q.d.checkIn)) + ' to ' + esc(dt(q.d.checkOut)) + '</span>' +
          '<div class="oq-st">' + (q.st === 'bad' ? 'Needs a look: ' + esc(q.msg) : lockOf_(q.resort) || q.hold > Date.now() ? 'Waiting until booking access is back' : 'Waiting to sync') + '</div></div>' +
          '<div class="oq-b"><button type="button" data-oq-r="' + attr(q.cid) + '">Receipt</button><button type="button" data-oq-e="' + attr(q.cid) + '">Edit</button><button type="button" class="oq-del" data-oq-d="' + attr(q.cid) + '">Remove</button></div></div>';
      }).join('') : '<p class="oq-none">Nothing is waiting to sync.</p>';
    }
    function qOpen() { qPaint(); $('offQBg').style.display = 'flex'; }
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      var b;
      if ((b = t.closest('[data-oq-r]'))) { var q1 = queue.filter(function(q){ return q.cid === b.getAttribute('data-oq-r'); })[0]; if (q1) qReceipt(q1, b); }
      else if ((b = t.closest('[data-oq-e]'))) { var q2 = queue.filter(function(q){ return q.cid === b.getAttribute('data-oq-e'); })[0]; if (q2) qEdit(q2); }
      else if ((b = t.closest('[data-oq-d]'))) {
        var cid = b.getAttribute('data-oq-d');
        if (confirm('Remove this offline booking from this phone? It was never sent, so it will be gone for good.')) del(cid).then(function(){ notify('Offline booking removed.'); });
      }
      else if ((b = t.closest('[data-oc-edit]')) && !on) openInv(b.getAttribute('data-oc-edit'));
      else if ((b = t.closest('[data-oc-keep]')) && !on) {
        keepId = b.getAttribute('data-oc-keep');
        var c = conf.filter(function(x){ return x.id === keepId; })[0]; if (!c) return;
        $('offKeepTxt').textContent = 'Both bookings stay on ' + dt(c.cin) + ' to ' + dt(c.cout) + ' at ' + c.resort + '. Make sure the resort can take both guests. The alert is cleared on every phone.';
        $('offKeepBg').style.display = 'flex';
      }
    });
    function keepBoth() {
      var id = keepId; $('offKeepBg').style.display = 'none'; if (!id || !realTok_()) return;
      RUN.withSuccessHandler(function(r){ if (r && Array.isArray(r.conflicts)) setConf(r.conflicts); notify('Alert cleared. Both bookings were kept.'); })
        .withFailureHandler(function(e){ if (!authFail(e)) notify('Could not clear the alert: ' + e.message, 'err'); }).resolveOfflineConflict(TOKEN, id);
    }
    function wire() {
      $('btnOffYes').onclick = enter;
      $('btnOffWait').onclick = retry;
      $('offNew').onclick = function(){ openForm(); };
      $('offWait').onclick = qOpen;
      $('btnOffQX').onclick = function(){ $('offQBg').style.display = 'none'; };
      $('offQSync').onclick = function(){ queue.forEach(function(q){ if (q.st === 'bad') q.st = 'wait'; q.hold = 0; }); sync(); };
      $('btnOffBlkNew').onclick = function(){ blkClose(); if (TOKEN) openForm(); };
      $('btnOffBlkTry').onclick = function(){ notify('Checking the connection...'); ping(); };
      $('btnOffBlkBack').onclick = blkClose;
      $('btnOffKeepNo').onclick = function(){ $('offKeepBg').style.display = 'none'; };
      $('btnOffKeepYes').onclick = keepBoth;
      readyP = load();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
    return {
      isOn: function(){ return on; }, isNet: isNet, canOff: canOff, ask: ask, down: down, up: up, slow: slow, slowDone: slowDone,
      keep: keep, prep: prep, fresh: function(){ fromSnap = false; up(); }, setConf: setConf, confDay: confDay, pinSet: pinSet, pinForget: pinForget, pinMode: pinMode,
      pinUnlock: pinUnlock, notePin: function(p){ lastPin = String(p || ''); }, saveOffline: saveOffline, formReset: formReset,
      sync: sync, unlock: unlock, load: load, paint: paint, editing: function(){ return editCid; },
      quickSnap: quickSnap, applySnap: applySnap,      // update 93
      ready: function(){ return readyP || new Promise(function(r){ document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ (readyP || Promise.resolve()).then(r, r); }, 0); }); }); }      // the copy is read once the page is wired (DOMContentLoaded)
    };
  })();
  /* ---------- update 93: open from the copy on this phone ----------
   * Reopening the app with a saved session draws the Dashboard from the copy the offline module keeps (settings, lists,
   * Dashboard figures, calendar month) while the fresh data loads, with an "Updating" pill. Until the fresh data is in,
   * taps on the app are held (a toast says so) and the last one is done once it has arrived, so nothing is opened, saved,
   * settled or edited from the copy. A failed load ends it (CFG_READY = false: the tiles ask to try again). */
  var QK = (function(){
    var on = false, held = null, bar = null;
    function allowed(t) { return !!t.closest('#btnTheme, #btnMenuLock, #btnLock, #appNav [data-go="menu"], #appNav [data-go="lock"], #annBar, #storeNote, #instCard, #instBg, #offAskBg, #offBlkBg, #bioAskBg'); }
    document.addEventListener('click', function(e){
      if (!on || !e.isTrusted || !e.target || !e.target.closest) return;
      var t = e.target.closest('button, a, input, select, textarea, summary, label, [role="button"], [data-ds], [data-inv], .cal-cell');
      if (!t || allowed(t)) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      held = t; notify('Updating your data... it opens in a moment.');
    }, true);
    function pill(show) {
      if (show && !bar) { bar = document.createElement('div'); bar.id = 'qkBar'; bar.setAttribute('role', 'status'); bar.textContent = 'Updating...'; document.body.appendChild(bar); }
      if (bar) bar.hidden = !show;
    }
    function start(early, tok) {
      OFF.ready().then(function(){
        if (early.done || TOKEN !== tok || !sessionLoading || OFF.isOn() || PROVIDER) return;
        var sn = OFF.quickSnap(); if (!sn) return;
        on = true; held = null;
        try {
          OFF.applySnap();
          upcoming = (sn.up || []).slice(); checkConflict();
          applyDashboardData(sn.dash);
          CAL_PRE = sn.cal ? { at: Date.now(), c: sn.cal } : null;
        } catch (x) { on = false; return; }
        document.documentElement.classList.add('rd-quick'); pill(true);
        ldFree_('boot'); tmark_('@open:kept', tnow_());
        if (sn.cal) { try { dashCalShow_(); } catch (x2) {} }      // no month in the copy: the calendar waits for the fresh data (no extra call)
      }).catch(function(){});
    }
    function end() { if (!on) return null; on = false; document.documentElement.classList.remove('rd-quick'); pill(false); var h = held; held = null; return h; }
    function replay(h) { if (h && document.contains(h)) setTimeout(function(){ try { h.click(); } catch (e) {} }, 80); }
    return { start: start, end: end, replay: replay, on: function(){ return on; } };
  })();
  function deb_(fn, ms) { var t = 0; return function(){ var a = arguments, me = this; clearTimeout(t); t = setTimeout(function(){ fn.apply(me, a); }, ms || 150); }; }      // update 93: search boxes
  var BACK_CLOSERS = { rcBg: 'rcNo', rvBg: 'btnRvX', pubQrBg: 'btnPubQrX', modalBg: 'btnClose', calBg: 'btnCalClose', qdBg: 'btnQdClose', admBg: 'btnAdmCancel', resEdBg: 'btnResCancel',
    prevBg: 'btnPrevClose', dlBg: 'btnDlX', cancelBg: 'btnCancelNo', payBg: 'btnPayX', resLimBg: 'btnResLimNo', delResBg: 'btnDelResNo', exBg: 'btnExCancel',
    exPhBg: 'btnExPhClose', exDelBg: 'btnExDelNo', delBkBg: 'btnDelBkNo', alBg: 'btnAlClose', stlBg: 'btnStlNo', subBg: 'btnSubX',
    leaveBg: 'btnStay', confirmBg: 'btnKeep', editBg: 'btnBackEdit', dayBg: 'btnDayClose', shareBg: 'btnShareX', instBg: 'btnInstShX', bioAskBg: 'btnBioNo', offQBg: 'btnOffQX', offKeepBg: 'btnOffKeepNo', offBlkBg: 'btnOffBlkBack' };      // update 78
  function isShown_(el) { return !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none'; }

  /* ---------- swipe down to close (update 45; Modern interface, phones) ----------
   * On the Calendar, the Bookings list and the day's bookings (opened from a calendar date), dragging down from the
   * handle or the title bar moves the sheet with the finger; letting go past a quarter of its height (or a quick
   * flick) closes it with its own close button, otherwise it springs back. The rest of the sheet scrolls as before. */
  (function () {
    var PHONE = window.matchMedia ? matchMedia('(max-width:640px)') : null;
    ['calBg', 'modalBg', 'dayBg'].forEach(function (id) {
      var bg = $(id), m = bg && bg.querySelector('.modal'); if (!m) return;
      var y0 = 0, t0 = 0, dy = 0, on = false;
      m.addEventListener('touchstart', function (e) {
        if (UiTheme.classic() || !PHONE || !PHONE.matches || e.touches.length !== 1 || m.parentNode !== bg) return;
        var y = e.touches[0].clientY, top = m.getBoundingClientRect().top, head = m.querySelector('header');
        var limit = head ? head.getBoundingClientRect().bottom : top + 64;
        if (y > limit) return;                                       // only the handle and the title bar
        on = true; y0 = y; t0 = Date.now(); dy = 0; m.style.transition = 'none';
      }, { passive: true });
      m.addEventListener('touchmove', function (e) {
        if (!on) return;
        dy = Math.max(0, e.touches[0].clientY - y0);
        m.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
        bg.style.backgroundColor = dy ? 'rgba(15,23,42,' + Math.max(0, .45 - dy / m.offsetHeight * .45).toFixed(3) + ')' : '';
        if (dy > 4 && e.cancelable) e.preventDefault();               // no page scroll or pull-to-refresh while dragging
      }, { passive: false });
      function end() {
        if (!on) return; on = false;
        var flick = dy > 40 && dy / Math.max(1, Date.now() - t0) > .6;
        m.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
        if (dy > m.offsetHeight * .25 || flick) {
          m.style.transform = 'translateY(100%)';
          setTimeout(function () {
            m.style.transition = ''; m.style.transform = ''; bg.style.backgroundColor = '';
            var b = $(BACK_CLOSERS[id]); if (b) b.click(); else bg.style.display = 'none';
          }, 200);
        } else {
          m.style.transform = ''; bg.style.backgroundColor = '';
          setTimeout(function () { m.style.transition = ''; }, 230);
        }
      }
      m.addEventListener('touchend', end);
      m.addEventListener('touchcancel', end);
    });
  })();
  function topPopup_() {
    var best = null, bestZ = -1, all = document.querySelectorAll('[id$="Bg"]');
    for (var i = 0; i < all.length; i++) {
      var el = all[i]; if (!BACK_CLOSERS[el.id] || !isShown_(el)) continue;
      var z = parseInt(getComputedStyle(el).zIndex, 10) || 0;
      if (z >= bestZ) { best = el; bestZ = z; }                      // highest layer; later in the page wins a tie
    }
    return best;
  }
  function handleBack_() {                                          // true = Back was used inside the app
    if (DLO.on()) return true;                                       // update 97: a file is being made
    if (!$('calPick').hidden) { calPickOpen_(false); return true; }   // the month picker closes first
    var p = topPopup_();
    if (p) { var b = $(BACK_CLOSERS[p.id]); if (b) { if (!b.disabled) b.click(); } else p.style.display = 'none'; return true; }
    if (isShown_($('licScreen')) || isShown_($('pinScreen')) || !$('bioScreen').hidden) return false;
    if (isShown_($('app'))) { leaveForm(); return true; }
    if (isShown_($('reportScreen'))) { $('btnRepBack').click(); return true; }
    if (isShown_($('expenseScreen'))) { $('btnExBack').click(); return true; }
    if (isShown_($('adminScreen'))) { $('btnAdmBack').click(); return true; }
    return false;                                                   // main menu
  }
  var backGuard = false, backToastTimer = null;
  function pushBackGuard_() { try { history.pushState({ rdGuard: true }, ''); backGuard = true; } catch (e) {} }
  function backToast_(msg) {
    var t = $('backToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'backToast'; t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(23,51,58,.94);color:#fff;' +
        'padding:10px 18px;border-radius:22px;font:500 14px/1.3 Inter,Arial,sans-serif;z-index:2147483600;pointer-events:none;opacity:0;transition:opacity .2s;max-width:86vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(backToastTimer); backToastTimer = setTimeout(function () { t.style.opacity = '0'; }, 2200);
  }
  try {
    if (history.state && history.state.rdGuard) backGuard = true;
    else { history.replaceState({ rdBase: true }, ''); pushBackGuard_(); }
    window.addEventListener('popstate', function () {
      backGuard = false;
      var handled = false; try { handled = handleBack_(); } catch (e) { handled = false; }
      if (handled) { pushBackGuard_(); return; }
      backToast_('Press back again to exit');                      // the next Back leaves the app
    });
    ['pointerdown', 'keydown'].forEach(function (ev) {               // used the app again after the hint: Back works in the app again
      document.addEventListener(ev, function () { if (!backGuard) pushBackGuard_(); }, true);
    });
  } catch (e) {}

  if (window.google && google.script) {
    // Client links select the business and still require its PIN. Provider tickets are a separate, one-time bypass.
    var booted = false, boot = function(){ if (!booted) { booted = true; earlyBootstrap_(); bootStart_(); } };   // update 46: both at once; update 63: PIN screen at once
    try {
      google.script.url.getLocation(function(loc){
        var ref = loc && loc.parameter && loc.parameter.ref; if (ref) $('regReferral').value = String(ref).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0,12);
        var promoP = loc && loc.parameter && loc.parameter.promo; if (promoP) { $('regPromo').value = String(promoP).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0,20); $('regPromoBox').hidden = false; }
        var t = loc && loc.parameter && loc.parameter.admin;
        var client = loc && loc.parameter && loc.parameter.client;
        if (booted) return;
        if (t && /^[a-f0-9]{48,128}$/i.test(String(t))) { booted = true; providerEnter(String(t)); }
        else if (client) { booted = true; clientEnter(String(client)); }
        else boot();
      });
      setTimeout(boot, 8000);     // only if the browser never answers
    } catch (e) { boot(); }
  }
  else { unlock('dev'); }   // opened outside Google (local preview only): no server, no data
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPreview);
