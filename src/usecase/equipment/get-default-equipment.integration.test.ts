import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getDefaultEquipment } from "./get-default-equipment";

it("普段使いの設定がない場合は空の結果を返す", async () => {
  expect(await getDefaultEquipment(prisma)).toBeNull();
});

afterAll(async () => {
  await prisma.$disconnect();
});
