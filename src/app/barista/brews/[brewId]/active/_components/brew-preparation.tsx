import { sumGrams } from "@/domain/brew/grams";

import type { ActiveBrew } from "./brew-types";

/**
 * 抽出前に必要な分量と器具を表示する。
 */
export function BrewPreparation({ brew }: { brew: ActiveBrew }) {
  const totalWater = sumGrams(brew.pours, (pour) => pour.grams);

  return (
    <section aria-label="抽出条件" className="w-full max-w-4xl">
      <p className="text-sm text-[#806b5a]">{brew.servings}杯分</p>
      <dl className="mt-7 grid grid-cols-3 gap-x-6 gap-y-8 max-[600px]:grid-cols-2 max-[600px]:gap-y-6 [&_dd]:mt-2 [&_dd]:break-words [&_dd]:text-[#382319] [&_dt]:text-sm [&_dt]:text-[#806b5a]">
        <div>
          <dt>豆の量</dt>
          <dd className="text-3xl tabular-nums sm:text-4xl">{brew.coffee} g</dd>
        </div>
        <div>
          <dt>挽き目</dt>
          <dd className="text-3xl tabular-nums sm:text-4xl">{brew.grind}</dd>
        </div>
        <div>
          <dt>湯温</dt>
          <dd className="text-3xl tabular-nums sm:text-4xl">
            {brew.temperature} ℃
          </dd>
        </div>
        <div>
          <dt>湯量</dt>
          <dd className="text-lg tabular-nums">{totalWater} g</dd>
        </div>
        <div>
          <dt>ドリッパー</dt>
          <dd className="text-lg">{brew.dripper}</dd>
        </div>
        <div>
          <dt>グラインダー</dt>
          <dd className="text-lg">{brew.grinder}</dd>
        </div>
      </dl>
    </section>
  );
}
