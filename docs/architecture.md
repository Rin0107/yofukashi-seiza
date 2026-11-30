# yofukashi-seiza — 設計

持ち主: **engineer**。設計を変えたら、同じ PR でここを書き直す。

## ドメインの言葉

- **星 (ログインなし)** (star): 端末のランダムな合言葉 (43 字) ごとに 1 つ。サーバーは合言葉の SHA-256 (owner) だけを持つ。選んだ地方 (7 つか、選ばない)・一言。10 分見ていなければ消え、一言は 3 時間で消える (`src/worker/stars.ts`・`db.ts` の `SKY`)

## 層と依存の向き

- Worker (`src/worker/`)
  - `index.ts` — 入口。`/api/` の外は静的ファイル (`ASSETS`)。`/api/` は Origin の検査 → ログイン → セッションから利用者 ID → `api.ts`
  - `stars.ts` — 星の API (ログインなし)。Origin の検査のあと、ログインより前に呼ぶ。IP・位置・User-Agent は読まない
  - `api.ts` — 利用者の API (機能を足す場所)。`Store` の関数だけを呼ぶ
  - `db.ts` (守り) — D1 に触れる唯一の場所。全部 userId で絞る (星は owner で絞る)
  - `auth.ts` (守り) — パスキーの登録とログイン (@simplewebauthn/server)。問題は D1 に 5 分
  - `session.ts` (守り) — `__Host-sid` Cookie と、D1 の指紋 (SHA-256)
  - `photo.ts` (守り) — 雛形の名残。写真の検査 (WebP/JPEG・300KB・Exif/XMP/IPTC なし)。写真を受け取る道はもうない (#64)。守りの部分なので工場からは消さない
  - `security.ts` (守り) — 守りのヘッダー
- 画面 (`src/`)
  - 決まり (純粋な関数): `pii.ts` (個人が分かる文を見つける)・`regions.ts`
  - 通信: `client.ts` (zod で答えを検査。hello・sky・word だけ)
  - 端末の保存: `storage.ts` (合言葉・同意・地方・非表示の星)
  - UI: `App.tsx`

## API

| 方法   | 道                           | 中身                                                                                                                                                                                                                                                                                                                                                                                               |
| ------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/auth/register/options` | `{displayName?}` → `{challengeId, options}`                                                                                                                                                                                                                                                                                                                                                        |
| POST   | `/api/auth/register/verify`  | `{challengeId, response}` → Cookie                                                                                                                                                                                                                                                                                                                                                                 |
| POST   | `/api/auth/login/options`    | → `{challengeId, options}`                                                                                                                                                                                                                                                                                                                                                                         |
| POST   | `/api/auth/login/verify`     | `{challengeId, response}` → Cookie                                                                                                                                                                                                                                                                                                                                                                 |
| POST   | `/api/auth/logout`           | Cookie を消す                                                                                                                                                                                                                                                                                                                                                                                      |
| GET    | `/api/me`                    | `{signedIn: true}` か 401                                                                                                                                                                                                                                                                                                                                                                          |
| DELETE | `/api/account`               | アカウントと全データを消す                                                                                                                                                                                                                                                                                                                                                                         |
| POST   | `/api/hello`                 | 星を灯す (ログインなし)。`{key, region, terms}` → `{id, arrivedAt, region}`。1 時間に 120 回まで (429)、空がいっぱいなら 503。`Cache-Control: no-store`                                                                                                                                                                                                                                            |
| GET    | `/api/sky`                   | 空 (ログインなし)。`{count, stars: [{id, region, word, arrivedAt}]}`。星は 4 つの欄だけ (zod の strict で確かめてから返す。owner は出さない)。10 分見ていない星は数えない。`Cache-Control: no-store`                                                                                                                                                                                               |
| PUT    | `/api/word`                  | 一言を置く (ログインなし、ひとり 1 つで入れ替わる)。`{key, word, terms}` → `{ok: true}`。検査の順: 形 (400 形が違う) → 規約の版 (403) → 前後の空白を落として空か 26 字以上 (400 ひとことは 25 字まで) → 改行などの制御文字 (400) → 個人が分かる文 (`src/pii.ts`、400 で種類を返す) → 回数 (同じ端末 1 時間に 10 回・全員 600 回、429) → 記録して置く (星がなければ 404)。`Cache-Control: no-store` |
| DELETE | `/api/word`                  | 自分の一言を消す。`{key}` → `{ok: true}`、星がなければ 404。`Cache-Control: no-store`                                                                                                                                                                                                                                                                                                              |

GET 以外は `Origin` が `env.ORIGIN` と同じときだけ。応答は `Cache-Control: private, no-store`。

## 仕様との対応

- `spec/Access.tla` の `OwnerOnly` — `tests/unit/stars.test.ts` の `Spec_OwnerOnly` (ほかの端末の一言は変えられず、消せない)
- `spec/Access.tla` の `NoExpiredAccess` — `tests/unit/db.test.ts` の `Spec_NoExpiredAccess`
- `spec/recommend.smt2` — 雛形 (服のおすすめ) の名残。対応する `recommend.ts` とテストは #63 で消した。spec は守りの部分なので残っている

## 配り方

`npm run bundle` が `dist/` (静的) と `bundle/worker.js` (Worker を 1 ファイルに) を作る。
`wk deploy` がそれと `migrations/` を deploy ブランチに置き、本番の `wrangler.jsonc` (名前・D1 の database_id・ORIGIN) を作る。
Cloudflare で動くのは版固定の wrangler だけ (工場の書いたコードは鍵のある所で動かない)。

## 決めたこと

- 2026-11-15 ログインはパスキーだけ (Google 認証は OAuth の secret とメールが付くのでやめた)。持ち主の決定
- 2026-11-15 (履歴) 雛形の服のアプリでは、服は写真で登録 (D1 に 1 枚 300KB まで)。このアプリでは使わない
- 2026-11-30 雛形の服・コーデの表と API を外した (migrations/0003_drop_clothes.sql、#64)
