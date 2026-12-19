import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import Link from "next/link";
import { primaryLinkClassName } from "@/app/_components/button-styles";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import {
  originOptions,
  processingMethodOptions,
  roastLevels,
  varietyOptions,
} from "@/domain/bean/choices";
import { requireBarista } from "@/lib/auth/require-barista";
import { BeanImage } from "@/app/barista/_components/bean-image";
import { formatRoastDate } from "@/app/barista/_components/format-roast-date";
import { secondaryButtonClassName } from "@/app/_components/button-styles";
import { getBeans } from "@/usecase/bean/get-beans";

export const metadata: Metadata = { title: "豆" };

/**
 * 豆の管理画面を表示する。
 */
export default async function BeansPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const beans = await getBeans(prisma);

  return (
    <main className="px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px] max-[520px]:pb-9">
      <div className="mx-auto grid w-full max-w-[760px] gap-5">
        <div className="flex items-center justify-between gap-3 [&_h1]:m-0">
          <h1 className="mt-3 mb-[7px] font-semibold text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
            豆の管理
          </h1>
          <Link className={primaryLinkClassName} href="/barista/beans/new">
            豆を登録
          </Link>
        </div>
        <section aria-label="豆">
          {beans.length === 0 && <p>豆はまだ登録されていません。</p>}
          <div className="grid gap-3">
            {beans.map((bean) => (
              <article
                className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-[22px] shadow-[0_5px_25px_#6b4b2e09] max-[520px]:p-[18px] min-[521px]:flex min-[521px]:items-start min-[521px]:gap-5"
                key={bean.id}
              >
                <BeanImage
                  path={bean.imagePath}
                  className="h-[120px] w-[160px] max-[520px]:mb-4"
                />
                <div className="flex min-w-0 flex-1 flex-col break-words min-[521px]:min-h-[120px]">
                  <div className="flex items-center justify-between gap-3 [&_h2]:m-0 [&_h2]:text-[17px] [&_span]:text-[12px] [&_span]:text-[#765039]">
                    <h2>{bean.name}</h2>
                    <span>{bean.isSoldOut ? "売り切れ" : "販売中"}</span>
                  </div>
                  <p className="mt-2 text-[12px] text-[#806b5a]">
                    {bean.shopName} ・{" "}
                    {
                      roastLevels.find(
                        (level) => level.value === bean.roastLevel,
                      )?.label
                    }
                    {bean.originCode && (
                      <>
                        {" "}
                        ・{" "}
                        {originOptions.find(
                          (item) => item.value === bean.originCode,
                        )?.label ?? bean.originCode}
                      </>
                    )}
                  </p>
                  {bean.description && <p>{bean.description}</p>}
                  {bean.farmName && (
                    <p className="mt-2 text-[12px] text-[#806b5a]">
                      農園：{bean.farmName}
                    </p>
                  )}
                  {bean.processingMethodCode && (
                    <p className="mt-2 text-[12px] text-[#806b5a]">
                      精製方法：
                      {processingMethodOptions.find(
                        (item) => item.value === bean.processingMethodCode,
                      )?.label ?? bean.processingMethodCode}
                    </p>
                  )}
                  {bean.varietyCodes.length > 0 && (
                    <p className="mt-2 text-[12px] text-[#806b5a]">
                      品種：
                      {bean.varietyCodes
                        .map(
                          (code) =>
                            varietyOptions.find((item) => item.value === code)
                              ?.label ?? code,
                        )
                        .join("、")}
                    </p>
                  )}
                  {bean.roastDate && (
                    <p className="mt-2 text-[12px] text-[#806b5a]">
                      焙煎日：{formatRoastDate(bean.roastDate)}
                    </p>
                  )}
                  <div className="mt-auto flex justify-end pt-4">
                    <Link
                      className={secondaryButtonClassName}
                      aria-label={`${bean.name}を編集`}
                      href={{
                        pathname: "/barista/beans/edit",
                        query: { id: bean.id.toString() },
                      }}
                    >
                      編集
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
