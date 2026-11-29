// 初めてのときの画面: 地方を自分で選び (選ばなければ「どこか」)、規約とポリシーに 1 回だけ同意する。
import { useState } from "react";
import { myRegion, setAgreed, setMyRegion } from "./device";
import { LegalDialog } from "./Legal";
import { RegionPicker } from "./RegionPicker";
import type { RegionOrNone } from "./regions";
import { TERMS_VERSION } from "./terms";

export function Consent({ onDone }: { onDone: () => void }) {
  const [region, setRegion] = useState<RegionOrNone>(() => myRegion());
  const [agreed, setAgreedBox] = useState(false);
  const [legal, setLegal] = useState<"terms" | "privacy" | null>(null);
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
        <button type="button" onClick={() => setLegal("terms")}>
          利用規約
        </button>
        <button type="button" onClick={() => setLegal("privacy")}>
          プライバシーポリシー
        </button>
      </p>
      <label>
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreedBox(e.target.checked)} />{" "}
        利用規約とプライバシーポリシーに同意する
      </label>
      <button type="button" disabled={!agreed} onClick={start}>
        はじめる
      </button>
      {legal && <LegalDialog kind={legal} onClose={() => setLegal(null)} />}
    </main>
  );
}
