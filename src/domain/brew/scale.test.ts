import { expect, expectTypeOf, it } from "vitest";

import { scaleGrams, servingsSchema, type Servings } from "./scale";

it("杯数に応じた量を小数第1位に丸める", () => {
  const servings = servingsSchema.parse(1.5);

  expect(scaleGrams(14, servings)).toBe(21);

  expect(scaleGrams(0.1, servings)).toBe(0.2);
});

it("杯数は0より大きく100以下の小数第2位までを受け付ける", () => {
  for (const servings of [0.01, 1, 1.5, 100]) {
    expect(servingsSchema.safeParse(servings).success).toBe(true);
  }

  for (const servings of [0, -1, 0.001, 1.234, 100.01, NaN, Infinity]) {
    expect(servingsSchema.safeParse(servings).success).toBe(false);
  }
});

it("換算には検証済みの杯数を指定する", () => {
  expectTypeOf<number>().not.toExtend<Servings>();

  expectTypeOf<Servings>().toExtend<number>();
});
