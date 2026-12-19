import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 編集する豆の入力項目を取得する。
 */
export async function getBean(prisma: PrismaClient, id: bigint) {
  return prisma.bean.findUnique({
    where: { id },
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
