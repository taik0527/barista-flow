import { expect, it } from "vitest";

import { sumGrams } from "./grams";

it("小数第1位の注湯量を誤差なく合計する", () => {
  expect(
    sumGrams([{ grams: 75.2 }, { grams: 150.2 }], (pour) => pour.grams),
  ).toBe(225.4);

  expect(sumGrams([], (grams: number) => grams)).toBe(0);
});
