import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getAvailableGrinders } from "./get-available-grinders";

it("使用できるグラインダーだけを取得する", async () => {
  const active = await prisma.grinder.create({
    data: { name: "使用中ミル" },
    select: { id: true },
  });

  const ended = await prisma.grinder.create({
    data: { name: "使用終了ミル", isActive: false },
    select: { id: true },
  });

  try {
    const grinders = await getAvailableGrinders(prisma);

    expect(grinders).toContainEqual({
      id: active.id,
      name: "使用中ミル",
    });

    expect(grinders.some((grinder) => grinder.id === ended.id)).toBe(false);
  } finally {
    await prisma.grinder.deleteMany({
      where: { id: { in: [active.id, ended.id] } },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
