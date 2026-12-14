import type { PrismaClient } from "@/generated/prisma/client";

import { calculateDrawdownSeconds } from "@/domain/brew/completion";

/**
 * 抽出と関連注文を同一トランザクションで完成させる。
 */
export async function finishBrew(
  prisma: PrismaClient,
  id: bigint,
  completedAt = new Date(),
) {
  return prisma.$transaction(async (tx) => {
    const brew = await tx.brew.findUnique({
      where: { id },
      select: { startedAt: true },
    });

    if (!brew) {
      throw new Error("抽出が見つかりません。");
    }

    if (!brew.startedAt) {
      throw new Error("抽出タイマーを開始してください。");
    }

    const drawdownSeconds = calculateDrawdownSeconds(
      brew.startedAt,
      completedAt,
    );

    const updated = await tx.brew.updateMany({
      where: { id, completedAt: null, startedAt: { not: null } },
      data: { completedAt, drawdownSeconds },
    });

    if (updated.count !== 1) {
      throw new Error("この抽出はすでに完成しています。");
    }

    await tx.order.updateMany({
      where: { brewOrder: { brewId: id }, status: "BREWING" },
      data: { status: "COMPLETED" },
    });

    return { completedAt: completedAt.toISOString() };
  });
}
