"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";

import type { ActiveBrew } from "./brew-types";

import { finishBrewAction } from "../_actions/finish-brew";
import { finishPouringAction } from "../_actions/finish-pouring";
import { startTimerAction } from "../_actions/start-timer";

import {
  formatTime,
  getPourState,
  isDrawdownStage,
} from "@/domain/brew/timeline";
import { BrewDetails } from "./brew-details";
import { useBrewSound } from "./use-brew-sound";
import { useBrewTimer } from "./use-brew-timer";

/**
 * 抽出記録に基づくタイマー画面を表示する。
 */
export function BrewScreen({ brew }: { brew: ActiveBrew }) {
  const [startedAt, setStartedAt] = useState<number | null>(
    brew.startedAt ? Date.parse(brew.startedAt) : null,
  );

  const [finished, setFinished] = useState(false);

  const [manuallyCompleted, setManuallyCompleted] = useState(
    brew.pouringCompleted,
  );

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const router = useRouter();

  const { soundError, enableSound, playPourSound, skipPourSound } =
    useBrewSound();

  const { elapsed, setElapsed } = useBrewTimer(
    startedAt,
    finished,
    brew.pours,
    playPourSound,
    skipPourSound,
  );

  const { pours } = brew;

  const state = getPourState(pours, startedAt === null ? -1 : elapsed);

  const pouringCompleted = isDrawdownStage(
    pours,
    startedAt === null ? -1 : elapsed,
    brew.lastPourTargetSeconds,
    manuallyCompleted,
  );

  const current = state.current;

  const cumulative = state.cumulative;

  const next = state.next;

  const isLastPour = current !== null && next === null;

  const upcoming = startedAt === null ? pours[0] : next;

  /**
   * 最後の注湯を終えたことを保存する。
   */
  const finishPouring = async () => {
    setSaving(true);

    setError("");

    try {
      await finishPouringAction(brew.id);

      setManuallyCompleted(true);
    } catch {
      setError("注湯の状態を保存できませんでした。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  };

  /**
   * 開始時刻を保存してタイマーを動かす。
   */
  const startTimer = async () => {
    setSaving(true);

    setError("");

    void enableSound();

    try {
      const result = await startTimerAction(brew.id);

      const start = Date.parse(result.startedAt);

      setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));

      setStartedAt(start);
    } catch {
      setError("タイマーを開始できませんでした。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  };

  /**
   * サーバーに抽出完成を記録する。
   */
  const finishBrew = async () => {
    if (startedAt === null) {
      return;
    }

    setSaving(true);

    setError("");

    try {
      const result = await finishBrewAction(brew.id);

      setElapsed(
        Math.floor((Date.parse(result.completedAt) - startedAt) / 1000),
      );

      setFinished(true);

      router.push(`/barista/brews/${brew.id}`);
    } catch {
      setError("保存できませんでした。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1320px] px-6 py-8 max-[767px]:px-4 max-[767px]:py-5">
      <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)_minmax(0,1fr)] gap-5 max-[900px]:grid-cols-2 max-[820px]:grid-cols-1">
        <section
          className="order-2 overflow-hidden rounded-2xl border border-[#e8ded2] bg-[#fdfbf7] shadow-[0_6px_28px_#6b4b2e0a] max-[820px]:order-1"
          aria-label="抽出の進行"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#f0e7dc] px-7 py-5 max-[520px]:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#967d69]">
                {brew.recipe}
              </p>
              <h1 className="mt-1 truncate text-lg font-bold text-[#402b20]">
                {brew.bean}
              </h1>
            </div>
            <span className="shrink-0 rounded-full bg-[#f3ece3] px-3 py-1.5 text-xs font-semibold text-[#765944]">
              {startedAt === null ? "準備中" : "抽出中"}
            </span>
          </div>

          <div className="px-7 py-7 max-[520px]:px-5 max-[520px]:py-6">
            <div className="flex items-center justify-between gap-4">
              <div
                className="flex flex-1 gap-1.5"
                aria-label={
                  pouringCompleted
                    ? "落ち切り待ち"
                    : current
                      ? `注湯 ${state.currentIndex + 1} 投目、全 ${pours.length} 投`
                      : `注湯開始前、全 ${pours.length} 投`
                }
              >
                {pours.map((pour, index) => (
                  <span
                    key={pour.startSeconds}
                    className={`h-1.5 flex-1 rounded-full ${index <= state.currentIndex ? "bg-[#9a6b4b]" : "bg-[#eadfd3]"}`}
                  />
                ))}
                <span
                  className={`h-1.5 flex-1 rounded-full ${pouringCompleted ? "bg-[#9a6b4b]" : "bg-[#eadfd3]"}`}
                />
              </div>
              <span className="shrink-0 font-[family-name:Georgia,serif] text-2xl text-[#513526] tabular-nums">
                {formatTime(elapsed)}
              </span>
            </div>

            <div className="flex min-h-[230px] flex-col justify-center py-7 max-[520px]:min-h-[190px] max-[520px]:py-6">
              <div aria-live="polite" aria-atomic="true">
                {finished ? (
                  <p className="text-2xl font-bold text-[#402b20]">抽出完了</p>
                ) : startedAt === null ? (
                  <>
                    <p className="text-xs font-semibold tracking-wide text-[#a17e64]">
                      準備ができたら
                    </p>
                    <p className="mt-3 text-2xl font-bold text-[#402b20]">
                      抽出を始める
                    </p>
                  </>
                ) : pouringCompleted ? (
                  <>
                    <p className="text-xs font-semibold tracking-wide text-[#a17e64]">
                      最後のステップ
                    </p>
                    <p className="mt-3 text-3xl font-bold text-[#402b20]">
                      落ち切りを待つ
                    </p>
                    {brew.drawdownTargetSeconds !== null && (
                      <p className="mt-4 text-sm text-[#806653]">
                        落ち切りの目安{" "}
                        <span className="font-semibold tabular-nums text-[#563a29]">
                          {formatTime(brew.drawdownTargetSeconds)}
                        </span>
                      </p>
                    )}
                  </>
                ) : !current ? (
                  <>
                    <p className="text-xs font-semibold tracking-wide text-[#a17e64]">
                      次のステップ
                    </p>
                    <p className="mt-3 text-3xl font-bold text-[#402b20]">
                      注湯まで待つ
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold tracking-wide text-[#a17e64]">
                      {`${state.currentIndex + 1}投目 / 全${pours.length}投`}
                    </p>
                    <p className="mt-2 text-[#402b20]">
                      <span className="font-[family-name:Georgia,serif] text-[clamp(64px,7vw,92px)] leading-none tabular-nums">
                        {current.grams}
                      </span>
                      <span className="ml-2 text-xl font-bold">g 注ぐ</span>
                    </p>
                    {current.note && (
                      <p className="mt-4 text-sm leading-relaxed text-[#765d4b]">
                        {current.note}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            {startedAt !== null && current && !pouringCompleted && (
              <div className="flex items-center justify-between border-t border-[#f0e7dc] py-3 text-sm text-[#8a705c]">
                <span>ここまでの注湯量（予定）</span>
                <span className="font-semibold text-[#563a29] tabular-nums">
                  {cumulative} g
                </span>
              </div>
            )}

            {!pouringCompleted && upcoming && (
              <div className="flex items-center justify-between gap-4 rounded-xl bg-[#f5eee5] px-4 py-3.5 text-sm text-[#765944]">
                <span>
                  {startedAt === null
                    ? "最初の注湯"
                    : current
                      ? "次の注湯まで"
                      : "最初の注湯まで"}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-[#563a29]">
                  {startedAt !== null &&
                    `${formatTime(Math.max(0, upcoming.startSeconds - elapsed))} · `}
                  {upcoming.grams} g
                </span>
              </div>
            )}

            {error && (
              <p className="mt-3 text-sm text-[#a5362e]" role="alert">
                {error}
              </p>
            )}
            {soundError && (
              <p className="mt-3 text-sm text-[#a5362e]" role="alert">
                {soundError}
              </p>
            )}
            {!finished && startedAt === null && (
              <button
                className={primaryButtonClassName}
                disabled={saving}
                onClick={startTimer}
              >
                {saving ? "開始中…" : "スタート"}
              </button>
            )}
            {!finished &&
              startedAt !== null &&
              isLastPour &&
              brew.lastPourTargetSeconds === null &&
              !pouringCompleted && (
                <button
                  className={primaryButtonClassName}
                  disabled={saving}
                  onClick={finishPouring}
                >
                  {saving ? "保存中…" : "注ぎ終えた"}
                </button>
              )}
            {!finished && startedAt !== null && pouringCompleted && (
              <button
                className={primaryButtonClassName}
                disabled={saving}
                onClick={finishBrew}
              >
                {saving ? "保存中…" : "完成"}
              </button>
            )}
          </div>
        </section>

        <BrewDetails
          brew={brew}
          currentIndex={state.currentIndex}
          finished={finished}
          pouringCompleted={pouringCompleted}
        />
      </div>
    </main>
  );
}
