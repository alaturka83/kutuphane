// Uygulamayı telefondaki kopyadan hemen açar, güncel sürümü arkada alır.
// Yeni sürüm geldiyse sayfaya haber verir; internet yoksa son açılan sürüm çalışır.
const AD = 'kutuphane-3', KOK = self.registration.scope;
let degisti = 0;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => {
  // Yalnızca yeni sürüm gelmeden önce açılmış sayfaya haber verilir
  if (e.data?.acildi && degisti > e.data.acildi) e.source?.postMessage('yeni');
  // Sayfa elle sorunca: yeni sürüm varsa 'yeni', yoksa 'ayni', bakılamazsa 'yok'
  if (e.data === 'denetle') e.waitUntil((async () => {
    try {
      const eski = await (await caches.open(AD)).match(KOK);
      const once = degisti, r = await yenile(KOK, eski, true);
      if (degisti === once) e.source?.postMessage(r.ok ? 'ayni' : 'yok');
    } catch { e.source?.postMessage('yok'); }
  })());
});
async function yenile(adres, eski, sayfa) {
  const r = await fetch(adres, { cache: 'no-cache' });
  if (!r.ok || r.redirected) return r;
  const kopya = r.clone(), c = await caches.open(AD);
  const fark = sayfa && eski && (await eski.text()) !== (await r.clone().text());
  await c.put(adres, kopya);
  if (fark) {
    degisti = Date.now();
    for (const p of await self.clients.matchAll({ type: 'window' })) p.postMessage('yeni');
  }
  return r;
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(KOK)) return;
  // Herkese açık katalog ayrı bir sayfadır, uygulamanın önbelleğine girmez
  if (/\/katalog(\.html)?$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const sayfa = e.request.mode === 'navigate', adres = sayfa ? KOK : e.request.url;
    const eski = await (await caches.open(AD)).match(adres);
    const ag = yenile(adres, eski?.clone(), sayfa);
    if (!eski) return ag;
    e.waitUntil(ag.catch(() => {}));
    return eski;
  })());
});
