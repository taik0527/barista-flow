import { formatTime } from "@/domain/brew/timeline";
import { sumGrams } from "@/domain/brew/grams";
import type { ActiveBrew } from "./brew-types";

/**
 * 抽出手順と使用する条件を表示する。
 */
export function BrewDetails({
  brew,
  currentIndex,
  finished,
  pouringCompleted,
}: {
  brew: ActiveBrew;
  currentIndex: number;
  finished: boolean;
  pouringCompleted: boolean;
}) {
  const { pours } = brew;

  const total = sumGrams(pours, (pour) => pour.grams);

  return (
    <>
      <section
        className="order-3 min-w-0 rounded-2xl border border-[#e8ded2] bg-[#fdfbf7] p-6 shadow-[0_6px_28px_#6b4b2e0a] max-[900px]:col-span-2 max-[820px]:order-2 max-[820px]:col-span-1 max-[520px]:p-5"
        aria-label="注湯の手順"
      >
        <ol className="list-none p-0">
          {pours.map((pour, index) => (
            <li
              key={pour.startSeconds}
              className="group/step flex gap-3 border-b border-[#f1e9e0] py-3.5 first:pt-0"
              data-current={
                currentIndex === index && !finished && !pouringCompleted
              }
              aria-current={
                currentIndex === index && !finished && !pouringCompleted
                  ? "step"
                  : undefined
              }
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#ddcbbc] text-xs font-semibold text-[#967d69] group-data-[current=true]/step:border-[#765039] group-data-[current=true]/step:bg-[#765039] group-data-[current=true]/step:text-white">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex items-baseline justify-between gap-3 text-sm font-semibold text-[#563a29] tabular-nums">
                  <span>{formatTime(pour.startSeconds)}</span>
                  <span>{pour.grams} g</span>
                </div>
                {pour.note && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8a705c]">
                    {pour.note}
                  </p>
                )}
                {index === pours.length - 1 &&
                  brew.lastPourTargetSeconds !== null && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8a705c]">
                      注ぎ終わりの目安 {formatTime(brew.lastPourTargetSeconds)}
                    </p>
                  )}
              </div>
            </li>
          ))}
          <li
            className="group/step flex gap-3 pt-3.5"
            data-current={pouringCompleted && !finished}
            aria-current={pouringCompleted && !finished ? "step" : undefined}
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#ddcbbc] text-xs font-semibold text-[#967d69] group-data-[current=true]/step:border-[#765039] group-data-[current=true]/step:bg-[#765039] group-data-[current=true]/step:text-white">
              {pours.length + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex items-baseline justify-between gap-3 text-sm font-semibold text-[#563a29] tabular-nums">
                <span>
                  {brew.drawdownTargetSeconds !== null
                    ? formatTime(brew.drawdownTargetSeconds)
                    : "—"}
                </span>
                <span>落ち切り</span>
              </div>
            </div>
          </li>
        </ol>
      </section>

      <section
        className="order-1 min-w-0 rounded-2xl border border-[#e8ded2] bg-[#fdfbf7] p-6 shadow-[0_6px_28px_#6b4b2e0a] max-[820px]:order-3 max-[520px]:p-5"
        aria-label="抽出条件"
      >
        <span className="text-xs text-[#967d69]">{brew.servings}杯分</span>
        <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 text-sm [&_dd]:mt-1 [&_dd]:break-words [&_dd]:font-semibold [&_dd]:text-[#563a29] [&_dt]:text-xs [&_dt]:text-[#967d69]">
          <div>
            <dt>豆の量</dt>
            <dd>{brew.coffee} g</dd>
          </div>
          <div>
            <dt>お湯の量</dt>
            <dd>{total} g</dd>
          </div>
          <div>
            <dt>湯温</dt>
            <dd>{brew.temperature} ℃</dd>
          </div>
          <div>
            <dt>挽き目</dt>
            <dd>{brew.grind}</dd>
          </div>
          <div>
            <dt>ドリッパー</dt>
            <dd>{brew.dripper}</dd>
          </div>
          <div>
            <dt>グラインダー</dt>
            <dd>{brew.grinder}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
