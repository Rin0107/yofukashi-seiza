# 夜ふかし星座

夜中に起きている誰かが、名前のない星になって灯る。

**https://yofukashi-seiza.wakuwaku-factory.workers.dev/**

ログインはいりません。名前もメールアドレスも聞きません。

## 使い方

1. 開く
2. 地方を選んで (選ばなくてもよい)、規約に同意する
3. 自分の星が真ん中に灯る。今起きている人の数と、ほかの星が見える
4. 空をドラッグして見て回る。◎ で自分の星に戻る
5. 25 字までの一言を 1 つ置ける。ほかの星の一言と地方も読める

## データについて

サーバーに置くのは、端末のランダムな合言葉の SHA-256・選んだ地方・一言・灯った時間だけです。
星は 10 分見ていなければ消え、一言は 3 時間で消えます。IP アドレス・位置・User-Agent は読みません。
詳しくは [DATA.md](DATA.md)。

## 作り

- 画面: Vite + React
- サーバー: Cloudflare Workers + D1

## 手元で動かす

```bash
npm ci
npm run db:local # 手元の D1 (SQLite) に migrations を流す
npm run dev      # 画面だけ (vite)。API ごと動かすなら npm run build && npx wrangler dev
npm run verify   # lint・型・テスト・ビルド・守りの検査
npm run e2e      # ブラウザでの検査 (wrangler dev と手元の D1)
npm run bundle   # 配る形 (dist/ と bundle/worker.js)。wk deploy が使う
```

---

[wakuwaku factory](https://github.com/Rin0107/ideas) が自動で作りました (アイディア: `00504-yofukashi-seiza`)。
