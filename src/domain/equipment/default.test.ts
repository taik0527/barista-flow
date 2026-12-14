import { describe, expect, it } from "vitest";

import {
  InvalidDefaultEquipmentError,
  resolveDefaultEquipmentChange,
} from "./default";

describe("器具の普段使い", () => {
  it("使用中の器具は登録・編集時に普段使いにできる", () => {
    expect(resolveDefaultEquipmentChange("create", true, true)).toBe("set");

    expect(resolveDefaultEquipmentChange("update", true, true)).toBe("set");
  });

  it("使用終了の器具は普段使いにできない", () => {
    expect(() => resolveDefaultEquipmentChange("update", false, true)).toThrow(
      InvalidDefaultEquipmentError,
    );
  });

  it("普段使いを選ばず登録すると既存設定を変えない", () => {
    expect(resolveDefaultEquipmentChange("create", true, false)).toBe("none");

    expect(resolveDefaultEquipmentChange("create", false, false)).toBe("none");
  });

  it("使用終了・再開時は対象が現在の普段使いである場合だけ解除する", () => {
    expect(resolveDefaultEquipmentChange("update", false, false)).toBe(
      "clearIfCurrent",
    );

    expect(resolveDefaultEquipmentChange("update", true, false)).toBe(
      "clearIfCurrent",
    );
  });
});
