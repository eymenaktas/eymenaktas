#!/usr/bin/env node
// Son 31 günün katkı grafiği (açık + koyu). Veri GitHub'ın kendi API'sinden gelir;
// üçüncü taraf kart servisleri iki kez kapandığı için kullanılmıyor.
//   GITHUB_TOKEN=... GITHUB_USER=eymenaktas node scripts/aktivite.mjs dist
import { mkdir, writeFile } from "node:fs/promises";
import { TEMA, kacir, yaz } from "../gorsel/ortak.mjs";

const TOKEN = process.env.GITHUB_TOKEN;
const KULLANICI = process.env.GITHUB_USER ?? "eymenaktas";
const HEDEF = process.argv[2] ?? "dist";
const GUN = 31;
if (!TOKEN) throw new Error("GITHUB_TOKEN gerekli.");

const cevap = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `bearer ${TOKEN}`, "content-type": "application/json", "user-agent": "profil-aktivite" },
  body: JSON.stringify({
    query: `query($k: String!) { user(login: $k) { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`,
    variables: { k: KULLANICI },
  }),
});
const sonuc = await cevap.json();
if (sonuc.errors || !sonuc.data) throw new Error(JSON.stringify(sonuc).slice(0, 300));

// Takvim bugünden sonraki günleri de (0 olarak) döndürüyor; onlar atılır.
const bugun = new Date().toISOString().slice(0, 10);
const gunler = sonuc.data.user.contributionsCollection.contributionCalendar.weeks
  .flatMap((h) => h.contributionDays)
  .filter((g) => g.date <= bugun)
  .slice(-GUN);
if (!gunler.length) throw new Error("Takvim boş döndü.");

const DIL = {
  en: {
    ay: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    gun: (a, g) => `${a} ${g}`, sayi: "en-US", alt: (n) => `contributions in the last ${n} days`, tepe: (n, t) => `${n} on ${t}`,
  },
  tr: {
    ay: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
    gun: (a, g) => `${g} ${a}`, sayi: "tr-TR", alt: (n) => `son ${n} gündeki katkı`, tepe: (n, t) => `${t}: ${n} katkı`,
  },
};
const tarih = (d, t) => d.gun(d.ay[t.slice(5, 7) - 1], Number(t.slice(8)));
const toplam = gunler.reduce((t, g) => t + g.contributionCount, 0);
const tepe = gunler.reduce((a, g) => (g.contributionCount > a.contributionCount ? g : a));

// Her gün üç nokta genişliğinde bir sütun; yükseklik doğrusal, üst sıra kesirli dolar.
// İki ölçü var: geniş (bilgisayar) ve dar (telefon, yazılar okunur kalsın diye).
const SIRA = 20;
const OLCU = [
  { dar: "", W: 1200, H: 420, K: 64, ADIM: 11, KARE: 8, TABAN: 350, sayi: 66, sy: 112, yazi: 27, yy: 152, not: 34, alt: 23, ay: 388 },
  { dar: "-dar", W: 620, H: 400, K: 34, ADIM: 6, KARE: 4.4, TABAN: 336, sayi: 60, sy: 84, yazi: 25, yy: 122, not: 32, alt: 22, ay: 374 },
];

await mkdir(HEDEF, { recursive: true });
for (const { dar, W, H, K, ADIM, KARE, TABAN, ...b } of OLCU) {
  const EN = ADIM * 2 + KARE;
  const sutunX = (i) => K + (i * (W - K * 2 - EN)) / Math.max(1, gunler.length - 1);
  const kare = (x, y) => `M${x.toFixed(1)} ${+y.toFixed(1)}h${KARE}v${KARE}h-${KARE}z`;
  const sutun = gunler.map((g, i) => {
    const nokta = g.contributionCount ? Math.max(1, Math.round((g.contributionCount / tepe.contributionCount) * SIRA * 3)) : 0;
    const d = Array.from({ length: nokta }, (_, n) => kare(sutunX(i) + (n % 3) * ADIM, TABAN - (Math.floor(n / 3) + 1) * ADIM)).join("");
    return d && `<path class="s" style="animation-delay:${i * 28}ms" d="${d}"/>`;
  }).join("");
  const zemin = gunler.map((_, i) => [0, 1, 2].map((n) => kare(sutunX(i) + n * ADIM, TABAN - ADIM)).join("")).join("");
  // Tepe günün notu, sütunun boş kalan yanına yazılır.
  const ti = gunler.indexOf(tepe), sagda = ti > GUN / 2;
  const nx = sagda ? sutunX(ti) - 12 : sutunX(ti) + EN + 12, ny = TABAN - SIRA * ADIM + b.not * 1.5;
  for (const [dil, d] of Object.entries(DIL)) for (const [tema, r] of Object.entries(TEMA)) {
    await writeFile(`${HEDEF}/etkinlik${dar}-${dil}-${tema}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${kacir(`${toplam} ${d.alt(gunler.length)}`)}">
<style>.s{animation:s .5s cubic-bezier(.22,1,.36,1) backwards}@keyframes s{from{opacity:.35}}@media(prefers-reduced-motion:reduce){.s{animation:none}}</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${dar ? 27 : 31}" fill="${r.yuzey}" stroke="${r.cizgi}" stroke-width="2"/>
<path d="${zemin}" fill="${r.cizgi}"/><g fill="${r.nokta}">${sutun}</g>
${yaz("g6", toplam.toLocaleString(d.sayi), K, b.sy, b.sayi, r.yazi, { sik: -0.035 })}
${yaz("g5", d.alt(gunler.length), K, b.yy, b.yazi, r.soluk, { sik: -0.015 })}
${yaz("c6", d.tepe(tepe.contributionCount, tarih(d, tepe.date)), nx, +ny.toFixed(1), b.not, r.ad, { hiza: sagda ? "sag" : "sol" })}
${yaz("g5", tarih(d, gunler[0].date), K, b.ay, b.alt, r.soluk)}${yaz("g5", tarih(d, gunler.at(-1).date), W - K, b.ay, b.alt, r.soluk, { hiza: "sag" })}
</svg>`);
  }
}
console.log(`${gunler[0].date}..${gunler.at(-1).date} toplam ${toplam}, tepe ${tepe.contributionCount}`);
