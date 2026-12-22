import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 当日注文できる抽出予定とドリップ用の豆を取得する。
 */
export async function getCustomerOrderOptions(prisma: PrismaClient, now: Date) {
  const { end } = getJapanDayRange(now);

  const sessions = await prisma.brewSession.findMany({
    where: { cancelledAt: null, scheduledAt: { gt: now, lt: end } },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: { id: true, scheduledAt: true },
  });

  const menu = await prisma.menu.findFirst({
    where: { type: "DRIP", isSoldOut: false },
    select: {
      beans: {
        where: { bean: { isSoldOut: false } },
        orderBy: { bean: { name: "asc" } },
        select: {
          bean: {
            select: {
              id: true,
              name: true,
              shopName: true,
              description: true,
              imagePath: true,
              originCode: true,
              roastLevel: true,
            },
          },
        },
      },
    },
  });

  return { sessions, beans: menu?.beans ?? [] };
}
