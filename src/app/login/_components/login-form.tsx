"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";

import { login } from "../_actions/login";

/**
 * バリスタ用のログインフォームを表示する。
 */
export function LoginForm() {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await login(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          router.replace("/barista/orders");

          router.refresh();
        } catch {
          setError("ログインできませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="mt-6 grid gap-[18px] [&_label]:grid [&_label]:gap-2 [&_label]:font-semibold [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-[#d8c7b6] [&_input]:bg-white [&_input]:p-3 [&_input]:text-[#382319] [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[#d8c7b6] [&_select]:bg-white [&_select]:p-3 [&_select]:text-[#382319] [&_[role=alert]]:text-[#a4372b]"
    >
      <label>
        メールアドレス
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        パスワード
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className={primaryButtonClassName} disabled={pending}>
        {pending ? "ログイン中…" : "ログイン"}
      </button>
    </form>
  );
}
