// 来てからの時間の言葉。1 分未満 (負も)「いま」、60 分未満「N 分前」、それより前は「N 時間前」(切り捨て)。
export function ago(ms: number): string {
  if (ms < 60_000) return "いま";
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} 分前`;
  return `${Math.floor(ms / 3_600_000)} 時間前`;
}
