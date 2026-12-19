import { expect, it } from "vitest";

import {
  calculateRoastDays,
  getTokyoDate,
  isRoastDateValid,
} from "./roast-date";

it("日本時間の日付で未来の焙煎日を判定する", () => {
  const now = new Date("2024-02-29T15:00:00Z");

  expect(getTokyoDate(now)).toBe("2024-03-01");

  expect(isRoastDateValid(null, now)).toBe(true);

  expect(isRoastDateValid(new Date("2024-03-01T00:00:00Z"), now)).toBe(true);

  expect(isRoastDateValid(new Date("2024-03-02T00:00:00Z"), now)).toBe(false);
});

it("日本時間の抽出日を基準に焙煎当日を0日として計算する", () => {
  const roastDate = new Date("2024-02-28T00:00:00Z");

  expect(calculateRoastDays(roastDate, new Date("2024-02-28T14:59:59Z"))).toBe(
    0,
  );

  expect(calculateRoastDays(roastDate, new Date("2024-02-28T15:00:00Z"))).toBe(
    1,
  );

  expect(calculateRoastDays(roastDate, new Date("2024-02-29T15:00:00Z"))).toBe(
    2,
  );
});

it("焙煎日や開始日時が不明な場合と焙煎前の抽出では日数を返さない", () => {
  const roastDate = new Date("2024-03-01T00:00:00Z");

  const startedAt = new Date("2024-02-28T15:00:00Z");

  expect(calculateRoastDays(null, startedAt)).toBeNull();

  expect(calculateRoastDays(roastDate, null)).toBeNull();

  expect(calculateRoastDays(roastDate, startedAt)).toBeNull();
});
