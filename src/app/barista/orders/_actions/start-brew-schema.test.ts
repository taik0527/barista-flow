import { expect, it } from "vitest";

import { startSchema } from "./start-brew-schema";

const input = {
  orderIds: ["1"],
  recipeId: "2",
  grinderId: "3",
  dripperId: "4",
  servings: 1,
  grind: "9999999.9",
  temperature: "91.5",
};

it("抽出開始時もレシピと同じ挽き目と湯温の範囲を受け付ける", () => {
  expect(startSchema.parse(input)).toMatchObject({
    grind: 9999999.9,
    temperature: 91.5,
  });

  expect(startSchema.safeParse({ ...input, grind: "5.55" }).success).toBe(
    false,
  );

  expect(
    startSchema.safeParse({ ...input, temperature: "100.1" }).success,
  ).toBe(false);
});

it("不正な杯数を受け付けない", () => {
  expect(startSchema.safeParse({ ...input, servings: 0 }).success).toBe(false);

  expect(startSchema.safeParse({ ...input, servings: 1.234 }).success).toBe(
    false,
  );
});
