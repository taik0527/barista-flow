"use client";

import { useEffect, useRef, useState } from "react";

import { getRecommendationAction } from "../_actions/get-recommendation";

type RecommendedRecipe = NonNullable<
  Awaited<ReturnType<typeof getRecommendationAction>>
>;

/**
 * 選択中の組み合わせに対応するおすすめ条件を取得する。
 */
export function useRecommendation({
  beanId,
  grinderId,
  dripperId,
  combinationKey,
}: {
  beanId: string;
  grinderId: string;
  dripperId: string;
  combinationKey: string;
}) {
  const [retry, setRetry] = useState(0);

  const lookupKey = `${combinationKey}:${retry}`;

  const [lookup, setLookup] = useState<
    | { key: string; status: "success"; value: RecommendedRecipe | null }
    | { key: string; status: "error" }
    | null
  >(null);

  const lookupQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!beanId || !grinderId || !dripperId) {
      return;
    }

    let active = true;

    const timer = window.setTimeout(() => {
      lookupQueue.current = lookupQueue.current.then(async () => {
        if (!active) {
          return;
        }

        try {
          const value = await getRecommendationAction({
            beanId,
            grinderId,
            dripperId,
          });

          if (active) {
            setLookup({ key: lookupKey, status: "success", value });
          }
        } catch {
          if (active) {
            setLookup({ key: lookupKey, status: "error" });
          }
        }
      });
    }, 150);

    return () => {
      active = false;

      window.clearTimeout(timer);
    };
  }, [beanId, grinderId, dripperId, lookupKey]);

  const canLookup = Boolean(beanId && grinderId && dripperId);

  const currentLookup = lookup?.key === lookupKey ? lookup : null;

  const checking = canLookup && currentLookup === null;

  const lookupError = canLookup && currentLookup?.status === "error";

  const recommendation =
    currentLookup?.status === "success" ? currentLookup.value : null;

  const retryLookup = () => setRetry((value) => value + 1);

  return { checking, lookupError, recommendation, retryLookup };
}
