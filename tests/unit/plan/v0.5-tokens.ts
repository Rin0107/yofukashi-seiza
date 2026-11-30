// 計画 v0.5 の受け入れテストが使う、src/style.css の :root の変数を読む道具 (wk が sha256 で固定する。変えない)
import { readFileSync } from "node:fs";

const clean = () => readFileSync("src/style.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** いちばん外側の `:root { … }` (最初のもの) の変数。値は前後の空白を落とし、英字は小文字に。 */
export function rootVars(): Record<string, string> {
  const css = clean();
  const m = /(^|\})\s*:root\s*\{([^{}]*)\}/.exec(css);
  const out: Record<string, string> = {};
  for (const d of (m?.[2] ?? "").matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+)/g))
    out[d[1] as string] = (d[2] as string).trim().toLowerCase();
  return out;
}

/** 値の中の var(--x) を :root の値に置きかえる (2 段まで)。 */
export function resolve(v: string | null): string | null {
  if (v === null) return null;
  const vars = rootVars();
  let s = v;
  for (let i = 0; i < 3; i++) s = s.replace(/var\((--[a-z0-9-]+)\)/g, (_, n: string) => vars[n] ?? "");
  return s.trim().toLowerCase();
}

/** 値の中の最初の #rrggbb。 */
export const hexOf = (v: string | null) => /#[0-9a-f]{6}\b/.exec(v ?? "")?.[0] ?? null;

/** rgba の空白をそろえる。 */
export const squash = (v: string | undefined) => (v ?? "").replace(/\s+/g, "");
