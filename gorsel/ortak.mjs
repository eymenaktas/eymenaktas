// Görsellerin ortak parçaları: renkler, yol olarak yazı, noktalı (Bayer) zemin.
import { readFileSync } from "node:fs";

const HARF = JSON.parse(readFileSync(new URL("./harfler.json", import.meta.url), "utf8"));

/** Renkler eymen.akts.tr ile aynı. */
export const TEMA = {
  light: { zemin: "#ffffff", yuzey: "#f5f5f6", yazi: "#15171c", soluk: "#565b66", cizgi: "#e2e4e8", ad: "#c4500a", nokta: "#f1711f", ters: "#ffffff" },
  dark: { zemin: "#0d1117", yuzey: "#151619", yazi: "#f2f2ef", soluk: "#a7abb5", cizgi: "#2a2c31", ad: "#f58440", nokta: "#f1711f", ters: "#15171c" },
};

export const kacir = (m) =>
  String(m).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c]);

/** Yazının genişliği. `sik`: em cinsinden harf aralığı. */
export function genislik(font, metin, boy, sik = 0) {
  const { birim, h } = HARF[font];
  return [...metin].reduce((t, c) => t + ((h[c] ?? h["?"])[0] / birim + sik) * boy, 0);
}

/** Yazıyı SVG yoluna çevirir; web fontuna bağlı kalmaz. */
export function yaz(font, metin, x, y, boy, renk, { sik = 0, hiza = "sol", ek = "" } = {}) {
  const { birim, h } = HARF[font];
  const w = genislik(font, metin, boy, sik);
  const bas = hiza === "sag" ? x - w : hiza === "orta" ? x - w / 2 : x;
  const k = boy / birim;
  let ileri = 0;
  const yollar = [...metin].map((c) => {
    const [g, d] = h[c] ?? h["?"];
    const p = d ? `<path transform="translate(${ileri.toFixed(0)})" d="${d}"/>` : "";
    ileri += g + sik * birim;
    return p;
  });
  return `<g fill="${renk}" transform="translate(${bas.toFixed(1)} ${y}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})"${ek}>${yollar.join("")}</g>`;
}

const B2 = [[0, 2], [3, 1]];
const bayer = (x, y) => {
  let v = 0;
  for (let i = 0; i < 3; i++) v = v * 1 + B2[(y >> i) & 1][(x >> i) & 1] * 4 ** (2 - i);
  return (v + 0.5) / 64;
};

/** Sıralı noktalama. Eşiğe yakın noktalar dalga gibi yanıp söner, ötekiler sabit durur. */
export function noktalar(w, h, adim, alan, renk, DALGA = 14) {
  const sabit = [], kume = Array.from({ length: DALGA }, () => []);
  const n = adim * 0.72;
  for (let j = 0; j * adim < h; j++)
    for (let i = 0; i * adim < w; i++) {
      const v = alan((i * adim) / w, (j * adim) / h), e = bayer(i, j);
      if (v <= e - 0.13 || v <= 0) continue;
      const d = `M${+(i * adim).toFixed(1)} ${+(j * adim).toFixed(1)}h${+n.toFixed(1)}v${+n.toFixed(1)}h-${+n.toFixed(1)}z`;
      if (v > e + 0.13) sabit.push(d);
      else kume[Math.floor((((i * 0.07 + j * 0.11 + Math.sin(i * 0.13) * 0.5) % 1) + 1) % 1 * DALGA)].push(d);
    }
  const stil = `.n{animation:n 7s ease-in-out infinite}@keyframes n{0%,100%{opacity:.08}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.n{animation:none;opacity:.5}}`;
  return {
    stil,
    svg: `<g fill="${renk}"><path d="${sabit.join("")}"/>${kume.map((k, i) => `<path class="n" style="animation-delay:-${((i / DALGA) * 7).toFixed(2)}s" d="${k.join("")}"/>`).join("")}</g>`,
  };
}

/** Yazıyı verilen genişliğe göre satırlara böler. */
export function bol(font, metin, boy, en, sik = 0) {
  const satir = [""];
  for (const k of metin.split(" ")) {
    const aday = satir.at(-1) ? `${satir.at(-1)} ${k}` : k;
    if (genislik(font, aday, boy, sik) <= en) satir[satir.length - 1] = aday;
    else satir.push(k);
  }
  return satir;
}
