import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 新しい注文で選べる豆を取得する。
 */
export async function getAvailableBeans(prisma: PrismaClient) {
  return prisma.bean.findMany({
    where: { isSoldOut: false },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      shopName: true,
      originCode: true,
      roastLevel: true,
      description: true,
      imagePath: true,
    },
  });
}
