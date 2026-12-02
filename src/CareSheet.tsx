// つらさを打ち明ける一言 (src/words.ts の needsCare) を置こうとしたとき、本人にだけ出すシート。
// 一言は空に置かない (ほかの人には見えない)。相談の窓口へのリンクと「閉じる」だけ。
import { useEffect, useRef } from "react";
import { useEscape } from "./useEscape";
import { CARE_URL } from "./words";

export function CareSheet({ onClose }: { onClose: () => void }) {
  useEscape(onClose);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a, button")?.focus();
  }, []);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="話せる場所" className="sheet care">
      <h2>ここにいてくれて、よかった</h2>
      <p>その言葉は、空には置かないでおきます。</p>
      <p>夜中でも話を聞いてくれる場所があります。電話のほか、LINE やチャットで話せる窓口もあります。</p>
      <p className="sheet-row">
        <a className="btn-primary" href={CARE_URL} target="_blank" rel="noopener noreferrer">
          話せる場所をさがす
        </a>
      </p>
      <button type="button" className="btn-quiet" onClick={onClose}>
        閉じる
      </button>
    </div>
  );
}
