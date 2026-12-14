"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";

import { logout } from "../_actions/logout";

/**
 * ログアウト処理の結果に応じてログイン画面に移動する。
 */
export function LogoutButton() {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        setError(null);

        setPending(true);

        try {
          const result = await logout();

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          router.replace("/login");

          router.refresh();
        } catch {
          setError("ログアウトできませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
    >
      {error && <p role="alert">{error}</p>}
      <button className={primaryButtonClassName} disabled={pending}>
        {pending ? "ログアウト中…" : "ログアウト"}
      </button>
    </form>
  );
}
