// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: 合言葉は一言を置く・消すときにも送り、サーバーは一言を置いた時刻も持つのに、ポリシーと DATA.md に書いていない。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

afterEach(teardown);

const flat = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ");

async function privacy() {
  setup({ agreed: false });
  const el = await render();
  await click(button(el, "プライバシーポリシー"));
  const d = dialog("プライバシーポリシー") as Element;
  return { text: flat(d), items: [...d.querySelectorAll("li")].map(flat) };
}

test("AC-1: 合言葉は、星を灯すとき・一言を置くとき・消すときに送ると書く", async () => {
  const { text, items } = await privacy();
  expect(items).toContain(
    "端末の合言葉 (星を灯すとき・一言を置くとき・一言を消すときに送ります。サーバーは SHA-256 にした値だけを残し、合言葉そのものは残しません)",
  );
  expect(text).toContain(
    "合言葉もこの端末に置き、星を灯すとき・一言を置くとき・一言を消すときだけ送ります。",
  );
  expect(text).not.toContain("星を灯すときだけ送ります");
});

test("AC-2: 集めるものに、一言を置いた時刻がある", async () => {
  expect((await privacy()).items).toContain("一言を置いた時刻 (3 時間で一言を消すため)");
});

test("AC-3: DATA.md の stars の行に一言を置いた時刻、key の行に置く・消すときも送ること", () => {
  const lines = readFileSync("DATA.md", "utf8").split("\n");
  expect(lines.find((l) => l.startsWith("| `stars`"))).toContain("一言を置いた時刻");
  const key = lines.find((l) => l.includes("`yofukashi-seiza:key`"));
  expect(key).toContain("一言を置くとき・消すとき");
  expect(key).not.toContain("星を灯すときだけ送り");
});
