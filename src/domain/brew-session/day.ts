const japanOffsetMilliseconds = 9 * 60 * 60 * 1000;

const dayMilliseconds = 24 * 60 * 60 * 1000;

/**
 * 指定時刻を含む日本時間の日付の開始と翌日の開始を返す。
 */
export function getJapanDayRange(value: Date) {
  const japanTime = new Date(value.getTime() + japanOffsetMilliseconds);

  const start = new Date(
    Date.UTC(
      japanTime.getUTCFullYear(),
      japanTime.getUTCMonth(),
      japanTime.getUTCDate(),
    ) - japanOffsetMilliseconds,
  );

  return { start, end: new Date(start.getTime() + dayMilliseconds) };
}
