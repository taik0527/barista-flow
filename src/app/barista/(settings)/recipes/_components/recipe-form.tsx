"use client";

import { useRef, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";

import type { getRecipeFormData } from "@/app/barista/(settings)/recipes/_data/recipe-form-data";
import { saveRecipe } from "../_actions/save-recipe";

type RecipeData = Awaited<ReturnType<typeof getRecipeFormData>>;

/**
 * レシピと各回の注湯手順を入力するフォームを表示する。
 */
export function RecipeForm({
  recipe,
  grinders,
  defaultGrinderId,
}: {
  recipe?: NonNullable<RecipeData["recipe"]>;
  grinders: RecipeData["grinders"];
  defaultGrinderId: string;
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  const [name, setName] = useState(recipe?.name ?? "");

  const [coffee, setCoffee] = useState(recipe?.coffeeGrams.toString() ?? "");

  const [grinder, setGrinder] = useState(
    recipe?.defaultGrinderId ?? defaultGrinderId,
  );

  const [grind, setGrind] = useState(
    recipe?.defaultGrindSetting.toString() ?? "",
  );

  const [temperature, setTemperature] = useState(
    recipe?.defaultWaterTemperature.toString() ?? "",
  );

  const [lastPour, setLastPour] = useState(
    recipe?.lastPourTargetSeconds?.toString() ?? "",
  );

  const [drawdown, setDrawdown] = useState(
    recipe?.drawdownTargetSeconds?.toString() ?? "",
  );

  const [pours, setPours] = useState(
    recipe?.pours.map((pour) => ({
      key: pour.id,
      start: String(pour.startSeconds),
      grams: pour.waterGrams.toString(),
      note: pour.note ?? "",
    })) ?? [{ key: "initial", start: "0", grams: "", note: "" }],
  );

  const nextKey = useRef(0);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await saveRecipe(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          if (!recipe) {
            setName("");

            setCoffee("");

            setGrinder(defaultGrinderId);

            setGrind("");

            setTemperature("");

            setLastPour("");

            setDrawdown("");

            setPours([{ key: "initial", start: "0", grams: "", note: "" }]);

            nextKey.current = 0;
          }

          router.push("/barista/recipes");
        } catch {
          setError("保存できませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="mt-5 grid gap-4 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-[#d8c7b6] [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-[10px] [&_input:not([type=checkbox])]:text-[#382319] [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[#d8c7b6] [&_select]:bg-white [&_select]:p-[10px] [&_select]:text-[#382319] [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-[#d8c7b6] [&_textarea]:bg-white [&_textarea]:p-[10px] [&_textarea]:text-[#382319] [&_label:not(:has(input[type=checkbox]))]:grid [&_label:not(:has(input[type=checkbox]))]:gap-[7px] [&_label:not(:has(input[type=checkbox]))]:font-semibold"
    >
      <input type="hidden" name="id" value={recipe?.id ?? ""} />
      <label>
        レシピ名
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={120}
        />
      </label>
      <label>
        豆の量（1杯分・g）
        <input
          name="coffeeGrams"
          type="number"
          min="0.1"
          max="9999999.9"
          step="0.1"
          value={coffee}
          onChange={(event) => setCoffee(event.target.value)}
          required
        />
      </label>
      <label>
        初期グラインダー
        <select
          name="defaultGrinderId"
          value={grinder}
          onChange={(event) => setGrinder(event.target.value)}
          required
        >
          <option value="">選択してください</option>
          {recipe && !recipe.defaultGrinder.isActive && (
            <option value={recipe.defaultGrinderId}>
              {recipe.defaultGrinder.name}（使用終了）
            </option>
          )}
          {grinders.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      {!recipe && grinders.length === 0 && (
        <p>
          <Link href="/barista/equipment">グラインダーを登録する</Link>
        </p>
      )}
      <label>
        初期挽き目
        <input
          name="defaultGrindSetting"
          type="number"
          min="0"
          max="9999999.9"
          step="0.1"
          value={grind}
          onChange={(event) => setGrind(event.target.value)}
          required
        />
      </label>
      <label>
        初期湯温（℃）
        <input
          name="defaultWaterTemperature"
          type="number"
          min="0.1"
          max="100"
          step="0.1"
          value={temperature}
          onChange={(event) => setTemperature(event.target.value)}
          required
        />
      </label>
      <fieldset className="m-0 grid min-w-0 gap-3 rounded-lg border border-[#e8ded2] p-3 [&_legend]:px-1 [&_legend]:font-semibold">
        <legend>注湯の手順（1杯分）</legend>
        {pours.map((pour, index) => (
          <div
            className="grid gap-3 rounded-lg bg-[#f8f2ea] p-[14px]"
            key={pour.key}
          >
            <div className="flex items-center justify-between gap-3">
              <strong>{index + 1}投目</strong>
              <button
                type="button"
                className="cursor-pointer rounded-lg border border-[#d8c7b6] bg-transparent px-3 py-[10px] text-[#60422f] disabled:cursor-default disabled:opacity-50"
                disabled={pours.length === 1}
                onClick={() =>
                  setPours(pours.filter((item) => item.key !== pour.key))
                }
                aria-label={`${index + 1}投目の注湯を削除`}
              >
                削除
              </button>
            </div>
            <label>
              開始時刻（秒）
              <input
                name="pourStartSeconds"
                type="number"
                min="0"
                max="2147483647"
                step="1"
                value={pour.start}
                onChange={(event) =>
                  setPours(
                    pours.map((item) =>
                      item.key === pour.key
                        ? { ...item, start: event.target.value }
                        : item,
                    ),
                  )
                }
                required
              />
            </label>
            <label>
              注湯量（g）
              <input
                name="pourWaterGrams"
                type="number"
                min="0.1"
                max="9999999.9"
                step="0.1"
                value={pour.grams}
                onChange={(event) =>
                  setPours(
                    pours.map((item) =>
                      item.key === pour.key
                        ? { ...item, grams: event.target.value }
                        : item,
                    ),
                  )
                }
                required
              />
            </label>
            <label>
              注ぎ方メモ
              <textarea
                name="pourNote"
                rows={2}
                maxLength={2000}
                value={pour.note}
                onChange={(event) =>
                  setPours(
                    pours.map((item) =>
                      item.key === pour.key
                        ? { ...item, note: event.target.value }
                        : item,
                    ),
                  )
                }
              />
            </label>
          </div>
        ))}
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-[#d8c7b6] bg-transparent px-3 py-[10px] text-[#60422f] disabled:cursor-default disabled:opacity-50"
          onClick={() => {
            nextKey.current += 1;

            setPours([
              ...pours,
              { key: `new-${nextKey.current}`, start: "", grams: "", note: "" },
            ]);
          }}
        >
          注湯を追加
        </button>
      </fieldset>
      <label>
        最後の注湯を終える目安（秒）
        <input
          name="lastPourTargetSeconds"
          type="number"
          min="0"
          max="2147483647"
          step="1"
          value={lastPour}
          onChange={(event) => setLastPour(event.target.value)}
        />
      </label>
      <label>
        落ち切りの目安（秒）
        <input
          name="drawdownTargetSeconds"
          type="number"
          min="0"
          max="2147483647"
          step="1"
          value={drawdown}
          onChange={(event) => setDrawdown(event.target.value)}
        />
      </label>
      {recipe && (
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            name="isEnded"
            value="true"
            defaultChecked={!recipe.isActive}
          />
          使用終了
        </label>
      )}
      {error && (
        <p role="alert" className="text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        className={primaryButtonClassName}
        disabled={pending || (!recipe && grinders.length === 0)}
      >
        {pending ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
