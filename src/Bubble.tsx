// 吹き出し: 選んだ星の「誰 (わたし / 地方 · 何分前 · ⋯)」と一言。一言がなければ「こんばんは」。
// 置き場所は星のすぐ上。画面の端では、はみ出さないように内側へ寄せる (keepInside)。
import { useLayoutEffect, useRef } from "react";
import { ago } from "./ago";
import { regionLabel, type RegionOrNone } from "./regions";

/** 画面の端からあける幅 (px)。 */
export const EDGE = 16;

/**
 * 吹き出しの真ん中の x (画面の真ん中から) を、画面の内側に寄せる。
 * 幅 w が 0 (まだ測れていない) ならそのまま。
 */
export function keepInside(x: number, w: number, screen: number): number {
  if (w === 0) return x;
  const lim = Math.max(0, screen / 2 - EDGE - w / 2);
  return Math.min(Math.max(x, -lim), lim);
}

export interface BubbleProps {
  self: boolean;
  region: RegionOrNone;
  arrivedAt: number;
  /** 今の時刻 (描くたびに時計を読まない)。 */
  now: number;
  word: string | null;
  /** 星の場所 (画面の真ん中から、px)。 */
  x: number;
  y: number;
}

export function Bubble({ self, region, arrivedAt, now, word, x, y }: BubbleProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current as HTMLDivElement;
    el.style.transform = `translate(${keepInside(x, el.offsetWidth, window.innerWidth)}px, ${y}px)`;
  });
  return (
    <div ref={ref} className="bubble" aria-label="ひとこと">
      <div className="bubble-meta">
        {self ? (
          <span>わたし</span>
        ) : (
          <>
            <span>{regionLabel(region)}</span>
            <span>· {ago(now - arrivedAt)}</span>
            <button type="button" className="more" aria-label="その他">
              ⋯
            </button>
          </>
        )}
      </div>
      <p className={word === null ? "bubble-word hello" : "bubble-word"}>{word ?? "こんばんは"}</p>
    </div>
  );
}
