"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";
import { useCloseModal } from "@/app/_components/modal-button";
import { updateSession } from "../_actions/update-session";
import { SessionTimeSelect } from "./session-time-select";

/**
 * 抽出予定の時刻を変更する。
 */
export function EditSessionForm({ id, time }: { id: string; time: string }) {
  const [pending, setPending] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [selectedTime, setSelectedTime] = useState(time);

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
          const result = await updateSession(form);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          close();

          router.refresh();
        } catch {
          setError("予定を変更できませんでした。");
        } finally {
          setPending(false);
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label className="grid gap-2 text-sm font-medium">
        時刻
        <SessionTimeSelect value={selectedTime} onChange={setSelectedTime} />
      </label>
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
        {pending ? "変更中…" : "変更"}
      </button>
    </form>
  );
}
