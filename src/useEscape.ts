// Esc で閉じる: 開いているシート・画面が 1 枚ずつ使う。active が false のあいだは何もしない (上に重なったものだけが閉じる)。
import { useEffect } from "react";

export function useEscape(onEscape: () => void, active = true) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onEscape, active]);
}
