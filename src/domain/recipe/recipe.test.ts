import { expect, it } from "vitest";

import { recipeSchema } from "./recipe";

const input = {
  name: " レシピ ",
  coffeeGrams: "14.5",
  defaultGrinderId: "1",
  defaultGrindSetting: "5.5",
  defaultWaterTemperature: "92",
  drawdownTargetSeconds: "120",
  pours: [
    { startSeconds: "5", waterGrams: "50.1", note: " 蒸らす " },
    { startSeconds: "35", waterGrams: "174.1", note: "" },
  ],
};

it("1杯分の条件と落ち切り目安を検証して数値に変換する", () => {
  const result = recipeSchema.parse(input);

  expect(result).toMatchObject({
    name: "レシピ",
    coffeeGrams: 14.5,
    defaultGrindSetting: 5.5,
    drawdownTargetSeconds: 120,
  });

  expect(result.pours).toEqual([
    { startSeconds: 5, waterGrams: 50.1, note: "蒸らす" },
    { startSeconds: 35, waterGrams: 174.1, note: null },
  ]);
});

it("落ち切り目安は必須で最後の注湯開始時刻より後にする", () => {
  expect(
    recipeSchema.safeParse({ ...input, drawdownTargetSeconds: "" }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({ ...input, drawdownTargetSeconds: "35" }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({ ...input, drawdownTargetSeconds: "34" }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({ ...input, drawdownTargetSeconds: "36" }).success,
  ).toBe(true);
});

it("注ぎ方は任意で、改行せず50文字以内にする", () => {
  const atLimit = {
    ...input,
    pours: [{ ...input.pours[0], note: "あ".repeat(50) }],
  };

  const tooLong = {
    ...input,
    pours: [{ ...input.pours[0], note: "あ".repeat(51) }],
  };

  const multiline = {
    ...input,
    pours: [{ ...input.pours[0], note: "中心に\nゆっくり" }],
  };

  expect(recipeSchema.safeParse(atLimit).success).toBe(true);

  expect(recipeSchema.safeParse(tooLong).success).toBe(false);

  expect(recipeSchema.safeParse(multiline).success).toBe(false);

  expect(
    recipeSchema.safeParse({
      ...input,
      pours: [{ ...input.pours[0], note: "中心に\n" }],
    }).success,
  ).toBe(false);
});

it("注湯がない場合や時刻が重複・逆順の場合は受け付けない", () => {
  expect(recipeSchema.safeParse({ ...input, pours: [] }).success).toBe(false);

  expect(
    recipeSchema.safeParse({
      ...input,
      pours: [input.pours[0], { ...input.pours[1], startSeconds: "5" }],
    }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({
      ...input,
      pours: [input.pours[1], input.pours[0]],
    }).success,
  ).toBe(false);
});

it("入力漏れ・負の時刻・小数第2位の量は受け付けない", () => {
  expect(recipeSchema.safeParse({ ...input, coffeeGrams: "" }).success).toBe(
    false,
  );

  expect(
    recipeSchema.safeParse({ ...input, defaultGrindSetting: "5.55" }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({ ...input, drawdownTargetSeconds: "-1" }).success,
  ).toBe(false);

  expect(
    recipeSchema.safeParse({
      ...input,
      pours: [{ ...input.pours[0], waterGrams: "50.01" }],
    }).success,
  ).toBe(false);
});

it("1杯分の総湯量が保存可能な上限を超える場合は受け付けない", () => {
  const recipeParsed = recipeSchema.safeParse({
    ...input,
    pours: [
      { startSeconds: "0", waterGrams: "9999999.9", note: "" },
      { startSeconds: "10", waterGrams: "0.1", note: "" },
    ],
  });

  expect(recipeParsed.success).toBe(false);
});
