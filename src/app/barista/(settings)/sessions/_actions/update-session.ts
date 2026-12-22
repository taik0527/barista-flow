"use server";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";
import { prisma } from "@/lib/prisma";
import { idSchema } from "@/schema/id";
import { updateBrewSession } from "@/usecase/brew-session/update-brew-session";
import { sessionTimeSchema } from "./session-time-schema";
import { getTodaySessionTime } from "./session-time";

export type UpdateSessionResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 当日の抽出予定の時刻を変更する。
 */
export async function updateSession(
  form: FormData,
): Promise<UpdateSessionResult> {
  await requireBarista();

  const idParsed = idSchema.safeParse(form.get("id"));

  const timeParsed = sessionTimeSchema.safeParse(form.get("time"));

  if (!idParsed.success || !timeParsed.success) {
    return { status: "error", message: "時刻を確認してください。" };
  }

  const now = new Date();

  const scheduledAt = getTodaySessionTime(timeParsed.data, now);

  try {
    await updateBrewSession(prisma, idParsed.data, scheduledAt, now);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const known = [
      "当日の時刻を指定してください。",
      "変更できる予定が見つかりません。",
      "同じ時刻の予定がすでにあります。",
    ].includes(message);

    return {
      status: "error",
      message: known ? message : "予定を変更できませんでした。",
    };
  }

  revalidatePath("/barista/sessions");

  return { status: "success" };
}
