const roastDateFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "UTC",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * 日付のみの焙煎日を表示用に整える。
 */
export function formatRoastDate(date: Date) {
  return roastDateFormatter.format(date);
}
