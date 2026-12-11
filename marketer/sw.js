/*
 * RDbookingMS - RD Marketer service worker (lets /marketer/ be installed as its own app, 2026-12-11).
 * The Marketer page is always loaded fresh from the internet; the last good copy of the page and its script is kept
 * only so the installed app still opens (and shows its sign-in) when the connection drops. Calls to the Booking App
 * server, photos and every other request are never cached or touched. No profile, resort or photo data is stored here.
 */
const CACHE = 'rdmk-shell-v2';      // v2 (2026-12-11): the script is checked with the server every time (no stale copy)
self.addEventListener('install', event => { self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rdmk-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const key = req.mode === 'navigate' ? (url.pathname.startsWith('/marketer/') ? '/marketer/' : '') : (url.pathname === '/marketer/portal.js' ? '/marketer/portal.js' : '');
  if (!key || (req.mode === 'navigate' && url.pathname !== '/marketer/' && url.pathname !== '/marketer/index.html')) return;
  const nav = req.mode === 'navigate';      // a page request can't be re-made with options; the script is asked with no-cache (a 304 is cheap)
  event.respondWith((nav ? fetch(req) : fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
