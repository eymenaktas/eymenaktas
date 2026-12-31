// README görsellerini üretir: gorsel/img/*.svg ve *.webp (açık + koyu).
//   node gorsel/uret.mjs <portfolyo-deposu>
// Kartlar için ~/harness/tools içindeki Playwright, webp için cwebp gerekir.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { TEMA, genislik, kacir, noktalar, yaz } from "./ortak.mjs";

const PORT = process.argv[2] ?? "../portfolyo";
const VAR = `${PORT}/public/assets`;
const C = "gorsel/img";
mkdirSync(C, { recursive: true });
const veri = (yol) => `data:image/${yol.endsWith("svg") ? "svg+xml" : yol.split(".").pop().replace("jpg", "jpeg")};base64,${readFileSync(yol).toString("base64")}`;
const ic = (yol) => { const s = readFileSync(yol, "utf8"); return { kutu: s.match(/viewBox="([^"]+)"/)[1], govde: s.slice(s.indexOf(">") + 1, s.lastIndexOf("</svg>")).trim() }; };
const logo = (yol, x, y, b, on) => { const l = ic(yol); return `<svg x="${x}" y="${y}" width="${b}" height="${b}" viewBox="${l.kutu}">${l.govde.replace(/id="/g, `id="${on}`).replace(/url\(#/g, `url(#${on}`)}</svg>`; };
const belge = (w, h, ad, govde, stil = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${kacir(ad)}"><style>${stil}</style>${govde}</svg>`;

const { chromium } = createRequire(`${homedir()}/harness/tools/package.json`)("playwright");
const b = await chromium.launch({ executablePath: "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" });
const kucuk = await b.newPage({ viewport: { width: 144, height: 144 } });
await kucuk.setContent(`<body style="margin:0"><img src="${veri(`${VAR}/profile.jpg`)}" width=144 height=144>`);
const avatar = `data:image/jpeg;base64,${(await kucuk.screenshot({ type: "jpeg", quality: 86 })).toString("base64")}`;

for (const [tema, r] of Object.entries(TEMA)) {
  const kutu = (w, h) => `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="31" fill="${r.yuzey}" stroke="${r.cizgi}" stroke-width="2"/>`;
  const kirp = (w, h) => `<clipPath id="k"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="30"/></clipPath>`;

  // Açılış
  {
    const W = 1200, H = 600, S = 66, sik = -0.035, sol = 64;
    const z = noktalar(W, H, 10, (x, y) => 1.75 * x - 0.95 * y - 0.9 + 0.16 * Math.sin(x * 9 + y * 5), r.nokta);
    let g = yaz("g6", "Eymen Aktaş", sol + 96, 126, 36, r.ad, { sik: -0.02 });
    g += `<clipPath id="a"><rect x="${sol}" y="76" width="76" height="76" rx="19"/></clipPath><image href="${avatar}" x="${sol}" y="76" width="76" height="76" clip-path="url(#a)"/>`;
    g += yaz("g6", "I build online stores, mobile", sol, 262, S, r.yazi, { sik }) + yaz("g6", "apps and machine learning", sol, 340, S, r.yazi, { sik });
    const satir = (y, parca) => { let x = sol; for (const p of parca) { if (p.logo) { g += logo(p.logo, x, y - 51, 56, p.logo.length + "" + tema[0]); x += 70; } else { g += yaz("g6", p.m, x, y, S, p.r, { sik }); x += genislik("g6", p.m, S, sik); } } };
    satir(418, [{ m: "models. ", r: r.yazi }, { m: "Founder of ", r: r.ad }, { logo: `${VAR}/logo/paketsoft.svg` }, { m: "PaketSoft,", r: r.yazi }]);
    satir(496, [{ m: "developer at ", r: r.ad }, { logo: `${VAR}/logo/blankreel.svg` }, { m: "BlankReel.", r: r.yazi }]);
    writeFileSync(`${C}/giris-${tema}.svg`, belge(W, H, "Eymen Aktaş", `${kirp(W, H)}${kutu(W, H)}<g clip-path="url(#k)">${z.svg}</g>${g}`, z.stil));
  }

  // Düğmeler
  for (const [ad, metin, dolu] of [["portfolyo", "Portfolio", 1], ["studyo", "Akts Studio", 0], ["yaz", "Work with me", 0]]) {
    const w = Math.round(genislik("g5", metin, 17, -0.01) + 48);
    writeFileSync(`${C}/d-${ad}-${tema}.svg`, belge(w, 48, metin, `<rect x="1" y="2" width="${w - 2}" height="44" rx="12" fill="${dolu ? r.yazi : r.zemin}" stroke="${dolu ? r.yazi : r.cizgi}" stroke-width="1.5"/>${yaz("g5", metin, w / 2, 30, 17, dolu ? r.ters : r.yazi, { hiza: "orta", sik: -0.01 })}`));
  }
  writeFileSync(`${C}/not-${tema}.svg`, belge(286, 48, "got an idea? write me here!", `<path d="M40 34C28 38 16 34 8 22M7 33 7 20 19 23" fill="none" stroke="${r.ad}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${yaz("c6", "got an idea? write me here!", 48, 34, 24, r.ad)}`));

  // Teknolojiler (telefonda dar görünüm)
  for (const [W, dar] of [[1200, ""], [560, "-dar"]]) {
    const T = [...readFileSync(`${PORT}/src/marka/teknolojiler.ts`, "utf8").matchAll(/"ad": "([^"]+)",\s*"renk": "([^"]+)",\s*"d": "([^"]+)"/g)];
    const orta = Math.ceil(T.length / 2), H = 148;
    const serit = (liste, y, yon) => {
      let x = 0, s = "";
      for (const [, ad, renk, d] of liste) {
        s += `<path transform="translate(${x} ${y - 24}) scale(1.25)" fill="${renk === "currentColor" ? r.yazi : renk}" d="${d}"/>${yaz("g5", ad, x + 44, y, 27, r.soluk, { sik: -0.015 })}`;
        x += 44 + genislik("g5", ad, 27, -0.015) + 56;
      }
      x = Math.round(x);
      const kopya = Math.ceil(W / x) + 1;
      return { s: `<g class="${yon}">${Array.from({ length: kopya }, (_, i) => `<g transform="translate(${i * x})">${s}</g>`).join("")}</g>`, x };
    };
    const u = serit(T.slice(0, orta), 48, "u"), v = serit(T.slice(orta), 116, "v");
    const stil = `.u{animation:u ${Math.round(u.x / 34)}s linear infinite}.v{animation:v ${Math.round(v.x / 30)}s linear infinite}@keyframes u{to{transform:translateX(-${u.x}px)}}@keyframes v{from{transform:translateX(-${v.x}px)}to{transform:none}}@media(prefers-reduced-motion:reduce){.u,.v{animation:none}}`;
    writeFileSync(`${C}/teknoloji${dar}-${tema}.svg`, belge(W, H, `Technologies: ${T.map((t) => t[1]).join(", ")}`, `<linearGradient id="f"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m"><rect width="${W}" height="${H}" fill="url(#f)"/></mask><g mask="url(#m)">${u.s}${v.s}</g>`, stil));
  }

  // Kapanış
  {
    const W = 1200, H = 400;
    const z = noktalar(W, H, 10, (x, y) => 1.35 * x + 0.75 * y - 1.22 + 0.14 * Math.sin(x * 8 - y * 5), r.nokta);
    writeFileSync(`${C}/son-${tema}.svg`, belge(W, H, "Tell me what you want to build. eymen@akts.tr", `${kirp(W, H)}${kutu(W, H)}<g clip-path="url(#k)">${z.svg}</g>${yaz("g6", "Tell me what you", 64, 132, 66, r.yazi, { sik: -0.035 })}${yaz("g6", "want to build.", 64, 210, 66, r.yazi, { sik: -0.035 })}${yaz("c6", "eymen@akts.tr", 64, 326, 68, r.ad)}<path d="M66 346C170 337 300 338 396 343" fill="none" stroke="${r.ad}" stroke-width="4" stroke-linecap="round"/>`, z.stil));
  }
}

// İş kartları: gerçek ekranlar
const KART = [
  ["paketsoft-dar", "PaketSoft", "The e-commerce platform I founded", "logo/paketsoft.svg"],
  ["blankreel", "BlankReel", "Short vertical video from an API call", "logo/blankreel.svg"],
  ["ui", "Akts Studio UI", "453 components that move as one", "logo/akts.svg"],
  ["mehtapp", "MehtApp", "Prayer times, offline and ad-free", "logo/mehtapp.svg"],
  ["studytrack", "StudyTrack", "Pomodoro, a daily goal and streaks", "logo/studytrack.webp"],
  ["avantaj", "Avantaj Depo", "Hardware store running on PaketSoft", "logo/avantajdepo.webp"],
  ["mail", "Aktaş Mail", "Self-hosted email with passkeys", "logo/mail.svg"],
];
const font = `@font-face{font-family:G;src:url(${`data:font/woff2;base64,${readFileSync(`${VAR}/yazi/geist-latin.woff2`).toString("base64")}`});font-weight:100 900;unicode-range:U+0-FF}@font-face{font-family:G;src:url(data:font/woff2;base64,${readFileSync(`${VAR}/yazi/geist-latin-ext.woff2`).toString("base64")});font-weight:100 900;unicode-range:U+100-24F}`;
const gecici = `${tmpdir()}/kart.png`;
const s = await b.newPage({ viewport: { width: 418, height: 372 }, deviceScaleFactor: 2.5 });
for (const [tema, r] of Object.entries(TEMA)) {
  for (const [id, ad, alt, lg] of KART) {
    const ekran = /avantaj|paketsoft/.test(id) ? `${VAR}/kayit/${id.replace("-dar", "")}.webp` : `gorsel/ekran/${id}-${tema}.webp`;
    await s.setContent(`<style>${font}*{box-sizing:border-box;margin:0}body{font:500 15px/1.35 G;background:transparent;letter-spacing:-.01em}
      .k{width:418px;height:372px;border-radius:18px;background:${r.yuzey};border:1px solid ${r.cizgi};overflow:hidden;position:relative}
      .u{display:flex;gap:12px;align-items:center;padding:18px 18px 0}.u img{width:42px;height:42px;border-radius:10px;object-fit:contain${id === "avantaj" ? ";background:#fff;padding:3px" : ""}}
      b{display:block;font-weight:600;font-size:18px;letter-spacing:-.02em;color:${r.yazi}}span{color:${r.soluk}}
      .e{position:absolute;left:18px;right:-1px;top:80px;bottom:-1px;border-radius:12px 0 0 0;overflow:hidden;box-shadow:0 0 0 1px ${r.cizgi},0 14px 34px rgb(0 0 0/${tema === "dark" ? ".5" : ".12"})}
      .e img{display:block;height:100%;width:100%;object-fit:cover;object-position:left top}</style>
      <div class=k><div class=u><img src="${veri(`${VAR}/${lg}`)}"><p><b>${ad}</b><span>${alt}</span></p></div><div class=e><img src="${veri(ekran)}"></div></div>`);
    await s.evaluate(() => document.fonts.ready);
    await s.waitForTimeout(60);
    await s.screenshot({ path: gecici, omitBackground: true });
    execFileSync("cwebp", ["-quiet", "-q", "84", gecici, "-o", `${C}/${id}-${tema}.webp`]);
  }
  // PaketSoft kaydının çerçevesi
  await s.setViewportSize({ width: 846, height: 500 });
  await s.setContent(`<style>${font}*{box-sizing:border-box;margin:0}body{background:transparent;font:500 16px/1.35 G;letter-spacing:-.01em}.k{width:846px;height:500px;border-radius:22px;background:${r.yuzey};border:1px solid ${r.cizgi};position:relative;overflow:hidden}.u{display:flex;gap:14px;align-items:center;padding:22px 26px 0}.u img{height:46px}b{display:block;font-weight:600;font-size:21px;letter-spacing:-.02em;color:${r.yazi}}span{color:${r.soluk}}.e{position:absolute;left:25px;top:95px;width:796px;height:420px;border-radius:13px;border:1px solid ${tema === "dark" ? "transparent" : "#dcdee2"}}</style><div class=k><div class=e></div><div class=u><img src="${veri(`${VAR}/logo/paketsoft.svg`)}"><p><b>PaketSoft</b><span>The e-commerce platform I founded. Businesses open their own online store on it.</span></p></div></div>`);
  await s.evaluate(() => document.fonts.ready);
  await s.waitForTimeout(60);
  await s.screenshot({ path: `${tmpdir()}/cerceve-${tema}.png`, omitBackground: true });
  await s.setViewportSize({ width: 418, height: 372 });
}
rmSync(gecici);
await b.close();

// Kaydı çerçevenin içine yerleştirir, köşeleri kırpar, animasyonlu webp yazar.
// Çerçeve 2,5x çizildi; kayıt 1,5x ölçekte yazılır (846 -> 1270).
const FPS = 20;
const maske = `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(Y,18)*lt(X,18)*gt(hypot(18-X,18-Y),18)+lt(Y,18)*gt(X,W-19)*gt(hypot(X-W+19,18-Y),18),0,255)'`;
for (const tema of ["light", "dark"]) {
  const giris = ["-v", "error", "-y", "-loop", "1", "-i", `${tmpdir()}/cerceve-${tema}.png`, "-i", `${VAR}/kayit/paketsoft.mp4`];
  const suz = `[0]scale=1270:-1[z];[1]fps=${FPS},scale=1192:-2,crop=1192:606:0:0,${maske}[k];[z][k]overlay=39:144:shortest=1:format=gbrp`;
  const kare = mkdtempSync(`${tmpdir()}/kare-`);
  execFileSync("ffmpeg", [...giris, "-filter_complex", suz, `${kare}/%03d.png`]);
  const liste = readdirSync(kare).sort().map((f) => `${kare}/${f}`);
  execFileSync("img2webp", ["-loop", "0", "-lossy", "-q", "58", "-m", "4", "-d", String(1000 / FPS), ...liste, "-o", `${C}/paketsoft-${tema}.webp`]);
  execFileSync("cwebp", ["-quiet", "-q", "84", liste[0], "-o", `${C}/paketsoft-${tema}-sabit.webp`]);
  rmSync(kare, { recursive: true });
}
