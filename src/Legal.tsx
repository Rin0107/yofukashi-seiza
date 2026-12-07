// 利用規約とプライバシーポリシー。本文は JSX の文字だけ (生の HTML を差し込まない)。
// 中身を変えたら src/terms.ts の TERMS_VERSION を 1 つ上げる (もう一度同意をもらう)。
import { useEffect, useRef } from "react";
import { useEscape } from "./useEscape";

/** 運営者の X (問い合わせ先)。 */
const OPERATOR_URL = "https://x.com/rin_giraffe107";

const TITLES = { terms: "利用規約", privacy: "プライバシーポリシー" } as const;

function Terms() {
  return (
    <>
      <h3>書いてはいけないこと</h3>
      <ul>
        <li>
          自分や他人の名前・住所・電話番号・メールアドレス・学校や勤め先・SNS の ID など、個人が分かること
        </li>
        <li>誹謗中傷 (人を傷つけること)</li>
        <li>違法な内容</li>
        <li>宣伝</li>
      </ul>
      <h3>運営ができること</h3>
      <p>
        規約に合わない一言は、知らせずに非表示・削除にすることがあります。くり返すときは、その端末からの利用の停止をすることがあります。
      </p>
      <h3>免責</h3>
      <p>
        このアプリは無料で、そのままの形で提供します。止まったり、一言が消えたりしても、運営は責任を負いません。ほかの人の一言の中身は、運営が保証するものではありません。
      </p>
      <h3>使える年齢</h3>
      <p>18 歳以上の人だけが使えます。</p>
      <h3>運営者</h3>
      <p>
        個人が運営しています (X:{" "}
        <a href={OPERATOR_URL} target="_blank" rel="noopener noreferrer">
          @rin_giraffe107
        </a>
        )。アプリは AI の工場が作っています。
      </p>
      <h3>規約を変えるとき</h3>
      <p>規約やプライバシーポリシーを変えるときは、画面でお知らせし、もう一度同意をもらいます。</p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <h3>集めるもの</h3>
      <ul>
        <li>ランダムな星の ID</li>
        <li>
          端末の合言葉 (星を灯すときに送ります。サーバーは SHA-256
          にした値だけを残し、合言葉そのものは残しません)
        </li>
        <li>選んだ地方 (星を灯すときに送ります)</li>
        <li>一言 (25 字まで)</li>
        <li>来た時刻</li>
        <li>最後に開いていた時刻 (10 分開いていない星を消すため)</li>
        <li>
          送った回数の記録 (合言葉の
          SHA-256・星を灯したか一言を置いたか・その時刻。送る回数の上限のためだけに使います)
        </li>
        <li>夜ごとの数 (いちばん多かった同時の人数と、来た星の数。誰かは分かりません)</li>
      </ul>
      <h3>集めないもの</h3>
      <p>名前・メールアドレス・電話番号・IP アドレス・位置・端末の情報は集めません。</p>
      <p>ログインはなく、Cookie も使いません。</p>
      <h3>使い道</h3>
      <p>今起きている人の数と星を見せるため、送る回数の上限のためだけに使います。</p>
      <h3>置く場所</h3>
      <p>Cloudflare に置きます。</p>
      <h3>残す期間</h3>
      <ul>
        <li>星は、10 分開いていなければ消えます。</li>
        <li>一言は 3 時間で消えます。</li>
        <li>回数の記録は 1 時間で消えます。</li>
        <li>夜ごとの数は残します (個人は分かりません)。</li>
      </ul>
      <h3>第三者</h3>
      <p>集めたものは第三者に渡しません。</p>
      <h3>この端末の中だけ</h3>
      <p>
        同意と非表示にした星は、この端末の中だけに置き、送りません。合言葉もこの端末に置き、星を灯すときだけ送ります。選んだ地方は、星を灯すときに送り、星と一緒に置きます
        (星が消えると一緒に消えます)。
      </p>
      <h3>問い合わせ</h3>
      <p>
        X の{" "}
        <a href={OPERATOR_URL} target="_blank" rel="noopener noreferrer">
          @rin_giraffe107
        </a>{" "}
        へ。
      </p>
    </>
  );
}

export function LegalDialog({ kind, onClose }: { kind: "terms" | "privacy"; onClose: () => void }) {
  const title = TITLES[kind];
  const ref = useRef<HTMLDivElement>(null);
  useEscape(onClose);
  // 開いたら焦点を中の「閉じる」へ (キーボード・読み上げでも、いまどこにいるか分かる)
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, []);
  return (
    <div ref={ref} className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialog-body">
        <h2>{title}</h2>
        {kind === "terms" ? <Terms /> : <Privacy />}
        <button type="button" className="btn-primary" onClick={onClose}>
          閉じる
        </button>
      </div>
    </div>
  );
}
