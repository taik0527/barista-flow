import { expect, it } from "vitest";

import { beanSchema } from "./bean";

const input = {
  name: " ブレンド ",
  shopName: " 喫茶店 ",
  roastLevel: "MEDIUM_LIGHT",
  roastDate: "",
  description: " やさしい甘さ ",
  originCode: "",
  varietyCodes: ["BOURBON", "TYPICA"],
  farmName: "",
  processingMethodCode: "",
};

it("原産国・農園・精製方法なしで複数の品種を扱える", () => {
  const result = beanSchema.parse(input);

  expect(result.name).toBe("ブレンド");

  expect(result.shopName).toBe("喫茶店");

  expect(result.roastDate).toBeNull();

  expect(result.originCode).toBeNull();

  expect(result.farmName).toBeNull();

  expect(result.processingMethodCode).toBeNull();

  expect(result.varietyCodes).toEqual(["BOURBON", "TYPICA"]);
});

it("焙煎日は日付として扱い、存在しない日付は受け付けない", () => {
  const bean = beanSchema.parse({ ...input, roastDate: "2024-02-29" });

  expect(bean.roastDate).toEqual(new Date("2024-02-29T00:00:00Z"));

  const invalidParsed = beanSchema.safeParse({
    ...input,
    roastDate: "2025-02-29",
  });

  expect(invalidParsed.success).toBe(false);
});

it("店舗名は空欄や空白のみ、長すぎる名前を受け付けない", () => {
  expect(beanSchema.safeParse({ ...input, shopName: "" }).success).toBe(false);

  expect(beanSchema.safeParse({ ...input, shopName: "　 " }).success).toBe(
    false,
  );

  expect(
    beanSchema.safeParse({ ...input, shopName: "店".repeat(121) }).success,
  ).toBe(false);
});

it("原産国は単一の定数に限り、品種の重複や未知のコードは受け付けない", () => {
  expect(beanSchema.safeParse({ ...input, originCode: "BRAZIL" }).success).toBe(
    true,
  );

  expect(
    beanSchema.safeParse({ ...input, originCode: ["BRAZIL", "KENYA"] }).success,
  ).toBe(false);

  expect(
    beanSchema.safeParse({ ...input, originCode: "UNKNOWN" }).success,
  ).toBe(false);

  expect(
    beanSchema.safeParse({ ...input, varietyCodes: ["TYPICA", "TYPICA"] })
      .success,
  ).toBe(false);

  expect(
    beanSchema.safeParse({ ...input, processingMethodCode: "UNKNOWN" }).success,
  ).toBe(false);
});

it("農園名の前後の空白を除き、長すぎる農園名を受け付けない", () => {
  const result = beanSchema.parse({ ...input, farmName: " ラ・エスペランサ " });

  expect(result.farmName).toBe("ラ・エスペランサ");

  const beanParsed = beanSchema.safeParse({
    ...input,
    farmName: "農".repeat(121),
  });

  expect(beanParsed.success).toBe(false);
});
