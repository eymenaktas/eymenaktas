// README.md, README.tr.md ve sabit görselleri (gorsel/img) üretir.
//   node gorsel/uret.mjs <portfolyo-deposu>
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { ACIK, DILLER, METIN, PAKETSOFT, PROJELER } from "./icerik.mjs";
import { TEMA, bol, genislik, kacir, noktalar, yaz } from "./ortak.mjs";

const PORT = process.argv[2] ?? "../portfolyo";
const C = "gorsel/img", LOGO = "gorsel/logo";
rmSync(C, { recursive: true, force: true });
mkdirSync(C, { recursive: true });
const TIP = { svg: "svg+xml", webp: "webp", jpg: "jpeg" };
const logo = (ad, x, y, b) => `<image href="data:image/${TIP[ad.split(".").pop()]};base64,${readFileSync(`${LOGO}/${ad}`).toString("base64")}" x="${x}" y="${y}" width="${b}" height="${b}"/>`;
const belge = (w, h, ad, govde, stil = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${kacir(ad)}"><style>${stil}</style>${govde}</svg>`;
const yazdir = (ad, svg) => writeFileSync(`${C}/${ad}.svg`, svg);
const T = [...readFileSync(`${PORT}/src/marka/teknolojiler.ts`, "utf8").matchAll(/"ad": "([^"]+)",\s*"renk": "([^"]+)",\s*"d": "([^"]+)"/g)];

/** Kart: noktalı köşe, büyük logo, ad, açıklama, altta adres düğmesi. */
function kart(r, { w, h, k, logoAd, logoBoy, ad, adBoy, d, dBoy, adres, adresBoy, not, renk, alan, beyaz }) {
  // Noktalar yazı hizasına inince hızla seyrelir
  const yaziUst = (k + logoBoy) / h;
  const z = noktalar(w, h, 10, (x, v) => alan(x, v) - 5 * Math.max(0, v - yaziUst), renk, 6);
  let g = `<clipPath id="k"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="26"/></clipPath><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="27" fill="${r.yuzey}" stroke="${r.cizgi}" stroke-width="2"/><g clip-path="url(#k)">${z.svg}</g>`;
  if (beyaz) g += `<rect x="${k}" y="${k}" width="${logoBoy}" height="${logoBoy}" rx="${logoBoy * 0.23}" fill="#fff" stroke="${r.cizgi}" stroke-width="1.5"/>${logo(logoAd, k + 10, k + 10, logoBoy - 20)}`;
  else if (logoAd === "paketsoft.svg") g += logo(logoAd, k - logoBoy * 0.11, k, logoBoy);
  else g += `<clipPath id="l"><rect x="${k}" y="${k}" width="${logoBoy}" height="${logoBoy}" rx="${logoBoy * 0.23}"/></clipPath><g clip-path="url(#l)">${logo(logoAd, k, k, logoBoy)}</g>`;
  let y = k + logoBoy + adBoy * 1.22;
  g += yaz("g6", ad, k - adBoy * 0.05, y, adBoy, r.yazi, { sik: -0.035 });
  y += dBoy * 0.45;
  for (const s of bol("g5", d, dBoy, w - k * 2, -0.012)) g += yaz("g5", s, k, (y += dBoy * 1.36), dBoy, r.soluk, { sik: -0.012 });
  const bw = genislik("g5", adres, adresBoy, -0.01) + adresBoy * 2.9, bh = adresBoy * 2.1, by = h - k - bh;
  const ox = k + bw - adresBoy * 1.45, oy = by + bh / 2, o = adresBoy * 0.24;
  g += `<rect x="${k}" y="${by}" width="${bw}" height="${bh}" rx="${bh * 0.3}" fill="${r.yazi}"/>${yaz("g5", adres, k + adresBoy * 0.85, by + bh / 2 + adresBoy * 0.34, adresBoy, r.ters, { sik: -0.01 })}<path d="M${ox} ${oy + o}l${o * 2}-${o * 2}m-${o * 1.6} 0h${o * 1.6}v${o * 1.6}" fill="none" stroke="${r.ters}" stroke-width="${adresBoy * 0.09}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (not) g += yaz("c6", not, k + bw + adresBoy, by + bh / 2 + adresBoy * 0.42, adresBoy * 1.5, r.ad);
  return belge(w, h, `${ad}. ${d}`, g, z.stil);
}

for (const [tema, r] of Object.entries(TEMA)) {
  const zemin = (w, h) => `<clipPath id="k"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="30"/></clipPath><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="31" fill="${r.yuzey}" stroke="${r.cizgi}" stroke-width="2"/>`;
  const dugme = (ad, metin, dolu, boy = 17, h = 48) => {
    const w = Math.round(genislik("g5", metin, boy, -0.01) + boy * 2.8);
    yazdir(`${ad}-${tema}`, belge(w, h, metin, `<rect x="1" y="2" width="${w - 2}" height="${h - 4}" rx="12" fill="${dolu ? r.yazi : r.zemin}" stroke="${dolu ? r.yazi : r.cizgi}" stroke-width="1.5"/>${yaz("g5", metin, w / 2, h / 2 + boy * 0.35, boy, dolu ? r.ters : r.yazi, { hiza: "orta", sik: -0.01 })}`));
  };
  // Dil seçimi: seçili olan dolu
  for (const [i, ad] of ["English", "Türkçe"].entries()) for (const s of [0, 1]) dugme(`dil-${DILLER[i]}-${s ? "secili" : "diger"}`, ad, s, 15, 40);

  // Teknolojiler (telefonda dar görünüm); marka adları iki dilde aynı
  for (const [W, dar] of [[1200, ""], [560, "-dar"]]) {
    const orta = Math.ceil(T.length / 2), H = 148;
    const serit = (liste, y, sinif) => {
      let x = 0, s = "";
      for (const [, ad, renk, d] of liste) {
        s += `<path transform="translate(${x} ${y - 24}) scale(1.25)" fill="${renk === "currentColor" ? r.yazi : renk}" d="${d}"/>${yaz("g5", ad, x + 44, y, 27, r.soluk, { sik: -0.015 })}`;
        x += 100 + genislik("g5", ad, 27, -0.015);
      }
      x = Math.round(x);
      return { x, s: `<g class="${sinif}">${Array.from({ length: Math.ceil(W / x) + 1 }, (_, i) => `<g transform="translate(${i * x})">${s}</g>`).join("")}</g>` };
    };
    const u = serit(T.slice(0, orta), 48, "u"), v = serit(T.slice(orta), 116, "v");
    const stil = `.u{animation:u ${Math.round(u.x / 34)}s linear infinite}.v{animation:v ${Math.round(v.x / 30)}s linear infinite}@keyframes u{to{transform:translateX(-${u.x}px)}}@keyframes v{from{transform:translateX(-${v.x}px)}to{transform:none}}@media(prefers-reduced-motion:reduce){.u,.v{animation:none}}`;
    yazdir(`teknoloji${dar}-${tema}`, belge(W, H, T.map((t) => t[1]).join(", "), `<linearGradient id="f"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m"><rect width="${W}" height="${H}" fill="url(#f)"/></mask><g mask="url(#m)">${u.s}${v.s}</g>`, stil));
  }

  for (const [i, dil] of DILLER.entries()) {
    const son = `${dil}-${tema}`;
    // Açılış
    {
      const W = 1200, H = 600, sol = 64, sik = -0.035, P = { logo: "paketsoft.svg" }, B = { logo: "blankreel.svg" };
      const y = (m) => ({ m, r: r.yazi }), a = (m) => ({ m, r: r.ad });
      const satirlar = [
        [[y("I build online stores, mobile")], [y("apps and machine learning")], [y("models. "), a("Founder of "), P, y("PaketSoft,")], [a("developer at "), B, y("BlankReel.")]],
        [[y("Online mağaza, mobil uygulama")], [y("ve makine öğrenmesi modelleri")], [y("geliştiriyorum. "), P, y("PaketSoft"), a("’un")], [a("kurucusuyum, "), B, y("BlankReel"), a("’de")], [a("developer’ım.")]],
      ][i];
      const S = i ? 60 : 66, ara = i ? 71 : 78, bas = i ? 240 : 262;
      const z = noktalar(W, H, 10, (x, v) => 1.75 * x - 0.95 * v - (i ? 1.05 : 0.93) + 0.16 * Math.sin(x * 9 + v * 5), r.nokta);
      let g = `<clipPath id="a"><rect x="${sol}" y="76" width="76" height="76" rx="19"/></clipPath><g clip-path="url(#a)">${logo("profil.jpg", sol, 76, 76)}</g>${yaz("g6", "Eymen Aktaş", sol + 96, 126, 36, r.ad, { sik: -0.02 })}`;
      satirlar.forEach((parca, n) => {
        let x = sol; const yy = bas + n * ara;
        for (const p of parca) {
          if (p.logo) { g += logo(p.logo, x, yy - S * 0.78, S * 0.85); x += S * 1.05; }
          else { g += yaz("g6", p.m, x, yy, S, p.r, { sik }); x += genislik("g6", p.m, S, sik); }
        }
      });
      yazdir(`giris-${son}`, belge(W, H, METIN.aciklama[i], `${zemin(W, H)}<g clip-path="url(#k)">${z.svg}</g>${g}`, z.stil));
    }
    dugme(`d-portfolyo-${dil}`, METIN.portfolyo[i], 1);
    dugme(`d-yaz-${dil}`, METIN.yaz[i], 0);
    const nw = Math.ceil(genislik("c6", METIN.not[i], 24) + 58);
    yazdir(`not-${son}`, belge(nw, 48, METIN.not[i], `<path d="M40 34C28 38 16 34 8 22M7 33 7 20 19 23" fill="none" stroke="${r.ad}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${yaz("c6", METIN.not[i], 48, 34, 24, r.ad)}`));

    // Projeler
    const ps = { logoAd: "paketsoft.svg", ad: "PaketSoft", adres: "paketsoft.com", d: PAKETSOFT.d[i], renk: r.nokta };
    yazdir(`paketsoft-${son}`, kart(r, { ...ps, w: 1200, h: 590, k: 64, logoBoy: 116, adBoy: 96, dBoy: 35, adresBoy: 28, not: PAKETSOFT.ek[i], alan: (x, v) => 1.9 * x - 1.7 * v - 0.75 + 0.15 * Math.sin(x * 10 + v * 6) }));
    yazdir(`paketsoft-dar-${son}`, kart(r, { ...ps, d: PAKETSOFT.kisa[i], w: 600, h: 440, k: 42, logoBoy: 96, adBoy: 54, dBoy: 27, adresBoy: 23, alan: (x, v) => 1.7 * x - 2.3 * v - 0.5 + 0.14 * Math.sin(x * 8 + v * 5) }));
    const ALAN = [
      (x, v) => 1.7 * x - 2.3 * v - 0.5 + 0.14 * Math.sin(x * 8 + v * 5),
      (x, v) => 1.15 - 2.1 * Math.hypot(1.02 - x, (0.02 - v) * 0.9) + 0.1 * Math.sin(x * 14),
      (x, v) => 1.5 * x - 2 * v - 0.42 + 0.2 * Math.sin(x * 13 - v * 6),
    ];
    PROJELER.forEach(([id, ad, url, lg, renk, d], n) =>
      yazdir(`p-${id}-${son}`, kart(r, { w: 600, h: 440, k: 42, logoAd: lg, logoBoy: 96, ad, adBoy: 54, d: d[i], dBoy: 27, adres: url.slice(8), adresBoy: 23, renk, beyaz: id === "avantaj", alan: ALAN[n % 3] })));
    ACIK.forEach(([id, ad, , lg, d, olcu]) =>
      yazdir(`a-${id}-${son}`, kart(r, { w: 600, h: 370, k: 40, logoAd: lg, logoBoy: 72, ad: ad[i], adBoy: 44, d: d[i], dBoy: 26, adres: "GitHub", adresBoy: 21, not: olcu?.[i], renk: r.nokta, alan: () => 0 })));

    // Kapanış
    const W = 1200, H = 400;
    const z = noktalar(W, H, 10, (x, v) => 1.35 * x + 0.75 * v - 1.22 + 0.14 * Math.sin(x * 8 - v * 5), r.nokta);
    yazdir(`son-${son}`, belge(W, H, `${METIN.son[i].join(" ")} eymen@akts.tr`, `${zemin(W, H)}<g clip-path="url(#k)">${z.svg}</g>${METIN.son[i].map((s, n) => yaz("g6", s, 64, 132 + n * 78, 66, r.yazi, { sik: -0.035 })).join("")}${yaz("c6", "eymen@akts.tr", 64, 326, 68, r.ad)}<path d="M66 346C170 337 300 338 396 343" fill="none" stroke="${r.ad}" stroke-width="4" stroke-linecap="round"/>`, z.stil));
  }
}

// README'ler
const OUT = "https://raw.githubusercontent.com/eymenaktas/eymenaktas/output/";
const bag = (u, x) => `<a href="${u}">${x}</a>`;
const resim = (ad, alt, olcu, { kok = `${C}/`, dar } = {}) => {
  const y = (a, t) => `${kok}${a}-${t}.svg`;
  const d = dar ? `<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="${y(dar, "dark")}"><source media="(max-width: 600px)" srcset="${y(dar, "light")}">` : "";
  return `<picture>${d}<source media="(prefers-color-scheme: dark)" srcset="${y(ad, "dark")}"><img src="${y(ad, "light")}" ${olcu} alt="${kacir(alt)}"></picture>`;
};
const orta = (...x) => `<p align="center">\n${x.map((s) => `  ${s}`).join("\n")}\n</p>`;
DILLER.forEach((dil, i) => {
  const M = (k) => METIN[k][i], TAM = 'width="100%"', DUG = 'height="44"', YARI = 'width="418"';
  const adres = ["https://github.com/eymenaktas", "https://github.com/eymenaktas/eymenaktas/blob/main/README.tr.md"];
  const README = [
    "<!-- Bu dosya gorsel/uret.mjs ile üretilir; metinler gorsel/icerik.mjs içinde. -->",
    `<p align="right">\n${DILLER.map((x, n) => `  ${bag(adres[n], resim(`dil-${x}-${n === i ? "secili" : "diger"}`, ["English", "Türkçe"][n], 'height="36"'))}`).join("\n")}\n</p>`,
    orta(bag("https://eymen.akts.tr", resim(`giris-${dil}`, M("aciklama"), TAM))),
    orta(bag("https://eymen.akts.tr", resim(`d-portfolyo-${dil}`, M("portfolyo"), DUG)), bag("mailto:eymen@akts.tr", resim(`d-yaz-${dil}`, M("yaz"), DUG)), resim(`not-${dil}`, M("not"), DUG)),
    `## ${M("projeler")}`,
    orta(bag("https://paketsoft.com", resim(`paketsoft-${dil}`, `PaketSoft. ${PAKETSOFT.d[i]}`, TAM, { dar: `paketsoft-dar-${dil}` }))),
    orta(...PROJELER.map(([id, ad, url, , , d]) => bag(url, resim(`p-${id}-${dil}`, `${ad}. ${d[i]}`, YARI)))),
    `## ${M("acik")}`,
    orta(...ACIK.map(([id, ad, depo, , d]) => bag(`https://github.com/${depo}`, resim(`a-${id}-${dil}`, `${ad[i]}. ${d[i]}`, YARI)))),
    `## ${M("teknoloji")}`,
    resim("teknoloji", T.map((t) => t[1]).join(", "), TAM, { dar: "teknoloji-dar" }),
    orta(resim(`etkinlik-${dil}`, M("etkinlik"), TAM, { kok: OUT, dar: `etkinlik-dar-${dil}` })),
    orta(bag("mailto:eymen@akts.tr", resim(`son-${dil}`, `${M("son").join(" ")} eymen@akts.tr`, TAM))),
  ];
  writeFileSync(i ? "README.tr.md" : "README.md", README.join("\n\n") + "\n");
});
