import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 最後の注湯を終え、落ち切り待ちの状態にする。
 */
export async function finishPouring(prisma: PrismaClient, id: bigint) {
  const updated = await prisma.brew.updateMany({
    where: { id, startedAt: { not: null }, completedAt: null },
    data: { pouringCompleted: true },
  });

  if (updated.count !== 1) {
    throw new Error("注湯の状態を変更できませんでした。");
  }
}
