import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getEquipment } from "@/usecase/equipment/get-equipment";

it("使用終了した器具も含めてグラインダーとドリッパーを取得する", async () => {
  const grinder = await prisma.grinder.create({
    data: { name: "取得用ミル", isActive: false },
    select: { id: true },
  });

  const dripper = await prisma.dripper.create({
    data: { name: "取得用ドリッパー" },
    select: { id: true },
  });

  try {
    const result = await getEquipment(prisma);

    expect(result.grinders).toContainEqual({
      id: grinder.id,
      name: "取得用ミル",
      isActive: false,
    });

    expect(result.drippers).toContainEqual({
      id: dripper.id,
      name: "取得用ドリッパー",
      isActive: true,
    });
  } finally {
    await prisma.grinder.delete({
      where: { id: grinder.id },
      select: { id: true },
    });

    await prisma.dripper.delete({
      where: { id: dripper.id },
      select: { id: true },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
