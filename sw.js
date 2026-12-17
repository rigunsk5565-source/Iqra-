// Service worker: network-first (so your edits show immediately), cache fallback (so it works offline).
const C = 'iqra-qpd-v1';
const F = ['./', 'index.html', 'manifest.webmanifest', 'css/fonts.css', 'css/style.css', 'css/editor.css', 'css/print.css',
  'js/templates.js', 'js/numbering.js', 'js/marks.js', 'js/storage.js', 'js/pagination.js', 'js/editor.js', 'js/pdf.js', 'js/app.js', 'assets/logo.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x != C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method != 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const y = r.clone(); caches.open(C).then(c => c.put(e.request, y)); return r; }).catch(() => caches.match(e.request)));
});
