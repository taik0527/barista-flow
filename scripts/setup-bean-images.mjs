import "dotenv/config";

import { createClient } from "@supabase/supabase-js";

/**
 * 豆画像用の非公開バケットを用意する。
 */
async function setupBeanImages() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("SupabaseのURLとサービスロールキーを設定してください。");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const existing = await supabase.storage.getBucket("bean-images");

  if (existing.data) {
    if (existing.data.public) {
      throw new Error(
        "bean-imagesバケットが公開設定です。非公開に変更してください。",
      );
    }

    process.stdout.write("豆画像用の非公開バケットは設定済みです。\n");

    return;
  }

  const created = await supabase.storage.createBucket("bean-images", {
    public: false,
    fileSizeLimit: 1048576,
    allowedMimeTypes: ["image/jpeg"],
  });

  if (created.error) {
    throw new Error(
      `豆画像用バケットの作成に失敗しました: ${created.error.message}`,
    );
  }

  process.stdout.write("豆画像用の非公開バケットを作成しました。\n");
}

await setupBeanImages();
