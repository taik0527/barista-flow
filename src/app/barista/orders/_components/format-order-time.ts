const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const yearFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const yearDateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * 受付日時を日本時間の当日かどうかに応じて表示する。
 */
export function formatOrderTime(createdAt: Date, now: Date) {
  const orderDate = dateFormatter.format(createdAt);

  const today = dateFormatter.format(now);

  if (orderDate === today) {
    return timeFormatter.format(createdAt);
  }

  const orderYear = yearFormatter.format(createdAt);

  const currentYear = yearFormatter.format(now);

  if (orderYear !== currentYear) {
    return yearDateTimeFormatter.format(createdAt);
  }

  return dateTimeFormatter.format(createdAt);
}
