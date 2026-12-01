// 画面の入口。同意した規約の版が今の版なら空、でなければ初めての同意と地方の画面。
// サーバーが「規約に同意していない」(403) と答えたら、端末の同意を消して同意の画面に戻す (地方は残る)。
import { useState } from "react";
import { Consent } from "./Consent";
import { agreedVersion, clearAgreed, KEYS } from "./device";
import { SkyScreen } from "./SkyScreen";
import { forgetOthers } from "./storage";
import { TERMS_VERSION } from "./terms";

export function App() {
  // 開いたときに 1 回だけ: 雛形の頃のキーなど、DATA.md の 4 つ以外を端末から消す
  useState(() => {
    forgetOthers(KEYS);
    return null;
  });
  const [, setTick] = useState(0);
  if (agreedVersion() === TERMS_VERSION)
    return (
      <SkyScreen
        onTermsChanged={() => {
          clearAgreed();
          setTick((n) => n + 1);
        }}
      />
    );
  return <Consent onDone={() => setTick((n) => n + 1)} />;
}
