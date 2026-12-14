import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * トークンを検証し、許可されたバリスタ本人であることを確認する。
 */
export async function requireBarista() {
  const allowedId = process.env.BARISTA_USER_ID;

  if (!allowedId) {
    throw new Error("バリスタの認証設定がありません。");
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub || data.claims.sub !== allowedId) {
    throw new Error("バリスタの認証が必要です。");
  }

  return { userId: data.claims.sub };
}
