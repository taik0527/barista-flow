import { sumGrams } from "./grams";

export type Pour = { startSeconds: number; grams: number; note: string | null };

export type NextPourPreview = {
  pour: Pour;
  cumulative: number;
} & ({ phase: "upcoming" } | { phase: "countdown"; remainingSeconds: number });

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
 * 次の注湯を予告するタイミングと累計注湯量を求める。
 */
export function getNextPourPreview(
  pours: Pour[],
  elapsed: number,
): NextPourPreview | null {
  const state = getPourState(pours, elapsed);

  const next = state.next;

  if (!next || elapsed < 0) {
    return null;
  }

  const remainingSeconds = Math.ceil(next.startSeconds - elapsed);

  const previewStart = state.current
    ? state.current.startSeconds +
      Math.ceil((next.startSeconds - state.current.startSeconds) / 2)
    : 0;

  if (remainingSeconds < 1 || elapsed < previewStart) {
    return null;
  }

  const preview = {
    pour: next,
    cumulative: sumGrams(
      pours.slice(0, state.currentIndex + 2),
      (pour) => pour.grams,
    ),
  };

  if (remainingSeconds <= 5) {
    return { ...preview, phase: "countdown", remainingSeconds };
  }

  return { ...preview, phase: "upcoming" };
}

/**
 * 最後の注湯開始と落ち切りの目安の中間から落ち切り待ちを判定する。
 */
export function isDrawdownStage(
  pours: Pour[],
  elapsed: number,
  drawdownTargetSeconds: number,
  manuallyCompleted: boolean,
) {
  if (elapsed < 0) {
    return false;
  }

  if (manuallyCompleted) {
    return true;
  }

  const lastPour = pours[pours.length - 1];

  if (!lastPour) {
    return false;
  }

  const transitionSeconds =
    lastPour.startSeconds +
    Math.ceil(Math.max(0, drawdownTargetSeconds - lastPour.startSeconds) / 2);

  return elapsed >= transitionSeconds;
}

/**
 * 注湯と落ち切りの各時刻に対するゲージ上の位置を求める。
 */
export function getTimelineProgress(
  pours: readonly Pour[],
  elapsed: number,
  drawdownTargetSeconds: number,
) {
  if (pours.length === 0 || elapsed < pours[0].startSeconds) {
    return 0;
  }

  const lastPour = pours[pours.length - 1];

  const knownDrawdown = drawdownTargetSeconds > lastPour.startSeconds;

  const times = pours.map((pour) => pour.startSeconds);

  if (knownDrawdown) {
    times.push(drawdownTargetSeconds);
  }

  const currentIndex = times.reduce(
    (index, time, i) => (elapsed >= time ? i : index),
    0,
  );

  const nextTime = times[currentIndex + 1];

  if (nextTime === undefined) {
    return currentIndex / pours.length;
  }

  const fraction =
    (elapsed - times[currentIndex]) / (nextTime - times[currentIndex]);

  return (currentIndex + fraction) / pours.length;
}

/**
 * 秒数を分と秒の表示形式に変換する。
 */
export function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));

  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
