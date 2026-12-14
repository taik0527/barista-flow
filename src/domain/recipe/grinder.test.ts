import { describe, expect, it } from "vitest";

import { canUseRecipeGrinder } from "./grinder";

describe("レシピの初期グラインダー", () => {
  it("使用中の器具は新規・編集時に選べる", () => {
    expect(canUseRecipeGrinder({ id: BigInt(1), isActive: true }, null)).toBe(
      true,
    );

    expect(
      canUseRecipeGrinder({ id: BigInt(1), isActive: true }, BigInt(2)),
    ).toBe(true);
  });

  it("使用終了でも既存レシピが使っている器具はそのまま使える", () => {
    expect(
      canUseRecipeGrinder({ id: BigInt(1), isActive: false }, BigInt(1)),
    ).toBe(true);
  });

  it("使用終了の別の器具や存在しない器具は選べない", () => {
    expect(canUseRecipeGrinder({ id: BigInt(1), isActive: false }, null)).toBe(
      false,
    );

    expect(
      canUseRecipeGrinder({ id: BigInt(1), isActive: false }, BigInt(2)),
    ).toBe(false);

    expect(canUseRecipeGrinder(null, BigInt(1))).toBe(false);
  });
});
