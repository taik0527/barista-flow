import { afterAll, describe, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { createPendingOrder } from "@/usecase/order/create-pending-order";
import { saveBeanRecord } from "@/usecase/bean/save-bean-record";

afterAll(async () => {
  await prisma.$disconnect();
});

describe("豆の管理", () => {
  it("新しい豆をドリップメニューに紐づける", async () => {
    const menu = await prisma.menu.create({
      data: { type: "DRIP" },
      select: { id: true },
    });

    const bean = await saveBeanRecord(
      prisma,
      null,
      {
        name: "新しい豆",
        shopName: "テスト店",
        roastLevel: "MEDIUM",
        roastDate: null,
        description: "",
        farmName: null,
        originCode: null,
        processingMethodCode: null,
        varietyCodes: [],
      },
      false,
    );

    const relation = await prisma.menuBean.findUnique({
      where: { menuId_beanId: { menuId: menu.id, beanId: bean.id } },
      select: { beanId: true },
    });

    expect(relation).toEqual({ beanId: bean.id });
  });

  it("画像の差し替えと削除で保存先を更新し、画像を変更しない編集では維持する", async () => {
    const input = {
      name: "画像テスト豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM" as const,
      roastDate: null,
      description: "",
      farmName: null,
      originCode: null,
      processingMethodCode: null,
      varietyCodes: [],
    };

    const first = await saveBeanRecord(prisma, null, input, false, "first.jpg");

    const unchanged = await saveBeanRecord(
      prisma,
      first.id,
      { ...input, name: "編集後" },
      false,
    );

    expect(unchanged.previousImagePath).toBeNull();

    const replaced = await saveBeanRecord(
      prisma,
      first.id,
      input,
      false,
      "second.jpg",
    );

    expect(replaced.previousImagePath).toBe("first.jpg");

    const removed = await saveBeanRecord(prisma, first.id, input, false, null);

    expect(removed.previousImagePath).toBe("second.jpg");
  });

  it("任意の原産国と複数の品種をコードで保存し、指定なしに更新できる", async () => {
    const bean = await saveBeanRecord(
      prisma,
      null,
      {
        name: "テスト用ブレンド",
        shopName: "テスト店",
        roastLevel: "MEDIUM_LIGHT",
        roastDate: new Date("2024-02-29T00:00:00Z"),
        description: "甘さ",
        farmName: "農園名を自由入力",
        originCode: "ETHIOPIA",
        processingMethodCode: "WASHED",
        varietyCodes: ["BOURBON", "TYPICA"],
      },
      false,
    );

    const before = await prisma.bean.findUniqueOrThrow({
      where: { id: bean.id },
      select: {
        farmName: true,
        originCode: true,
        processingMethodCode: true,
        varietyCodes: true,
        roastDate: true,
      },
    });

    expect(before).toEqual({
      farmName: "農園名を自由入力",
      originCode: "ETHIOPIA",
      processingMethodCode: "WASHED",
      varietyCodes: ["BOURBON", "TYPICA"],
      roastDate: new Date("2024-02-29T00:00:00Z"),
    });

    await saveBeanRecord(
      prisma,
      bean.id,
      {
        name: "修正後の豆",
        shopName: "変更後の店",
        roastLevel: "DARK",
        roastDate: null,
        description: "",
        farmName: null,
        originCode: null,
        processingMethodCode: null,
        varietyCodes: [],
      },
      false,
    );

    const after = await prisma.bean.findUniqueOrThrow({
      where: { id: bean.id },
      select: {
        name: true,
        farmName: true,
        originCode: true,
        processingMethodCode: true,
        varietyCodes: true,
        roastDate: true,
      },
    });

    expect(after).toEqual({
      name: "修正後の豆",
      farmName: null,
      originCode: null,
      processingMethodCode: null,
      varietyCodes: [],
      roastDate: null,
    });
  });

  it("売り切れ後は新規注文を受けず、既存注文を保持する", async () => {
    const input = {
      name: "売り切れテスト",
      shopName: "テスト店",
      roastLevel: "MEDIUM" as const,
      roastDate: null,
      description: "",
      farmName: null,
      originCode: null,
      processingMethodCode: null,
      varietyCodes: [],
    };

    const bean = await saveBeanRecord(prisma, null, input, false);

    const accepted = await createPendingOrder(prisma, bean.id);

    expect(accepted).not.toBeNull();

    await saveBeanRecord(
      prisma,
      bean.id,
      { ...input, name: "売り切れに変更" },
      true,
    );

    const updated = await prisma.bean.findUniqueOrThrow({
      where: { id: bean.id },
      select: { name: true, isSoldOut: true },
    });

    expect(updated).toEqual({ name: "売り切れに変更", isSoldOut: true });

    expect(await createPendingOrder(prisma, bean.id)).toBeNull();

    const order = await prisma.order.findUniqueOrThrow({
      where: { orderNumber: accepted!.orderNumber },
      select: { status: true },
    });

    expect(order.status).toBe("PENDING");

    await saveBeanRecord(prisma, bean.id, input, false);

    expect(await createPendingOrder(prisma, bean.id)).not.toBeNull();
  });
});
