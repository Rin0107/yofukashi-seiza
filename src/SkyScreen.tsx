// 空の画面 (最小)。開いたら自分の星を灯し、空の星を読む。描くのは後の task。
import { useEffect } from "react";
import { stars } from "./client";
import { myRegion, starKey } from "./device";
import { TERMS_VERSION } from "./terms";

export function SkyScreen() {
  useEffect(() => {
    const fail = () => console.error("空を読めなかった");
    stars.hello(starKey(), myRegion(), TERMS_VERSION).catch(fail);
    stars.sky().catch(fail);
  }, []);
  return (
    <main>
      <div aria-label="空" />
    </main>
  );
}
