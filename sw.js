// Service worker: mở app nhanh và mở được khi mất mạng (dữ liệu khách lấy từ bộ nhớ máy).
const BAN = 'crm-bds-v1';
const VO = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(BAN).then(c => c.addAll(VO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== BAN).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // gọi máy chủ: luôn đi mạng
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    // Giao diện: ưu tiên bản mới nhất, mất mạng thì dùng bản đã lưu
    e.respondWith(fetch(e.request).then(r => {
      const c = r.clone(); caches.open(BAN).then(x => x.put('index.html', c)); return r;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
