import type { PrismaClient } from "@/generated/prisma/client";

/**
 * レシピと注湯手順を取得する。
 */
export async function getRecipe(prisma: PrismaClient, id: bigint) {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      isActive: true,
      coffeeGrams: true,
      defaultGrinderId: true,
      defaultGrindSetting: true,
      defaultWaterTemperature: true,
      lastPourTargetSeconds: true,
      drawdownTargetSeconds: true,
      defaultGrinder: { select: { name: true, isActive: true } },
      pours: {
        orderBy: { position: "asc" },
        select: { id: true, startSeconds: true, waterGrams: true, note: true },
      },
    },
  });

  if (!recipe) {
    return null;
  }

  return {
    ...recipe,
    id: recipe.id,
    defaultGrinderId: recipe.defaultGrinderId,
    coffeeGrams: recipe.coffeeGrams.toString(),
    defaultGrindSetting: recipe.defaultGrindSetting.toString(),
    defaultWaterTemperature: recipe.defaultWaterTemperature.toString(),
    pours: recipe.pours.map((pour) => ({
      ...pour,
      id: pour.id,
      waterGrams: pour.waterGrams.toString(),
    })),
  };
}
