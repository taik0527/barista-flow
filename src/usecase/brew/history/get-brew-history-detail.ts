import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 完成した抽出の当時の条件と現在の豆情報を取得する。
 */
export async function getBrewHistoryDetail(prisma: PrismaClient, id: bigint) {
  const brew = await prisma.brew.findFirst({
    where: { id, completedAt: { not: null } },
    select: {
      completedAt: true,
      startedAt: true,
      beanName: true,
      recipeName: true,
      grinderName: true,
      dripperName: true,
      servings: true,
      coffeeGrams: true,
      totalWaterGrams: true,
      grindSetting: true,
      waterTemperature: true,
      drawdownSeconds: true,
      lastPourTargetSeconds: true,
      drawdownTargetSeconds: true,
      note: true,
      bean: {
        select: {
          imagePath: true,
          shopName: true,
          originCode: true,
          farmName: true,
          roastLevel: true,
          processingMethodCode: true,
          varietyCodes: true,
          description: true,
        },
      },
      pours: {
        orderBy: { position: "asc" },
        select: {
          position: true,
          startSeconds: true,
          waterGrams: true,
          note: true,
        },
      },
      orders: {
        select: { order: { select: { orderNumber: true } } },
        orderBy: { order: { orderNumber: "asc" } },
      },
    },
  });

  if (!brew) {
    return null;
  }

  return {
    ...brew,
    servings: brew.servings.toNumber(),
    coffeeGrams: brew.coffeeGrams.toNumber(),
    totalWaterGrams: brew.totalWaterGrams.toNumber(),
    grindSetting: brew.grindSetting.toNumber(),
    waterTemperature: brew.waterTemperature.toNumber(),
    pours: brew.pours.map((pour) => ({
      ...pour,
      waterGrams: pour.waterGrams.toNumber(),
    })),
  };
}
