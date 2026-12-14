import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 普段使いのグラインダーとドリッパーの設定を取得する。
 */
export async function getDefaultEquipment(prisma: PrismaClient) {
  return prisma.equipmentSettings.findUnique({
    where: { singleton: true },
    select: { grinderId: true, dripperId: true },
  });
}
