import { describe, expect, it } from "vitest";

import { grindSettingSchema, waterTemperatureSchema } from "./conditions";

describe("挽き目", () => {
  it("0以上の小数第1位までを受け付ける", () => {
    expect(grindSettingSchema.parse(" 5.5 ")).toBe(5.5);

    expect(grindSettingSchema.parse("0")).toBe(0);

    expect(grindSettingSchema.parse("9999999.9")).toBe(9999999.9);
  });

  it("空欄・負数・小数第2位・上限超過は受け付けない", () => {
    for (const value of ["", " ", "-0.1", "5.55", "10000000"]) {
      expect(grindSettingSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("湯温", () => {
  it("0度を超え100度以下の小数第1位までを受け付ける", () => {
    expect(waterTemperatureSchema.parse(" 91.5 ")).toBe(91.5);

    expect(waterTemperatureSchema.parse("0.1")).toBe(0.1);

    expect(waterTemperatureSchema.parse("100")).toBe(100);
  });

  it("空欄・0度以下・100度超過・小数第2位は受け付けない", () => {
    for (const value of ["", " ", "0", "-1", "100.1", "91.55"]) {
      expect(waterTemperatureSchema.safeParse(value).success).toBe(false);
    }
  });
});
