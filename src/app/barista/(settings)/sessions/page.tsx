import type { Metadata } from "next";

import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { primaryLinkClassName } from "@/app/_components/button-styles";
import { ModalButton } from "@/app/_components/modal-button";
import { requireBarista } from "@/lib/auth/require-barista";
import { prisma } from "@/lib/prisma";
import { getTodayBrewSessions } from "@/usecase/brew-session/get-today-brew-sessions";
import { CancelSessionForm } from "./_components/cancel-session-form";
import { EditSessionForm } from "./_components/edit-session-form";
import { formatSessionTime } from "./_components/format-session-time";

export const metadata: Metadata = { title: "抽出予定" };

/**
 * 当日の抽出予定を表示する。
 */
export default async function BrewSessionsPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const sessions = await getTodayBrewSessions(prisma, new Date());

  return (
    <main className="mx-auto w-full max-w-[760px] px-6 pt-8 pb-16 max-[520px]:px-4">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="m-0 text-[clamp(25px,2.4vw,35px)] font-semibold">
          抽出予定
        </h1>
        <Link className={primaryLinkClassName} href="/barista/sessions/new">
          追加
        </Link>
      </div>
      {sessions.length === 0 ? (
        <p className="text-[#806b5a]">今日の予定はまだありません。</p>
      ) : (
        <ul className="grid list-none gap-3 p-0">
          {sessions.map((session) => {
            const time = formatSessionTime(session.scheduledAt);

            return (
              <li
                key={session.id.toString()}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-semibold">{time}</span>
                  {session.cancelledAt && (
                    <span className="text-sm text-[#806b5a]">中止</span>
                  )}
                </div>
                {!session.cancelledAt && (
                  <div className="flex gap-2">
                    <ModalButton triggerLabel="変更" title="予定を変更">
                      <EditSessionForm id={session.id.toString()} time={time} />
                    </ModalButton>
                    <ModalButton triggerLabel="中止" title="予定を中止">
                      <CancelSessionForm
                        id={session.id.toString()}
                        time={time}
                        pendingCount={session._count.orders}
                      />
                    </ModalButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
