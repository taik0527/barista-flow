import { describe, expect, it } from "vitest";

import {
  formatTime,
  getPourState,
  getTimelineProgress,
  isDrawdownStage,
} from "./timeline";

const pours = [
  { startSeconds: 0, grams: 50, note: "蒸らす" },
  { startSeconds: 35, grams: 100, note: "円を描く" },
  { startSeconds: 70, grams: 74, note: "中心に注ぐ" },
];

describe("注湯の進行", () => {
  it("最初の注湯時刻より前は待機する", () => {
    const laterPours = [{ startSeconds: 5, grams: 50, note: "蒸らす" }];

    expect(getPourState(laterPours, 4)).toMatchObject({
      currentIndex: -1,
      current: null,
      cumulative: 0,
      next: { startSeconds: 5 },
    });

    expect(getPourState(laterPours, 5).currentIndex).toBe(0);
  });

  it("タイミングに応じて今回量と累計を切り替える", () => {
    expect(getPourState(pours, 34).cumulative).toBe(50);

    expect(getPourState(pours, 35)).toMatchObject({
      currentIndex: 1,
      cumulative: 150,
      next: { startSeconds: 70 },
    });

    expect(getPourState(pours, 70)).toMatchObject({
      cumulative: 224,
      next: null,
    });
  });

  it("小数の注湯量も各投の時点で誤差なく累計する", () => {
    const fractionalPours = [
      { startSeconds: 0, grams: 75.2, note: "" },
      { startSeconds: 35, grams: 150.2, note: "" },
    ];

    expect(getPourState(fractionalPours, 34).cumulative).toBe(75.2);

    expect(getPourState(fractionalPours, 35).cumulative).toBe(225.4);
  });

  it("分と秒を表示する", () => {
    expect(formatTime(125)).toBe("02:05");
  });

  it("注ぎ終わりの目安時刻から落ち切り待ちに進む", () => {
    expect(isDrawdownStage(pours, -1, 90, false)).toBe(false);

    expect(isDrawdownStage(pours, 89, 90, false)).toBe(false);

    expect(isDrawdownStage(pours, 90, 90, false)).toBe(true);

    expect(isDrawdownStage(pours, 150, 90, false)).toBe(true);
  });

  it("目安がなければ手動で進み、最後の注湯より前には自動で進まない", () => {
    expect(isDrawdownStage(pours, 150, null, false)).toBe(false);

    expect(isDrawdownStage(pours, 75, null, true)).toBe(true);

    expect(isDrawdownStage(pours, 69, 30, false)).toBe(false);

    expect(isDrawdownStage(pours, 70, 30, false)).toBe(true);
  });
});

describe("レシピの進行ゲージ", () => {
  it("各手順の間を経過時間に応じて進み、目安時刻で終点に達する", () => {
    expect(getTimelineProgress(pours, -1, 105)).toBe(0);

    expect(getTimelineProgress(pours, 35, 105)).toBeCloseTo(1 / 3);

    expect(getTimelineProgress(pours, 52.5, 105)).toBeCloseTo(0.5);

    expect(getTimelineProgress(pours, 105, 105)).toBe(1);

    expect(getTimelineProgress(pours, 150, 105)).toBe(1);
  });

  it("落ち切りの時刻が不明または最後の注湯より前なら、その先を推測しない", () => {
    expect(getTimelineProgress(pours, 150, null)).toBeCloseTo(2 / 3);

    expect(getTimelineProgress(pours, 150, 40)).toBeCloseTo(2 / 3);

    expect(getTimelineProgress([], 150, null)).toBe(0);
  });
});
