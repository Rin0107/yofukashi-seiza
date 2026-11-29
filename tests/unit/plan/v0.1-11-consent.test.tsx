// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 初めてのときの画面: 規約とポリシーへの同意を 1 回だけ。地方は自分で選ぶ (持ち主の決定 2026-11-28。選ばなければ「どこか」)。
import { afterEach, expect, test } from "vitest";
import { button, click, render, setup, teardown } from "./app-harness";

afterEach(teardown);

const radios = (el: Element) =>
  [...el.querySelectorAll('fieldset[aria-label="あなたの地方"] input[type="radio"]')] as HTMLInputElement[];
const label = (r: HTMLInputElement) => r.closest("label")?.textContent?.trim();

test("AC-1: 初めての人には「夜ふかし星座」と同意の画面。星はまだ灯さない (hello を呼ばない)", async () => {
  const w = setup({ agreed: false });
  const el = await render();
  expect(el.querySelector("h1")?.textContent).toBe("夜ふかし星座");
  expect(el.querySelector('[aria-label="空"]')).toBeNull();
  expect(w.calls.filter((c) => c.startsWith("POST hello"))).toEqual([]);
});

test("AC-2: 地方は 8 つから 1 つ。初めは「どこか」が選ばれている", async () => {
  setup({ agreed: false });
  const el = await render();
  expect(radios(el).map(label)).toEqual([
    "北海道",
    "東北",
    "関東",
    "中部",
    "近畿",
    "中国・四国",
    "九州・沖縄",
    "どこか",
  ]);
  expect(
    radios(el)
      .filter((r) => r.checked)
      .map(label),
  ).toEqual(["どこか"]);
});

test("AC-3: 同意のチェックを入れるまで「はじめる」は押せない", async () => {
  setup({ agreed: false });
  const el = await render();
  const start = button(el, "はじめる") as HTMLButtonElement;
  expect(start.disabled).toBe(true);
  const box = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
  expect(box.closest("label")?.textContent).toContain("利用規約とプライバシーポリシーに同意する");
  await click(box);
  expect(start.disabled).toBe(false);
});

test("AC-4: 選んで「はじめる」で、同意の版と地方を端末に残し、その地方で星を灯して空を出す", async () => {
  const w = setup({ agreed: false });
  const el = await render();
  await click(radios(el).find((r) => label(r) === "近畿"));
  await click(el.querySelector('input[type="checkbox"]'));
  await click(button(el, "はじめる"));
  expect(localStorage.getItem("yofukashi-seiza:agreed")).toBe("1");
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("近畿"));
  const hello = w.calls.find((c) => c.startsWith("POST hello")) as string;
  expect(JSON.parse(hello.slice("POST hello ".length))).toMatchObject({ region: "近畿", terms: 1 });
  expect(el.querySelector('[aria-label="空"]')).not.toBeNull();
});

test("AC-5: 同意した版が古ければ、もう一度同意の画面", async () => {
  setup();
  localStorage.setItem("yofukashi-seiza:agreed", "0");
  const el = await render();
  expect(button(el, "はじめる")).toBeDefined();
});

test("AC-6: 同意済みなら同意の画面を出さず、すぐ空", async () => {
  setup();
  const el = await render();
  expect(button(el, "はじめる")).toBeUndefined();
  expect(el.querySelector('[aria-label="空"]')).not.toBeNull();
});
