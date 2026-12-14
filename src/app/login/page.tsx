import type { Metadata } from "next";

import { LoginForm } from "./_components/login-form";

export const metadata: Metadata = { title: "ログイン" };

/**
 * バリスタ用ログイン画面を表示する。
 */
export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <section className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] shadow-[0_5px_25px_#6b4b2e09] w-full max-w-[420px] px-8 pt-[29px] pb-[22px] max-[520px]:px-[19px] max-[520px]:pt-[23px] max-[520px]:pb-5">
        <h1 className="mt-3 mb-[7px] font-[family-name:var(--font-display)] text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
          ログイン
        </h1>
        <LoginForm />
      </section>
    </main>
  );
}
