// 設定のシート: 地方を変える・利用規約とプライバシーポリシーを読む・非表示をすべて戻す。
// 下から出るシート (role="dialog")。規約とポリシーは LegalDialog をシートの上に重ねる。
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LegalDialog } from "./Legal";
import { RegionPicker } from "./RegionPicker";
import type { RegionOrNone } from "./regions";
import { useEscape } from "./useEscape";

export interface SettingsProps {
  region: RegionOrNone;
  onRegion: (r: RegionOrNone) => void;
  onShowAll: () => void;
  onClose: () => void;
}

export function Settings({ region, onRegion, onShowAll, onClose }: SettingsProps) {
  const [legal, setLegal] = useState<"terms" | "privacy" | null>(null);
  // 規約・ポリシーが開いているあいだは、Esc で規約だけが閉じる
  useEscape(onClose, legal === null);
  const sheet = useRef<HTMLDivElement>(null);
  // 開いたら焦点をシートの中の最初の部品へ
  useEffect(() => {
    sheet.current?.querySelector<HTMLElement>("button, input")?.focus();
  }, []);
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
  return (
    <>
      <div ref={sheet} role="dialog" aria-modal="true" aria-label="設定" className="sheet">
        <h2>設定</h2>
        <RegionPicker value={region} onChange={onRegion} />
        <p className="sheet-row">
          <button type="button" className="btn-quiet" onClick={(e) => openLegal("terms", e)}>
            利用規約
          </button>
          <button type="button" className="btn-quiet" onClick={(e) => openLegal("privacy", e)}>
            プライバシーポリシー
          </button>
        </p>
        <p className="sheet-row">
          <button type="button" className="btn-quiet" onClick={onShowAll}>
            非表示をすべて戻す
          </button>
        </p>
        <button type="button" className="btn-primary" onClick={onClose}>
          閉じる
        </button>
      </div>
      {legal && <LegalDialog kind={legal} onClose={closeLegal} />}
    </>
  );
}
