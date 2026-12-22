import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

it("追加したテーブルはData APIから直接アクセスできない", async () => {
  const tables = await prisma.$queryRaw<
    { name: string; rlsEnabled: boolean }[]
  >`
    SELECT c.relname AS name, c.relrowsecurity AS "rlsEnabled"
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname IN ('menus', 'menu_beans', 'customers', 'brew_sessions')
  `;

  expect(tables).toHaveLength(4);

  expect(tables.every((table) => table.rlsEnabled)).toBe(true);

  const policies = await prisma.$queryRaw<{ name: string }[]>`
    SELECT policyname AS name FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('menus', 'menu_beans', 'customers', 'brew_sessions')
  `;

  expect(policies).toHaveLength(0);
});

it("旧アプリの注文作成を維持し、ドリップの初期値を保存する", async () => {
  const bean = await prisma.bean.create({
    data: { name: "豆", shopName: "店舗", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const order = await prisma.order.create({
    data: { beanId: bean.id },
    select: { menuId: true, type: true, temperature: true, customerId: true },
  });

  expect(order).toEqual({
    menuId: null,
    type: "DRIP",
    temperature: "HOT",
    customerId: null,
  });
});

it("同じお客さんの未完了注文をDBで一件に制限する", async () => {
  const bean = await prisma.bean.create({
    data: { name: "豆", shopName: "店舗", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const customer = await prisma.customer.create({
    data: { nickname: "お客さん", tokenHash: "test-token-hash" },
    select: { id: true },
  });

  const first = await prisma.order.create({
    data: { beanId: bean.id, customerId: customer.id, status: "PREPARING" },
    select: { id: true },
  });

  await expect(
    prisma.order.create({
      data: { beanId: bean.id, customerId: customer.id },
      select: { id: true },
    }),
  ).rejects.toThrow();

  await prisma.order.update({
    where: { id: first.id },
    data: { status: "COMPLETED" },
    select: { id: true },
  });

  await expect(
    prisma.order.create({
      data: { beanId: bean.id, customerId: customer.id },
      select: { id: true },
    }),
  ).resolves.toMatchObject({ id: expect.any(BigInt) });
});
