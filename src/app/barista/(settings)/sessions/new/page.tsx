import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { prisma } from "@/lib/prisma";
import { getPreviousBrewSessions } from "@/usecase/brew-session/get-previous-brew-sessions";
import { getTodayBrewSessions } from "@/usecase/brew-session/get-today-brew-sessions";
import { CreateSessionsForm } from "../_components/create-sessions-form";
import { formatSessionTime } from "../_components/format-session-time";

export const metadata: Metadata = { title: "抽出予定を追加" };

/**
 * 前回の時刻を初期表示して当日の抽出予定を登録する。
 */
export default async function NewBrewSessionsPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const now = new Date();

  const [today, previous] = await Promise.all([
    getTodayBrewSessions(prisma, now),
    getPreviousBrewSessions(prisma, now),
  ]);

  const initialTimes =
    today.length === 0
      ? previous.map((session) => formatSessionTime(session.scheduledAt))
      : [];

  return <CreateSessionsForm initialTimes={initialTimes} />;
}
