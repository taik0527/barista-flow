/**
 * 抽出予定の時刻を日本時間で表示する。
 */
export function formatSessionTime(value: Date) {
  return new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tokyo",
  }).format(value);
}
