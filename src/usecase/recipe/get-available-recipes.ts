import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 使用できるレシピと注湯手順を名前順に取得する。
 */
export async function getAvailableRecipes(prisma: PrismaClient) {
  const recipes = await prisma.recipe.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      defaultGrinderId: true,
      defaultGrindSetting: true,
      defaultWaterTemperature: true,
      coffeeGrams: true,
      pours: {
        orderBy: { position: "asc" },
        select: { position: true, waterGrams: true },
      },
    },
  });

  return recipes.map((recipe) => ({
    id: recipe.id,
    name: recipe.name,
    grinderId: recipe.defaultGrinderId,
    grind: recipe.defaultGrindSetting.toNumber(),
    temperature: recipe.defaultWaterTemperature.toNumber(),
    coffeeGrams: recipe.coffeeGrams.toNumber(),
    pours: recipe.pours.map((pour) => ({
      position: pour.position,
      waterGrams: pour.waterGrams.toNumber(),
    })),
  }));
}
