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

const AY = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const tarih = (t) => `${AY[t.slice(5, 7) - 1]} ${Number(t.slice(8))}`;
const toplam = gunler.reduce((t, g) => t + g.contributionCount, 0);
const tepe = gunler.reduce((a, g) => (g.contributionCount > a.contributionCount ? g : a));

// Her gün üç nokta genişliğinde bir sütun; yükseklik doğrusal, üst sıra kesirli dolar.
const W = 1200, H = 420, ADIM = 11, KARE = 8, SIRA = 20, TABAN = 350;
const EN = ADIM * 2 + KARE;
const sutunX = (i) => 64 + (i * (W - 128 - EN)) / Math.max(1, gunler.length - 1);
const kare = (x, y) => `M${x.toFixed(1)} ${y}h${KARE}v${KARE}h-${KARE}z`;

for (const [tema, r] of Object.entries(TEMA)) {
  const sutun = gunler.map((g, i) => {
    const nokta = g.contributionCount ? Math.max(1, Math.round((g.contributionCount / tepe.contributionCount) * SIRA * 3)) : 0;
    const d = Array.from({ length: nokta }, (_, n) => kare(sutunX(i) + (n % 3) * ADIM, TABAN - (Math.floor(n / 3) + 1) * ADIM)).join("");
    return d && `<path class="s" style="animation-delay:${i * 28}ms" d="${d}"/>`;
  }).join("");
  const zemin = gunler.map((_, i) => [0, 1, 2].map((n) => kare(sutunX(i) + n * ADIM, TABAN - ADIM)).join("")).join("");
  const ti = gunler.indexOf(tepe), sagda = ti > GUN / 2;
  const tx = sagda ? sutunX(ti) - 14 : sutunX(ti) + ADIM * 3 + 10;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${kacir(`${toplam} contributions in the last ${gunler.length} days`)}">
<style>.s{animation:s .5s cubic-bezier(.22,1,.36,1) backwards}@keyframes s{from{opacity:0;transform:translateY(14px)}}@media(prefers-reduced-motion:reduce){.s{animation:none}}</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="31" fill="${r.yuzey}" stroke="${r.cizgi}" stroke-width="2"/>
<path d="${zemin}" fill="${r.cizgi}"/><g fill="${r.nokta}">${sutun}</g>
${yaz("g6", toplam.toLocaleString("en-US"), 64, 112, 66, r.yazi, { sik: -0.035 })}
${yaz("g5", `contributions in the last ${gunler.length} days`, 64, 152, 27, r.soluk, { sik: -0.015 })}
${yaz("c6", `${tepe.contributionCount} on ${tarih(tepe.date)}`, tx, 152, 34, r.ad, { hiza: sagda ? "sag" : "sol" })}
${yaz("g5", tarih(gunler[0].date), 64, 388, 23, r.soluk)}${yaz("g5", tarih(gunler.at(-1).date), W - 64, 388, 23, r.soluk, { hiza: "sag" })}
</svg>`;
  await mkdir(HEDEF, { recursive: true });
  await writeFile(`${HEDEF}/etkinlik-${tema}.svg`, svg);
}
console.log(`${gunler[0].date}..${gunler.at(-1).date} toplam ${toplam}, tepe ${tepe.contributionCount}`);
