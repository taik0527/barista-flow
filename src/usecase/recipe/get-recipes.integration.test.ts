import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getRecipes } from "@/usecase/recipe/get-recipes";

it("使用終了したレシピと、順序どおりの注湯手順を取得する", async () => {
  const grinder = await prisma.grinder.create({
    data: { name: "レシピ取得用ミル" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      name: "取得用レシピ",
      coffeeGrams: 14,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
      isActive: false,
      pours: {
        create: [
          { position: 2, startSeconds: 30, waterGrams: 150 },
          { position: 1, startSeconds: 0, waterGrams: 50 },
        ],
      },
    },
    select: { id: true },
  });

  try {
    const recipes = await getRecipes(prisma);

    const saved = recipes.find((item) => item.id === recipe.id);

    expect(saved).toMatchObject({
      isActive: false,
      coffeeGrams: 14,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      defaultGrinder: { name: "レシピ取得用ミル" },
      pours: [{ waterGrams: 50 }, { waterGrams: 150 }],
    });

    expect(saved?.pours.map((pour) => pour.startSeconds)).toEqual([0, 30]);
  } finally {
    await prisma.recipe.delete({
      where: { id: recipe.id },
      select: { id: true },
    });

    await prisma.grinder.delete({
      where: { id: grinder.id },
      select: { id: true },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
