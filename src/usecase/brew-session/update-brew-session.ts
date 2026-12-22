import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 当日の抽出予定の時刻を変更する。
 */
export async function updateBrewSession(
  prisma: PrismaClient,
  id: bigint,
  scheduledAt: Date,
  now: Date,
) {
  const { start, end } = getJapanDayRange(now);

  const scheduledTime = scheduledAt.getTime();

  const validTime =
    Number.isFinite(scheduledTime) &&
    scheduledTime >= start.getTime() &&
    scheduledTime < end.getTime();

  if (!validTime) {
    throw new Error("当日の時刻を指定してください。");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(7823413)`;

    const session = await tx.brewSession.findFirst({
      where: {
        id,
        cancelledAt: null,
        scheduledAt: { gte: start, lt: end },
      },
      select: { id: true },
    });

    if (!session) {
      throw new Error("変更できる予定が見つかりません。");
    }

    const duplicate = await tx.brewSession.findFirst({
      where: { id: { not: id }, scheduledAt, cancelledAt: null },
      select: { id: true },
    });

    if (duplicate) {
      throw new Error("同じ時刻の予定がすでにあります。");
    }

    return tx.brewSession.update({
      where: { id },
      data: { scheduledAt },
      select: { id: true, scheduledAt: true },
    });
  });
}
