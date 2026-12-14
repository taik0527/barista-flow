"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import { loginSchema } from "./login-schema";

/**
 * ログイン処理が返す結果を定義する。
 */
type LoginResult = { status: "success" } | { status: "error"; message: string };

/**
 * バリスタのメールアドレスとパスワードを検証してログインする。
 */
export async function login(form: FormData): Promise<LoginResult> {
  const loginParsed = loginSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });

  if (!loginParsed.success) {
    return {
      status: "error",
      message: "メールアドレスとパスワードを確認してください。",
    };
  }

  const allowedId = process.env.BARISTA_USER_ID;

  if (!allowedId) {
    return { status: "error", message: "ログインの設定が完了していません。" };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword(
    loginParsed.data,
  );

  if (error || !data.user || data.user.id !== allowedId) {
    await supabase.auth.signOut({ scope: "local" });

    return {
      status: "error",
      message: "ログインできませんでした。入力内容を確認してください。",
    };
  }

  return { status: "success" };
}
