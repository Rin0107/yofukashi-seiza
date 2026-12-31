// 初めてのときの画面: 地方を自分で選び (選ばなければ「どこか」)、規約とポリシーに 1 回だけ同意する。
// 「利用規約」「プライバシーポリシー」は同意の文の中の金色のリンク (押すと今までどおり LegalDialog で開く)。
import { useRef, useState, type MouseEvent } from "react";
import { myRegion, setAgreed, setMyRegion } from "./device";
import { LegalDialog } from "./Legal";
import { RegionPicker } from "./RegionPicker";
import type { RegionOrNone } from "./regions";
import { TERMS_VERSION } from "./terms";

export function Consent({ onDone }: { onDone: () => void }) {
  const [region, setRegion] = useState<RegionOrNone>(() => myRegion());
  const [agreed, setAgreedBox] = useState(false);
  const [legal, setLegal] = useState<"terms" | "privacy" | null>(null);
  /** 規約・ポリシーを開いたボタン。閉じたらここへ焦点を戻す。 */
  const opener = useRef<HTMLButtonElement | null>(null);
  const openLegal = (kind: "terms" | "privacy", e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setLegal(kind);
  };
  const closeLegal = () => {
    setLegal(null);
    opener.current?.focus();
  };
  const start = () => {
    setMyRegion(region);
    setAgreed(TERMS_VERSION);
    onDone();
  };
  return (
    <main className="consent">
      <h1>夜ふかし星座</h1>
      <p>夜中に起きている誰かが、名前のない星になって灯ります。ログインはいりません。</p>
      <RegionPicker value={region} onChange={setRegion} />
      {/* 文の中の規約・ポリシーを押しても、チェックは切り替えない (開くだけ)。
          label が働く前に止めるため、捕まえる段 (capture) で既定の動きを止める */}
      <label
        className="agree"
        onClickCapture={(e) => {
          if (e.target instanceof HTMLButtonElement) e.preventDefault();
        }}
      >
        {/* 文の中のボタンで読み上げの名前に隙間が入らないよう、名前は 1 つの文で持つ */}
        <input
          type="checkbox"
          aria-label="利用規約とプライバシーポリシーに同意する"
          checked={agreed}
          onChange={(e) => setAgreedBox(e.target.checked)}
        />
        <span>
          <button type="button" className="btn-quiet" onClick={(e) => openLegal("terms", e)}>
            利用規約
          </button>
          と
          <button type="button" className="btn-quiet" onClick={(e) => openLegal("privacy", e)}>
            プライバシーポリシー
          </button>
          に同意する
        </span>
      </label>
      <button type="button" className="start" disabled={!agreed} onClick={start}>
        はじめる
      </button>
      {legal && <LegalDialog kind={legal} onClose={closeLegal} />}
    </main>
  );
}
