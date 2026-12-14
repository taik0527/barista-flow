"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/**
 * 注湯タイミングの通知音と音声リソースを管理する。
 */
export function useBrewSound() {
  const [soundError, setSoundError] = useState("");

  const audioRef = useRef<AudioContext | null>(null);

  const soundRef = useRef<AudioBuffer | null>(null);

  const soundGeneration = useRef(0);

  const soundPreparing = useRef(false);

  const lastPourRef = useRef(-1);

  useLayoutEffect(
    () => () => {
      soundGeneration.current += 1;

      void audioRef.current?.close();

      audioRef.current = null;

      soundRef.current = null;

      soundPreparing.current = false;
    },
    [],
  );

  const enableSound = useCallback(async (silent = false) => {
    if (soundPreparing.current) {
      void audioRef.current?.resume().catch(() => undefined);

      return;
    }

    if (audioRef.current?.state === "running" && soundRef.current) {
      return;
    }

    const generation = soundGeneration.current;

    soundPreparing.current = true;

    try {
      if (!audioRef.current) {
        audioRef.current = new AudioContext();
      }

      const audio = audioRef.current;

      await audio.resume();

      if (generation !== soundGeneration.current) {
        return;
      }

      setSoundError("");

      if (audio.state !== "running") {
        throw new Error("通知音を有効にできませんでした。");
      }

      if (!soundRef.current) {
        const controller = new AbortController();

        const timeout = window.setTimeout(() => controller.abort(), 3000);

        try {
          const response = await fetch(
            "/sounds/pixabay-notification-bell-376885.mp3",
            { signal: controller.signal },
          );

          if (!response.ok) {
            throw new Error("通知音を読み込めませんでした。");
          }

          const data = await response.arrayBuffer();

          const sound = await audio.decodeAudioData(data);

          if (generation !== soundGeneration.current) {
            return;
          }

          soundRef.current = sound;
        } finally {
          window.clearTimeout(timeout);
        }
      }
    } catch {
      if (generation !== soundGeneration.current) {
        return;
      }

      if (!silent) {
        setSoundError("通知音を再生できませんでした。");
      }
    } finally {
      if (generation === soundGeneration.current) {
        soundPreparing.current = false;
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (active) {
        void enableSound(true);
      }
    });

    const resumeSound = () => {
      void enableSound();
    };

    window.addEventListener("pointerdown", resumeSound);
    window.addEventListener("keydown", resumeSound);

    return () => {
      active = false;

      window.removeEventListener("pointerdown", resumeSound);
      window.removeEventListener("keydown", resumeSound);
    };
  }, [enableSound]);

  const playPourSound = useCallback((index: number) => {
    if (index <= lastPourRef.current) {
      return;
    }

    const audio = audioRef.current;

    const sound = soundRef.current;

    if (audio && audio.state === "running" && sound) {
      const source = audio.createBufferSource();

      source.buffer = sound;

      source.connect(audio.destination);

      source.start();

      lastPourRef.current = index;
    }
  }, []);

  const skipPourSound = useCallback((index: number) => {
    lastPourRef.current = Math.max(lastPourRef.current, index);
  }, []);

  return {
    soundError,
    enableSound,
    playPourSound,
    skipPourSound,
  };
}
