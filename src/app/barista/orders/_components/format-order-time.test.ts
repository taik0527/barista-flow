import { expect, it } from "vitest";

import { formatOrderTime } from "./format-order-time";

it("日本時間で当日の注文は時刻だけを表示する", () => {
  const now = new Date("2026-12-18T15:30:00Z");

  expect(formatOrderTime(new Date("2026-12-18T15:10:00Z"), now)).toBe("00:10");
});

it("日本時間で日付が違う注文には日付を表示する", () => {
  const now = new Date("2026-12-18T15:30:00Z");

  expect(formatOrderTime(new Date("2026-12-18T14:59:00Z"), now)).toBe(
    "12/18 23:59",
  );
});

it("年が違う注文には年も表示する", () => {
  const now = new Date("2025-12-31T15:30:00Z");

  expect(formatOrderTime(new Date("2025-12-31T14:50:00Z"), now)).toBe(
    "2025/12/31 23:50",
  );
});
