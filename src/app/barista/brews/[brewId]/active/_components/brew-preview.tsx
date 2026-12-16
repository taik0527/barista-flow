import type { NextPourPreview } from "@/domain/brew/timeline";

/**
 * 次の注湯の内容を控えめに表示する。
 */
export function BrewPreview(props: NextPourPreview) {
  return (
    <aside
      aria-label="次の注湯"
      className="min-w-0 border-t border-[#e3d8cb] pt-5 text-[#765c4a] motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:starting:translate-x-2 motion-safe:starting:opacity-0 min-[768px]:border-t-0 min-[768px]:pt-0"
    >
      <p className="text-xs font-medium tracking-[0.12em] text-[#806b5a]">
        NEXT{" "}
        {props.phase === "countdown" && (
          <span className="ml-2 tabular-nums">{props.remainingSeconds}秒</span>
        )}
      </p>
      {props.pour.note && (
        <p className="mt-3 max-h-[20vh] overflow-y-auto whitespace-pre-wrap break-words font-[family-name:var(--font-display)] text-base leading-relaxed sm:text-lg">
          {props.pour.note}
        </p>
      )}
      <p className="mt-2 font-[family-name:var(--font-display)] text-lg tabular-nums sm:text-xl">
        {props.cumulative} g まで注ぐ
      </p>
    </aside>
  );
}
