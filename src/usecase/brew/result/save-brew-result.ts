import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 抽出メモと必要に応じたおすすめ条件をまとめて保存する。
 */
export async function saveBrewResult(
  prisma: PrismaClient,
  id: bigint,
  note: string,
  recommend: boolean,
) {
  await prisma.$transaction(async (tx) => {
    const brew = await tx.brew.findFirst({
      where: { id, completedAt: { not: null } },
      select: {
        beanId: true,
        recipeId: true,
        grinderId: true,
        dripperId: true,
        grindSetting: true,
        waterTemperature: true,
      },
    });

    if (!brew) {
      throw new Error("完成した抽出が見つかりません。");
    }

    await tx.brew.update({
      where: { id },
      data: { note: note || null },
      select: { id: true },
    });

    if (recommend) {
      const {
        beanId,
        recipeId,
        grinderId,
        dripperId,
        grindSetting,
        waterTemperature,
      } = brew;

      await tx.recommendation.upsert({
        where: {
          beanId_grinderId_dripperId: {
            beanId,
            grinderId,
            dripperId,
          },
        },
        create: {
          beanId,
          recipeId,
          grinderId,
          dripperId,
          grindSetting,
          waterTemperature,
        },
        update: { recipeId, grindSetting, waterTemperature },
        select: { id: true },
      });
    }
  });
}
