// Guarda o app no celular para abrir rápido e funcionar com internet fraca.
// Ao publicar uma versão nova, troque o número em C para todos receberem a atualização.
const C = 'gcfrotas-v2';
const ARQ = ['./', 'index.html', 'dados.js', 'firebase-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(ARQ)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const guarda = r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; };
  if (u.origin === location.origin) {
    // Arquivos do app: tenta a internet primeiro (versão nova), senão usa o guardado.
    e.respondWith(fetch(e.request).then(guarda).catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('index.html'))));
  } else if (['www.gstatic.com', 'fonts.gstatic.com', 'fonts.googleapis.com'].includes(u.hostname)) {
    // Bibliotecas do Firebase e fontes: não mudam, usa o guardado.
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(guarda)));
  }
});
