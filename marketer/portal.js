/* Resort Marketer portal (Booking App update 51). Sign in: activateLicense(key) then verifyPin(pin, key).
 * Calls: mkGet, mkCheckSlug, mkSaveProfile, mkUpload, mkSaveResort, mkDeleteResort, mkOrder, mkPhotos. */
(function () {
  'use strict';
  var API = String(window.RD_API_URL || '').trim();
  var $ = function (id) { return document.getElementById(id); };
  var TOKEN = '', KEY = '', D = null, BASE = 'https://rdbookingms.com/', LIM = { resorts: 10, sections: 8, photos: 12 };
  var SUGGEST = ['Dining Area', 'Living Room', 'Pool Area', 'Bedrooms', 'Kitchen', 'Bathrooms', 'Outdoor Area', 'Amenities'];
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  try { TOKEN = sessionStorage.getItem('rd_mk_tok') || ''; KEY = localStorage.getItem('rd_mk_key') || ''; } catch (e) {}

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function slugify(v) { return String(v || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  function msg(id, t, cls) { var e = $(id); e.textContent = t || ''; e.className = 'msg' + (cls ? ' ' + cls : ''); }
  function busy(t) { $('busyT').textContent = t || 'Working...'; $('busy').hidden = !t; }
  var toastT = null;
  function toast(t) { var e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 2600); }
  function api(fn, args) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) return Promise.reject(new Error('The server link is not set.'));
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store', body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); })
      .then(function (o) {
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
  $('siForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var k = $('siKey').value.trim().toUpperCase(), pin = $('siPin').value.trim();
    $('siRenew').innerHTML = '';
    if (!/^[A-Z0-9-]{8,40}$/.test(k)) { msg('siMsg', 'Enter the license key from your email, for example BK-1A2B-3C4D-5E6F.', 'err'); return; }
    if (!/^\d{6}$/.test(pin)) { msg('siMsg', 'Enter your 6-digit PIN.', 'err'); return; }
    msg('siMsg', 'Checking...'); $('siGo').disabled = true;
    api('activateLicense', [k]).then(function (a) {
      if (!a.ok) throw new Error(a.message || 'That key could not be checked.');
      var st = a.state || {};
      if (st.role !== 'Marketer') throw new Error(st.reason === 'invalid' ? BLOCK.invalid : 'This is a Resort Owner key. Sign in at rdbookingms.com instead.');
      if (!st.allowed) { $('siRenew').innerHTML = renewHtml(st.renewal); throw new Error(BLOCK[st.reason] || 'Your account is not ready yet. Please contact us.'); }
      return api('verifyPin', [pin, k]);
    }).then(function (v) {
      if (!v || !v.ok) throw new Error((v && v.message) || 'Wrong PIN.');
      TOKEN = v.token; KEY = k;
      try { sessionStorage.setItem('rd_mk_tok', TOKEN); localStorage.setItem('rd_mk_key', KEY); } catch (e2) {}
      $('siPin').value = ''; msg('siMsg', '');
      return load();
    }).catch(function (err) { msg('siMsg', err.message, 'err'); }).then(function () { $('siGo').disabled = false; });
  });
  function signOut(why) {
    TOKEN = ''; D = null; ED = null; try { sessionStorage.removeItem('rd_mk_tok'); } catch (e) {}
    $('app').hidden = true; $('edBg').hidden = true; $('siScreen').hidden = false; busy(''); document.body.style.overflow = '';
    msg('siMsg', why || '', why ? 'err' : '');
  }
  $('btnOut').onclick = function () { signOut(''); };

  /* ---------- pictures ---------- */
  var PICS = {}, WAIT = {}, Q = [], qBusy = 0, qT = null;
  function want(id, cb) {
    if (!id) return; if (PICS[id]) { cb(PICS[id]); return; }
    (WAIT[id] = WAIT[id] || []).push(cb); if (WAIT[id].length === 1) Q.push(id);
    if (!qT) qT = setTimeout(pump, 20);
  }
  function pump() {
    qT = null;
    while (qBusy < 2 && Q.length) {
      var ids = Q.splice(0, 10); qBusy++;
      api('mkPhotos', [TOKEN, ids]).then(function (r) { return r; }, function () { return { pics: {} }; }).then((function (ids) { return function (r) {
        qBusy--; var p = (r && r.pics) || {};
        ids.forEach(function (id) { var d = p[id], w = WAIT[id] || []; delete WAIT[id]; if (d) { PICS[id] = d; w.forEach(function (f) { f(d); }); } });
        if (Q.length) pump();
      }; })(ids));
    }
  }
  function fillImgs(box) { Array.prototype.forEach.call(box.querySelectorAll('img[data-id]'), function (i) { want(i.getAttribute('data-id'), function (d) { i.src = d; }); }); }
  function img(id) { return '<img alt="" data-id="' + esc(id) + '" src="' + (PICS[id] || BLANK) + '">'; }
  // a picture from the device: a full copy (2048 px) and a small one (640 px), both JPEG, made here (sharper since 2026-12-11)
  function shrink(file, max, q) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', q));
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('"' + file.name + '" could not be read as a picture.')); };
      im.src = u;
    });
  }
  function upload(file) {
    var full;
    return shrink(file, 2048, 0.88).then(function (f) { full = f; return shrink(file, 640, 0.8); })
      .then(function (t) { return api('mkUpload', [TOKEN, full, t]).then(function (r) { if (!r.ok) throw new Error(r.message); PICS[r.t] = t; return { f: r.f, t: r.t }; }); });
  }
  function uploadMany(files, room, each) {
    files = Array.prototype.slice.call(files || [], 0, room); var i = 0, errs = [];
    function next() {
      if (i >= files.length) { busy(''); return Promise.resolve(errs); }
      var f = files[i++]; busy('Uploading photo ' + i + ' of ' + files.length + '...');
      return upload(f).then(each, function (e) { errs.push(e.message); }).then(next);
    }
    return next();
  }

  /* ---------- load + profile ---------- */
  function load() {
    busy('Opening your page...');
    return api('mkGet', [TOKEN]).then(function (r) {
      busy(''); D = r.data; BASE = r.base || BASE; LIM = r.limits || LIM; INFO = r;
      $('siScreen').hidden = true; $('app').hidden = false;
      plan(r); fillProfile(); renderResorts();
    }, function (e) { busy(''); if (TOKEN) msg('siMsg', 'Could not open your page: ' + e.message, 'err'); });
  }
  function plan(r) {
    var c = $('planCard'), left = r.daysLeft;
    $('tPlan').textContent = r.lifetime ? 'Lifetime' : (r.tier || '') + (left != null ? ' · ' + (left <= 0 ? 'last day today' : left + ' day' + (left === 1 ? '' : 's') + ' left') : '');
    var soon = !r.lifetime && left != null && left <= 7;
    c.hidden = !soon; c.className = 'card plan' + (soon ? (left <= 2 ? ' bad' : ' warn') : '');
    if (soon) c.innerHTML = '<h2>' + (r.tier === 'Demo' ? 'Your free demo ends soon' : 'Your plan ends soon') + '</h2><p class="hint">' + (r.expiry ? 'Last day: ' + esc(r.expiry) + '. ' : '') +
      'Your page is hidden when the plan ends. ' + (r.tierPrice ? 'Your plan: ' + esc(r.tierPrice) + '.' : '') + '</p>' + renewHtml(r.renewal, true);
  }
  function avatar(el, photo, name) { el.innerHTML = photo ? img(photo.t) : esc(initials(name)); fillImgs(el); }
  var PHOTO = null;      // the profile photo being edited ({f,t}; null = none)
  function fillProfile() {
    var P = D.profile; PHOTO = P.photo || null;
    $('pName').value = P.name || ''; $('pSlug').value = P.slug || ''; $('pBio').value = P.bio || ''; $('pFb').value = P.fb || '';
    $('pPhone').value = P.phone || ''; $('pEmail').value = P.email || ''; $('pOn').checked = P.on !== false;
    $('tName').textContent = P.name || 'Your marketer name';
    avatar($('tAv'), PHOTO, P.name); avatar($('pPhoto'), PHOTO, P.name);
    $('pPhotoX').hidden = !PHOTO;
    linkSync(P.slug); slugLock();
  }
  function slugLock() {      // update 53: the public link is set once; then only the License Admin changes it
    var on = !!(D && D.profile.slug), st = $('pSlugSt');
    $('pSlug').readOnly = on; $('pSlug').title = on ? 'Locked. Contact RD Booking (License Admin) to change it.' : '';
    st.className = on ? 'slugst lk' : 'slugst'; st.textContent = on ? 'Your link is locked. To change it, contact RD Booking (License Admin).' : '';
  }
  function pageUrl(s) { return BASE + s + '/resorts'; }
  function linkSync(s) {
    var saved = !!(D && D.profile.slug && D.profile.slug === s);
    $('pLink').hidden = !saved;
    if (saved) { $('pUrl').textContent = pageUrl(s).replace(/^https:\/\//, ''); $('pOpen').href = pageUrl(s); }
  }
  var slugT = null, slugN = 0;
  $('pSlug').addEventListener('input', function () {
    if (this.readOnly) return;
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
  $('pSlug').addEventListener('blur', function () { if (this.value && !this.readOnly) this.value = slugify(this.value); });
  $('pSlug').addEventListener('keydown', function () { this.dataset.touched = '1'; });
  $('pName').addEventListener('input', function () {
    if (D && !D.profile.slug && !$('pSlug').dataset.touched) { $('pSlug').value = slugify(this.value); $('pSlug').dispatchEvent(new Event('input')); }
  });
  $('pPhotoIn').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    busy('Uploading your photo...');
    upload(f).then(function (p) { busy(''); PHOTO = p; avatar($('pPhoto'), p, $('pName').value); $('pPhotoX').hidden = false; msg('pMsg', 'Photo ready. Press Save profile to keep it.', 'ok'); },
      function (e) { busy(''); msg('pMsg', e.message, 'err'); });
  });
  $('pPhotoX').onclick = function () { PHOTO = null; avatar($('pPhoto'), null, $('pName').value); this.hidden = true; msg('pMsg', 'Press Save profile to remove the photo.'); };
  $('pSave').onclick = function () {
    var p = { name: $('pName').value.trim(), slug: D && D.profile.slug ? D.profile.slug : slugify($('pSlug').value), bio: $('pBio').value.trim(), fb: $('pFb').value.trim(), phone: $('pPhone').value.trim(),
              email: $('pEmail').value.trim(), on: $('pOn').checked, photo: PHOTO };
    if (!p.name) { msg('pMsg', 'Please enter your marketer name.', 'err'); $('pName').focus(); return; }
    if (!p.slug) { msg('pMsg', 'Choose the public name of your page.', 'err'); $('pSlug').focus(); return; }
    if (!(D && D.profile.slug)) {      // update 53: first save, so the link gets locked: ask first
      $('lkUrl').textContent = pageUrl(p.slug).replace(/^https:\/\//, ''); $('lkBg').hidden = false; LK_P = p;
      setTimeout(function () { $('lkNo').focus(); }, 30); return;
    }
    saveProfile(p);
  };
  var LK_P = null;
  $('lkNo').onclick = function () { $('lkBg').hidden = true; LK_P = null; $('pSlug').focus(); };
  $('lkYes').onclick = function () { $('lkBg').hidden = true; var p = LK_P; LK_P = null; if (p) saveProfile(p); };
  $('lkBg').onclick = function (e) { if (e.target === this) $('lkNo').onclick(); };
  function saveProfile(p) {
    busy('Saving your profile...'); msg('pMsg', '');
    api('mkSaveProfile', [TOKEN, p]).then(function (r) {
      busy('');
      if (r.code === 'locked') { msg('pMsg', r.message, 'err'); load(); return; }
      if (!r.ok) { msg('pMsg', r.message, 'err'); var f = { name: 'pName', slug: 'pSlug', fb: 'pFb', email: 'pEmail' }[r.field]; if (f) $(f).focus(); return; }
      D = r.data; fillProfile(); msg('pMsg', D.profile.on ? 'Saved. Your page is live.' : 'Saved. Your page is hidden for now.', 'ok'); toast('Profile saved');
    }, function (e) { busy(''); msg('pMsg', 'Could not save: ' + e.message, 'err'); });
  }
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
  $('qrDl').onclick = function () { var a = document.createElement('a'); a.href = qrData; a.download = 'QR - ' + D.profile.slug + '.png'; document.body.appendChild(a); a.click(); a.remove(); };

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
    limitBox(L.length);
    if (!L.length) { $('rList').innerHTML = '<div class="empty">No resorts yet. Add the first resort you promote, with its logo and photos.</div>'; return; }
    $('rList').innerHTML = L.map(function (r, i) {
      var cv = r.sec && r.sec[0] && r.sec[0].p[0] ? r.sec[0].p[0].t : r.logo ? r.logo.t : '', n = count(r), ns = (r.sec || []).length;
      return '<div class="row-r"><div class="rthumb">' + (cv ? img(cv) : esc(initials(r.name))) + '</div>' +
        '<div class="rinfo"><b>' + esc(r.name) + '</b><span>' + (r.loc ? esc(r.loc) + ' · ' : '') + n + ' photo' + (n === 1 ? '' : 's') + ' · ' + ns + ' section' + (ns === 1 ? '' : 's') + '</span></div>' +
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
    ED = r ? JSON.parse(JSON.stringify(r)) : { id: '', name: '', desc: '', loc: '', logo: null, sec: [{ n: 'Pool Area', p: [] }, { n: 'Bedrooms', p: [] }] };
    DIRTY = false;
    $('edT').textContent = r ? 'Edit resort' : 'Add a resort';
    $('eName').value = ED.name; $('eLoc').value = ED.loc || ''; $('eDesc').value = ED.desc || ''; msg('eMsg', '');
    edLogo(); edSecs();
    $('edBg').hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { $('eName').focus(); }, 50);
  }
  function edClose(force) {
    if (!force && DIRTY && !confirm('Leave without saving? Photos you added here are not kept.')) return;
    $('edBg').hidden = true; document.body.style.overflow = ''; ED = null;
  }
  ['eName', 'eLoc', 'eDesc'].forEach(function (id) { $(id).addEventListener('input', function () { DIRTY = true; }); });
  function edLogo() { $('eLogo').innerHTML = ED.logo ? img(ED.logo.t) : 'No logo'; fillImgs($('eLogo')); $('eLogoX').hidden = !ED.logo; }
  function edSecs() {
    var tot = 0; ED.sec.forEach(function (s) { tot += s.p.length; });
    $('eSecN').textContent = ED.sec.length + ' of ' + LIM.sections + ' · ' + tot + ' photo' + (tot === 1 ? '' : 's');
    $('eSecs').innerHTML = ED.sec.map(function (s, si) {
      return '<div class="sec"><div class="sec-h"><input type="text" maxlength="40" value="' + esc(s.n) + '" data-sn="' + si + '" aria-label="Section name">' +
        '<span>' + s.p.length + ' / ' + LIM.photos + '</span><button class="xbtn" type="button" data-sx="' + si + '" aria-label="Remove section ' + esc(s.n) + '">&times;</button></div>' +
        '<div class="thumbs">' + s.p.map(function (p, pi) {
          return '<div class="th">' + img(p.t) + '<button class="tx" type="button" data-px="' + si + ':' + pi + '" aria-label="Remove photo">&times;</button>' +
            '<div class="tm">' + (pi ? '<button type="button" data-pm="' + si + ':' + pi + ':-1" aria-label="Move left">&lsaquo;</button>' : '') +
            (pi < s.p.length - 1 ? '<button type="button" data-pm="' + si + ':' + pi + ':1" aria-label="Move right">&rsaquo;</button>' : '') + '</div></div>';
        }).join('') + (s.p.length < LIM.photos ? '<label class="addph"><input type="file" accept="image/*" multiple data-pa="' + si + '">+ Add photos</label>' : '') + '</div></div>';
    }).join('') || '<div class="empty">No photo sections yet.</div>';
    fillImgs($('eSecs'));
    var used = ED.sec.map(function (s) { return String(s.n).toLowerCase(); });
    $('eChips').innerHTML = ED.sec.length >= LIM.sections ? '' : SUGGEST.filter(function (n) { return used.indexOf(n.toLowerCase()) < 0; }).map(function (n) { return '<button class="chip" type="button" data-add="' + esc(n) + '">+ ' + esc(n) + '</button>'; }).join('') +
      '<button class="chip" type="button" data-add="">+ Another section</button>';
  }
  $('eSecs').addEventListener('input', function (e) { var i = e.target.getAttribute('data-sn'); if (i !== null) { ED.sec[+i].n = e.target.value; DIRTY = true; } });
  $('eSecs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var sx = b.getAttribute('data-sx'), px = b.getAttribute('data-px'), pm = b.getAttribute('data-pm');
    if (sx !== null) { var s = ED.sec[+sx]; if (s.p.length && !confirm('Remove the section "' + s.n + '" and its ' + s.p.length + ' photos?')) return; ED.sec.splice(+sx, 1); DIRTY = true; edSecs(); }
    else if (px !== null) { var a = px.split(':'); ED.sec[+a[0]].p.splice(+a[1], 1); DIRTY = true; edSecs(); }
    else if (pm !== null) { var m = pm.split(':').map(Number), L = ED.sec[m[0]].p, t = L[m[1]]; L[m[1]] = L[m[1] + m[2]]; L[m[1] + m[2]] = t; DIRTY = true; edSecs(); }
  });
  $('eSecs').addEventListener('change', function (e) {
    var si = e.target.getAttribute('data-pa'); if (si === null) return;
    var s = ED.sec[+si], files = e.target.files, room = LIM.photos - s.p.length;
    if (files.length > room) toast('Only ' + room + ' more photo' + (room === 1 ? '' : 's') + ' fit in this section.');
    uploadMany(files, room, function (p) { s.p.push(p); DIRTY = true; }).then(function (errs) { if (ED) edSecs(); msg('eMsg', errs.length ? errs.join(' ') : '', errs.length ? 'err' : ''); });
  });
  $('eChips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b || ED.sec.length >= LIM.sections) return;
    ED.sec.push({ n: b.getAttribute('data-add') || 'Photos', p: [] }); DIRTY = true; edSecs();
    var ins = $('eSecs').querySelectorAll('input[data-sn]'), last = ins[ins.length - 1]; if (last) { last.focus(); if (!b.getAttribute('data-add')) last.select(); }
  });
  $('eLogoIn').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    busy('Uploading the logo...');
    upload(f).then(function (p) { busy(''); if (!ED) return; ED.logo = p; DIRTY = true; edLogo(); }, function (e) { busy(''); msg('eMsg', e.message, 'err'); });
  });
  $('eLogoX').onclick = function () { ED.logo = null; DIRTY = true; edLogo(); };
  $('edX').onclick = function () { edClose(false); }; $('edCancel').onclick = function () { edClose(false); };
  $('edBg').addEventListener('click', function (e) { if (e.target === this) edClose(false); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (!$('lkBg').hidden) $('lkNo').onclick(); else if (!$('qrBg').hidden) $('qrBg').hidden = true; else if (!$('edBg').hidden) edClose(false); });
  $('edSave').onclick = function () {
    ED.name = $('eName').value.trim(); ED.loc = $('eLoc').value.trim(); ED.desc = $('eDesc').value.trim();
    if (!ED.name) { msg('eMsg', 'Please enter the resort name.', 'err'); $('eName').focus(); return; }
    busy('Saving the resort...');
    api('mkSaveResort', [TOKEN, ED]).then(function (r) {
      busy('');
      if (!r.ok) { msg('eMsg', r.message, 'err'); return; }
      D = r.data; edClose(true); renderResorts(); toast('Resort saved');
      if (!D.profile.slug) msg('rMsg', 'Saved. Choose your public name in the Profile above to share your page.', 'ok');
    }, function (e) { busy(''); msg('eMsg', 'Could not save: ' + e.message, 'err'); });
  };
  window.addEventListener('beforeunload', function (e) { if (ED && DIRTY) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- start ---------- */
  if (TOKEN) load().then(function () { if (!D) signOut(''); });
  else if (KEY) $('siPin').focus(); else $('siKey').focus();
})();
