"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";
import { useCloseModal } from "@/app/_components/modal-button";
import { updateNickname } from "../_actions/update-nickname";

/**
 * ニックネームを変更する。
 */
export function NicknameForm({ nickname }: { nickname: string }) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const close = useCloseModal();

  const router = useRouter();

  return (
    <form
      className="mt-5 grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await updateNickname(form);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          close();

          router.refresh();
        } catch {
          setError("変更できませんでした。");
        } finally {
          setPending(false);
        }
      }}
    >
      <label className="grid gap-2 text-sm">
        ニックネーム
        <input
          name="nickname"
          defaultValue={nickname}
          required
          maxLength={30}
          className="min-h-11 rounded-lg border border-[#d8c7b6] bg-white p-3 text-base"
        />
      </label>
      {error && (
        <p role="alert" className="text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        className={primaryButtonClassName}
        type="submit"
        disabled={pending}
      >
        {pending ? "変更中…" : "変更"}
      </button>
    </form>
  );
}
