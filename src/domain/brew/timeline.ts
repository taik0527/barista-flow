import { sumGrams } from "./grams";

export type Pour = { startSeconds: number; grams: number; note: string | null };

/**
 * 経過時間に対応する注湯と累計量を求める。
 */
export function getPourState(pours: Pour[], elapsed: number) {
  const currentIndex = pours.reduce(
    (index, pour, i) => (elapsed >= pour.startSeconds ? i : index),
    -1,
  );

  const current = currentIndex >= 0 ? pours[currentIndex] : null;

  const next = pours[currentIndex + 1] ?? null;

  const cumulative = sumGrams(
    pours.slice(0, currentIndex + 1),
    (pour) => pour.grams,
  );

  return { currentIndex, current, next, cumulative };
}

/**
 * 手動の完了操作または最後の注湯の目安時刻で落ち切り待ちを判定する。
 */
export function isDrawdownStage(
  pours: Pour[],
  elapsed: number,
  lastPourTargetSeconds: number | null,
  manuallyCompleted: boolean,
) {
  if (elapsed < 0) {
    return false;
  }

  if (manuallyCompleted) {
    return true;
  }

  const lastPour = pours[pours.length - 1];

  if (lastPourTargetSeconds === null || !lastPour) {
    return false;
  }

  return elapsed >= Math.max(lastPourTargetSeconds, lastPour.startSeconds);
}

/**
 * 秒数を分と秒の表示形式に変換する。
 */
export function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));

  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
