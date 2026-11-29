// 設定のシート: 地方を変える・利用規約とプライバシーポリシーを読む・非表示をすべて戻す。
// 下から出るシート (role="dialog")。規約とポリシーは LegalDialog をシートの上に重ねる。
import { useState } from "react";
import { LegalDialog } from "./Legal";
import { RegionPicker } from "./RegionPicker";
import type { RegionOrNone } from "./regions";

export interface SettingsProps {
  region: RegionOrNone;
  onRegion: (r: RegionOrNone) => void;
  onShowAll: () => void;
  onClose: () => void;
}

export function Settings({ region, onRegion, onShowAll, onClose }: SettingsProps) {
  const [legal, setLegal] = useState<"terms" | "privacy" | null>(null);
  return (
    <>
      <div role="dialog" aria-modal="true" aria-label="設定" className="sheet">
        <h2>設定</h2>
        <RegionPicker value={region} onChange={onRegion} />
        <p className="sheet-row">
          <button type="button" onClick={() => setLegal("terms")}>
            利用規約
          </button>
          <button type="button" onClick={() => setLegal("privacy")}>
            プライバシーポリシー
          </button>
        </p>
        <p className="sheet-row">
          <button type="button" onClick={onShowAll}>
            非表示をすべて戻す
          </button>
        </p>
        <button type="button" onClick={onClose}>
          閉じる
        </button>
      </div>
      {legal && <LegalDialog kind={legal} onClose={() => setLegal(null)} />}
    </>
  );
}
