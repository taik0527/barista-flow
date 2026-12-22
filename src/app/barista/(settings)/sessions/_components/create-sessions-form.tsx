"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/app/_components/button-styles";
import { createSessions } from "../_actions/create-sessions";
import { SessionTimeSelect } from "./session-time-select";

/**
 * 当日の抽出予定をまとめて登録する。
 */
export function CreateSessionsForm({
  initialTimes,
}: {
  initialTimes: string[];
}) {
  const [times, setTimes] = useState(
    initialTimes.length > 0 ? initialTimes : [""],
  );

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  return (
    <main className="mx-auto w-full max-w-[760px] px-6 pt-8 pb-16 max-[520px]:px-4">
      <Link
        href="/barista/sessions"
        className="text-sm text-[#765a48] no-underline"
      >
        ← 抽出予定へ
      </Link>
      <h1 className="mt-5 mb-6 text-[clamp(25px,2.4vw,35px)] font-semibold">
        抽出予定を追加
      </h1>
      <form
        className="rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-6"
        onSubmit={async (event) => {
          event.preventDefault();

          const formData = new FormData(event.currentTarget);

          setError(null);

          setPending(true);

          try {
            const result = await createSessions(formData);

            if (result.status === "error") {
              setError(result.message);

              return;
            }

            router.push("/barista/sessions");

            router.refresh();
          } catch {
            setError("予定を登録できませんでした。");
          } finally {
            setPending(false);
          }
        }}
      >
        <div className="grid gap-3">
          {times.map((time, index) => (
            <div key={index} className="flex items-end gap-3">
              <label className="grid flex-1 gap-2 text-sm font-medium">
                時刻
                <SessionTimeSelect
                  value={time}
                  onChange={(value) => {
                    setTimes((previous) =>
                      previous.map((item, itemIndex) =>
                        itemIndex === index ? value : item,
                      ),
                    );
                  }}
                />
              </label>
              {times.length > 1 && (
                <button
                  type="button"
                  className={secondaryButtonClassName}
                  onClick={() =>
                    setTimes((previous) =>
                      previous.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                >
                  削除
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`${secondaryButtonClassName} mt-4`}
          onClick={() => setTimes((previous) => [...previous, ""])}
          disabled={times.length >= 24}
        >
          時刻を追加
        </button>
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
          {pending ? "保存中…" : "設定する"}
        </button>
      </form>
    </main>
  );
}
