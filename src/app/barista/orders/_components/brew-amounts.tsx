/**
 * 杯数に応じた豆量と注湯量を表示する。
 */
export function BrewAmounts({
  amounts,
  hasRecipe,
}: {
  amounts: {
    coffeeGrams: number;
    totalWaterGrams: number;
    pours: { position: number; waterGrams: number }[];
  } | null;
  hasRecipe: boolean;
}) {
  return (
    <section
      aria-label="今回の抽出量"
      className="border-y border-[#e8ded2] py-4 text-sm text-[#60422f]"
    >
      {amounts ? (
        <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <span>
              豆 <strong>{amounts.coffeeGrams.toFixed(1)} g</strong>
            </span>
            <span>
              お湯 <strong>{amounts.totalWaterGrams.toFixed(1)} g</strong>
            </span>
          </div>
          <details>
            <summary className="w-fit cursor-pointer font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]">
              各投の注湯量
            </summary>
            <ol className="mt-2 grid list-none gap-1 p-0 text-xs">
              {amounts.pours.map((pour) => (
                <li key={pour.position} className="flex justify-between gap-4">
                  <span>{pour.position}投目</span>
                  <span>{pour.waterGrams.toFixed(1)} g</span>
                </li>
              ))}
            </ol>
          </details>
        </div>
      ) : (
        <p className="m-0">
          {hasRecipe
            ? "有効な杯数を入力してください。"
            : "レシピを選択してください。"}
        </p>
      )}
    </section>
  );
}
