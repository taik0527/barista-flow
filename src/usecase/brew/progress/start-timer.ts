import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 未開始の抽出タイマーを開始し、保存された開始時刻を返す。
 */
export async function startTimer(prisma: PrismaClient, id: bigint) {
  const startedAt = new Date();

  return prisma.$transaction(async (tx) => {
    await tx.brew.updateMany({
      where: { id, startedAt: null, completedAt: null },
      data: { startedAt },
    });

    const brew = await tx.brew.findFirst({
      where: { id, completedAt: null },
      select: { startedAt: true },
    });

    if (!brew?.startedAt) {
      throw new Error("抽出タイマーを開始できませんでした。");
    }

    await tx.order.updateMany({
      where: { brewOrder: { brewId: id }, status: "PREPARING" },
      data: { status: "BREWING" },
    });

    return { startedAt: brew.startedAt };
  });
}
