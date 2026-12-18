/**
 * 抽出杯数と、それに応じた豆量・注湯量を表示する。
 */
export function BrewAmounts({
  amounts,
  hasRecipe,
  servings,
}: {
  amounts: {
    coffeeGrams: number;
    totalWaterGrams: number;
  } | null;
  hasRecipe: boolean;
  servings: number;
}) {
  return (
    <section
      aria-label="今回の抽出量"
      className="border-y border-[#d5c5b8] py-4 text-sm text-[#60422f]"
    >
      <div className="flex flex-wrap items-baseline gap-x-7 gap-y-2">
        <span className="flex items-baseline gap-3">
          杯数{" "}
          <strong className="font-[family-name:var(--font-display)] text-xl font-medium text-[#382319] tabular-nums">
            {servings > 0 ? (
              <>
                {servings} <span className="text-sm">杯</span>
              </>
            ) : (
              "—"
            )}
          </strong>
        </span>
        <span className="flex items-baseline gap-3">
          豆{" "}
          <strong className="font-[family-name:var(--font-display)] text-xl font-medium text-[#382319] tabular-nums">
            {amounts ? `${amounts.coffeeGrams.toFixed(1)} g` : "—"}
          </strong>
        </span>
        <span className="flex items-baseline gap-3">
          お湯{" "}
          <strong className="font-[family-name:var(--font-display)] text-xl font-medium text-[#382319] tabular-nums">
            {amounts ? `${amounts.totalWaterGrams.toFixed(1)} g` : "—"}
          </strong>
        </span>
      </div>
      {servings > 0 && !amounts && (
        <p className="mt-3 mb-0">
          {hasRecipe
            ? "一度に抽出できる注文は100件までです。"
            : "レシピを選択してください。"}
        </p>
      )}
    </section>
  );
}
