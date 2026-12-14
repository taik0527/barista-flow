import { describe, expect, it } from "vitest";

import {
  getRecommendationForRecipe,
  resolveBrewConditions,
  resolveRecipeId,
} from "./conditions";

const recipe = { grinderId: BigInt(1), grind: 5.5, temperature: 92 };

describe("おすすめレシピの初期選択", () => {
  const recommended = { recipeId: BigInt(2), grind: "14", temperature: "90" };

  it("使用可能なおすすめレシピを初期選択する", () => {
    expect(
      resolveRecipeId(recommended, undefined, BigInt(1), [
        { id: BigInt(1) },
        { id: BigInt(2) },
      ]),
    ).toBe(BigInt(2));
  });

  it("おすすめより手動選択を優先する", () => {
    expect(
      resolveRecipeId(recommended, BigInt(1), BigInt(1), [
        { id: BigInt(1) },
        { id: BigInt(2) },
      ]),
    ).toBe(BigInt(1));

    expect(
      resolveRecipeId(recommended, null, BigInt(1), [
        { id: BigInt(1) },
        { id: BigInt(2) },
      ]),
    ).toBeNull();
  });

  it("おすすめがない場合や使用できない場合は元のレシピを使う", () => {
    expect(
      resolveRecipeId(null, undefined, BigInt(1), [{ id: BigInt(1) }]),
    ).toBe(BigInt(1));

    expect(
      resolveRecipeId(recommended, undefined, BigInt(1), [{ id: BigInt(1) }]),
    ).toBe(BigInt(1));
  });

  it("選択中のレシピにだけおすすめの挽き目と湯温を適用する", () => {
    expect(getRecommendationForRecipe(recommended, BigInt(2))).toEqual(
      recommended,
    );

    expect(getRecommendationForRecipe(recommended, BigInt(1))).toBeNull();

    expect(getRecommendationForRecipe(null, BigInt(1))).toBeNull();
  });
});

describe("抽出条件の初期値", () => {
  it("おすすめがあればレシピ初期値より優先する", () => {
    expect(
      resolveBrewConditions(
        { grind: "14", temperature: "90" },
        recipe,
        BigInt(2),
      ),
    ).toEqual({ grind: "14", temperature: "90" });
  });

  it("おすすめがなければ初期グラインダーのレシピ初期値を使う", () => {
    expect(resolveBrewConditions(null, recipe, BigInt(1))).toEqual({
      grind: "5.5",
      temperature: "92",
    });
  });

  it("異なるグラインダーでは挽き目を空欄にし湯温は初期値を使う", () => {
    expect(resolveBrewConditions(null, recipe, BigInt(2))).toEqual({
      grind: "",
      temperature: "92",
    });

    expect(resolveBrewConditions(null, undefined, BigInt(1))).toEqual({
      grind: "",
      temperature: "",
    });
  });
});
