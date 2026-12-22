import { describe, expect, it } from "vitest";

import { getJapanDayRange } from "./day";

describe("日本時間の当日範囲", () => {
  it.each([
    ["2026-12-21T14:59:59.999Z", "2026-12-20T15:00:00.000Z"],
    ["2026-12-21T15:00:00.000Z", "2026-12-21T15:00:00.000Z"],
    ["2026-12-31T15:00:00.000Z", "2026-12-31T15:00:00.000Z"],
  ])("%s を含む日を返す", (value, expectedStart) => {
    const range = getJapanDayRange(new Date(value));

    expect(range.start.toISOString()).toBe(expectedStart);

    expect(range.end.getTime() - range.start.getTime()).toBe(86_400_000);
  });
});
