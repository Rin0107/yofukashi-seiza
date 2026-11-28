// 計画 v0.1 の受け入れテストが使う、Worker を通しで呼ぶ道具 (wk が sha256 で固定する。変えない)
// ログインなし: 端末のランダムな合言葉 (key、base64url の 43 字) を本文で送る。サーバーは SHA-256 の値だけを持つ。
import { route, type Env } from "../../../src/worker/index";
import { fakeEnv } from "../fake-d1";

export const ORIGIN = "https://yofukashi.example.workers.dev";
export const NOW = 1_800_000_000_000;
export const MIN = 60_000;
export const HOUR = 3_600_000;

/** n 番目の端末の合言葉 (43 字の base64url)。 */
export const key = (n: number) => `k${String(n).padStart(4, "0")}`.padEnd(43, "A");

export interface Opts {
  body?: unknown;
  now?: number;
  origin?: string | null;
  raw?: string;
}

export function world() {
  const f = fakeEnv();
  const env: Env = {
    ...f.env,
    ORIGIN,
    ASSETS: { fetch: async () => new Response("asset") } as unknown as Fetcher,
  };

  async function call(method: string, path: string, o: Opts = {}) {
    const headers: Record<string, string> = {};
    const origin = o.origin === undefined ? ORIGIN : o.origin;
    if (origin !== null) headers.Origin = origin;
    if (o.body !== undefined || o.raw !== undefined) headers["Content-Type"] = "application/json";
    const req = new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers,
      body: o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body)),
    });
    const res = await route(req, env, o.now ?? NOW);
    const text = await res.text();
    return {
      status: res.status,
      headers: res.headers,
      text,
      body: (text === "" ? {} : JSON.parse(text)) as Record<string, unknown>,
    };
  }

  /** 規約に同意した端末 n の星を灯す。 */
  const hello = (n: number, region = "関東", now = NOW, terms = 1) =>
    call("POST", "hello", { now, body: { key: key(n), region, terms } });

  /** 端末 n の一言を置く。 */
  const word = (n: number, text: string, now = NOW, terms = 1) =>
    call("PUT", "word", { now, body: { key: key(n), word: text, terms } });

  return { env, d1: f.d1, call, hello, word };
}
