# yofukashi-seiza

夜中に起きている誰かが、名前のない星になって灯る。ログインなし

**https://yofukashi-seiza.wakuwaku-factory.workers.dev/**

## これは何
規約に同意して開くと、ログインなしで自分の星が真ん中に灯り、今起きている人の数とまばらな星が見え、真ん中の星の一言と地域が読める。自分も 25 字の一言を 1 つ置ける

## 使い方

<!-- スクリーンショットと、30 秒でわかる使い方 -->

## データについて

ログインはパスキーだけです。パスワードもメールアドレスも名前も持ちません。
サーバーに置くのは、ランダムな利用者 ID・パスキーの公開鍵・登録した服 (写真)・コーデと、その日の気温と湿度の数字だけです。
写真は送る前に端末で縮め、撮った場所などの情報を消します。場所はサーバーに送りません。
「データを書き出す」でいつでも取り出せ、「アカウントと全データを消す」で全部消えます。詳しくは [DATA.md](DATA.md)。

## 開発

```bash
npm ci
npm run db:local # 手元の D1 (SQLite) に migrations を流す
npm run dev      # 画面だけ (vite)。API ごと動かすなら npm run build && npx wrangler dev
npm run verify   # lint・型・テスト・ビルド・守りの検査
npm run e2e      # ブラウザでの検査 (wrangler dev と手元の D1、仮想の認証器でパスキー)
npm run bundle   # 配る形 (dist/ と bundle/worker.js)。wk deploy が使う
```

Cloudflare Workers と D1 で動いています。

---

[wakuwaku factory](https://github.com/Rin0107/ideas) が自動で作りました (アイディア: `00504-yofukashi-seiza`)。
