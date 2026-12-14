import { describe, expect, it } from "vitest";

import { idSchema } from "./id";

describe("IDの検証", () => {
  it("正の10進数とbigintの上限を正確に変換する", () => {
    expect(idSchema.parse("1")).toBe(BigInt(1));
    expect(idSchema.parse("9007199254740993")).toBe(BigInt("9007199254740993"));
    expect(idSchema.parse("9223372036854775807")).toBe(
      BigInt("9223372036854775807"),
    );
  });

  it("範囲外や10進数以外の値を拒否する", () => {
    for (const value of [
      "",
      "0",
      "-1",
      "+1",
      "01",
      "1.0",
      "1e3",
      " 1",
      "a",
      "9223372036854775808",
      "9".repeat(100),
    ]) {
      expect(idSchema.safeParse(value).success).toBe(false);
    }

    expect(idSchema.safeParse(1).success).toBe(false);
  });
});
