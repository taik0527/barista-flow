import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 日本時間の当日に重複しない抽出予定を追加する。
 */
export async function createBrewSessions(
  prisma: PrismaClient,
  scheduledTimes: Date[],
  now: Date,
) {
  const { start, end } = getJapanDayRange(now);

  const timestamps = scheduledTimes.map((time) => time.getTime());

  const uniqueTimes = new Set(timestamps);

  const validTimes = timestamps.every(
    (value) =>
      Number.isFinite(value) &&
      value >= start.getTime() &&
      value < end.getTime(),
  );

  if (
    !validTimes ||
    timestamps.length === 0 ||
    uniqueTimes.size !== timestamps.length
  ) {
    throw new Error("当日の異なる時刻を指定してください。");
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(7823413)`;

    const existing = await tx.brewSession.findFirst({
      where: { scheduledAt: { in: scheduledTimes }, cancelledAt: null },
      select: { id: true },
    });

    if (existing) {
      throw new Error("同じ時刻の予定がすでにあります。");
    }

    return tx.brewSession.createMany({
      data: scheduledTimes.map((scheduledAt) => ({ scheduledAt })),
    });
  });
}
