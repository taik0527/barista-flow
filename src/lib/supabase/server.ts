import { createServerClient } from "@supabase/ssr";

import { cookies } from "next/headers";

/**
 * サーバー側でセッションを扱うSupabaseクライアントを作成する。
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabaseの接続設定がありません。");
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // サーバーコンポーネントではCookieを書き込めないため、更新はProxyが行う。
        }
      },
    },
  });
}
