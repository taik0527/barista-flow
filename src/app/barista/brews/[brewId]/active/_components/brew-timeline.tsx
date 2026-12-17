import { sumGrams } from "@/domain/brew/grams";
import { formatTime, getTimelineProgress } from "@/domain/brew/timeline";

import type { ActiveBrew } from "./brew-types";

/**
 * レシピ上の手順と時間に沿った現在位置を表示する。
 */
export function BrewTimeline({
  brew,
  elapsed,
  started,
  currentIndex,
  pouringCompleted,
}: {
  brew: ActiveBrew;
  elapsed: number;
  started: boolean;
  currentIndex: number;
  pouringCompleted: boolean;
}) {
  const { pours } = brew;

  const progress = getTimelineProgress(
    pours,
    elapsed,
    brew.drawdownTargetSeconds,
  );

  const markerCount = pours.length + 1;

  return (
    <section aria-label="注湯の手順" className="hidden min-[768px]:block">
      <div className="overflow-x-auto pb-3">
        <div
          className="px-14"
          style={{ minWidth: `${Math.max(520, markerCount * 130)}px` }}
        >
          <div className="relative h-3">
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#d9cfc3]" />
            {started && (
              <>
                <div
                  className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#875c3f] transition-[width] duration-200 ease-linear motion-reduce:transition-none"
                  style={{ width: `${progress * 100}%` }}
                />
                <span
                  role="progressbar"
                  aria-label="レシピ上の経過"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                  aria-valuetext={`経過時間 ${formatTime(elapsed)}`}
                  className="absolute top-1/2 z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#513526] transition-[left] duration-200 ease-linear motion-reduce:transition-none"
                  style={{ left: `${progress * 100}%` }}
                />
              </>
            )}
          </div>
          <ol className="relative m-0 h-24 list-none p-0">
            {pours.map((pour, index) => {
              const cumulative = sumGrams(
                pours.slice(0, index + 1),
                (item) => item.grams,
              );

              const current =
                started && !pouringCompleted && currentIndex === index;

              return (
                <li
                  key={pour.startSeconds}
                  aria-current={current ? "step" : undefined}
                  className={`absolute top-0 w-32 -translate-x-1/2 pt-3 text-center text-sm tabular-nums ${current ? "font-semibold text-[#382319]" : "text-[#806b5a]"}`}
                  style={{ left: `${(index / pours.length) * 100}%` }}
                >
                  <span className="absolute left-1/2 top-[-11px] h-4 w-px bg-[#ad9581]" />
                  <span className="block">{formatTime(pour.startSeconds)}</span>
                  <span className="mt-1 block">{cumulative} g</span>
                  {index === pours.length - 1 &&
                    brew.lastPourTargetSeconds !== null && (
                      <span className="mt-1 block text-xs font-normal">
                        注ぎ終わり {formatTime(brew.lastPourTargetSeconds)}
                      </span>
                    )}
                </li>
              );
            })}
            <li
              aria-current={pouringCompleted ? "step" : undefined}
              className={`absolute right-0 top-0 w-32 translate-x-1/2 pt-3 text-center text-sm tabular-nums ${pouringCompleted ? "font-semibold text-[#382319]" : "text-[#806b5a]"}`}
            >
              <span className="absolute left-1/2 top-[-11px] h-4 w-px bg-[#ad9581]" />
              <span className="block">
                {brew.drawdownTargetSeconds === null
                  ? "—"
                  : formatTime(brew.drawdownTargetSeconds)}
              </span>
              <span className="mt-1 block">落ち切り</span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
