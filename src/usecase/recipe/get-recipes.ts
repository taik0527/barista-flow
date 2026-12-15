import type { PrismaClient } from "@/generated/prisma/client";

/**
 * レシピ一覧に必要な情報を取得する。
 */
export async function getRecipes(prisma: PrismaClient) {
  const recipes = await prisma.recipe.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      coffeeGrams: true,
      defaultGrindSetting: true,
      defaultWaterTemperature: true,
      lastPourTargetSeconds: true,
      drawdownTargetSeconds: true,
      isActive: true,
      defaultGrinder: { select: { name: true } },
      pours: {
        orderBy: { position: "asc" },
        select: { id: true, startSeconds: true, waterGrams: true, note: true },
      },
    },
  });

  return recipes.map((recipe) => ({
    ...recipe,
    coffeeGrams: recipe.coffeeGrams.toNumber(),
    defaultGrindSetting: recipe.defaultGrindSetting.toNumber(),
    defaultWaterTemperature: recipe.defaultWaterTemperature.toNumber(),
    pours: recipe.pours.map((pour) => ({
      ...pour,
      waterGrams: pour.waterGrams.toNumber(),
    })),
  }));
}
