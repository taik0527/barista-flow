import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getDefaultGrinderId } from "./get-default-grinder-id";

it("普段使いのグラインダーIDを取得する", async () => {
  expect(await getDefaultGrinderId(prisma)).toBeNull();

  const previous = await prisma.equipmentSettings.findUnique({
    where: { singleton: true },
    select: { grinderId: true },
  });

  const grinder = await prisma.grinder.create({
    data: { name: "普段使いのテストミル" },
    select: { id: true },
  });

  try {
    await prisma.equipmentSettings.upsert({
      where: { singleton: true },
      create: { grinderId: grinder.id },
      update: { grinderId: grinder.id },
      select: { id: true },
    });

    expect(await getDefaultGrinderId(prisma)).toBe(grinder.id);
  } finally {
    if (previous) {
      await prisma.equipmentSettings.update({
        where: { singleton: true },
        data: { grinderId: previous.grinderId },
        select: { id: true },
      });
    } else {
      await prisma.equipmentSettings.delete({
        where: { singleton: true },
        select: { id: true },
      });
    }

    await prisma.grinder.delete({
      where: { id: grinder.id },
      select: { id: true },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
