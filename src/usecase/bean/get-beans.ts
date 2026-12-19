import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 豆の一覧を取得する。
 */
export async function getBeans(prisma: PrismaClient) {
  return prisma.bean.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      shopName: true,
      roastLevel: true,
      roastDate: true,
      description: true,
      imagePath: true,
      isSoldOut: true,
      farmName: true,
      originCode: true,
      processingMethodCode: true,
      varietyCodes: true,
    },
  });
}
