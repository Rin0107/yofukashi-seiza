// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 端末に置くのは DATA.md の 4 つ (合言葉・同意・地方・非表示) だけ。雛形の頃のキー (天気の市など) が残っていたら、開いたときに消す。
// ほかのアプリのキーには触れない。
import { afterEach, expect, test } from "vitest";
import { KEYS } from "../../../src/device";
import { render, setup, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: src/device.ts の KEYS は key・agreed・region・hidden の 4 つ", () => {
  expect([...KEYS].sort()).toEqual(["agreed", "hidden", "key", "region"]);
});

test("AC-2: 開くと yofukashi-seiza: の古いキーは消え、4 つのキーとほかのアプリのキーは残る", async () => {
  setup();
  localStorage.setItem("yofukashi-seiza:city", JSON.stringify("札幌"));
  localStorage.setItem("yofukashi-seiza:draft", JSON.stringify({ kind: "top" }));
  localStorage.setItem("yofukashi-seiza:hidden", JSON.stringify(["s-x"]));
  localStorage.setItem("other-app:city", "keep");
  await render();
  expect(localStorage.getItem("yofukashi-seiza:city")).toBeNull();
  expect(localStorage.getItem("yofukashi-seiza:draft")).toBeNull();
  expect(localStorage.getItem("yofukashi-seiza:hidden")).toBe(JSON.stringify(["s-x"]));
  expect(localStorage.getItem("yofukashi-seiza:agreed")).toBe("1");
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("関東"));
  expect(localStorage.getItem("other-app:city")).toBe("keep");
});

test("AC-3: 初めての人 (同意の前) でも、古いキーは消える", async () => {
  setup({ agreed: false });
  localStorage.setItem("yofukashi-seiza:city", JSON.stringify("札幌"));
  await render();
  expect(localStorage.getItem("yofukashi-seiza:city")).toBeNull();
});
