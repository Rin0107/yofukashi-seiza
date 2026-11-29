// 空の画面: 開いた瞬間に自分の星が真ん中に灯り、今起きている人の数とまばらな星が見える。
// 明るさは地方の距離の 3 段 (data-tier)、大きさは来た時間 (--size)。一言のある星には細い輪 (data-word)。
import { useEffect, useState, type CSSProperties } from "react";
import { stars, type SkyStar } from "./client";
import { myRegion, starKey } from "./device";
import { isRegion, regionLabel, tier, type RegionOrNone } from "./regions";
import { brightness, place, starSize, thin, WORLD, wrapDelta, type Pt } from "./sky";
import { TERMS_VERSION } from "./terms";

/** 一度に見せる星の数の上限。 */
export const SKY_MAX = 150;

type Me = { id: string; arrivedAt: number; region: string };
type Sky = { count: number; stars: SkyStar[] };

const asRegion = (r: string): RegionOrNone => (isRegion(r) ? r : "");

/** 見せる星: 自分 (sky にあればその行、なければ hello の答えから) と、自分以外の星を間引いたもの。 */
export function shownStars(me: Me, sky: Sky): SkyStar[] {
  const self = sky.stars.find((s) => s.id === me.id) ?? { ...me, word: null };
  return thin([self, ...sky.stars.filter((s) => s.id !== me.id)], SKY_MAX, me.id);
}

export function SkyScreen() {
  const [me, setMe] = useState<Me | null>(null);
  const [sky, setSky] = useState<Sky | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [view] = useState<Pt>({ x: 600, y: 600 });
  useEffect(() => {
    const fail = () => {
      console.error("空を読めなかった");
      setFailed(true);
    };
    stars.hello(starKey(), myRegion(), TERMS_VERSION).then(setMe, fail);
    stars.sky().then(setSky, fail);
  }, [tries]);
  const retry = () => {
    setFailed(false);
    setTries((n) => n + 1);
  };
  const shown = me && sky ? shownStars(me, sky) : [];
  const pos = me
    ? place(
        shown.map((s) => s.id),
        me.id,
      )
    : {};
  const [mine] = useState(() => myRegion());
  const [now] = useState(() => Date.now());
  return (
    <main>
      <header className="sky-header">
        {failed ? (
          <p role="alert">
            空を読めなかった。通信をたしかめて、もう一度読んでください。{" "}
            <button type="button" onClick={retry}>
              もう一度読む
            </button>
          </p>
        ) : sky && me ? (
          <>今 {sky.count} 人起きてる</>
        ) : (
          <p aria-live="polite">空を読んでいます…</p>
        )}
      </header>
      <div className="sky" aria-label="空" data-x={Math.round(view.x)} data-y={Math.round(view.y)}>
        {shown.map((s) => {
          const self = s.id === me?.id;
          const t = tier(mine, asRegion(s.region));
          const p = pos[s.id] as Pt;
          const style = {
            "--size": starSize(s.arrivedAt, now).toFixed(3),
            opacity: brightness(t),
            transform: `translate(${wrapDelta(p.x - view.x, WORLD.w)}px, ${wrapDelta(p.y - view.y, WORLD.h)}px)`,
          } as CSSProperties;
          return (
            <button
              key={s.id}
              type="button"
              className="star"
              data-star={s.id}
              data-self={self ? "" : undefined}
              data-word={s.word !== null ? "" : undefined}
              data-tier={t}
              aria-label={self ? "わたしの星" : `${regionLabel(asRegion(s.region))}の星`}
              style={style}
            />
          );
        })}
      </div>
    </main>
  );
}
