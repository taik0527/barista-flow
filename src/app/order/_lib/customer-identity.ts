import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { cookies } from "next/headers";

import { z } from "zod";

export const customerCookieName = "barista_customer";

/**
 * ブラウザに保存する識別情報の形式を検証する。
 */
const customerTokenSchema = z.string().regex(/^[0-9a-f]{64}$/);

/**
 * ブラウザに保存された識別情報を取得する。
 */
export async function getCustomerToken() {
  const store = await cookies();

  const tokenParsed = customerTokenSchema.safeParse(
    store.get(customerCookieName)?.value,
  );

  return tokenParsed.success ? tokenParsed.data : null;
}

/**
 * 新しいブラウザ用の識別情報を作成する。
 */
export function createCustomerToken() {
  return randomBytes(32).toString("hex");
}

/**
 * 識別情報をDB照合用の値に変換する。
 */
export function hashCustomerToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
