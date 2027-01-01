// RDbookingMS - hourly job on GitHub (Booking App update 47, resort public pages).
// Copied into the website repository as .github/scripts/resort-pages.cjs and run by .github/workflows/resort-pages.yml.
//
// rdbookingms.com/<page name> works at once through 404.html, but that answer is a "not found" to Google and to the
// Messenger / Facebook link preview. This job asks the Booking App for every page name in use (listPublicPages) and
// writes a real page for each one: <name>/index.html (404.html with the resort's title, description and picture in its
// head), <name>/photo.* and <name>/logo.*. Pages that were turned off or deleted are removed, and sitemap.xml lists the rest.
// What it wrote is kept in r/pages.json; it never touches a folder it did not make.
//
// Booking App update 53: the same for Resort Marketers (listMarketerPages): <name>/resorts/index.html (404.html with
// the marketer's name, a summary of their resorts and their photo in its head, so Facebook, Messenger, Viber and
// WhatsApp show a preview card) and <name>/resorts/photo.*. Kept in r/marketers.json.
//
// Booking App update 57: the marketer's link preview card (saved on its own) comes first. listMarketerPages gives c = the id
// of the preview picture; when it is the same as last time, the picture is kept as it is (same file, same ?v=), so a profile
// or resort save only refreshes the title and description and link previews already cached stay valid.
// 2026-12-11: the marketer preview picture is the profile photo (now a square 1080 px crop), else the first resort photo;
// a copy over 600 KB is swapped for the 640 px small copy, because WhatsApp leaves out large pictures. The tags carry
// og:image:width / height / type, a ?v=<hash> on the picture link (so Facebook drops an old photo), and a square
// picture uses twitter:card summary.
// License Admin update 25 (2026-12-23): the main website's link card (License Admin > Link previews). siteCard() asks the
// License Admin (action 'slog'), writes link-card.jpg and the og: / twitter: tags of index.html and app/index.html, and
// keeps r/sitecard.json {v, at, t, d, pic}. The workflow also runs after a push of index.html, so a new build gets its card back.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const ROOT = process.cwd();
const SITE = 'https://rdbookingms.com/';
const STATE_FILE = path.join(ROOT, 'r', 'pages.json');
const MK_STATE_FILE = path.join(ROOT, 'r', 'marketers.json');
const NAME_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;
const RECHECK_MS = 6 * 3600 * 1000;      // a page nobody changed is still checked every 6 hours (turned off, license ended, new photo)
const MAX_CALLS = 400;                   // per run, so a very long list is spread over several hours

const cfgText = fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8');
const API = (/RD_API_URL\s*=\s*'([^']+)'/.exec(cfgText) || [])[1];
if (!API || !/^https:\/\/script\.google\.com\/.+\/exec$/.test(API)) throw new Error('No Booking App link in config.js');
const TEMPLATE = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
if (!/<!--RD-META-->[\s\S]*<!--\/RD-META-->/.test(TEMPLATE)) throw new Error('404.html has no <!--RD-META--> block');
const TPL_HASH = crypto.createHash('sha256').update(TEMPLATE).digest('hex').slice(0, 16);
const RP_TPL = TPL_HASH + '-r4';      // r4 (2027-01-02): a resort whose booking access is off (closed)
//       r3 (2026-12-28): the page carries the resort's contacts and booking types      // r2 (2026-12-23): full link tags on the resort pages
const MK_TPL = TPL_HASH + '-m5';      // m5 (2026-12-23): the address in the tags ends with / (without it Facebook saw a circular redirect)
//      // m4 (2026-12-20): the page data (seed.json) is written into the page as window.RD_MK_SEED
//        // marketer pages: tag layout of 2026-12-11 (a new layout rewrites every page; m3 = og:updated_time, Booking App update 59)
const MK_PIC_MAX = 300 * 1024;          // bigger preview pictures are often left out by WhatsApp
// width and height of a JPEG, PNG or WebP picture (null when unknown)
function imgSize(b) {
  try {
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (t === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      if (t === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        i += 2 + len;
      }
    }
  } catch (e) {}
  return null;
}

let calls = 0;
async function call(fn, args) {
  if (++calls > MAX_CALLS) throw new Error('call limit');
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args, job: 1 }), redirect: 'follow' });
      const o = await r.json();
      if (!o || !o.ok) throw new Error((o && o.error) || 'no answer');
      return o.result;
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise(res => setTimeout(res, 2000 * attempt));
    }
  }
}
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function readState() { try { const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); return s && s.pages ? s : { tpl: '', pages: {} }; } catch (e) { return { tpl: '', pages: {} }; } }
function dataUri(d) {
  const m = /^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/i.exec(d || '');
  return m ? { ext: m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase(), buf: Buffer.from(m[2], 'base64') } : null;
}
function writeIfChanged(file, data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (fs.existsSync(file) && fs.readFileSync(file).equals(buf)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, buf); return true;
}
// type, size and ?v= of a picture already written to the site
function picTags(file) {
  const type = /\.png$/.test(file) ? 'image/png' : /\.webp$/.test(file) ? 'image/webp' : /\.gif$/.test(file) ? 'image/gif' : 'image/jpeg';
  try { const b = fs.readFileSync(path.join(ROOT, file)), d = imgSize(b) || {}; return { type, w: d.w, h: d.h, v: '?v=' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 10) }; } catch (e) { return { type, v: '' }; }
}
// 2026-12-28 (speed): what the page can show before the server answers. Only what the owner chose to show, and no booked dates.
function pageInfo(r) {
  const c = r.contacts || {}, s = (v, n) => String(v == null ? '' : v).slice(0, n);
  if (r.closed) return { resort: s(r.resort, 80), desc: '', c1: s(r.c1, 9), closed: true, contacts: {}, types: [] };      // booking access switched off by the provider: no contacts in the page
  return { resort: s(r.resort, 80), desc: s(r.desc, 200), c1: s(r.c1, 9),
    contacts: { phone: s(c.phone, 60), xph: (Array.isArray(c.xph) ? c.xph : []).slice(0, 5).map(x => s(x, 60)), wa: s(c.wa, 60), vb: s(c.vb, 60), msgr: s(c.msgr, 300), email: s(c.email, 200), addr: s(c.addr, 300), map: s(c.map, 400) },
    types: (Array.isArray(r.types) ? r.types : []).slice(0, 8).map(t => ({ k: s(t.k, 20), n: s(t.n, 80), i: s(t.i, 5), o: s(t.o, 5), d: Number(t.d) || 0, on: t.on !== false })) };
}
// the details already in a written page (kept out of r/pages.json so they are in one place only)
function keptInfo(p) {
  try { const m = /window\.RD_PAGE = (\{.*\});<\/script>/.exec(fs.readFileSync(path.join(ROOT, p, 'index.html'), 'utf8')); return (m && JSON.parse(m[1]).i) || null; } catch (e) { return null; }
}
function pageHtml(p, s, i) {
  const url = SITE + p + '/', desc = s.desc ? s.name + ': ' + s.desc + '. See which dates are free and contact the resort.' : 'See which dates are free at ' + s.name + ' and contact the resort.';
  const file = s.photo ? p + '/' + s.photo : (s.logo ? p + '/' + s.logo : 'og-image.jpg'), pt = picTags(file), img = SITE + file + pt.v;
  const title = s.name + ': open dates', wide = s.photo || !s.logo;
  const page = { p, name: s.name, photo: s.photo ? '/' + p + '/' + s.photo : '', logo: s.logo ? '/' + p + '/' + s.logo : '' };
  if (i) page.i = i;
  const meta = [
    '<title>' + esc(s.name) + ' - open dates and contact</title>',
    '<meta name="description" content="' + esc(desc) + '">',
    '<link rel="canonical" href="' + esc(url) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="RD Booking">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(desc) + '">',
    '<meta property="og:url" content="' + esc(url) + '">'
  ].concat(s.u ? ['<meta property="og:updated_time" content="' + new Date(s.u).toISOString().replace(/\.\d{3}Z$/, '+00:00') + '">'] : []).concat([
    '<meta property="og:image" content="' + esc(img) + '">',
    '<meta property="og:image:secure_url" content="' + esc(img) + '">',
    '<meta property="og:image:type" content="' + pt.type + '">'
  ]).concat(pt.w && pt.h ? ['<meta property="og:image:width" content="' + pt.w + '">', '<meta property="og:image:height" content="' + pt.h + '">'] : []).concat([
    '<meta property="og:image:alt" content="' + esc(s.name) + '">',
    '<meta name="twitter:card" content="' + (wide ? 'summary_large_image' : 'summary') + '">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(desc) + '">',
    '<meta name="twitter:image" content="' + esc(img) + '">',
    '<script>window.RD_PAGE = ' + JSON.stringify(page).replace(/</g, '\\u003c') + ';</script>'
  ]).join('\n');
  return TEMPLATE.replace(/<!--RD-META-->[\s\S]*<!--\/RD-META-->/, () => '<!--RD-META-->\n' + meta + '\n<!--/RD-META-->');
}
function readMkState() { try { const s = JSON.parse(fs.readFileSync(MK_STATE_FILE, 'utf8')); return s && s.pages ? s : { tpl: '', pages: {} }; } catch (e) { return { tpl: '', pages: {} }; } }
function mkSummary(name, resorts) {
  const list = resorts.map(r => r.name + (r.loc ? ' (' + String(r.loc).split(',')[0].trim() + ')' : '')).filter(Boolean);
  if (!list.length) return 'See the resorts ' + name + ' promotes, with photos and contact details.';
  let shown = list.slice(0, 4), more = list.length - shown.length;
  const join = a => a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  let txt = list.length + ' resort' + (list.length === 1 ? '' : 's') + ': ' + (more > 0 ? shown.join(', ') + ' and ' + more + ' more' : join(shown)) + '. See photos and contact ' + name + '.';
  if (txt.length > 280) txt = txt.slice(0, 277).replace(/\s+\S*$/, '') + '...';
  return txt;
}
function mkPageHtml(p, s) {
  const url = SITE + p + '/resorts/', title = s.name + ' · Resorts';
  const img = s.photo ? SITE + p + '/resorts/' + s.photo + (s.v ? '?v=' + s.v : '') : SITE + 'og-image.jpg';
  const type = !s.photo ? 'image/jpeg' : /\.png$/.test(s.photo) ? 'image/png' : /\.webp$/.test(s.photo) ? 'image/webp' : /\.gif$/.test(s.photo) ? 'image/gif' : 'image/jpeg';
  const w = s.photo ? s.w : 1200, h = s.photo ? s.h : 630, square = w && h && Math.abs(w / h - 1) < 0.2;
  const meta = [
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(s.desc) + '">',
    '<link rel="canonical" href="' + esc(url) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="RD Booking">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(s.desc) + '">',
    '<meta property="og:url" content="' + esc(url) + '">'
  ].concat(s.u ? ['<meta property="og:updated_time" content="' + new Date(s.u).toISOString().replace(/\.\d{3}Z$/, '+00:00') + '">'] : []).concat([      // update 59: when the marketer last saved
    '<meta property="og:image" content="' + esc(img) + '">',
    '<meta property="og:image:secure_url" content="' + esc(img) + '">',
    '<meta property="og:image:type" content="' + type + '">'
  ]).concat(w && h ? ['<meta property="og:image:width" content="' + w + '">', '<meta property="og:image:height" content="' + h + '">'] : []).concat([
    '<meta property="og:image:alt" content="' + esc(s.name) + '">',
    '<meta name="twitter:card" content="' + (square ? 'summary' : 'summary_large_image') + '">',
    '<meta name="twitter:title" content="' + esc(title) + '">',
    '<meta name="twitter:description" content="' + esc(s.desc) + '">',
    '<meta name="twitter:image" content="' + esc(img) + '">'
  ]).join('\n');
  // 2026-12-20 (speed): the marketer's page data, so a first visit draws at once (the showcase still asks for the fresh copy)
  let seedTag = '';
  try { const sd = fs.readFileSync(path.join(ROOT, p, 'resorts', 'seed.json'), 'utf8'); if (sd && sd.length < 400000) seedTag = '\n<script>window.RD_MK_SEED=' + sd.trim().replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';</script>'; } catch (e) {}
  return TEMPLATE.replace(/<!--RD-META-->[\s\S]*<!--\/RD-META-->/, () => '<!--RD-META-->\n' + meta + seedTag + '\n<!--/RD-META-->');
}
function writeSeed(dir, p, info, now) {      // 2026-12-20: kept beside the page; rewritten only when the data changed
  const f = path.join(dir, 'seed.json');
  try { const old = JSON.parse(fs.readFileSync(f, 'utf8')); if (old && JSON.stringify(old.r) === JSON.stringify(info)) return false; } catch (e) {}
  return writeIfChanged(f, JSON.stringify({ t: now, p, r: info }));
}
function removeMk(p) {
  const dir = path.join(ROOT, p, 'resorts');
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  const top = path.join(ROOT, p);
  try { if (fs.existsSync(top) && !fs.readdirSync(top).length) fs.rmdirSync(top); } catch (e) {}
}
async function marketerPages(now) {
  const state = readMkState(); let changed = 0, list;
  try { list = await call('listMarketerPages', []); }
  catch (e) { console.log('marketer pages skipped:', e.message); return { state, changed: 0 }; }      // an older Booking App
  const live = {};
  const pic = {};      // update 57: the preview picture id (undefined = an older Booking App)
  (list && list.pages || []).forEach(x => { if (NAME_RE.test(x.p)) { live[x.p] = Number(x.u) || 0; if (typeof x.c === 'string') pic[x.p] = x.c; } });
  for (const p of Object.keys(state.pages)) if (!(p in live)) { removeMk(p); delete state.pages[p]; changed++; console.log('marketer removed', p); }
  for (const p of Object.keys(live)) {
    const dir = path.join(ROOT, p, 'resorts'), s = state.pages[p];
    if (!s && fs.existsSync(path.join(ROOT, p))) { console.log('marketer skipped (a folder of the website already has this name)', p); continue; }
    if (s && s.u === live[p] && s.v !== undefined && now - (s.checked || 0) < RECHECK_MS && fs.existsSync(path.join(dir, 'seed.json'))) {      // 2026-12-20: no seed.json yet = fetch once      // s.v missing = written before 2026-12-11: fetch again
      if (state.tpl !== MK_TPL && writeIfChanged(path.join(dir, 'index.html'), mkPageHtml(p, s))) changed++;
      continue;
    }
    let info;
    try { info = await call('getMarketerPage', [p]); } catch (e) { console.log('could not check marketer', p, e.message); continue; }
    if (!info || info.found !== true) { if (s) { removeMk(p); delete state.pages[p]; changed++; console.log('marketer turned off', p); } continue; }
    if (writeSeed(dir, p, info, now)) changed++;      // 2026-12-20
    const name = String(info.name || p).slice(0, 80), resorts = Array.isArray(info.resorts) ? info.resorts : [];
    const next = { u: live[p], name, desc: mkSummary(name, resorts), photo: '', v: '', checked: now };
    if (p in pic) next.c = pic[p];
    if (s && s.photo && p in pic && s.c === pic[p] && fs.existsSync(path.join(dir, s.photo))) {      // update 57: same picture: keep it
      next.photo = s.photo; next.v = s.v || ''; next.w = s.w; next.h = s.h;
      if (writeIfChanged(path.join(dir, 'index.html'), mkPageHtml(p, next))) changed++;
      state.pages[p] = next; console.log('marketer page', p, '->', name, '(picture kept)'); continue;
    }
    let pic1 = info.card || info.photoFull || '', small = info.card ? info.cardSmall || '' : info.photoFull ? info.photo || '' : '';      // update 57: the card, else the profile photo (full size), else the first resort photo
    if (!pic1) for (const r of resorts) { const f = r.sec && r.sec[0] && r.sec[0].p && r.sec[0].p[0]; if (f && f[1]) { pic1 = f[1]; small = f[0] || ''; break; } }
    try {
      const ph = pic1 ? await call('getMarketerPhotos', [p, [pic1]]) : null;
      let f = dataUri(ph && ph.pics && ph.pics[pic1]);
      if ((!f || f.buf.length > MK_PIC_MAX) && small) {      // too big for WhatsApp (or left out): the 640 px copy
        const ps = await call('getMarketerPhotos', [p, [small]]), fs2 = dataUri(ps && ps.pics && ps.pics[small]);
        if (fs2) f = fs2;
      }
      if (f) { const d = imgSize(f.buf); next.v = crypto.createHash('sha1').update(f.buf).digest('hex').slice(0, 10); if (d) { next.w = d.w; next.h = d.h; } }
      for (const old of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (old.startsWith('photo.') && (!f || old !== 'photo.' + f.ext)) { fs.unlinkSync(path.join(dir, old)); changed++; }
      if (f) { if (writeIfChanged(path.join(dir, 'photo.' + f.ext), f.buf)) changed++; next.photo = 'photo.' + f.ext; }
    } catch (e) { console.log('marketer picture kept for', p, e.message); if (s) { next.photo = s.photo; next.v = s.v || ''; next.w = s.w; next.h = s.h; next.c = s.c; } }
    if (writeIfChanged(path.join(dir, 'index.html'), mkPageHtml(p, next))) changed++;
    state.pages[p] = next;
    console.log('marketer page', p, '->', name);
  }
  state.tpl = MK_TPL;
  return { state, changed };
}
function removePage(p) {
  const dir = path.join(ROOT, p);
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}


// 2026-12-12 (License Admin update 20): the /marketers-list link preview picture chosen in the Admin panel. The License
// Admin's public action 'mlog' gives the picture when it is newer than r/mklist.json; it is written as marketers-list/og.jpg and
// every /marketers-list/og.jpg link in marketers-list/index.html gets ?v=<save time>, with og:updated_time.
// 2026-12-20 (speed): marketers-list/data.json = the public listMarketers answer, so a first visit draws the list at once
// (the page still asks the server for the fresh one). Rewritten only when the list changed.
async function marketersListData(now) {
  const f = path.join(ROOT, 'marketers-list', 'data.json');
  if (!fs.existsSync(path.join(ROOT, 'marketers-list', 'index.html'))) return 0;
  let r; try { r = await call('listMarketers', []); } catch (e) { console.log('marketers-list data not checked', e.message); return 0; }
  if (!r || r.ok === false || !Array.isArray(r.list)) return 0;
  const next = { list: r.list, off: r.off === true, ban: r.ban !== false };
  try { const old = JSON.parse(fs.readFileSync(f, 'utf8')); if (old && JSON.stringify({ list: old.list, off: old.off, ban: old.ban }) === JSON.stringify(next)) return 0; } catch (e) {}
  next.at = now;
  console.log('marketers-list data', r.list.length);
  return writeIfChanged(f, JSON.stringify(next)) ? 1 : 0;
}
async function marketersListOg() {
  const pageF = path.join(ROOT, 'marketers-list', 'index.html'), sf = path.join(ROOT, 'r', 'mklist.json');
  if (!fs.existsSync(pageF)) return 0;
  let la = ''; try { la = (/RD_API_URL\s*=\s*'([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'license-config.js'), 'utf8')) || [])[1] || ''; } catch (e) {}
  let st = {}; try { st = JSON.parse(fs.readFileSync(sf, 'utf8')) || {}; } catch (e) {}
  let changed = 0;
  if (la) {
    try {
      const r = await fetch(la, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'mlog', v: String(st.v || '') }), redirect: 'follow' });
      const o = await r.json();
      if (o && o.ok && Number(o.v) > 0 && o.data && Number(o.v) !== Number(st.v)) {
        const buf = Buffer.from(String(o.data), 'base64');
        if (buf.length > 2000 && buf[0] === 0xFF && buf[1] === 0xD8) {
          if (writeIfChanged(path.join(ROOT, 'marketers-list', 'og.jpg'), buf)) changed++;
          st = { v: Number(o.v), at: String(o.at || new Date(Number(o.v)).toISOString()) };
          console.log('marketers-list link preview', st.v);
        }
      }
    } catch (e) { console.log('marketers-list link preview not checked', e.message); }
  }
  if (st.v) {
    const h = fs.readFileSync(pageF, 'utf8');
    const n = h.replace(/(\/marketers-list\/og\.jpg)(\?v=[0-9]+)?/g, '$1?v=' + st.v)
               .replace(/<meta property="og:updated_time" content="[^"]*">/, '<meta property="og:updated_time" content="' + esc(st.at) + '">');
    if (writeIfChanged(pageF, n)) changed++;
    writeIfChanged(sf, JSON.stringify(st) + '\n');
  }
  return changed;
}

// the card's tags in one page; the site's own title and description are read from og:site_name and the description tag
function siteCardTags(h, st) {
  const get = re => (re.exec(h) || [])[1];
  const title = st.t ? esc(st.t) : get(/<meta property="og:site_name" content="([^"]*)">/), desc = st.d ? esc(st.d) : get(/<meta name="description" content="([^"]*)">/);
  if (!title || !desc || !/<meta property="og:image" content="[^"]*">/.test(h)) throw new Error('the page has no link tags');
  const pic = SITE + (st.pic ? 'link-card.jpg' : 'og-image.jpg') + '?v=' + st.v;
  const set = (attr, key, val) => { h = h.replace(new RegExp('(<meta ' + attr + '="' + key + '" content=")[^"]*(">)'), (m, a, b) => a + val + b); };
  set('property', 'og:title', title); set('name', 'twitter:title', title);
  set('property', 'og:description', desc); set('name', 'twitter:description', desc);
  set('property', 'og:image', pic); set('property', 'og:image:secure_url', pic); set('name', 'twitter:image', pic);
  if (st.pic) set('property', 'og:image:alt', title);      // 2026-12-23: the logo's own text only fits the logo
  h = h.replace(/<meta property="og:updated_time" content="[^"]*">\n?/g, '')
       .replace(/(<meta property="og:url" content="[^"]*">\n?)/, (m) => m + '<meta property="og:updated_time" content="' + esc(st.at) + '">\n');
  return h;
}
async function siteCard() {
  const sf = path.join(ROOT, 'r', 'sitecard.json'), picF = path.join(ROOT, 'link-card.jpg');
  let la = ''; try { la = (/RD_API_URL\s*=\s*'([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'license-config.js'), 'utf8')) || [])[1] || ''; } catch (e) {}
  let st = {}; try { st = JSON.parse(fs.readFileSync(sf, 'utf8')) || {}; } catch (e) {}
  if (st.pic && !fs.existsSync(picF)) st = {};      // the picture is gone: ask for everything again
  let changed = 0;
  if (la) {
    try {
      const r = await fetch(la, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'slog', v: String(st.v || '') }), redirect: 'follow' });
      const o = await r.json();
      if (o && o.ok && Number(o.v) > 0 && !o.same && Number(o.v) !== Number(st.v)) {
        const buf = o.pic ? Buffer.from(String(o.data || ''), 'base64') : null, sz = buf && buf.length > 2000 && buf[0] === 0xFF && buf[1] === 0xD8 ? imgSize(buf) : null;
        if (!o.pic || (sz && sz.w === 1200 && sz.h === 630)) {
          if (buf && writeIfChanged(picF, buf)) changed++;
          st = { v: Number(o.v), at: new Date(Number(o.v)).toISOString(), t: String(o.t || '').slice(0, 90), d: String(o.d || '').slice(0, 200), pic: !!o.pic };
          console.log('website link card', st.v);
        }
      }
    } catch (e) { console.log('website link card not checked', e.message); }
  }
  if (st.v) {
    for (const f of ['index.html', 'app/index.html']) {
      const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue;
      if (writeIfChanged(p, siteCardTags(fs.readFileSync(p, 'utf8'), st))) changed++;
    }
    if (writeIfChanged(sf, JSON.stringify(st) + '\n')) changed++;
  }
  return changed;
}

(async () => {
  const state = readState(), now = Date.now();
  const list = await call('listPublicPages', []);
  const live = {};
  (list && list.pages || []).forEach(x => { if (NAME_RE.test(x.p)) live[x.p] = Number(x.u) || 0; });
  let changed = 0;

  for (const p of Object.keys(state.pages)) {      // names no longer in use
    if (!(p in live)) { removePage(p); delete state.pages[p]; changed++; console.log('removed', p); }
  }
  for (const p of Object.keys(live)) {
    const dir = path.join(ROOT, p), s = state.pages[p];
    if (!s && fs.existsSync(dir)) { console.log('skipped (a folder of the website already has this name)', p); continue; }
    const had = s ? keptInfo(p) : null, fresh = s && had && s.u === live[p] && now - (s.checked || 0) < RECHECK_MS;
    if (fresh) {
      if (state.tpl !== RP_TPL && writeIfChanged(path.join(dir, 'index.html'), pageHtml(p, s, had))) changed++;
      continue;
    }
    let info;
    try { info = await call('getResortPage', [p]); } catch (e) { console.log('could not check', p, e.message); continue; }
    if (!info || info.found !== true || !info.resort) {
      if (s) { removePage(p); delete state.pages[p]; changed++; console.log('turned off', p); }
      continue;
    }
    const next = { u: live[p], name: String(info.resort).slice(0, 80), desc: String(info.desc || '').slice(0, 80), photo: '', logo: '', checked: now };
    try {
      const ph = (info.hasPhoto || info.hasLogo) ? await call('getResortPagePhotos', [p]) : null;
      for (const kind of ['photo', 'logo']) {
        const f = dataUri(ph && ph[kind]);
        for (const old of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (old.startsWith(kind + '.') && (!f || old !== kind + '.' + f.ext)) { fs.unlinkSync(path.join(dir, old)); changed++; }
        if (f) { if (writeIfChanged(path.join(dir, kind + '.' + f.ext), f.buf)) changed++; next[kind] = kind + '.' + f.ext; }
      }
    } catch (e) {      // pictures could not be fetched: keep the ones already there
      console.log('pictures kept for', p, e.message);
      if (s) { next.photo = s.photo; next.logo = s.logo; }
    }
    if (writeIfChanged(path.join(dir, 'index.html'), pageHtml(p, next, pageInfo(info)))) changed++;
    state.pages[p] = next;
    console.log('page', p, '->', next.name);
  }
  state.tpl = RP_TPL;
  const mk = await marketerPages(now); changed += mk.changed;
  try { changed += await siteCard(); } catch (e) { console.log('website link card not written', e.message); }      // 2026-12-23: never stops the rest of the job
  changed += await marketersListOg();      // 2026-12-12: the /marketers-list link preview
  changed += await marketersListData(now);      // 2026-12-20

  // sitemap: the site's own lines, then one line per resort page and per marketer page
  const smFile = path.join(ROOT, 'sitemap.xml');
  if (fs.existsSync(smFile)) {
    const base = fs.readFileSync(smFile, 'utf8').split('\n').filter(l => !/<!--(rp|mp)-->/.test(l)).join('\n');
    const lines = Object.keys(state.pages).sort().map(p => '  <url><loc>' + SITE + p + '/</loc><changefreq>daily</changefreq><priority>0.5</priority></url><!--rp-->')
      .concat(Object.keys(mk.state.pages).sort().map(p => '  <url><loc>' + SITE + p + '/resorts/</loc><changefreq>weekly</changefreq><priority>0.5</priority></url><!--mp-->'));
    const sm = base.replace('</urlset>', (lines.length ? lines.join('\n') + '\n' : '') + '</urlset>');
    if (writeIfChanged(smFile, sm)) changed++;
  }
  const st = JSON.stringify({ tpl: state.tpl, pages: state.pages }, null, 1) + '\n';
  writeIfChanged(STATE_FILE, st);
  writeIfChanged(MK_STATE_FILE, JSON.stringify({ tpl: mk.state.tpl, pages: mk.state.pages }, null, 1) + '\n');
  console.log(Object.keys(state.pages).length + ' resort pages, ' + Object.keys(mk.state.pages).length + ' marketer pages, ' + changed + ' files changed, ' + calls + ' server calls');
})().catch(e => { console.error(e); process.exit(1); });
