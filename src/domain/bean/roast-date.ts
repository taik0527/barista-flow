const tokyoDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * 日時を日本時間の日付に変換する。
 */
export function getTokyoDate(date: Date) {
  return tokyoDateFormatter.format(date);
}

/**
 * 焙煎日が日本時間の今日以前か確認する。
 */
export function isRoastDateValid(roastDate: Date | null, now: Date) {
  if (roastDate === null) {
    return true;
  }

  const today = getTokyoDate(now);

  const date = roastDate.toISOString().slice(0, 10);

  return date <= today;
}

/**
 * 焙煎日から抽出開始日までの経過日数を返す。
 */
export function calculateRoastDays(
  roastDate: Date | null,
  startedAt: Date | null,
) {
  if (roastDate === null || startedAt === null) {
    return null;
  }

  const brewDate = getTokyoDate(startedAt);

  const brewDay = Date.parse(`${brewDate}T00:00:00Z`);

  const days = (brewDay - roastDate.getTime()) / 86_400_000;

  return days >= 0 ? days : null;
}
