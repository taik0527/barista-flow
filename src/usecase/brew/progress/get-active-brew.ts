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
      drawdownTargetSeconds: true,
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

  const lastPour = brew.pours[brew.pours.length - 1];

  const drawdownTargetSeconds =
    brew.drawdownTargetSeconds !== null &&
    brew.drawdownTargetSeconds > lastPour.startSeconds
      ? brew.drawdownTargetSeconds
      : null;

  return {
    id: brew.id,
    startedAt: brew.startedAt,
    drawdownTargetSeconds,
    bean: brew.beanName,
    recipe: brew.recipeName,
    grinder: brew.grinderName,
    dripper: brew.dripperName,
    grind: brew.grindSetting.toNumber(),
    temperature: brew.waterTemperature.toNumber(),
    coffee: brew.coffeeGrams.toNumber(),
    servings: brew.servings.toNumber(),
    pours: brew.pours.map((pour) => ({
      startSeconds: pour.startSeconds,
      grams: pour.waterGrams.toNumber(),
      note: pour.note,
    })),
  };
}
