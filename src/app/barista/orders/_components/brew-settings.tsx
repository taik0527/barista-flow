"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonBaseClassName } from "@/app/_components/button-styles";
import { startBrew } from "../_actions/start-brew";
import { calculateBrewAmounts } from "@/domain/brew/amounts";
import { servingsSchema } from "@/domain/brew/scale";
import {
  getRecommendationForRecipe,
  resolveBrewConditions,
  resolveRecipeId,
} from "@/domain/recommendation/conditions";
import type { getBrewOptions } from "@/app/barista/orders/_data/brew-options";
import { useRecommendation } from "./use-recommendation";
import { BrewAmounts } from "./brew-amounts";

/**
 * 選択した注文の抽出条件を入力する。
 */
export function BrewSettings({
  selected,
  beanRevision,
  options,
  activeBrewId,
}: {
  selected: {
    id: string;
    beanId: string;
    orderNumber: number;
    beanName: string;
  }[];
  beanRevision: number;
  options: Awaited<ReturnType<typeof getBrewOptions>>;
  activeBrewId?: string;
}) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const servings = Math.max(1, selected.length);

  const [recipeSelection, setRecipeSelection] = useState<{
    key: string;
    value: string;
  } | null>(null);

  const [recipeRevision, setRecipeRevision] = useState(0);

  const [grinder, setGrinder] = useState(options.defaultGrinderId);

  const [dripper, setDripper] = useState(options.defaultDripperId);

  const [conditionsRevision, setConditionsRevision] = useState(0);

  const beanId = selected[0]?.beanId ?? "";

  const recommendationKey = [
    beanId,
    grinder,
    dripper,
    beanRevision,
    conditionsRevision,
  ].join(":");

  const { checking, lookupError, recommendation, retryLookup } =
    useRecommendation({
      beanId,
      grinderId: grinder,
      dripperId: dripper,
      combinationKey: recommendationKey,
    });

  const domainRecommendation = recommendation
    ? { ...recommendation, recipeId: BigInt(recommendation.recipeId) }
    : null;

  const manualSelection =
    recipeSelection?.key === recommendationKey
      ? recipeSelection.value
        ? BigInt(recipeSelection.value)
        : null
      : undefined;

  const fallbackSelection =
    recipeSelection?.value ?? options.recipes[0]?.id ?? "";

  const selectedRecipeId = resolveRecipeId(
    domainRecommendation,
    manualSelection,
    fallbackSelection ? BigInt(fallbackSelection) : null,
    options.recipes.map((item) => ({ id: BigInt(item.id) })),
  );

  const recipeId = selectedRecipeId?.toString() ?? "";

  const recipe = options.recipes.find((item) => item.id === recipeId);

  const servingsParsed = servingsSchema.safeParse(servings);

  const amounts =
    selected.length > 0 && recipe && servingsParsed.success
      ? calculateBrewAmounts(
          recipe.coffeeGrams,
          recipe.pours,
          servingsParsed.data,
        )
      : null;

  const combinationKey = [recommendationKey, recipeId, recipeRevision].join(
    ":",
  );

  const [grindOverride, setGrindOverride] = useState<{
    key: string;
    value: string;
  } | null>(null);

  const [temperatureOverride, setTemperatureOverride] = useState<{
    key: string;
    value: string;
  } | null>(null);

  const applicableRecommendation = getRecommendationForRecipe(
    domainRecommendation,
    selectedRecipeId,
  );

  const defaults = resolveBrewConditions(
    applicableRecommendation,
    recipe ? { ...recipe, grinderId: BigInt(recipe.grinderId) } : undefined,
    grinder ? BigInt(grinder) : null,
  );

  const grind =
    grindOverride?.key === combinationKey
      ? grindOverride.value
      : (defaults.grind?.toString() ?? "");

  const temperature =
    temperatureOverride?.key === combinationKey
      ? temperatureOverride.value
      : (defaults.temperature?.toString() ?? "");

  return (
    <aside
      className="sticky top-20 min-w-0 max-h-[calc(100dvh-96px)] overflow-y-auto border-l border-[#dfd2c5] pl-10 max-[767px]:static max-[767px]:max-h-none max-[767px]:overflow-visible max-[767px]:border-l-0 max-[767px]:pl-0"
      aria-labelledby="brew-settings-title"
    >
      <div className="flex min-h-16 items-center border-b border-[#bba99a] pb-4">
        <h2
          id="brew-settings-title"
          className="m-0 font-[family-name:var(--font-display)] text-[clamp(1.5rem,2.2vw,2rem)] leading-normal text-[#382319]"
        >
          抽出条件
        </h2>
      </div>
      <form
        onSubmit={async (event) => {
          event.preventDefault();

          const formData = new FormData(event.currentTarget);

          setError(null);

          setPending(true);

          try {
            const result = await startBrew(formData);

            if (result.status === "error") {
              setError(result.message);

              return;
            }

            router.push(`/barista/brews/${result.brewId}/active`);
          } catch {
            setError("抽出を開始できませんでした。もう一度お試しください。");
          } finally {
            setPending(false);
          }
        }}
        className="mt-5 grid gap-y-3 [&_label]:grid [&_label]:min-w-0 [&_label]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] [&_label]:items-center [&_label]:gap-3 [&_label]:text-sm [&_label]:font-medium [&_input:not([type=hidden])]:min-h-11 [&_input:not([type=hidden])]:w-full [&_input:not([type=hidden])]:min-w-0 [&_input:not([type=hidden])]:rounded-md [&_input:not([type=hidden])]:border [&_input:not([type=hidden])]:border-[#cbb9aa] [&_input:not([type=hidden])]:bg-transparent [&_input:not([type=hidden])]:px-3 [&_input:not([type=hidden])]:py-2 [&_input:not([type=hidden])]:text-base [&_input:not([type=hidden])]:font-normal [&_input:not([type=hidden])]:text-[#382319] [&_select]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-md [&_select]:border [&_select]:border-[#cbb9aa] [&_select]:bg-transparent [&_select]:px-3 [&_select]:py-2 [&_select]:text-base [&_select]:font-normal [&_select]:text-[#382319]"
      >
        {selected.map((order) => (
          <input key={order.id} type="hidden" name="orders" value={order.id} />
        ))}
        <label>
          グラインダー
          <select
            name="grinder"
            value={grinder}
            required
            onChange={(event) => {
              setGrinder(event.target.value);

              setConditionsRevision((value) => value + 1);
            }}
          >
            <option value="">選択してください</option>
            {options.grinders.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          ドリッパー
          <select
            name="dripper"
            value={dripper}
            onChange={(event) => {
              setDripper(event.target.value);

              setConditionsRevision((value) => value + 1);
            }}
            required
          >
            <option value="">選択してください</option>
            {options.drippers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="flex justify-between gap-2 [&_span]:text-[12px] [&_span]:text-[#765039]">
            レシピ
            {checking ? (
              <span aria-hidden="true">確認中…</span>
            ) : applicableRecommendation ? (
              <span>おすすめ</span>
            ) : null}
          </span>
          <select
            name="recipe"
            value={recipeId}
            required
            onChange={(event) => {
              setRecipeSelection({
                key: recommendationKey,
                value: event.target.value,
              });

              setRecipeRevision((value) => value + 1);
            }}
          >
            <option value="">選択してください</option>
            {options.recipes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="flex justify-between gap-2 [&_span]:text-[12px] [&_span]:text-[#765039]">
            挽き目
            {checking ? (
              <span role="status">確認中…</span>
            ) : applicableRecommendation &&
              grindOverride?.key !== combinationKey ? (
              <span>おすすめ</span>
            ) : null}
          </span>
          <input
            type="number"
            name="grind"
            min="0"
            step="0.1"
            value={grind}
            onChange={(event) =>
              setGrindOverride({
                key: combinationKey,
                value: event.target.value,
              })
            }
            required
          />
        </label>
        <label>
          <span className="flex justify-between gap-2 [&_span]:text-[12px] [&_span]:text-[#765039]">
            湯温（℃）
            {checking ? (
              <span aria-hidden="true">確認中…</span>
            ) : applicableRecommendation &&
              temperatureOverride?.key !== combinationKey ? (
              <span>おすすめ</span>
            ) : null}
          </span>
          <input
            type="number"
            name="temperature"
            min="0.1"
            max="100"
            step="0.1"
            value={temperature}
            onChange={(event) =>
              setTemperatureOverride({
                key: combinationKey,
                value: event.target.value,
              })
            }
            required
          />
        </label>
        <div className="mt-2">
          <BrewAmounts
            amounts={amounts}
            hasRecipe={Boolean(recipe)}
            servings={selected.length}
          />
        </div>
        {lookupError && (
          <div className="m-0 text-[#a4372b]" role="alert">
            <p>おすすめ条件を読み込めませんでした。</p>
            <button type="button" onClick={retryLookup}>
              再読み込み
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="m-0 text-[#a4372b]">
            {error}
          </p>
        )}
        <button
          type="submit"
          className={`${primaryButtonBaseClassName} mt-2 w-full px-5 py-[17px] hover:enabled:bg-[#79523a] disabled:cursor-default disabled:opacity-50`}
          disabled={
            pending ||
            selected.length === 0 ||
            !servingsParsed.success ||
            Boolean(activeBrewId) ||
            checking ||
            lookupError
          }
        >
          {pending ? "開始中…" : "抽出する"}
        </button>
      </form>
    </aside>
  );
}
