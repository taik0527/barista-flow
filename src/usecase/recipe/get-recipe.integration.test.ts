import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getRecipe } from "./get-recipe";

it("使用終了したレシピも取得し、注湯手順を順番に返す", async () => {
  const grinder = await prisma.grinder.create({
    data: { name: "レシピ取得用ミル" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      name: "取得用レシピ",
      isActive: false,
      coffeeGrams: 14.5,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5.5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
      pours: {
        create: [
          { position: 2, startSeconds: 30, waterGrams: 150 },
          { position: 1, startSeconds: 0, waterGrams: 50.1 },
        ],
      },
    },
    select: { id: true },
  });

  try {
    const result = await getRecipe(prisma, recipe.id);

    expect(result).toMatchObject({
      id: recipe.id,
      isActive: false,
      coffeeGrams: 14.5,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5.5,
      defaultWaterTemperature: 92,
      pours: [
        { startSeconds: 0, waterGrams: 50.1 },
        { startSeconds: 30, waterGrams: 150 },
      ],
    });

    expect(typeof result?.pours[0].id).toBe("bigint");

    expect(await getRecipe(prisma, BigInt(-1))).toBeNull();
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
