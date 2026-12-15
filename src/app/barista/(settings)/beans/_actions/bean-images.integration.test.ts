import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { afterAll, beforeAll, expect, it } from "vitest";

import { removeBeanImage, uploadBeanImage } from "./bean-images";

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const storageUrl = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid",
);

const isTestDatabase = /^\/barista_flow_test_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

const isLocalStorage =
  ["127.0.0.1", "localhost"].includes(storageUrl.hostname) &&
  storageUrl.port === "54321";

if (process.env.ORDER_DB_TEST !== "1" || !isTestDatabase || !isLocalStorage) {
  throw new Error("分離されたローカルテスト環境で実行してください。");
}

const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!key || !publishableKey) {
  throw new Error("ローカルStorageのテスト用キーがありません。");
}

const admin = createClient(storageUrl.toString(), key, {
  auth: { persistSession: false },
});

const anonymous = createClient(storageUrl.toString(), publishableKey, {
  auth: { persistSession: false },
});

const bucket = `bean-image-test-${randomUUID()}`;

const storage = admin.storage.from(bucket);

beforeAll(async () => {
  const result = await admin.storage.createBucket(bucket, { public: false });

  if (result.error) {
    throw result.error;
  }
});

afterAll(async () => {
  await admin.storage.emptyBucket(bucket);

  await admin.storage.deleteBucket(bucket);
});

it("画像を非公開で保存し、メタデータを除去してから削除できる", async () => {
  const bytes = await sharp({
    create: { width: 16, height: 16, channels: 3, background: "red" },
  })
    .jpeg()
    .withMetadata()
    .toBuffer();

  const file = new File([new Uint8Array(bytes)], "test.jpg", {
    type: "image/jpeg",
  });

  const path = await uploadBeanImage(file, storage);

  const unauthorized = await anonymous.storage.from(bucket).download(path);

  expect(unauthorized.error).not.toBeNull();

  const downloaded = await storage.download(path);

  expect(downloaded.error).toBeNull();

  expect(downloaded.data).not.toBeNull();

  const buffer = Buffer.from(await downloaded.data!.arrayBuffer());

  const metadata = await sharp(buffer).metadata();

  expect(metadata.format).toBe("jpeg");

  expect(metadata.exif).toBeUndefined();

  await removeBeanImage(path, storage);

  const removed = await storage.download(path);

  expect(removed.error).not.toBeNull();
});
