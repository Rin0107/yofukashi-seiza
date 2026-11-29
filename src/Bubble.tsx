// 吹き出し: 選んだ星の「誰 (わたし / 地方 · 何分前)」と一言。一言がなければ「こんばんは」。
import type { CSSProperties } from "react";
import { ago } from "./ago";
import { regionLabel, type RegionOrNone } from "./regions";

export interface BubbleProps {
  self: boolean;
  region: RegionOrNone;
  arrivedAt: number;
  /** 今の時刻 (描くたびに時計を読まない)。 */
  now: number;
  word: string | null;
  style?: CSSProperties;
}

export function Bubble({ self, region, arrivedAt, now, word, style }: BubbleProps) {
  return (
    <div className="bubble" aria-label="ひとこと" style={style}>
      <div className="bubble-meta">
        {self ? (
          <span>わたし</span>
        ) : (
          <>
            <span>{regionLabel(region)}</span>
            <span> · {ago(now - arrivedAt)}</span>
          </>
        )}
      </div>
      <p className={word === null ? "bubble-word hello" : "bubble-word"}>{word ?? "こんばんは"}</p>
    </div>
  );
}
