import { describe, expect, it } from "vitest";

import {
  formatTime,
  getNextPourPreview,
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

  it("落ち切り目安の時刻になるまで最後の注湯を表示する", () => {
    expect(isDrawdownStage(pours, -1, 100)).toBe(false);

    expect(isDrawdownStage(pours, 90, 100)).toBe(false);

    expect(isDrawdownStage(pours, 99, 100)).toBe(false);

    expect(isDrawdownStage(pours, 100, 100)).toBe(true);

    expect(isDrawdownStage(pours, 150, 100)).toBe(true);
  });

  it("最後の注湯と目安の間隔が短くても目安時刻に切り替える", () => {
    expect(isDrawdownStage(pours, 74, 75)).toBe(false);

    expect(isDrawdownStage(pours, 75, 75)).toBe(true);
  });

  it("無効な目安や注湯がない場合は切り替えない", () => {
    expect(isDrawdownStage(pours, 150, null)).toBe(false);

    expect(isDrawdownStage(pours, 150, 70)).toBe(false);

    expect(isDrawdownStage([], 150, 100)).toBe(false);
  });
});

describe("次の注湯の予告", () => {
  it("注湯間隔の半分から予告し、残り5秒からカウントダウンする", () => {
    expect(getNextPourPreview(pours, 17)).toBeNull();

    expect(getNextPourPreview(pours, 18)).toEqual({
      pour: pours[1],
      cumulative: 150,
      phase: "upcoming",
    });

    expect(getNextPourPreview(pours, 29)?.phase).toBe("upcoming");

    expect(getNextPourPreview(pours, 30)).toEqual({
      pour: pours[1],
      cumulative: 150,
      phase: "countdown",
      remainingSeconds: 5,
    });

    expect(getNextPourPreview(pours, 34)).toMatchObject({
      phase: "countdown",
      remainingSeconds: 1,
    });

    expect(getNextPourPreview(pours, 35)).toBeNull();
  });

  it("最初の注湯の待機中も予告し、開始前や最後の注湯後は予告しない", () => {
    const laterPours = [{ startSeconds: 5, grams: 50, note: "蒸らす" }];

    expect(getNextPourPreview(laterPours, -1)).toBeNull();

    expect(getNextPourPreview(laterPours, 0)).toMatchObject({
      phase: "countdown",
      remainingSeconds: 5,
    });

    expect(getNextPourPreview(laterPours, 5)).toBeNull();

    expect(getNextPourPreview(pours, 80)).toBeNull();
  });

  it("注湯間隔が短い場合も現在の指示を1秒表示する", () => {
    const shortPours = [
      { startSeconds: 0, grams: 50, note: null },
      { startSeconds: 3, grams: 100, note: null },
      { startSeconds: 4, grams: 74, note: null },
    ];

    expect(getNextPourPreview(shortPours, 0)).toBeNull();

    expect(getNextPourPreview(shortPours, 1)).toBeNull();

    expect(getNextPourPreview(shortPours, 2)).toMatchObject({
      phase: "countdown",
      remainingSeconds: 1,
    });

    expect(getNextPourPreview(shortPours, 3)).toBeNull();
  });

  it("注湯間隔が50秒でも半分を過ぎてから表示する", () => {
    const longerPours = [
      { startSeconds: 10, grams: 50, note: null },
      { startSeconds: 60, grams: 100, note: null },
    ];

    expect(getNextPourPreview(longerPours, 34)).toBeNull();

    expect(getNextPourPreview(longerPours, 35)?.phase).toBe("upcoming");

    expect(getNextPourPreview(longerPours, 54)?.phase).toBe("upcoming");

    expect(getNextPourPreview(longerPours, 55)).toMatchObject({
      phase: "countdown",
      remainingSeconds: 5,
    });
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
