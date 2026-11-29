// 計画 v0.4 の受け入れテストが使う、src/style.css を読む道具 (wk が sha256 で固定する。変えない)
import { readFileSync } from "node:fs";

/** @media・@keyframes などの入れ子のブロックを外した、いちばん外側の規則だけの CSS。 */
function topLevel(css: string): string {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf("@", i);
    if (at < 0) return out + css.slice(i);
    const open = css.indexOf("{", at);
    const semi = css.indexOf(";", at);
    if (open < 0 || (semi >= 0 && semi < open)) {
      out += css.slice(i, semi < 0 ? css.length : semi + 1);
      i = semi < 0 ? css.length : semi + 1;
      continue;
    }
    out += css.slice(i, at);
    let depth = 0;
    let j = open;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    i = j + 1;
  }
  return out;
}

/** src/style.css のいちばん外側 (@media の外) の規則のうち、セレクタの並びに sel (完全に同じもの) を含む規則の中身を全部つなげて返す。 */
export function rule(sel: string): string {
  const css = topLevel(readFileSync("src/style.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, ""));
  const out: string[] = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = (m[1] ?? "").split(",").map((s) => s.trim().replace(/\s+/g, " "));
    if (sels.includes(sel)) out.push(m[2] ?? "");
  }
  return out.join(";");
}

/** 規則の中の、ある性質の値 (最後のもの)。なければ null。 */
export function prop(body: string, name: string): string | null {
  let v: string | null = null;
  for (const m of body.matchAll(/(?:^|;)\s*([-a-z]+)\s*:\s*([^;]+)/g))
    if (m[1] === name) v = (m[2] ?? "").trim();
  return v;
}

/** @media (prefers-reduced-motion: reduce) の中身。 */
export function reducedMotion(): string {
  const css = readFileSync("src/style.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  let i = css.indexOf("prefers-reduced-motion");
  while (i >= 0) {
    const start = css.indexOf("{", i);
    let depth = 0;
    let j = start;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    out.push(css.slice(start + 1, j));
    i = css.indexOf("prefers-reduced-motion", j);
  }
  return out.join("\n");
}

/** #rrggbb の相対輝度。 */
function lum(hex: string): number {
  const n = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 2 つの #rrggbb のコントラスト比。 */
export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}
