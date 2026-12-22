import type { PrismaClient } from "@/generated/prisma/client";

/**
 * お客さんに表示できる豆の画像保存先を取得する。
 */
export async function getCustomerBeanImage(prisma: PrismaClient, id: bigint) {
  return prisma.bean.findFirst({
    where: {
      id,
      isSoldOut: false,
      menuBeans: { some: { menu: { type: "DRIP", isSoldOut: false } } },
    },
    select: { imagePath: true },
  });
}
