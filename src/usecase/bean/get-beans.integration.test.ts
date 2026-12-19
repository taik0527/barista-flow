import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getBeans } from "@/usecase/bean/get-beans";

it("売り切れの豆も含めて管理情報を名前順に取得する", async () => {
  const first = await prisma.bean.create({
    data: {
      name: "管理取得A",
      shopName: "店A",
      roastLevel: "LIGHT",
      roastDate: new Date("2024-02-29T00:00:00Z"),
      originCode: "BRAZIL",
    },
    select: { id: true },
  });

  const second = await prisma.bean.create({
    data: {
      name: "管理取得B",
      shopName: "店B",
      roastLevel: "DARK",
      isSoldOut: true,
    },
    select: { id: true },
  });

  try {
    const beans = await getBeans(prisma);

    const selected = beans.filter(
      (bean) => bean.id === first.id || bean.id === second.id,
    );

    expect(selected.map((bean) => bean.id)).toEqual([first.id, second.id]);

    expect(selected[0]).toMatchObject({
      shopName: "店A",
      roastDate: new Date("2024-02-29T00:00:00Z"),
      originCode: "BRAZIL",
      isSoldOut: false,
    });

    expect(selected[1]).toMatchObject({
      shopName: "店B",
      isSoldOut: true,
      roastDate: null,
    });
  } finally {
    await prisma.bean.deleteMany({
      where: { id: { in: [first.id, second.id] } },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
