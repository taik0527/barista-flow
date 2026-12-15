import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getAvailableDrippers } from "./get-available-drippers";

it("使用中のドリッパーだけを名前順に取得する", async () => {
  const first = await prisma.dripper.create({
    data: { name: "取得テストA" },
    select: { id: true },
  });

  const second = await prisma.dripper.create({
    data: { name: "取得テストB" },
    select: { id: true },
  });

  const ended = await prisma.dripper.create({
    data: { name: "使用終了", isActive: false },
    select: { id: true },
  });

  try {
    const drippers = await getAvailableDrippers(prisma);

    const selected = drippers.filter(
      (item) => item.id === first.id || item.id === second.id,
    );

    expect(selected).toEqual([
      { id: first.id, name: "取得テストA" },
      { id: second.id, name: "取得テストB" },
    ]);

    expect(drippers.some((item) => item.id === ended.id)).toBe(false);
  } finally {
    await prisma.dripper.deleteMany({
      where: { id: { in: [first.id, second.id, ended.id] } },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
