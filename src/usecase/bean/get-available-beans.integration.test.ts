import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getAvailableBeans } from "./get-available-beans";

it("売り切れの豆を除き、注文できる豆を名前順に返す", async () => {
  const first = await prisma.bean.create({
    data: { name: "Aの豆", shopName: "店", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const second = await prisma.bean.create({
    data: { name: "Bの豆", shopName: "店", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  await prisma.bean.create({
    data: {
      name: "売り切れ",
      shopName: "店",
      roastLevel: "MEDIUM",
      isSoldOut: true,
    },
    select: { id: true },
  });

  const beans = await getAvailableBeans(prisma);

  expect(beans.map((bean) => bean.id)).toEqual([first.id, second.id]);
});

afterAll(async () => {
  await prisma.$disconnect();
});
