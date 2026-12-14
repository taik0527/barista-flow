import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 使用できるドリッパーを名前順に取得する。
 */
export async function getAvailableDrippers(prisma: PrismaClient) {
  return prisma.dripper.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}
