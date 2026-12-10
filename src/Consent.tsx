// 初めてのときの画面: 地方を自分で選び (選ばなければ「どこか」)、規約とポリシーに 1 回だけ同意する。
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
      <p className="consent-docs">
        <button type="button" className="btn-quiet" onClick={(e) => openLegal("terms", e)}>
          利用規約
        </button>
        <button type="button" className="btn-quiet" onClick={(e) => openLegal("privacy", e)}>
          プライバシーポリシー
        </button>
      </p>
      <label className="agree">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreedBox(e.target.checked)} />{" "}
        利用規約とプライバシーポリシーに同意する
      </label>
      <button type="button" className="start" disabled={!agreed} onClick={start}>
        はじめる
      </button>
      {legal && <LegalDialog kind={legal} onClose={closeLegal} />}
    </main>
  );
}
