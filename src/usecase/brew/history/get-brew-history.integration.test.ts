import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getBrewHistory } from "./get-brew-history";

it("完成した抽出だけを完成日時とIDの新しい順に取得する", async () => {
  const bean = await prisma.bean.create({
    data: { name: "履歴豆", shopName: "店", roastLevel: "MEDIUM" },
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

  const fields = {
    beanId: bean.id,
    grinderId: grinder.id,
    dripperId: dripper.id,
    recipeId: recipe.id,
    beanName: "履歴豆",
    grinderName: "ミル",
    dripperName: "ドリッパー",
    recipeName: "レシピ",
    servings: 1,
    coffeeGrams: 14,
    totalWaterGrams: 224,
    grindSetting: 5,
    waterTemperature: 92,
    drawdownTargetSeconds: 120,
  };

  const older = await prisma.brew.create({
    data: { ...fields, completedAt: new Date("2025-01-01T00:00:00Z") },
    select: { id: true },
  });

  const newer = await prisma.brew.create({
    data: {
      ...fields,
      roastDate: new Date("2024-12-27T00:00:00Z"),
      startedAt: new Date("2025-01-02T00:00:00Z"),
      completedAt: new Date("2025-01-02T00:00:00Z"),
    },
    select: { id: true },
  });

  const sameTime = await prisma.brew.create({
    data: { ...fields, completedAt: new Date("2025-01-02T00:00:00Z") },
    select: { id: true },
  });

  await prisma.brew.create({ data: fields, select: { id: true } });

  const history = await getBrewHistory(prisma);

  expect(history.map((brew) => brew.id)).toEqual([
    sameTime.id,
    newer.id,
    older.id,
  ]);

  expect(history[1]).toMatchObject({
    roastDate: new Date("2024-12-27T00:00:00Z"),
    startedAt: new Date("2025-01-02T00:00:00Z"),
  });

  expect(history[2].roastDate).toBeNull();
});

afterAll(async () => {
  await prisma.$disconnect();
});
