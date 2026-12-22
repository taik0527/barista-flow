"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { updateCustomerNickname } from "@/usecase/customer/update-customer-nickname";
import { getCustomerToken, hashCustomerToken } from "../_lib/customer-identity";
import { customerNicknameSchema } from "./customer-nickname-schema";

export type UpdateNicknameResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * お客さんのニックネームを変更する。
 */
export async function updateNickname(
  form: FormData,
): Promise<UpdateNicknameResult> {
  const token = await getCustomerToken();

  const nicknameParsed = customerNicknameSchema.safeParse(form.get("nickname"));

  if (!token || !nicknameParsed.success) {
    return { status: "error", message: "ニックネームを入力してください。" };
  }

  const result = await updateCustomerNickname(
    prisma,
    hashCustomerToken(token),
    nicknameParsed.data,
  );

  if (result.count !== 1) {
    return { status: "error", message: "お客さんを確認できませんでした。" };
  }

  revalidatePath("/order/history");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
