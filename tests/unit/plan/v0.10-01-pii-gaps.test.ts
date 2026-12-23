// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: 点・中黒で区切った電話番号、@ のない SNS の ID、「1の2の3」の住所が、一言として置けてしまう。
// 端末とサーバーは同じ src/pii.ts を使うので、ここで止めれば両方で止まる。
import { expect, test } from "vitest";
import { findPersonalInfo } from "../../../src/pii";
import { TERMS_VERSION } from "../../../src/terms";
import { NOW, world } from "./worker-harness";

const PHONE = [
  "090.1234.5678",
  "090・1234・5678",
  "090･1234･5678",
  "090·1234·5678",
  "090/1234/5678",
  "090_1234_5678",
  "０９０．１２３４．５６７８",
  "090、1234、5678",
  "090ー1234ー5678",
  "090–1234–5678",
  "090*1234*5678",
  "〇九〇一二三四五六七八",
];
const SNS = [
  "インスタ my_star99",
  "インスタは hoshi_99",
  "カカオ abc123",
  "インスタ：yoru.owl",
  "ツイッター yoru_99",
  "Discord neko1234",
  "insta hoshizora",
  "ディスコのID neko99",
  "LINEは yoru123",
];
const HOME = [
  "東京都渋谷区神南1の2の3",
  "渋谷区神南1ー2ー3",
  "渋谷区神南1番2号",
  "中野区中野５の６の７",
  "神南町1−2−3",
];
const FINE = [
  "インスタ見てたら3時",
  "LINE返ってこない",
  "Twitterやめたい",
  "カカオ90%のチョコおいしい",
  "ラインが鳴らない夜",
  "オンライン会議つらい",
  "2026.12.23 もう2時",
  "0.5時間だけ寝る",
  "あと1の2乗",
  "町は静か、3時の空",
  "3・2・1で寝る",
  "気温は-2.5度",
  "一人で二度寝三度寝",
  "10/24・10/25 夜勤",
];

test("AC-1: どの区切りの電話番号も止める", () => {
  for (const s of PHONE) expect(findPersonalInfo(s), s).toBe("電話番号");
});

test("AC-2: サービスの名前のあとの ID を、@ がなくても止める", () => {
  for (const s of SNS) expect(findPersonalInfo(s), s).toBe("SNS の ID");
});

test("AC-3: 「1の2の3」「1番2号」の形の住所も止める", () => {
  for (const s of HOME) expect(findPersonalInfo(s), s).toBe("住所");
});

test("AC-4: 夜のふつうの一言は止めない", () => {
  for (const s of FINE) expect(findPersonalInfo(s), s).toBeNull();
});

test("AC-5: サーバー (PUT /api/word) も 400 で断り、空に出ない", async () => {
  const w = world();
  await w.hello(1, "関東", NOW, TERMS_VERSION);
  for (const s of ["090.1234.5678", "インスタ my_star99", "渋谷区神南1の2の3"])
    expect((await w.word(1, s, NOW, TERMS_VERSION)).status, s).toBe(400);
  expect((await w.call("GET", "sky")).text).not.toMatch(/1234|my_star99|神南/);
});
