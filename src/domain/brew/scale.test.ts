import { expect, it } from "vitest";

import { scaleGrams } from "./scale";

it("杯数に応じた量を小数第1位に丸める", () => {
  expect(scaleGrams(14, 1.5)).toBe(21);

  expect(scaleGrams(0.1, 1.5)).toBe(0.2);

  expect(() => scaleGrams(14, 0)).toThrow();
});
