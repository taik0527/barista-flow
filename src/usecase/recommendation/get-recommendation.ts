import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 豆と器具の組み合わせに一致する使用可能なおすすめ条件を取得する。
 */
export async function getRecommendation(
  prisma: PrismaClient,
  conditions: {
    beanId: bigint;
    grinderId: bigint;
    dripperId: bigint;
  },
) {
  const recommendation = await prisma.recommendation.findUnique({
    where: {
      beanId_grinderId_dripperId: conditions,
      recipe: { isActive: true },
    },
    select: { recipeId: true, grindSetting: true, waterTemperature: true },
  });

  if (!recommendation) {
    return null;
  }

  return {
    recipeId: recommendation.recipeId,
    grind: recommendation.grindSetting.toString(),
    temperature: recommendation.waterTemperature.toString(),
  };
}
