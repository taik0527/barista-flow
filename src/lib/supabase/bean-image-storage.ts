import { createClient } from "@supabase/supabase-js";

/**
 * サーバー専用の権限で豆画像のストレージに接続する。
 */
export function getBeanImageStorage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("豆画像のストレージ設定がありません。");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return supabase.storage.from("bean-images");
}
