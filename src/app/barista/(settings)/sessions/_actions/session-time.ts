import "server-only";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 検証済みの時刻を日本時間の当日の日時に変換する。
 */
export function getTodaySessionTime(time: string, now: Date) {
  const [hours, minutes] = time.split(":").map(Number);

  const { start } = getJapanDayRange(now);

  return new Date(start.getTime() + (hours * 60 + minutes) * 60_000);
}
