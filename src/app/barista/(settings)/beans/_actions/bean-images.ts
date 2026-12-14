import "server-only";

import { randomUUID } from "node:crypto";
import sharp from "sharp";

import { getBeanImageStorage } from "@/lib/supabase/bean-image-storage";

/**
 * JPEG画像を検証・再生成して非公開ストレージに保存する。
 */
export async function uploadBeanImage(
  file: File,
  storage = getBeanImageStorage(),
) {
  const input = Buffer.from(await file.arrayBuffer());

  const image = sharp(input, { limitInputPixels: 25_000_000, failOn: "error" });

  const metadata = await image.metadata();

  if (metadata.format !== "jpeg" || !metadata.width || !metadata.height) {
    throw new Error("画像の形式を確認してください。");
  }

  const data = await image
    .rotate()
    .resize({
      width: 1280,
      height: 1280,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 75 })
    .toBuffer();

  const path = `${randomUUID()}.jpg`;

  const result = await storage.upload(path, data, {
    contentType: "image/jpeg",
    upsert: false,
  });

  if (result.error) {
    throw new Error("画像を保存できませんでした。");
  }

  return path;
}

/**
 * 不要になった豆画像を非公開ストレージから削除する。
 */
export async function removeBeanImage(
  path: string,
  storage = getBeanImageStorage(),
) {
  const result = await storage.remove([path]);

  if (result.error) {
    throw new Error("画像を削除できませんでした。");
  }
}
