/**
 * 開始時刻と完成時刻から落ち切り時間を秒単位で求める。
 */
export function calculateDrawdownSeconds(startedAt: Date, completedAt: Date) {
  return Math.max(
    0,
    Math.floor((completedAt.getTime() - startedAt.getTime()) / 1000),
  );
}
