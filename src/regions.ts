// 地方の一覧と、明るさの段 (同じ地方・となり・遠い)。地方は自分で選び、選ばなければ空文字 (「どこか」)。
export const REGIONS = ["北海道", "東北", "関東", "中部", "近畿", "中国・四国", "九州・沖縄"] as const;

export type Region = (typeof REGIONS)[number];
export type RegionOrNone = Region | "";

export const NEAR: Record<Region, readonly Region[]> = {
  北海道: ["東北"],
  東北: ["北海道", "関東", "中部"],
  関東: ["東北", "中部"],
  中部: ["東北", "関東", "近畿"],
  近畿: ["中部", "中国・四国"],
  "中国・四国": ["近畿", "九州・沖縄"],
  "九州・沖縄": ["中国・四国"],
};

// 日の出の計算に使う代表の地点 (札幌・仙台・東京・名古屋・大阪・広島・福岡)。利用者の位置ではない。
export const CENTER: Record<Region, { lat: number; lng: number }> = {
  北海道: { lat: 43.06, lng: 141.35 },
  東北: { lat: 38.27, lng: 140.87 },
  関東: { lat: 35.68, lng: 139.77 },
  中部: { lat: 35.18, lng: 136.91 },
  近畿: { lat: 34.69, lng: 135.5 },
  "中国・四国": { lat: 34.4, lng: 132.46 },
  "九州・沖縄": { lat: 33.59, lng: 130.4 },
};

export function tier(a: RegionOrNone, b: RegionOrNone): 1 | 2 | 3 {
  if (a === "" || b === "") return 3;
  if (a === b) return 1;
  return NEAR[a].includes(b) ? 2 : 3;
}

export function regionLabel(r: RegionOrNone): string {
  return r === "" ? "どこか" : r;
}

export function isRegion(v: unknown): v is RegionOrNone {
  return v === "" || (REGIONS as readonly unknown[]).includes(v);
}
