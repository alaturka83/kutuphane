// Tarayıcının bilmesinde sakınca olmayan iki ayarı verir.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const anahtar = (process.env.SUPABASE_ANON_KEY || '').trim();
  const eksik = [!url && 'SUPABASE_URL', !anahtar && 'SUPABASE_ANON_KEY'].filter(Boolean);
  if (eksik.length) return res.status(200).json({ hata: `Vercel ayarlarında eksik: ${eksik.join(', ')}. Ekledikten sonra Redeploy yapın.` });
  let rol = '';
  try { rol = JSON.parse(Buffer.from(anahtar.split('.')[1], 'base64url').toString()).role; } catch {}
  // Gizli anahtar yanlışlıkla girilirse tarayıcıya asla gönderilmez.
  if (anahtar.startsWith('sb_secret') || rol === 'service_role')
    return res.status(200).json({ hata: 'SUPABASE_ANON_KEY alanına gizli anahtar girilmiş. "publishable" ya da "anon" anahtarını yazıp Redeploy yapın.' });
  res.status(200).json({ url, anahtar });
};
