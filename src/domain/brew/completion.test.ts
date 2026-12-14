import { describe, expect, it } from "vitest";

import { calculateDrawdownSeconds } from "./completion";

describe("落ち切り時間", () => {
  it("開始から完成までの秒数を小数点以下切り捨てで求める", () => {
    const startedAt = new Date("2026-01-01T00:00:00.000Z");
    const completedAt = new Date("2026-01-01T00:02:03.900Z");

    expect(calculateDrawdownSeconds(startedAt, completedAt)).toBe(123);
  });

  it("開始と完成が同時の場合は0秒にする", () => {
    const time = new Date("2026-01-01T00:00:00.000Z");

    expect(calculateDrawdownSeconds(time, time)).toBe(0);
  });

  it("完成時刻が開始時刻より前の場合は0秒にする", () => {
    const startedAt = new Date("2026-01-01T00:00:10.000Z");
    const completedAt = new Date("2026-01-01T00:00:00.000Z");

    expect(calculateDrawdownSeconds(startedAt, completedAt)).toBe(0);
  });
});
