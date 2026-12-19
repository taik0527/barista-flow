import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { getBean } from "@/usecase/bean/get-bean";

afterAll(async () => {
  await prisma.$disconnect();
});

it("編集画面に豆の入力項目を復元する", async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "編集テスト豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM_LIGHT",
      roastDate: new Date("2024-02-29T00:00:00Z"),
      description: "甘い",
      isSoldOut: true,
      originCode: "ETHIOPIA",
      farmName: "農園",
      processingMethodCode: "WASHED",
      varietyCodes: ["BOURBON", "TYPICA"],
    },
    select: { id: true },
  });

  const saved = await getBean(prisma, bean.id);

  expect(saved).toMatchObject({
    id: bean.id,
    name: "編集テスト豆",
    shopName: "テスト店",
    imagePath: null,
    roastLevel: "MEDIUM_LIGHT",
    roastDate: new Date("2024-02-29T00:00:00Z"),
    description: "甘い",
    isSoldOut: true,
    originCode: "ETHIOPIA",
    farmName: "農園",
    processingMethodCode: "WASHED",
    varietyCodes: ["BOURBON", "TYPICA"],
  });
});
