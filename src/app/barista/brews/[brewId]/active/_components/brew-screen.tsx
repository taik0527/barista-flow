"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";
import {
  formatTime,
  getNextPourPreview,
  getPourState,
  isDrawdownStage,
} from "@/domain/brew/timeline";

import { finishBrewAction } from "../_actions/finish-brew";
import { finishPouringAction } from "../_actions/finish-pouring";
import { startTimerAction } from "../_actions/start-timer";
import { BrewPreview } from "./brew-preview";
import { BrewTimeline } from "./brew-timeline";
import { useBrewSound } from "./use-brew-sound";
import { useBrewTimer } from "./use-brew-timer";

import type { ActiveBrew } from "./brew-types";

/**
 * 抽出記録に基づくタイマー画面を表示する。
 */
export function BrewScreen({ brew }: { brew: ActiveBrew }) {
  const [startedAt, setStartedAt] = useState<number | null>(
    brew.startedAt?.getTime() ?? null,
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

  const seconds = elapsed ?? 0;

  const state = getPourState(brew.pours, startedAt === null ? -1 : seconds);

  const pouringCompleted = isDrawdownStage(
    brew.pours,
    startedAt === null ? -1 : seconds,
    brew.lastPourTargetSeconds,
    manuallyCompleted,
  );

  const isLastPour = state.current !== null && state.next === null;

  const displayedPour = startedAt === null ? brew.pours[0] : state.current;

  const displayedIndex = startedAt === null ? 0 : state.currentIndex;

  const displayedCumulative =
    startedAt === null ? (displayedPour?.grams ?? 0) : state.cumulative;

  const preview =
    startedAt !== null && !finished && !pouringCompleted
      ? getNextPourPreview(brew.pours, seconds)
      : null;

  const isPourDeemphasized = startedAt === null || preview !== null;

  const instructionSize =
    startedAt === null
      ? "text-[clamp(1.125rem,1.8vw,1.5rem)]"
      : preview
        ? "text-[clamp(1.3rem,2.2vw,2rem)]"
        : "text-[clamp(1.4rem,3vw,2.8rem)]";

  const amountSize =
    startedAt === null
      ? "text-[clamp(2rem,3vw,2.75rem)]"
      : preview
        ? "text-[clamp(2.8rem,5vw,4rem)]"
        : "text-[clamp(3.5rem,8vw,6.5rem)]";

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

      const start = result.startedAt.getTime();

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

      setElapsed(Math.floor((result.completedAt.getTime() - startedAt) / 1000));

      setFinished(true);

      router.push(`/barista/brews/${brew.id}`);
    } catch {
      setError("保存できませんでした。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  };

  if (elapsed === null) {
    return (
      <main
        aria-busy="true"
        className="mx-auto w-full max-w-[1280px] px-6 py-10"
      >
        <p role="status" className="text-sm text-[#806b5a]">
          抽出を復元中…
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1280px] px-6 pb-12 pt-7 max-[767px]:px-5 max-[767px]:pt-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words font-[family-name:var(--font-display)] text-xl text-[#382319] sm:text-2xl">
            {brew.bean}
          </h1>
          <p className="mt-1 break-words text-sm text-[#806b5a]">
            {brew.recipe}
          </p>
        </div>
        {startedAt !== null && (
          <span
            aria-label={`経過時間 ${formatTime(elapsed)}`}
            className="shrink-0 font-[family-name:var(--font-display)] text-2xl text-[#513526] tabular-nums sm:text-3xl"
          >
            {formatTime(elapsed)}
          </span>
        )}
      </div>

      <div className="mt-6 border-t border-[#d7c7b8]" />

      <section
        aria-label="抽出の進行"
        className="flex min-h-[340px] flex-col items-center justify-center py-10 max-[767px]:min-h-[300px] max-[767px]:items-start max-[767px]:py-8"
      >
        <div
          className={`grid w-full max-w-5xl gap-7 ${preview ? "min-[768px]:grid-cols-[minmax(0,1fr)_minmax(13rem,0.45fr)] min-[768px]:items-center min-[768px]:gap-12" : "sm:text-center"}`}
        >
          <div aria-live="polite" aria-atomic="true">
            {finished ? (
              <p className="text-3xl text-[#382319]">抽出完了</p>
            ) : pouringCompleted ? (
              <>
                <p className="font-[family-name:var(--font-display)] text-[clamp(2rem,5vw,4rem)] leading-tight text-[#382319]">
                  落ち切りを待つ
                </p>
                {brew.drawdownTargetSeconds !== null && (
                  <p className="mt-5 text-base text-[#806b5a] tabular-nums">
                    落ち切り {formatTime(brew.drawdownTargetSeconds)}
                  </p>
                )}
              </>
            ) : displayedPour ? (
              <>
                <p
                  className={`text-[#806b5a] ${startedAt === null ? "text-sm" : "text-base sm:text-lg"}`}
                >
                  {displayedIndex + 1}投目
                </p>
                {displayedPour.note && (
                  <p
                    className={`mt-5 max-h-[30vh] overflow-y-auto whitespace-pre-wrap break-words font-[family-name:var(--font-display)] leading-[1.5] ${instructionSize} ${isPourDeemphasized ? "text-[#6f5847]" : "text-[#382319]"}`}
                  >
                    {displayedPour.note}
                  </p>
                )}
                <p
                  className={`mt-5 font-[family-name:var(--font-display)] ${isPourDeemphasized ? "text-[#6f5847]" : "text-[#382319]"}`}
                >
                  <span className={`${amountSize} leading-none tabular-nums`}>
                    {displayedCumulative}
                  </span>
                  <span className={`ml-2 ${instructionSize}`}>g まで注ぐ</span>
                </p>
                {startedAt === null && displayedPour.startSeconds > 0 && (
                  <p className="mt-4 text-sm text-[#806b5a] tabular-nums">
                    注湯開始 {formatTime(displayedPour.startSeconds)}
                  </p>
                )}
              </>
            ) : (
              <p className="text-3xl text-[#382319]">
                {startedAt === null ? "注湯手順がありません" : "注湯まで待つ"}
              </p>
            )}
          </div>
          {preview && <BrewPreview {...preview} />}
        </div>

        {(error || soundError) && (
          <div
            className="mt-5 w-full max-w-4xl text-sm text-[#a5362e]"
            role="alert"
          >
            {error && <p>{error}</p>}
            {soundError && <p>{soundError}</p>}
          </div>
        )}

        {!finished && startedAt === null && (
          <div className="mt-9 w-full max-w-4xl sm:text-center">
            <button
              className={`${primaryButtonClassName} sm:inline-flex sm:w-auto sm:min-w-48`}
              disabled={saving}
              onClick={startTimer}
            >
              {saving ? "開始中…" : "スタート"}
            </button>
          </div>
        )}
        {!finished &&
          startedAt !== null &&
          isLastPour &&
          brew.lastPourTargetSeconds === null &&
          !pouringCompleted && (
            <button
              className={`${primaryButtonClassName} mt-8`}
              disabled={saving}
              onClick={finishPouring}
            >
              {saving ? "保存中…" : "注ぎ終えた"}
            </button>
          )}
        {!finished && startedAt !== null && pouringCompleted && (
          <button
            className={`${primaryButtonClassName} mt-8`}
            disabled={saving}
            onClick={finishBrew}
          >
            {saving ? "保存中…" : "完成"}
          </button>
        )}
      </section>

      <BrewTimeline
        brew={brew}
        elapsed={elapsed}
        started={startedAt !== null}
        currentIndex={state.currentIndex}
        pouringCompleted={pouringCompleted}
      />
    </main>
  );
}
