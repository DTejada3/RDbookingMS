/*
 * RDbookingMS - privacy-friendly visit counts (Cloudflare Web Analytics: no cookies, nothing that identifies a person).
 * OFF until you paste your token below. Get it at https://dash.cloudflare.com/ > Analytics & Logs > Web Analytics >
 * Add a site > rdbookingms.com > "Manage site": the token is the value of "token" in the snippet it shows.
 * Only page visits are counted. Bookings, guest names and payment details are never sent: they don't go through page addresses.
 * Not loaded on the Admin panel (/admin/).
 */
(function () {
  var TOKEN = '';                     // <- paste the Web Analytics token between the quotes
  if (!TOKEN || location.hostname !== 'rdbookingms.com') return;    // off on test copies and localhost
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN, spa: false }));
  document.head.appendChild(s);
})();
