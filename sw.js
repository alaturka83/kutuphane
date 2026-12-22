// Uygulamayı telefondaki kopyadan hemen açar, güncel sürümü arkada alır.
// Yeni sürüm geldiyse sayfaya haber verir; internet yoksa son açılan sürüm çalışır.
const AD = 'kutuphane-2';
let degisti = 0;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'sor' && Date.now() - degisti < 10000) e.source?.postMessage('yeni'); });
async function yenile(istek, eski, sayfa) {
  const r = await fetch(istek.url, { cache: 'no-cache' });
  if (!r.ok || r.redirected) return r;
  const kopya = r.clone(), c = await caches.open(AD);
  const fark = sayfa && eski && (await eski.text()) !== (await r.clone().text());
  await c.put(istek.url, kopya);
  if (fark) {
    degisti = Date.now();
    for (const p of await self.clients.matchAll({ type: 'window' })) p.postMessage('yeni');
  }
  return r;
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(AD), sayfa = e.request.mode === 'navigate', eski = await c.match(e.request, { ignoreSearch: true });
    const ag = yenile(e.request, eski?.clone(), sayfa);
    if (!eski) return ag;
    e.waitUntil(ag.catch(() => {}));
    return eski;
  })());
});
