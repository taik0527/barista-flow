import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 普段使いに設定されたグラインダーのIDを取得する。
 */
export async function getDefaultGrinderId(prisma: PrismaClient) {
  const settings = await prisma.equipmentSettings.findUnique({
    where: { singleton: true },
    select: { grinderId: true },
  });

  return settings?.grinderId ?? null;
}
