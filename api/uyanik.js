// Tatilde sistem durmasın diye Vercel bu dosyayı her gün bir kez çalıştırır (zamanı vercel.json içinde).
// Yalnızca herkese açık kurum bilgisini okur; hiçbir kaydı değiştirmez, öğrenci bilgisine erişemez.
const ADRES = 'https://tnzjdrhfoxiuugappvny.supabase.co/rest/v1/acilis?select=id&id=eq.1';
const ANAHTAR = 'sb_publishable_BAtNHDHnbDDhppC6Uf3sKA_RigXcjnF';
module.exports = async (req, res) => {
  let tamam = 0;
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(ADRES, { headers: { apikey: ANAHTAR }, cache: 'no-store' }); if (r.ok) tamam++; await r.text(); } catch { /* sıradaki denenir */ }
    if (i < 5) await new Promise((t) => setTimeout(t, 700));
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(tamam ? 200 : 502).json({ durum: tamam ? 'Kütüphane uyanık' : 'Sunucuya ulaşılamadı', yanit: tamam, zaman: new Date().toISOString() });
};
