import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { getCustomerBeanImage } from "./get-customer-bean-image";

it("注文可能なドリップの豆の画像だけを公開する", async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "豆",
      shopName: "店舗",
      roastLevel: "MEDIUM",
      imagePath: "image.jpg",
    },
    select: { id: true },
  });

  expect(await getCustomerBeanImage(prisma, bean.id)).toBeNull();

  const menu = await prisma.menu.create({
    data: { type: "DRIP", beans: { create: { beanId: bean.id } } },
    select: { id: true },
  });

  expect(await getCustomerBeanImage(prisma, bean.id)).toEqual({
    imagePath: "image.jpg",
  });

  await prisma.menu.update({
    where: { id: menu.id },
    data: { isSoldOut: true },
    select: { id: true },
  });

  expect(await getCustomerBeanImage(prisma, bean.id)).toBeNull();
});
