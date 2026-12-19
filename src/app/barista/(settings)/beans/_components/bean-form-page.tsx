import Link from "next/link";

import { BeanForm, type BeanFormBean } from "./bean-form";

/**
 * 豆の登録・編集フォームを表示する。
 */
export function BeanFormPage({
  bean,
  today,
}: {
  bean?: BeanFormBean;
  today: string;
}) {
  return (
    <main className="px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px] max-[520px]:pb-9">
      <div className="mx-auto grid w-full max-w-[760px] gap-4">
        <Link className="font-bold text-[#603d2a]" href="/barista/beans">
          ← 豆の管理へ戻る
        </Link>
        <section className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-[22px] shadow-[0_5px_25px_#6b4b2e09] max-[520px]:p-[18px]">
          <h1 className="mt-3 mb-[7px] font-semibold text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
            {bean ? "豆を編集" : "豆を登録"}
          </h1>
          <BeanForm key={bean?.id ?? "new"} bean={bean} today={today} />
        </section>
      </div>
    </main>
  );
}
