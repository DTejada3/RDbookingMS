/*
 * RDbookingMS - service worker (install-as-app + fast repeat visits).
 * BUILD and ASSETS are filled in by update-web.cjs; do not edit those two lines by hand.
 *
 *  - The page itself (index.html) is fetched fresh whenever the internet answers within 4 seconds,
 *    so updates show up on the next visit. If the connection is slow or down, the saved copy opens.
 *  - app.css / app.js / gas-bridge.js carry a version (?v=...) and are kept until the next update.
 *  - Calls to the booking server (script.google.com) are never cached or touched.
 *  - Pages in sub-folders (the partner page, the Admin panel, RD Marketer) are left alone: always loaded fresh.
 *  - 2026-12-11: /app/ is the same page for the installed RD Booking app (manifest scope /app/, so the app no longer
 *    covers /marketer/ or /admin/). It is served and kept like the page at /.
 *  - 2026-12-12 (Index 78, offline bookings): the receipt maker (html2canvas) is saved at install, so an offline
 *    booking can make its receipt even if the app was never used to make one before.
 */
const BUILD = 'ec83e18456';
const ASSETS = ["./","app.css?v=cfea6e9ee6","app.js?v=ba9bf76cc2","gas-bridge.js?v=cce85aae61","config.js","terms.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","favicon-32.png"];
const CACHE = 'rdb-' + BUILD;
const RUNTIME = 'rdb-runtime';
const H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';      // Index 78
const CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))
    .then(() => caches.open(RUNTIME)).then(c => c.match(H2C).then(hit => hit || c.add(new Request(H2C, { mode: 'cors' })).catch(() => {})))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rdb-') && k !== CACHE && k !== RUNTIME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function pageKey(url) { return /\/(index\.html)?$/.test(url.pathname) ? './' : url.pathname.replace(/^.*\//, ''); }

function networkFirst(request, key, timeoutMs) {
  return new Promise(resolve => {
    let settled = false;
    const nav = request.mode === 'navigate';                          // 2027-01-01: the app page only stands in for a page, never for a script or picture
    const fallback = () => caches.match(key, { ignoreSearch: true }).then(r => r || (nav ? caches.match('./') : undefined));
    const timer = timeoutMs ? setTimeout(() => {
      fallback().then(r => { if (r && !settled) { settled = true; resolve(r); } });
    }, timeoutMs) : null;
    fetch(request).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      if (settled) return;
      // 2027-01-01: a passing website error (5xx, 429) gives way to the saved copy
      if (res && (res.status >= 500 || res.status === 429)) return fallback().then(r => { if (!settled) { settled = true; clearTimeout(timer); resolve(r || res); } });
      settled = true; clearTimeout(timer); resolve(res);
    }).catch(() => {
      fallback().then(r => { if (!settled) { settled = true; clearTimeout(timer); resolve(r || Response.error()); } });
    });
  });
}

function cacheFirst(request, cacheName) {
  return caches.match(request).then(hit => hit || fetch(request).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(cacheName).then(c => c.put(request, copy)); }
    return res;
  }));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;                                   // server calls are POST: untouched
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    const appPage = /^\/app\/(index\.html)?$/.test(url.pathname);      // the installed app's page (2026-12-11)
    if (!appPage && url.pathname.indexOf('/', 1) > 0) return;         // /partners/, /admin/, /marketer/ ...: not part of the booking app, never cached
    if (req.mode === 'navigate') {
      if (!appPage && !/^\/([^/]*\.html)?$/.test(url.pathname)) return;           // a resort's public page (/<page name>): always from the website, never the app
      event.respondWith(networkFirst(req, pageKey(url), 1500)); return;
    }
    if (url.searchParams.has('v')) { event.respondWith(cacheFirst(req, CACHE)); return; }   // versioned: safe to keep
    event.respondWith(networkFirst(req, url.pathname.replace(/^.*\//, '') || './', 0));    // config.js, icons, ...
    return;
  }
  if (CDN_HOSTS.includes(url.hostname)) event.respondWith(cacheFirst(req, RUNTIME));       // fonts and tools (pinned versions)
  // anything else (script.google.com, Drive images, ...) goes straight to the network
});
