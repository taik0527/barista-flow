import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { recipeSchema } from "@/domain/recipe/recipe";
import { prisma } from "@test/integration/prisma";
import { servingsSchema } from "@/domain/brew/scale";
import { createBrew } from "@/usecase/brew/preparation/create-brew";
import { getAvailableRecipes } from "@/usecase/recipe/get-available-recipes";
import { saveRecipe } from "@/usecase/recipe/save-recipe";

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const isTestDatabase = /^\/barista_flow_test_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

if (process.env.ORDER_DB_TEST !== "1" || !isTestDatabase) {
  throw new Error("分離されたテスト専用DBで実行してください。");
}

let beanId: bigint;

let grinderId: bigint;

let dripperId: bigint;

beforeEach(async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "レシピテスト豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
    },
    select: { id: true },
  });

  beanId = bean.id;

  const grinder = await prisma.grinder.create({
    data: { name: "レシピテスト用ミル" },
    select: { id: true },
  });

  grinderId = grinder.id;

  const dripper = await prisma.dripper.create({
    data: { name: "レシピテスト用ドリッパー" },
    select: { id: true },
  });

  dripperId = dripper.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

/**
 * 検証済みのレシピ入力を生成する。
 */
function makeRecipe(name: string, coffee: string, water: string) {
  return recipeSchema.parse({
    name,
    coffeeGrams: coffee,
    defaultGrinderId: grinderId.toString(),
    defaultGrindSetting: "5.5",
    defaultWaterTemperature: "92",
    lastPourTargetSeconds: "90",
    drawdownTargetSeconds: "120",
    pours: [
      { startSeconds: "5", waterGrams: "50", note: "蒸らす" },
      { startSeconds: "35", waterGrams: water, note: "" },
    ],
  });
}

describe("レシピ管理", () => {
  it("注湯手順・目標時間を保存し、使用終了と再開を切り替える", async () => {
    const recipe = await saveRecipe(
      prisma,
      null,
      makeRecipe("テスト", "14.5", "174.1"),
      true,
    );

    const saved = await prisma.recipe.findUniqueOrThrow({
      where: { id: recipe.id },
      select: {
        coffeeGrams: true,
        defaultGrindSetting: true,
        lastPourTargetSeconds: true,
        drawdownTargetSeconds: true,
        pours: {
          orderBy: { position: "asc" },
          select: { startSeconds: true, waterGrams: true, note: true },
        },
      },
    });

    expect(saved.coffeeGrams.toString()).toBe("14.5");

    expect(saved.defaultGrindSetting.toString()).toBe("5.5");

    expect(saved.lastPourTargetSeconds).toBe(90);

    expect(saved.drawdownTargetSeconds).toBe(120);

    expect(
      saved.pours.map((pour) => ({
        ...pour,
        waterGrams: pour.waterGrams.toString(),
      })),
    ).toEqual([
      { startSeconds: 5, waterGrams: "50", note: "蒸らす" },
      { startSeconds: 35, waterGrams: "174.1", note: null },
    ]);

    await saveRecipe(
      prisma,
      recipe.id,
      makeRecipe("使用終了", "14.5", "174.1"),
      false,
    );

    const ended = await prisma.recipe.findUniqueOrThrow({
      where: { id: recipe.id },
      select: { name: true, isActive: true },
    });

    expect(ended).toEqual({ name: "使用終了", isActive: false });

    const inactiveOptions = await getAvailableRecipes(prisma);

    expect(inactiveOptions.some((item) => item.id === recipe.id)).toBe(false);

    await saveRecipe(
      prisma,
      recipe.id,
      makeRecipe("再開", "14.5", "174.1"),
      true,
    );

    const activeOptions = await getAvailableRecipes(prisma);

    expect(activeOptions.some((item) => item.id === recipe.id)).toBe(true);
  });

  it("レシピを修正しても抽出時の条件と推奨条件は変わらない", async () => {
    const recipe = await saveRecipe(
      prisma,
      null,
      makeRecipe("修正前", "14", "174"),
      true,
    );

    const recommendation = await prisma.recommendation.create({
      data: {
        beanId,
        recipeId: recipe.id,
        grinderId,
        dripperId,
        grindSetting: 5.5,
        waterTemperature: 92,
      },
      select: { id: true },
    });

    const order = await prisma.order.create({
      data: { beanId },
      select: { id: true },
    });

    const brewId = await createBrew(prisma, {
      orderIds: [order.id],
      recipeId: recipe.id,
      grinderId,
      dripperId,
      servings: servingsSchema.parse(1),
      grind: 5.5,
      temperature: 92,
    });

    await saveRecipe(
      prisma,
      recipe.id,
      makeRecipe("修正後", "16", "190"),
      true,
    );

    const brew = await prisma.brew.findUniqueOrThrow({
      where: { id: brewId },
      select: {
        recipeName: true,
        coffeeGrams: true,
        totalWaterGrams: true,
        pours: {
          orderBy: { position: "asc" },
          select: { waterGrams: true, note: true },
        },
      },
    });

    expect(brew.recipeName).toBe("修正前");

    expect(brew.coffeeGrams.toString()).toBe("14");

    expect(brew.totalWaterGrams.toString()).toBe("224");

    expect(
      brew.pours.map((pour) => ({
        ...pour,
        waterGrams: pour.waterGrams.toString(),
      })),
    ).toEqual([
      { waterGrams: "50", note: "蒸らす" },
      { waterGrams: "174", note: null },
    ]);

    const kept = await prisma.recommendation.findUniqueOrThrow({
      where: { id: recommendation.id },
      select: { recipeId: true, grindSetting: true, waterTemperature: true },
    });

    expect(kept.recipeId).toBe(recipe.id);

    expect(kept.grindSetting.toString()).toBe("5.5");

    expect(kept.waterTemperature.toString()).toBe("92");

    await prisma.brew.update({
      where: { id: brewId },
      data: { completedAt: new Date() },
    });
  });

  it("使用終了したグラインダーでは保存せず、既存のレシピも変更しない", async () => {
    const recipe = await saveRecipe(
      prisma,
      null,
      makeRecipe("変更前", "14", "174"),
      true,
    );

    const inactive = await prisma.grinder.create({
      data: { name: "使用終了ミル", isActive: false },
      select: { id: true },
    });

    await expect(
      saveRecipe(
        prisma,
        recipe.id,
        {
          ...makeRecipe("変更失敗", "16", "190"),
          defaultGrinderId: inactive.id,
        },
        true,
      ),
    ).rejects.toThrow();

    const saved = await prisma.recipe.findUniqueOrThrow({
      where: { id: recipe.id },
      select: { name: true, coffeeGrams: true },
    });

    expect(saved.name).toBe("変更前");

    expect(saved.coffeeGrams.toString()).toBe("14");
  });

  it("既存の初期グラインダーが使用終了でも、同じ器具のままレシピを修正できる", async () => {
    const grinder = await prisma.grinder.create({
      data: { name: "後から使用終了するミル" },
      select: { id: true },
    });

    const recipe = await saveRecipe(
      prisma,
      null,
      {
        ...makeRecipe("修正前", "14", "174"),
        defaultGrinderId: grinder.id,
      },
      true,
    );

    await prisma.grinder.update({
      where: { id: grinder.id },
      data: { isActive: false },
    });

    await saveRecipe(
      prisma,
      recipe.id,
      {
        ...makeRecipe("修正後", "14", "174"),
        defaultGrinderId: grinder.id,
      },
      true,
    );

    const saved = await prisma.recipe.findUniqueOrThrow({
      where: { id: recipe.id },
      select: { name: true, defaultGrinderId: true },
    });

    expect(saved).toEqual({ name: "修正後", defaultGrinderId: grinder.id });
  });

  it("レシピ修正と抽出開始が同時でも、抽出記録は修正前後のどちらかに揃う", async () => {
    for (let index = 0; index < 4; index += 1) {
      const recipe = await saveRecipe(
        prisma,
        null,
        makeRecipe(`前${index}`, "14", "174"),
        true,
      );

      const order = await prisma.order.create({
        data: { beanId },
        select: { id: true },
      });

      const results = await Promise.all([
        createBrew(prisma, {
          orderIds: [order.id],
          recipeId: recipe.id,
          grinderId,
          dripperId,
          servings: servingsSchema.parse(1),
          grind: 5.5,
          temperature: 92,
        }),
        saveRecipe(
          prisma,
          recipe.id,
          makeRecipe(`後${index}`, "16", "190"),
          true,
        ),
      ]);

      const brew = await prisma.brew.findUniqueOrThrow({
        where: { id: results[0] },
        select: { recipeName: true, coffeeGrams: true, totalWaterGrams: true },
      });

      const observed = [
        brew.recipeName,
        brew.coffeeGrams.toString(),
        brew.totalWaterGrams.toString(),
      ];

      expect([
        [`前${index}`, "14", "224"],
        [`後${index}`, "16", "240"],
      ]).toContainEqual(observed);

      await prisma.brew.update({
        where: { id: results[0] },
        data: { completedAt: new Date() },
      });
    }
  });
});
