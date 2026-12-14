"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * ログアウト処理が返す結果を定義する。
 */
type LogoutResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 現在のブラウザのセッションを終了する。
 */
export async function logout(): Promise<LogoutResult> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    return { status: "error", message: "ログアウトできませんでした。" };
  }

  return { status: "success" };
}
