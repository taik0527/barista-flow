"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";
import { useCloseModal } from "@/app/_components/modal-button";
import { cancelSession } from "../_actions/cancel-session";

/**
 * 中止対象の注文数を確認して抽出予定を中止する。
 */
export function CancelSessionForm({
  id,
  time,
  pendingCount,
}: {
  id: string;
  time: string;
  pendingCount: number;
}) {
  const [pending, setPending] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const close = useCloseModal();

  const router = useRouter();

  return (
    <form
      className="mt-5"
      onSubmit={async (event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await cancelSession(form);

          if (result.status === "error") {
            setError(result.message);

            router.refresh();

            return;
          }

          close();

          router.refresh();
        } catch {
          setError("予定を中止できませんでした。");
        } finally {
          setPending(false);
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="pendingCount" value={pendingCount} />
      <p>
        {time}の回を中止します。受付済みの注文{pendingCount}
        件はキャンセルされます。
      </p>
      <p className="text-sm text-[#806b5a]">
        準備中・抽出中の注文はそのまま残ります。
      </p>
      {error && (
        <p role="alert" className="text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        type="submit"
        className={primaryButtonClassName}
        disabled={pending}
      >
        {pending ? "中止中…" : "中止する"}
      </button>
    </form>
  );
}
