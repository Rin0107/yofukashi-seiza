// 昼と夜。日の出・日の入りは端末の中で、選んだ地方の代表の地点 (CENTER) で計算する (位置は送らない)。
// NOAA の簡単な式 (日本時間の日付で)。「どこか」は関東で計算する。
import { CENTER, type RegionOrNone } from "./regions";

export function sunTimes(d: Date, r: RegionOrNone): { rise: Date; set: Date } {
  const { lat, lng } = CENTER[r === "" ? "関東" : r];
  const rad = Math.PI / 180;
  const n = Math.floor((d.getTime() + 9 * 3_600_000) / 86_400_000) - 10957.5 + 0.0008;
  const Js = n - lng / 360;
  const M = (357.5291 + 0.98560028 * Js) % 360;
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const L = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
  const dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad));
  const w =
    Math.acos(
      (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec)),
    ) / rad;
  // + 12 時間は、この式の n が正午から数えるため
  const toDate = (j: number) => new Date((j - 2440587.5) * 86_400_000 + 43_200_000);
  return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360) };
}

export function skyPhase(d: Date, r: RegionOrNone): "day" | "night" {
  const { rise, set } = sunTimes(d, r);
  return rise.getTime() <= d.getTime() && d.getTime() < set.getTime() ? "day" : "night";
}
