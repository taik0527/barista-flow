"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";
import { prisma } from "@/lib/prisma";
import { createBrewSessions } from "@/usecase/brew-session/create-brew-sessions";
import { sessionTimeSchema } from "./session-time-schema";
import { getTodaySessionTime } from "./session-time";

/**
 * 抽出予定の複数時刻を検証する。
 */
const sessionTimesSchema = z.array(sessionTimeSchema).min(1).max(24);

export type CreateSessionsResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 当日の複数の抽出予定を登録する。
 */
export async function createSessions(
  form: FormData,
): Promise<CreateSessionsResult> {
  await requireBarista();

  const timesParsed = sessionTimesSchema.safeParse(form.getAll("time"));

  if (!timesParsed.success) {
    return { status: "error", message: "時刻を入力してください。" };
  }

  const now = new Date();

  const times = timesParsed.data.map((time) => getTodaySessionTime(time, now));

  try {
    await createBrewSessions(prisma, times, now);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const known = [
      "当日の異なる時刻を指定してください。",
      "同じ時刻の予定がすでにあります。",
    ].includes(message);

    return {
      status: "error",
      message: known ? message : "予定を登録できませんでした。",
    };
  }

  revalidatePath("/barista/sessions");

  return { status: "success" };
}
