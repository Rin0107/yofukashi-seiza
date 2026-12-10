// 一言を置く欄: 下に固定。25 字まで・打っているときだけ字数を「n/25」で出す。送るのは金色の丸い ↑ (名前は「置く」)。ひとり 1 つ (置くと入れ替わる)。
// 個人が分かる文 (src/pii.ts) は、送る前に端末で止める。サーバーが断ったら、その文を出して入力は残す。
import { useState, type FormEvent } from "react";
import { ApiError, stars } from "./client";
import { starKey } from "./device";
import { findPersonalInfo } from "./pii";
import { TERMS_VERSION } from "./terms";
import { isAbusive, needsCare } from "./words";

/** 一言の字数の上限 (サーバーと同じ)。 */
export const WORD_MAX = 25;
/** 通信で失敗して、理由がわからないときに出す文。 */
const SEND_FAILED = "送れなかった。通信をたしかめてください。";

const reason = (e: unknown) => (e instanceof ApiError ? e.message : SEND_FAILED);

export interface WordFormProps {
  /** 今の自分の一言 (なければ null)。 */
  word: string | null;
  /** 置いた・消したあとの自分の一言。 */
  onWord: (word: string | null) => void;
  /** つらさを打ち明ける一言を置こうとしたとき (空には置かず、相談の窓口を出す)。 */
  onCare?: () => void;
}

export function WordForm({ word, onWord, onCare }: WordFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const w = value.trim();
    if (w === "" || busy) return;
    const kind = findPersonalInfo(w);
    if (kind !== null) {
      setError(`個人が分かることは書けません (${kind})`);
      return;
    }
    if (needsCare(w)) {
      setError(null);
      onCare?.();
      return;
    }
    if (isAbusive(w)) {
      setError("その言葉は置けません");
      return;
    }
    setBusy(true);
    try {
      await stars.setWord(starKey(), w, TERMS_VERSION);
      setValue("");
      setError(null);
      onWord(w);
    } catch (err) {
      setError(reason(err));
    } finally {
      setBusy(false);
    }
  };
  const clear = async () => {
    setBusy(true);
    try {
      await stars.clearWord(starKey());
      setError(null);
      onWord(null);
    } catch (err) {
      setError(reason(err));
    } finally {
      setBusy(false);
    }
  };
  const full = [...value].length >= WORD_MAX;
  return (
    <form aria-label="ひとことを置く" className="word-form" onSubmit={(e) => void submit(e)}>
      {error !== null && (
        <p role="alert" className="word-error">
          {error}
        </p>
      )}
      {full && (
        <p role="status" className="word-limit">
          {`ひとことは ${WORD_MAX} 字までです`}
        </p>
      )}
      {word !== null && (
        <div className="word-tools">
          <button type="button" className="word-clear" disabled={busy} onClick={() => void clear()}>
            ひとことを消す
          </button>
        </div>
      )}
      <input
        aria-label="ひとこと"
        maxLength={WORD_MAX}
        placeholder="ひとこと"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {value !== "" && (
        <span className="word-count" data-full={full ? "" : undefined}>
          {[...value].length}/{WORD_MAX}
        </span>
      )}
      <button type="submit" aria-label="置く" disabled={value.trim() === "" || busy}>
        ↑
      </button>
    </form>
  );
}
