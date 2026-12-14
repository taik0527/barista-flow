"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { primaryButtonBaseClassName } from "@/app/_components/button-styles";

import { saveBrewResultAction } from "../_actions/save-brew-result";

/**
 * メモとおすすめ条件を保存して注文一覧へ戻る。
 */
export function BrewResultForm({
  brewId,
  note,
  hasRecommendation,
  matchesRecommendation,
}: {
  brewId: string;
  note: string | null;
  hasRecommendation: boolean;
  matchesRecommendation: boolean;
}) {
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await saveBrewResultAction(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          router.push("/barista/orders");
        } catch {
          setError("保存できませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="mt-5 grid gap-4"
    >
      <input type="hidden" name="brewId" value={brewId} />
      <label className="grid gap-2 font-semibold">
        メモ
        <textarea
          name="note"
          defaultValue={note ?? ""}
          rows={3}
          maxLength={5000}
          className="w-full rounded-lg border border-[#d8c7b6] bg-white p-3 font-normal text-[#382319] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
        />
      </label>
      {!matchesRecommendation && (
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="recommend"
            value="true"
            className="mt-1"
          />
          {hasRecommendation
            ? "この豆のおすすめレシピを今回の条件に更新する"
            : "この豆のおすすめレシピに登録する"}
        </label>
      )}
      {error && (
        <p role="alert" className="m-0 text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className={`${primaryButtonBaseClassName} w-full px-[25px] py-[17px] hover:enabled:bg-[#79523a] disabled:opacity-50`}
      >
        {pending ? "保存中…" : "保存して注文一覧に戻る"}
      </button>
    </form>
  );
}
