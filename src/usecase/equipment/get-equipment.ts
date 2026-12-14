import type { PrismaClient } from "@/generated/prisma/client";

/**
 * グラインダー・ドリッパーと普段使いの設定を取得する。
 */
export async function getEquipment(prisma: PrismaClient) {
  const grinders = await prisma.grinder.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, isActive: true },
  });

  const drippers = await prisma.dripper.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, isActive: true },
  });

  const settings = await prisma.equipmentSettings.findUnique({
    where: { singleton: true },
    select: { grinderId: true, dripperId: true },
  });

  return { grinders, drippers, settings };
}
