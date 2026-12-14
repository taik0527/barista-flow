import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { ModalButton } from "@/app/_components/modal-button";
import { getEquipment } from "@/usecase/equipment/get-equipment";
import { EquipmentForm } from "./_components/equipment-form";

export const metadata: Metadata = { title: "器具" };

export const instant = false;

/**
 * グラインダーとドリッパーの管理画面を表示する。
 */
export default async function EquipmentPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const data = await getEquipment(prisma);

  const groups = [
    {
      kind: "grinder",
      label: "グラインダー",
      items: data.grinders,
      defaultId: data.settings?.grinderId,
    },
    {
      kind: "dripper",
      label: "ドリッパー",
      items: data.drippers,
      defaultId: data.settings?.dripperId,
    },
  ] as const;

  return (
    <main className="px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px] max-[520px]:pb-9">
      <div className="mx-auto grid w-full max-w-[760px] gap-5">
        <div className="flex min-h-[calc(1.5em+20px)] items-center [&_h1]:m-0">
          <h1 className="mt-3 mb-[7px] font-[family-name:var(--font-display)] text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
            器具の管理
          </h1>
        </div>
        {groups.map((group) => (
          <section
            className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-[22px] shadow-[0_5px_25px_#6b4b2e09] max-[520px]:p-[18px]"
            key={group.kind}
          >
            <div className="mb-4 flex items-center justify-between gap-3 [&_h2]:m-0 [&_h2]:min-w-0 [&_h2]:text-[20px]">
              <h2>{group.label}</h2>
              <ModalButton triggerLabel="追加" title={`${group.label}を追加`}>
                <EquipmentForm kind={group.kind} label={group.label} />
              </ModalButton>
            </div>
            {group.items.length === 0 && <p>まだ登録されていません。</p>}
            <ul className="mt-4 grid list-none gap-[10px] p-0">
              {group.items.map((item) => (
                <li
                  className="grid gap-3 rounded-[9px] bg-[#f8f2ea] p-[15px]"
                  key={item.id}
                >
                  <div className="flex items-center justify-between gap-3 [&_span]:text-[12px] [&_span]:text-[#806b5a]">
                    <strong>{item.name}</strong>
                    <span>
                      {item.isActive
                        ? item.id === group.defaultId
                          ? "普段使い"
                          : "使用中"
                        : "使用終了"}
                    </span>
                  </div>
                  <div className="flex justify-end">
                    <ModalButton
                      triggerLabel="編集"
                      title={`${item.name}を編集`}
                    >
                      <EquipmentForm
                        kind={group.kind}
                        label={group.label}
                        equipment={{ ...item, id: item.id.toString() }}
                        isDefault={item.id === group.defaultId}
                      />
                    </ModalButton>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
