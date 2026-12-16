"use client";

import { useEffect, useRef, useState } from "react";

import { getPourState, type Pour } from "@/domain/brew/timeline";

/**
 * 開始時刻から経過時間を更新し、注湯時刻を通知する。
 */
export function useBrewTimer(
  startedAt: number | null,
  finished: boolean,
  pours: Pour[],
  playPourSound: (index: number) => void,
  skipPourSound: (index: number) => void,
) {
  const [elapsed, setElapsed] = useState<number | null>(
    startedAt === null ? 0 : null,
  );

  const skipInitialSound = useRef(startedAt !== null);

  useEffect(() => {
    if (finished || startedAt === null) {
      return;
    }

    if (skipInitialSound.current) {
      const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

      const index = getPourState(pours, seconds).currentIndex;

      skipPourSound(index);

      skipInitialSound.current = false;
    }

    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

      setElapsed(seconds);

      const index = getPourState(pours, seconds).currentIndex;

      playPourSound(index);
    }, 200);

    return () => window.clearInterval(timer);
  }, [startedAt, finished, pours, playPourSound, skipPourSound]);

  return { elapsed, setElapsed };
}
