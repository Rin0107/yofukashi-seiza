// 空の画面: 開いた瞬間に自分の星が真ん中に灯り、今起きている人の数とまばらな星が見える。
// 明るさは地方の距離の 3 段 (data-tier)、大きさは来た時間 (--size)。一言のある星には細い輪 (data-word)。
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ApiError, stars, type SkyStar } from "./client";
import { hidden, myRegion, setHidden, setMyRegion, starKey } from "./device";
import { Settings } from "./Settings";
import { isRegion, regionLabel, tier, type RegionOrNone } from "./regions";
import { Bubble } from "./Bubble";
import { brightness, nearest, place, starSize, thin, WORLD, wrapDelta, type Pt } from "./sky";
import { skyPhase } from "./sun";
import { TERMS_VERSION } from "./terms";
import { WordForm } from "./WordForm";
import { CareSheet } from "./CareSheet";

/** hello の答えが来るまでの、端末の中だけの自分の星の id。 */
export const LOCAL_ME = "local";
/** 一度に見せる星の数の上限。 */
export const SKY_MAX = 150;
/** 「非表示にしました・元に戻す」を出しておく時間 (ms)。 */
export const TOAST_MS = 5000;
/** 端末に覚える非表示の数の上限 (src/device.ts の Hidden と同じ)。古いものから忘れる。 */
const HIDDEN_MAX = 500;
/** 自分の星の場所 (空の真ん中)。 */
export const HOME: Pt = { x: 600, y: 600 };
/** これより少ない動きはドラッグでなくタップ (px)。 */
export const TAP_SLOP = 5;
/** 空をタップしたとき、指からこの距離 (px) 以内のいちばん近い星を選ぶ (小さな星は押しにくいので)。 */
export const TAP_RADIUS = 24;
/** 「自分の星へ戻る」にかける時間と、1 歩の間隔 (ms)。 */
export const HOME_MS = 300;
const STEP_MS = 16;
/** 星を灯し直す間隔 (ms)。星は 10 分見ていなければ消えるので、その間に何度か。 */
export const HELLO_MS = 2 * 60_000;
/** 空を読み直す間隔 (ms)。 */
export const SKY_MS = 15_000;
/** 読み直しの間隔。人が多い夜は間をあける (無料の枠を守る。一人ひとりの見え方はほぼ変わらない)。 */
export const skyEvery = (count: number) => (count < 30 ? SKY_MS : count < 100 ? 30_000 : 60_000);
/** 開いているあいだに来た星を「新しい」とする時間 (ms)。 */
export const NEW_MS = 60_000;
/** 最初の hello が断られたとき、自分でもう一度試すまでの時間 (ms)。 */
export const RETRY_MS = 60_000;
/** 時計と昼夜を進める間隔 (ms)。時計は分までなので 10 秒ごとで足りる。 */
export const CLOCK_MS = 10_000;
/** 空の色 (theme-color)。src/style.css の .sky と同じ。 */
export const SKY_COLOR = { night: "#0b1026", day: "#6fa8dc" } as const;
/** 最初の hello が失敗して、理由がわからないときに出す文。 */
const HELLO_FAILED = "空に入れなかった。通信をたしかめてください。";

/** 0 以上 size 未満に入れる。 */
export const mod = (v: number, size: number) => ((v % size) + size) % size;

type Grab = { id: number; x: number; y: number; from: Pt; moving: boolean };

type Me = { id: string; arrivedAt: number; region: string };
type Sky = { count: number; stars: SkyStar[] };

const asRegion = (r: string): RegionOrNone => (isRegion(r) ? r : "");

/**
 * 見せる星: 自分 (sky にあればその行、なければ hello の答えから) と、自分以外の星から
 * 非表示にしたものを外して (間引く前に) 間引いたもの。自分の星は非表示にできない。
 */
export function shownStars(me: Me, sky: Sky, hide: readonly string[] = []): SkyStar[] {
  const self = sky.stars.find((s) => s.id === me.id) ?? { ...me, word: null };
  const others = sky.stars.filter((s) => s.id !== me.id && !hide.includes(s.id));
  return thin([self, ...others], SKY_MAX, me.id);
}

/** サーバーが「規約に同意していない」と答えた (規約の版が上がった)。 */
const pad2 = (n: number) => String(n).padStart(2, "0");
/** 見出しの日時「11月27日 2:14」(端末の時計)。 */
export const clockText = (t: number) => {
  const d = new Date(t);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${pad2(d.getMinutes())}`;
};
/** time 要素の datetime「YYYY-MM-DDTHH:mm」(端末の時計)。 */
export const clockDateTime = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
const termsChanged = (e: unknown) => e instanceof ApiError && e.status === 403;
/** 空を止めた所から、この距離 (px) より遠い星には吹き出しを出さない */
export const PICK_RADIUS = 120;
/** 瞬きの遅れ (秒): id の文字コードの和を 50 で割った余りを 10 で割った値 (0.0〜4.9)。星ごとに間合いをずらす */
const hashSeconds = (id: string): number => {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return (sum % 50) / 10;
};

export function SkyScreen({ onTermsChanged }: { onTermsChanged?: () => void } = {}) {
  /** 規約が変わったときに呼ぶもの (いつも最新を。hello の effect を呼び直さないよう ref に置く)。 */
  const termsRef = useRef(onTermsChanged);
  useEffect(() => {
    termsRef.current = onTermsChanged;
  });
  const [me, setMe] = useState<Me | null>(null);
  const [sky, setSky] = useState<Sky | null>(null);
  /** 前に読んだ空にいた星。null ならまだ一度も読んでいない。 */
  const seen = useRef<Set<string> | null>(null);
  /** 開いているあいだに来た星と、初めて見えた時刻。 */
  const firstSeen = useRef(new Map<string, number>());
  /** 開いているあいだに来て NEW_MS 以内の星。現れる動きを付ける (読み直しが速くても 1 回だけ動く)。 */
  const [fresh, setFresh] = useState<string[]>([]);
  /** 最初の hello が失敗した理由。null なら失敗していない。 */
  const [helloError, setHelloError] = useState<string | null>(null);
  /** 最初の sky が失敗した (まだ空が読めていない)。 */
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [view, setView] = useState<Pt>(HOME);
  /** 吹き出しを出す星。null なら自分の星。"none" なら吹き出しを出さない (止めた所の近くに星がない)。 */
  const [picked, setPicked] = useState<string | null | "none">(null);
  /** 非表示にした星 (端末だけ。サーバーには送らない)。 */
  const [hiddenIds, setHiddenIds] = useState<string[]>(() => hidden());
  /** いま「元に戻す」を出している星。 */
  const [undoable, setUndoable] = useState<string | null>(null);
  /** 相談の窓口のシートを出しているか。 */
  const [care, setCare] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopToast = () => {
    if (toastTimer.current !== null) clearTimeout(toastTimer.current);
    toastTimer.current = null;
  };
  useEffect(() => stopToast, []);
  const keepHidden = (ids: string[]) => {
    setHiddenIds(ids);
    setHidden(ids);
  };
  const hide = (id: string) => {
    keepHidden([...hiddenIds.filter((h) => h !== id), id].slice(-HIDDEN_MAX));
    setPicked(null);
    setUndoable(id);
    stopToast();
    toastTimer.current = setTimeout(() => {
      toastTimer.current = null;
      setUndoable(null);
    }, TOAST_MS);
  };
  const undo = () => {
    stopToast();
    keepHidden(hiddenIds.filter((h) => h !== undoable));
    setUndoable(null);
  };
  /** 自分で置いた・消した一言 (undefined なら空の答えのまま)。次に空を読むまでの間も画面に出す。 */
  const [myWord, setMyWord] = useState<string | null | undefined>(undefined);
  const [mine, setMine] = useState(() => myRegion());
  /** 開いた時刻 (端末の中だけの星が来た時刻)。 */
  const [openedAt] = useState(() => Date.now());
  /** いまの時刻。時計・昼夜・星の大きさに使い、開いているあいだ進める。 */
  const [now, setNow] = useState(openedAt);
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "hidden") setNow(Date.now());
    };
    const t = setInterval(tick, CLOCK_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  /** 自分の星: hello が通ればサーバーの星、まだ (または断られた) なら端末の中だけの星。開いた瞬間から真ん中に灯す。 */
  const self: Me = me ?? { id: LOCAL_ME, arrivedAt: openedAt, region: mine };
  const shown = shownStars(self, sky ?? { count: 0, stars: [] }, hiddenIds).map((s) =>
    s.id === self.id && myWord !== undefined ? { ...s, word: myWord } : s,
  );
  const selfWord = shown.find((s) => s.id === self.id)?.word ?? null;
  /** 一言を置いた・消した: 自分の星の一言を変えて、吹き出しを自分の星にする。 */
  const onWord = (w: string | null) => {
    setMyWord(w);
    setPicked(null);
  };
  const pos = place(
    shown.map((s) => s.id),
    self.id,
  );
  const grab = useRef<Grab | null>(null);
  const homing = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopHoming = () => {
    if (homing.current !== null) clearInterval(homing.current);
    homing.current = null;
  };
  useEffect(() => stopHoming, []);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    stopHoming();
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: view, moving: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moving) {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      g.moving = true;
      // タップのあいだは捕まえない (捕まえると星のボタンの click が空に行ってしまう)
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    setView({ x: mod(g.from.x - dx, WORLD.w), y: mod(g.from.y - dy, WORLD.h) });
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    grab.current = null;
    if (!g || g.id !== e.pointerId) return;
    if (!g.moving) {
      // タップ: 押した所の空の場所から、近くの星を選ぶ。遠ければ何もしない (星のボタンを押したときは onClick)
      const tx = mod(view.x + (e.clientX - window.innerWidth / 2), WORLD.w);
      const ty = mod(view.y + (e.clientY - window.innerHeight / 2), WORLD.h);
      const near = nearest(pos, tx, ty);
      const q = near === null ? undefined : pos[near];
      if (q && Math.hypot(wrapDelta(q.x - tx, WORLD.w), wrapDelta(q.y - ty, WORLD.h)) <= TAP_RADIUS) {
        setPicked(near);
      }
      return;
    }
    // 止めた場所 (指の最後の位置から決める。state の view はまだ前の値のことがある)
    const x = mod(g.from.x - (e.clientX - g.x), WORLD.w);
    const y = mod(g.from.y - (e.clientY - g.y), WORLD.h);
    const id = nearest(pos, x, y);
    const p = id === null ? undefined : pos[id];
    const far = !p || Math.hypot(wrapDelta(p.x - x, WORLD.w), wrapDelta(p.y - y, WORLD.h)) > PICK_RADIUS;
    setPicked(far ? "none" : id);
  };
  const onPointerCancel = () => {
    grab.current = null;
  };
  const goHome = () => {
    stopHoming();
    setPicked(null);
    const from = view;
    const dx = wrapDelta(HOME.x - from.x, WORLD.w);
    const dy = wrapDelta(HOME.y - from.y, WORLD.h);
    const steps = Math.ceil(HOME_MS / STEP_MS);
    let i = 0;
    homing.current = setInterval(() => {
      i += 1;
      if (i >= steps) {
        stopHoming();
        setView(HOME);
        return;
      }
      const t = i / steps;
      setView({ x: mod(from.x + dx * t, WORLD.w), y: mod(from.y + dy * t, WORLD.h) });
    }, STEP_MS);
  };
  /** 最初の hello。通れば知らせを消す。403 (規約) なら同意の画面へ戻し、ほかの失敗は理由を出す。 */
  const firstHello = () => {
    stars.hello(starKey(), myRegion(), TERMS_VERSION).then(
      (m) => {
        setMe(m);
        setHelloError(null);
      },
      (e: unknown) => {
        if (termsChanged(e)) {
          termsRef.current?.();
          return;
        }
        console.error("空に入れなかった");
        setHelloError(e instanceof ApiError ? e.message : HELLO_FAILED);
      },
    );
  };
  /** 自分の星の id (空を読む effect から見るため ref に置く)。 */
  const meId = useRef<string | null>(null);
  useEffect(() => {
    meId.current = me?.id ?? null;
  });
  /** 読んだ空を受け取る。最初の空はどれも新しくない。2 回目からは、前の空にいなかった星 (自分以外) が新しい。 */
  const applySky = (s: Sky) => {
    const ids = s.stars.map((x) => x.id);
    const before = seen.current;
    const t = Date.now();
    const first = firstSeen.current;
    for (const id of first.keys()) if (!ids.includes(id)) first.delete(id);
    if (before !== null) {
      for (const id of ids) if (!before.has(id) && id !== meId.current && !first.has(id)) first.set(id, t);
    }
    setFresh(ids.filter((id) => t - (first.get(id) ?? -Infinity) < NEW_MS));
    seen.current = new Set(ids);
    setSky(s);
  };
  useEffect(() => {
    firstHello();
    stars.sky().then(applySky, () => {
      console.error("空を読めなかった");
      setFailed(true);
    });
  }, [tries]);
  const ready = me !== null;
  /** 前に読んだ空の人数 (読み直しの間隔を決める)。 */
  const countRef = useRef(0);
  useEffect(() => {
    countRef.current = sky?.count ?? 0;
  }, [sky]);
  /** この画面の main。文書から外れた (片付けられなかった) 画面は、戻ってきても灯さない。 */
  const mainRef = useRef<HTMLElement>(null);
  // 開いているあいだ: 星を灯し直し (2 分おき)、空を読み直す (人数で 15〜60 秒おき。skyEvery)。失敗しても前の空のまま。
  // 画面が隠れているあいだは呼ばない (起きていない人を数えない)。戻ったらすぐ 1 回ずつ。
  // 後片付けで必ず止める (StrictMode で 2 回走っても interval は 1 つずつ)。
  useEffect(() => {
    if (!ready) return;
    const relight = () => {
      stars.hello(starKey(), myRegion(), TERMS_VERSION).catch((e: unknown) => {
        if (termsChanged(e)) termsRef.current?.();
      });
    };
    const reread = () => {
      stars.sky().then(
        (s) => {
          applySky(s);
          setFailed(false);
        },
        () => undefined,
      );
    };
    const hello = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      relight();
    }, HELLO_MS);
    // 間隔は前に読んだ人数で決める (setTimeout をつなぐ)
    let sky: ReturnType<typeof setTimeout>;
    const next = () => {
      sky = setTimeout(() => {
        if (document.visibilityState !== "hidden") reread();
        next();
      }, skyEvery(countRef.current));
    };
    next();
    const onVisible = () => {
      if (document.visibilityState !== "visible" || !mainRef.current?.isConnected) return;
      relight();
      reread();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(hello);
      clearTimeout(sky);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ready]);
  const retry = () => {
    setHelloError(null);
    setFailed(false);
    setTries((n) => n + 1);
  };
  // 最初の hello が断られているあいだ (403 の規約は同意の画面に戻るのでここに来ない)、1 分ごとに自分でもう一度。
  // timer から直接 hello する (画面の描き直しを待たない)。通れば helloError が null になって止まる。1 分に 1 回まで。
  const failing = helloError !== null;
  useEffect(() => {
    if (!failing) return;
    const t = setInterval(firstHello, RETRY_MS);
    return () => clearInterval(t);
  }, [failing]);
  const [settings, setSettings] = useState(false);
  /** ⚙ のボタン。設定を閉じたらここへ焦点を戻す。 */
  const gearRef = useRef<HTMLButtonElement>(null);
  const closeSettings = () => {
    setSettings(false);
    gearRef.current?.focus();
  };
  /** 地方を変えた hello の連番。続けて変えたとき、最後の呼び出しの答えだけを使う。 */
  const regionSeq = useRef(0);
  /**
   * 地方を変える: 端末に残し、すぐその地方で灯し直す。
   * サーバーや通信の失敗なら前の星のまま (知らせるのはログだけ)。想定外の失敗は console.error に出す。
   */
  const changeRegion = (r: RegionOrNone) => {
    setMyRegion(r);
    setMine(r);
    const seq = ++regionSeq.current;
    stars.hello(starKey(), r, TERMS_VERSION).then(
      (m) => {
        if (seq === regionSeq.current) setMe(m);
      },
      (e: unknown) => {
        if (termsChanged(e)) {
          termsRef.current?.();
          return;
        }
        if (e instanceof ApiError || e instanceof TypeError) console.warn("地方を変えて灯し直せなかった");
        else console.error("地方を変えて灯し直すところで想定外の失敗");
      },
    );
  };
  /** 非表示をすべて戻す (端末の一覧も画面も)。 */
  const showAll = () => {
    stopToast();
    setUndoable(null);
    keepHidden([]);
  };
  /** 星の場所 (画面の真ん中から、px)。 */
  const off = (p: Pt) => ({ x: wrapDelta(p.x - view.x, WORLD.w), y: wrapDelta(p.y - view.y, WORLD.h) });
  const at = (p: Pt) => `translate(${off(p).x}px, ${off(p).y}px)`;
  const chosen =
    picked === "none"
      ? undefined
      : (shown.find((s) => s.id === picked) ?? shown.find((s) => s.id === self.id));
  // 昼と夜 (端末の中で、選んだ地方の日の出・日の入りから)。時計と同じ時刻で決め、描くたびに空の色を合わせる
  const phase = skyPhase(new Date(now), mine);
  const day = phase === "day";
  useEffect(() => {
    document.documentElement.dataset.sky = phase;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SKY_COLOR[phase]);
  });
  return (
    <main ref={mainRef}>
      <header className="sky-header" aria-live="polite">
        {helloError !== null ? (
          <p role="alert">
            {helloError}{" "}
            <button type="button" onClick={retry}>
              もう一度
            </button>
          </p>
        ) : failed ? (
          <p role="alert">
            空を読めなかった。通信をたしかめて、もう一度読んでください。{" "}
            <button type="button" onClick={retry}>
              もう一度読む
            </button>
          </p>
        ) : sky && me ? (
          <span className="count-line">
            <b className="count">{sky.count}</b>{" "}
            <small className="count-label">{day ? "人がいます" : "人が起きています"}</small>
          </span>
        ) : (
          <p aria-live="polite">空を読んでいます…</p>
        )}
        <time className="clock" dateTime={clockDateTime(now)}>
          {clockText(now)}
        </time>
        {/* 印 (⚙) は CSS の ::before で出す (見出しの文字に混ぜない) */}
        <button
          ref={gearRef}
          type="button"
          className="settings"
          aria-label="設定"
          onClick={() => setSettings(true)}
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
            <circle cx="12" cy="12" r="6.5" />
          </svg>
        </button>
      </header>
      <div
        className="sky"
        aria-label="空"
        data-x={Math.round(view.x)}
        data-y={Math.round(view.y)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        {shown.map((s, idx, all) => {
          const isSelf = s.id === self.id;
          // 自分を数えない並びの順 (0 から)
          const order = all.slice(0, idx).filter((o) => o.id !== self.id).length;
          const t = isSelf ? 1 : tier(mine, asRegion(s.region));
          const p = pos[s.id] as Pt;
          // opacity は使わない。昼の雲の白さは CSS の color-mix で、夜の星の明るさは data-tier の色と光で
          const style: Record<string, string | number> = {
            "--size": starSize(s.arrivedAt, now).toFixed(3),
            transform: at(p),
          };
          if (day) style["--white"] = String(brightness(t));
          // 開いたとき、ほかの人の星は並びの順に 0.15s ずつ遅れて灯る (上限 1.5s)
          if (!isSelf) style["--appear"] = `${Math.min(1.5, (order + 1) * 0.15).toFixed(2)}s`;
          if (!day && !isSelf) style["--twinkle"] = `-${hashSeconds(s.id).toFixed(1)}s`;
          return (
            <button
              key={s.id}
              type="button"
              className={day ? "cloud" : "star"}
              data-star={s.id}
              data-self={isSelf ? "" : undefined}
              data-word={s.word !== null ? "" : undefined}
              data-new={fresh.includes(s.id) ? "" : undefined}
              data-tier={t}
              aria-label={isSelf ? "わたしの星" : `${regionLabel(asRegion(s.region))}の星`}
              style={style as CSSProperties}
              onClick={() => setPicked(s.id)}
            />
          );
        })}
        {chosen && (
          <Bubble
            key={chosen.id}
            onHide={() => hide(chosen.id)}
            self={chosen.id === self.id}
            region={asRegion(chosen.region)}
            arrivedAt={chosen.arrivedAt}
            now={now}
            word={chosen.word}
            day={day}
            {...off(pos[chosen.id] as Pt)}
          />
        )}
      </div>
      {undoable !== null && (
        <div role="status" className="toast">
          非表示にしました{" "}
          <button type="button" onClick={undo}>
            元に戻す
          </button>
        </div>
      )}
      <div className="dock">
        <button type="button" className="home" aria-label="自分の星へ戻る" onClick={goHome}>
          ◎
        </button>
        <WordForm word={selfWord} onWord={onWord} onCare={() => setCare(true)} />
      </div>
      {settings && (
        <Settings
          region={mine}
          onRegion={changeRegion}
          onShowAll={showAll}
          onClose={closeSettings}
          count={sky?.count ?? null}
          day={day}
        />
      )}
      {care && <CareSheet onClose={() => setCare(false)} />}
    </main>
  );
}
