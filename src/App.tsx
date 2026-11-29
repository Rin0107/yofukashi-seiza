// 画面の入口。同意した規約の版が今の版なら空、でなければ初めての同意と地方の画面。
import { useState } from "react";
import { Consent } from "./Consent";
import { agreedVersion } from "./device";
import { SkyScreen } from "./SkyScreen";
import { TERMS_VERSION } from "./terms";

export function App() {
  const [, setTick] = useState(0);
  if (agreedVersion() === TERMS_VERSION) return <SkyScreen />;
  return <Consent onDone={() => setTick((n) => n + 1)} />;
}
