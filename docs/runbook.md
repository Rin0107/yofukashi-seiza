# yofukashi-seiza — 運用の手引き

持ち主: **sre**。壊れたときに、これだけを読めば戻せるように書く。

## 動かし方と確かめ方
- 手元: `npm ci && npm run verify` (lint・型・テスト・ビルド・守りの検査)、`npm run e2e` (wrangler dev と手元の D1。パスキーは Chromium の仮想の認証器)
- 本番: `wk deploy` (工場がやる)。`npm run bundle` の `dist/` と `bundle/worker.js` と `migrations/` を deploy ブランチに置き、Cloudflare (Workers Builds) が版固定の wrangler で `d1 migrations apply` と `deploy` をする
- 鍵はこのマシンにも repo にも置かない。D1 の database_id と ORIGIN は秘密ではない (wk が本番の wrangler.jsonc に書く)

## 星を灯し続ける
- 星は 10 分見ていなければ消える。空の画面を開いているあいだは、星は 2 分おきに灯し直す (`POST /api/hello`、`HELLO_MS`)。空は 15 秒おきに読み直す (`GET /api/sky`、`SKY_MS`)。期限切れの星と一言の掃除は灯すとき (`hello`) にして、読み直しは数えて読むだけ
- interval は最初の hello が通ってから始め、画面を閉じるとき (useEffect の後片付け) に必ず止める。StrictMode で 2 回走っても 1 つずつ

## 失敗の種類と扱い
| 失敗 | 利用者に見えるもの | 確かめ方 |
| --- | --- | --- |
| セッションの期限切れ・消えた | ログインの前の画面に戻る (401) | `GET /api/me` が 401 |
| パスキーを確かめられない | 「パスキーを確かめられない」 | 問題 (5 分) の期限、rp ID (= ORIGIN のホスト名) が合っているか |
| 写真が大きい・Exif が残る | 理由を出す (400) | `src/worker/photo.ts` の理由の文 |
| 上限 (服 500・コーデ 5000) | 「服は 500 着まで」など (400) | `LIMITS` (db.ts) |
| Worker の中の失敗 | 「失敗した」(500)。ログは固定の文だけ | Cloudflare のダッシュボードの数 (中身は残らない) |
| 最初の hello が失敗 (429 など) | 空の上にサーバーの理由 (`role="alert"`) と「もう一度」。押すと hello と sky をやり直す | `POST /api/hello` の答え |
| 最初の hello が断られた | 理由と「もう一度」。1 分ごとに自分で試し直す (403 の規約は同意の画面に戻る) | `POST /api/hello` の答え |
| 最初の sky が失敗 | 「空を読めなかった…」と「もう一度読む」。1 分後の読み直しで読めたら消える | `GET /api/sky` の答え |
| 画面が隠れている (別のアプリ・画面を消した) | 何も変わらない。隠れているあいだは hello・sky を呼ばない。戻ったらすぐ 1 回ずつ | `document.visibilityState` |
| 2 回目からの hello・sky が失敗 | 何も変わらない (前の人数と星のまま。空を消さない) | 次の回 (hello 2 分・sky 1 分) で戻る |
| 天気が読めない | 天気とおすすめが出ない (クローゼットは使える) | Open-Meteo の答え (`src/weather.ts` の parseWeather) |

## 戻し方
- 壊れた版を出したとき: 直す PR を出して `wk merge` → `wk deploy`。前の版に戻すなら revert の PR
- migrations は足すだけ (消す・名前を変えるものは書かない)。戻すときも新しい migration で
- 利用者のデータを消してしまったときに戻す手段は持たない (バックアップに個人のデータを置かない)。だから消す処理は db.ts の決まった関数だけ

## テストの体制
- 認可: 別の利用者からは届かないことを `tests/unit/db.test.ts`・`worker.test.ts`・`routes.test.ts` で (Spec_OwnerOnly)
- D1 は `tests/unit/fake-d1.ts` (Node の SQLite に migrations を流したもの)
<!-- 不安定なテストの記録 (日付・どのテスト・原因・直し方)。再実行で通すのは直したことにならない -->

## 依存
- `@simplewebauthn/server` 14.0.3・`@simplewebauthn/browser` 14.0.0 — パスキー (2026-11-15。2 週間より前に出た版)
- `zod` — 入力の検査。`react`・`react-dom` — 画面
