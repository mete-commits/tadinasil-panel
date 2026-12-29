/* Misafir vitrini (iPhone'da üye olmadan gezme).
   Herkesin okuyabildiği listeye yalnız şunlar girer: ürün no, ad, marka,
   küçük fotoğraf, ortalama puan, yorum sayısı. Başka alan ekleme. */

const gizli = s => s === 'high' || s === 'rejected';

/* Uygulamayla aynı kural: kontrol bekleyen / reddedilen ürün ve yorum sayılmaz. */
export function vitrinItems(products, reviews) {
  const puan = {};
  for (const r of reviews) {
    if (gizli(r.qstate) || !(r.rating > 0)) continue;
    const k = String(r.pid), x = puan[k] || (puan[k] = {t: 0, c: 0});
    x.t += r.rating; x.c++;
  }
  return products
    .filter(p => /^\d+$/.test(p.id) && p.name && !gizli(p.qstate))
    .map(p => {
      const x = puan[p.id];
      return {id: p.id, n: String(p.name), b: String(p.brand || ''), t: String(p.thumb || ''),
        p: x ? Math.round(x.t / x.c * 10000) / 10000 : 0, c: x ? x.c : 0};
    })
    .sort((a, b) => Number(a.id) - Number(b.id));
}

/* Firestore belgesi en fazla 1 MB: liste paketlere bölünür. */
export function vitrinChunks(items, maxChars = 600000, maxItems = 500) {
  const out = [[]];
  let size = 0;
  for (const x of items) {
    // Türkçe harfler 2 bayt yer tutar: pay bırakılır
    const n = x.t.length + (x.n.length + x.b.length) * 2 + 80;
    const cur = out[out.length - 1];
    if (cur.length && (size + n > maxChars || cur.length >= maxItems)) { out.push([x]); size = n; }
    else { cur.push(x); size += n; }
  }
  return out;
}

/* Sıradan bağımsız imza: yayındakiyle aynıysa yeniden yazılmaz. */
export function vitrinKey(items) {
  return items.map(x => JSON.stringify([x.id, x.n, x.b, x.t, x.p, x.c])).sort().join('\n');
}
