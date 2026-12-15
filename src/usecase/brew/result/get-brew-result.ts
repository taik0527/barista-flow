import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 完成した抽出記録の詳細を取得する。
 */
export async function getBrewResult(prisma: PrismaClient, id: bigint) {
  const brew = await prisma.brew.findFirst({
    where: { id, completedAt: { not: null } },
    select: {
      beanName: true,
      beanId: true,
      recipeId: true,
      grinderId: true,
      dripperId: true,
      recipeName: true,
      drawdownSeconds: true,
      coffeeGrams: true,
      totalWaterGrams: true,
      grindSetting: true,
      waterTemperature: true,
      grinderName: true,
      dripperName: true,
      note: true,
    },
  });

  if (!brew) {
    return null;
  }

  const { beanId, recipeId, grinderId, dripperId } = brew;

  const recommendation = await prisma.recommendation.findUnique({
    where: {
      beanId_grinderId_dripperId: {
        beanId,
        grinderId,
        dripperId,
      },
    },
    select: { recipeId: true, grindSetting: true, waterTemperature: true },
  });

  const grindMatches =
    recommendation?.grindSetting.equals(brew.grindSetting) ?? false;

  const temperatureMatches =
    recommendation?.waterTemperature.equals(brew.waterTemperature) ?? false;

  return {
    ...brew,
    coffeeGrams: brew.coffeeGrams.toNumber(),
    totalWaterGrams: brew.totalWaterGrams.toNumber(),
    grindSetting: brew.grindSetting.toNumber(),
    waterTemperature: brew.waterTemperature.toNumber(),
    hasRecommendation: recommendation !== null,
    matchesRecommendation:
      recommendation?.recipeId === recipeId &&
      grindMatches &&
      temperatureMatches,
  };
}
