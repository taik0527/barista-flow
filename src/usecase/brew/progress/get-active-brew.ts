import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 抽出中の記録と注湯手順を取得する。
 */
export async function getActiveBrew(prisma: PrismaClient, id: bigint) {
  const brew = await prisma.brew.findFirst({
    where: { completedAt: null, id },
    select: {
      id: true,
      startedAt: true,
      lastPourTargetSeconds: true,
      drawdownTargetSeconds: true,
      pouringCompleted: true,
      beanName: true,
      recipeName: true,
      grinderName: true,
      dripperName: true,
      grindSetting: true,
      waterTemperature: true,
      coffeeGrams: true,
      servings: true,
      pours: {
        orderBy: { position: "asc" },
        select: { startSeconds: true, waterGrams: true, note: true },
      },
    },
  });

  if (!brew || brew.pours.length === 0) {
    return null;
  }

  return {
    id: brew.id,
    startedAt: brew.startedAt?.toISOString() ?? null,
    lastPourTargetSeconds: brew.lastPourTargetSeconds,
    drawdownTargetSeconds: brew.drawdownTargetSeconds,
    pouringCompleted: brew.pouringCompleted,
    bean: brew.beanName,
    recipe: brew.recipeName,
    grinder: brew.grinderName,
    dripper: brew.dripperName,
    grind: brew.grindSetting.toString(),
    temperature: brew.waterTemperature.toNumber(),
    coffee: brew.coffeeGrams.toNumber(),
    servings: brew.servings.toNumber(),
    pours: brew.pours.map((pour) => ({
      startSeconds: pour.startSeconds,
      grams: pour.waterGrams.toNumber(),
      note: pour.note ?? "",
    })),
  };
}
