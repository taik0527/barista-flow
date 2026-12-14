import type { PrismaClient } from "@/generated/prisma/client";

/**
 * グラインダー・ドリッパーと普段使いの設定を取得する。
 */
export async function getEquipment(prisma: PrismaClient) {
  const [grinders, drippers, settings] = await Promise.all([
    prisma.grinder.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, isActive: true },
    }),
    prisma.dripper.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, isActive: true },
    }),
    prisma.equipmentSettings.findUnique({
      where: { singleton: true },
      select: { grinderId: true, dripperId: true },
    }),
  ]);

  return { grinders, drippers, settings };
}
