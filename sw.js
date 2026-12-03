/* Service Worker SIM-PKL — shell instan + offline.  Naikkan nomor VERSI setiap kali Anda deploy ulang frontend. */
const VERSI = 'simpkl-v1.20.0';
const SHELL = ['./', './index.html', './css/style.css', './css/dashboard.css', './js/vendor/tailwind.js', './fonts/MaterialSymbolsOutlined.woff2', './js/config.js', './js/tw-config.js', './js/ui.js', './js/api.js', './js/pages-mhs.js', './js/pages-pembimbing.js', './js/pages-admin.js', './js/app.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => { })))));
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // API Google Apps Script: JANGAN pernah dari cache
  if (u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  const swr = () => caches.open(VERSI).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('./index.html'))); return; }
    e.respondWith(swr());
  }
});
