import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 未開始の抽出タイマーを開始し、保存された開始時刻を返す。
 */
export async function startTimer(prisma: PrismaClient, id: bigint) {
  const startedAt = new Date();

  await prisma.brew.updateMany({
    where: { id, startedAt: null, completedAt: null },
    data: { startedAt },
  });

  const brew = await prisma.brew.findFirst({
    where: { id, completedAt: null },
    select: { startedAt: true },
  });

  if (!brew?.startedAt) {
    throw new Error("抽出タイマーを開始できませんでした。");
  }

  return { startedAt: brew.startedAt.toISOString() };
}
