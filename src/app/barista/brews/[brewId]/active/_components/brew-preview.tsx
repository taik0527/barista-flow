import type { NextPourPreview } from "@/domain/brew/timeline";

/**
 * 次の注湯の内容を表示する。
 */
export function BrewPreview(props: NextPourPreview) {
  return (
    <aside
      aria-label="次の注湯"
      className="min-w-0 border-t border-[#e3d8cb] pt-5 text-[#382319] motion-safe:transition-[opacity,translate] motion-safe:duration-1000 motion-safe:starting:translate-x-2 motion-safe:starting:opacity-0 min-[768px]:border-t-0 min-[768px]:pt-0"
    >
      <p className="text-sm font-semibold tracking-[0.12em] text-[#765039]">
        NEXT{" "}
        {props.phase === "countdown" && (
          <span className="ml-2 tabular-nums">{props.remainingSeconds}秒</span>
        )}
      </p>
      {props.pour.note && (
        <p className="mt-3 max-h-[20vh] overflow-y-auto whitespace-pre-wrap break-words font-[family-name:var(--font-display)] text-[clamp(1.375rem,2.6vw,2.2rem)] font-medium leading-relaxed">
          {props.pour.note}
        </p>
      )}
      <p className="mt-3 font-[family-name:var(--font-display)] tabular-nums">
        <span className="text-[clamp(2.75rem,5vw,4rem)] font-medium leading-none">
          {props.cumulative}
        </span>
        <span className="ml-2 text-[clamp(1.375rem,2.6vw,2.2rem)] font-medium">
          {" "}
          g まで注ぐ
        </span>
      </p>
    </aside>
  );
}
