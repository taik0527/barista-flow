import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { getRecommendation } from "@/usecase/recommendation/get-recommendation";

import { getBrewResult } from "./get-brew-result";
import { saveBrewResult } from "./save-brew-result";

let key: { beanId: bigint; grinderId: bigint; dripperId: bigint };

let recipeId: bigint;

let brewId: bigint;

beforeEach(async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "おすすめテスト豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
    },
    select: { id: true },
  });

  const grinder = await prisma.grinder.create({
    data: { name: "ミル" },
    select: { id: true },
  });

  const dripper = await prisma.dripper.create({
    data: { name: "ドリッパー" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      name: "レシピ",
      coffeeGrams: 14,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
    },
    select: { id: true },
  });

  key = { beanId: bean.id, grinderId: grinder.id, dripperId: dripper.id };

  recipeId = recipe.id;

  const brew = await prisma.brew.create({
    data: {
      ...key,
      recipeId,
      beanName: "おすすめテスト豆",
      recipeName: "レシピ",
      grinderName: "ミル",
      dripperName: "ドリッパー",
      servings: 1,
      coffeeGrams: 14,
      totalWaterGrams: 224,
      grindSetting: 5.5,
      waterTemperature: 91,
      drawdownTargetSeconds: 120,
      completedAt: new Date(),
    },
    select: { id: true },
  });

  brewId = brew.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("抽出結果とおすすめの保存", () => {
  it("未完成の抽出はメモもおすすめも保存しない", async () => {
    await prisma.brew.update({
      where: { id: brewId },
      data: { completedAt: null },
      select: { id: true },
    });

    await expect(
      saveBrewResult(prisma, brewId, "未完成", true),
    ).rejects.toThrow("完成した抽出が見つかりません。");

    const brew = await prisma.brew.findUniqueOrThrow({
      where: { id: brewId },
      select: { note: true },
    });

    expect(brew.note).toBeNull();

    expect(await getRecommendation(prisma, key)).toBeNull();
  });

  it("おすすめを選ばなければメモだけ保存する", async () => {
    await saveBrewResult(prisma, brewId, "甘みがある", false);

    expect((await getBrewResult(prisma, brewId))?.note).toBe("甘みがある");

    expect(await getRecommendation(prisma, key)).toBeNull();
  });

  it("抽出条件をおすすめに登録し、一致する豆と器具で取得できる", async () => {
    await saveBrewResult(prisma, brewId, "甘みがある", true);

    expect(await getRecommendation(prisma, key)).toEqual({
      recipeId,
      grind: 5.5,
      temperature: 91,
    });

    expect((await getBrewResult(prisma, brewId))?.matchesRecommendation).toBe(
      true,
    );

    for (const field of ["beanId", "grinderId", "dripperId"] as const) {
      expect(
        await getRecommendation(prisma, {
          ...key,
          [field]: BigInt("9223372036854775807"),
        }),
      ).toBeNull();
    }
  });

  it("同じレシピでも挽き目や湯温が違えば一致せず、保存時に上書きされる", async () => {
    await saveBrewResult(prisma, brewId, "最初のメモ", true);

    const next = await prisma.brew.create({
      data: {
        ...key,
        recipeId,
        beanName: "おすすめテスト豆",
        recipeName: "レシピ",
        grinderName: "ミル",
        dripperName: "ドリッパー",
        servings: 1,
        coffeeGrams: 14,
        totalWaterGrams: 224,
        grindSetting: 6,
        waterTemperature: 90,
        drawdownTargetSeconds: 120,
        completedAt: new Date(),
      },
      select: { id: true },
    });

    expect(await getBrewResult(prisma, next.id)).toMatchObject({
      hasRecommendation: true,
      matchesRecommendation: false,
      coffeeGrams: 14,
      totalWaterGrams: 224,
      grindSetting: 6,
      waterTemperature: 90,
    });

    await saveBrewResult(prisma, next.id, "次のメモ", true);

    expect(await getRecommendation(prisma, key)).toEqual({
      recipeId,
      grind: 6,
      temperature: 90,
    });

    expect(await prisma.recommendation.count({ where: key })).toBe(1);

    expect((await getBrewResult(prisma, brewId))?.matchesRecommendation).toBe(
      false,
    );
  });

  it("同じ豆と器具に別のレシピをおすすめすると上書きする", async () => {
    await saveBrewResult(prisma, brewId, "最初のメモ", true);

    const recipe = await prisma.recipe.create({
      data: {
        name: "別のレシピ",
        coffeeGrams: 16,
        defaultGrinderId: key.grinderId,
        defaultGrindSetting: 7,
        defaultWaterTemperature: 88,
        drawdownTargetSeconds: 120,
      },
      select: { id: true },
    });

    const next = await prisma.brew.create({
      data: {
        ...key,
        recipeId: recipe.id,
        beanName: "おすすめテスト豆",
        recipeName: "別のレシピ",
        grinderName: "ミル",
        dripperName: "ドリッパー",
        servings: 1,
        coffeeGrams: 16,
        totalWaterGrams: 240,
        grindSetting: 7,
        waterTemperature: 88,
        drawdownTargetSeconds: 120,
        completedAt: new Date(),
      },
      select: { id: true },
    });

    const previous = await getBrewResult(prisma, next.id);

    expect(previous).toMatchObject({
      hasRecommendation: true,
      matchesRecommendation: false,
    });

    await saveBrewResult(prisma, next.id, "", true);

    expect(await getRecommendation(prisma, key)).toEqual({
      recipeId: recipe.id,
      grind: 7,
      temperature: 88,
    });

    expect(await prisma.recommendation.count({ where: key })).toBe(1);

    expect((await getBrewResult(prisma, brewId))?.matchesRecommendation).toBe(
      false,
    );

    expect((await getBrewResult(prisma, next.id))?.matchesRecommendation).toBe(
      true,
    );

    await prisma.recipe.update({
      where: { id: recipe.id },
      data: { isActive: false },
      select: { id: true },
    });

    expect(await getRecommendation(prisma, key)).toBeNull();
  });
});
