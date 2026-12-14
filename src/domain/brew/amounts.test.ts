import { expect, it } from "vitest";

import { calculateBrewAmounts } from "./amounts";

it("各投を丸めた合計を総注湯量にし、時刻とメモは変えない", () => {
  const result = calculateBrewAmounts(
    14.1,
    [
      { position: 1, startSeconds: 0, waterGrams: 50.1, note: "蒸らす" },
      { position: 2, startSeconds: 35, waterGrams: 100.1, note: null },
    ],
    1.5,
  );

  expect(result).toEqual({
    coffeeGrams: 21.2,
    totalWaterGrams: 225.4,
    pours: [
      { position: 1, startSeconds: 0, waterGrams: 75.2, note: "蒸らす" },
      { position: 2, startSeconds: 35, waterGrams: 150.2, note: null },
    ],
  });
});

it("不正な杯数では換算しない", () => {
  expect(() => calculateBrewAmounts(14, [], 0)).toThrow();
});
