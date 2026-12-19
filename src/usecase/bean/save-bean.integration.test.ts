import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";

import { beanSchema } from "@/domain/bean/bean";
import { prisma } from "@test/integration/prisma";

import {
  saveBean,
  type SaveBeanInput,
  type SaveBeanOperations,
} from "./save-bean";

const bean = beanSchema.parse({
  name: "新しい豆名",
  shopName: "コーヒー店",
  roastLevel: "MEDIUM",
  roastDate: "",
  description: "",
  originCode: "",
  varietyCodes: [],
  farmName: "",
  processingMethodCode: "",
});

let beanId: bigint;

let images: Set<string>;

let failures: Set<string>;

let notices: ("uploaded" | "previous")[];

let uploadFails: boolean;

let operations: SaveBeanOperations<string>;

let input: SaveBeanInput<string>;

beforeEach(async () => {
  const saved = await prisma.bean.create({
    data: { ...bean, name: "以前の豆名", imagePath: "old.jpg" },
    select: { id: true },
  });

  beanId = saved.id;

  images = new Set(["old.jpg"]);

  failures = new Set();

  notices = [];

  uploadFails = false;

  input = { id: beanId, bean, isSoldOut: true, imageChange: { type: "keep" } };

  operations = {
    uploadImage: async (image) => {
      if (uploadFails) {
        throw new Error("画像のアップロードに失敗しました。");
      }

      const path = `${image}.jpg`;

      images.add(path);

      return path;
    },
    removeImage: async (path) => {
      const fails = failures.has(path);

      if (fails) {
        throw new Error("画像の削除に失敗しました。");
      }

      images.delete(path);
    },
    reportCleanupFailure: (image) => {
      notices.push(image);
    },
  };
});

afterEach(async () => {
  await prisma.bean.delete({ where: { id: beanId }, select: { id: true } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("豆と画像の保存", () => {
  it("画像を変更しない場合は既存画像を残して豆の情報を保存する", async () => {
    await saveBean(prisma, input, operations);

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { name: true, imagePath: true, isSoldOut: true },
    });

    expect(saved).toEqual({
      name: "新しい豆名",
      imagePath: "old.jpg",
      isSoldOut: true,
    });

    expect([...images]).toEqual(["old.jpg"]);
  });

  it("画像を更新した場合は新しい画像を保存して古い画像を削除する", async () => {
    await saveBean(
      prisma,
      { ...input, imageChange: { type: "replace", image: "new" } },
      operations,
    );

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { imagePath: true },
    });

    expect(saved.imagePath).toBe("new.jpg");

    expect([...images]).toEqual(["new.jpg"]);
  });

  it("画像を削除した場合は保存先を空にして古い画像を削除する", async () => {
    await saveBean(
      prisma,
      { ...input, imageChange: { type: "remove" } },
      operations,
    );

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { imagePath: true },
    });

    expect(saved.imagePath).toBeNull();

    expect(images.size).toBe(0);
  });

  it("豆の保存に失敗した場合は新しい画像を削除して既存の情報を残す", async () => {
    await expect(
      saveBean(
        prisma,
        {
          ...input,
          id: BigInt(-1),
          imageChange: { type: "replace", image: "new" },
        },
        operations,
      ),
    ).rejects.toThrow("豆が見つかりません。");

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { name: true, imagePath: true },
    });

    expect(saved).toEqual({ name: "以前の豆名", imagePath: "old.jpg" });

    expect([...images]).toEqual(["old.jpg"]);
  });

  it("アップロード失敗時は豆を更新せず既存画像を残す", async () => {
    uploadFails = true;

    await expect(
      saveBean(
        prisma,
        { ...input, imageChange: { type: "replace", image: "new" } },
        operations,
      ),
    ).rejects.toThrow("画像のアップロードに失敗しました。");

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { name: true, imagePath: true },
    });

    expect(saved).toEqual({ name: "以前の豆名", imagePath: "old.jpg" });

    expect([...images]).toEqual(["old.jpg"]);
  });

  it("保存失敗後の画像削除にも失敗した場合は通知し、元の保存エラーを返す", async () => {
    failures.add("new.jpg");

    await expect(
      saveBean(
        prisma,
        {
          ...input,
          id: BigInt(-1),
          imageChange: { type: "replace", image: "new" },
        },
        operations,
      ),
    ).rejects.toThrow("豆が見つかりません。");

    expect([...images]).toEqual(["old.jpg", "new.jpg"]);

    expect(notices).toEqual(["uploaded"]);
  });

  it("古い画像の削除に失敗しても豆の保存は成功として通知する", async () => {
    failures.add("old.jpg");

    await saveBean(
      prisma,
      { ...input, imageChange: { type: "replace", image: "new" } },
      operations,
    );

    const saved = await prisma.bean.findUniqueOrThrow({
      where: { id: beanId },
      select: { name: true, imagePath: true },
    });

    expect(saved).toEqual({ name: "新しい豆名", imagePath: "new.jpg" });

    expect([...images]).toEqual(["old.jpg", "new.jpg"]);

    expect(notices).toEqual(["previous"]);
  });
});
