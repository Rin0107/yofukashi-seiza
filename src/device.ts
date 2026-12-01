// 端末だけに置くもの: 自分の星を見分ける合言葉・同意した規約の版・地方・非表示にした星。
// サーバーには合言葉を送るだけ (サーバーは SHA-256 にしてから使う)。保存は src/storage.ts だけを通す。
import { z } from "zod";
import { isRegion, type RegionOrNone } from "./regions";
import { load, save } from "./storage";

/** 端末に置くキーの全部 (DATA.md の 4 つ)。これ以外のこのアプリのキーは、開いたときに消す。 */
export const KEYS = ["key", "agreed", "region", "hidden"] as const;

const Key = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const Agreed = z.number().int();
const MyRegion = z.string().refine(isRegion);
const Hidden = z.array(z.string().max(64)).max(500);

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** 端末の合言葉 (43 字の base64url)。なければ・壊れていれば作り直して保存する。 */
export function starKey(): string {
  const k = load("key", Key, "");
  if (k !== "") return k;
  const made = base64url(crypto.getRandomValues(new Uint8Array(32)));
  save("key", made);
  return made;
}

export function agreedVersion(): number {
  return load("agreed", Agreed, 0);
}

export function setAgreed(v: number): void {
  save("agreed", v);
}

/** 規約の版が上がった (サーバーが 403): 端末の同意を消して、もう一度同意をもらう。地方は残す。 */
export function clearAgreed(): void {
  save("agreed", 0);
}

export function myRegion(): RegionOrNone {
  return load("region", MyRegion, "") as RegionOrNone;
}

export function setMyRegion(r: RegionOrNone): void {
  save("region", r);
}

export function hidden(): string[] {
  return load("hidden", Hidden, []);
}

export function setHidden(ids: string[]): void {
  save("hidden", ids);
}
