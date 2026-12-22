"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { idSchema } from "@/schema/id";
import { createCustomerOrder } from "@/usecase/order/create-customer-order";
import { getCustomerToken, hashCustomerToken } from "../_lib/customer-identity";
import { customerNicknameSchema } from "./customer-nickname-schema";

export type CreateOrderResult =
  | { status: "success" }
  | { status: "already-ordered" }
  | { status: "error"; message: string };

/**
 * お客さんの入力を検証してホットドリップを注文する。
 */
export async function createOrder(form: FormData): Promise<CreateOrderResult> {
  const token = await getCustomerToken();

  if (!token) {
    return {
      status: "error",
      message: "ブラウザのCookieを有効にしてください。",
    };
  }

  const sessionIdParsed = idSchema.safeParse(form.get("sessionId"));

  const beanIdParsed = idSchema.safeParse(form.get("beanId"));

  const nicknameValue = form.get("nickname");

  const nicknameParsed = customerNicknameSchema.safeParse(nicknameValue);

  if (!sessionIdParsed.success || !beanIdParsed.success) {
    return { status: "error", message: "抽出の回と豆を選択してください。" };
  }

  const tokenHash = hashCustomerToken(token);

  try {
    const result = await createCustomerOrder(prisma, {
      tokenHash,
      nickname: nicknameParsed.success ? nicknameParsed.data : null,
      sessionId: sessionIdParsed.data,
      beanId: beanIdParsed.data,
    });

    if (result.status === "nickname-required") {
      return { status: "error", message: "ニックネームを入力してください。" };
    }

    if (result.status === "session-unavailable") {
      return {
        status: "error",
        message: "この回の注文は受け付けていません。",
      };
    }

    if (result.status === "bean-unavailable") {
      return { status: "error", message: "この豆は注文できません。" };
    }

    if (result.status === "already-ordered") {
      return { status: "already-ordered" };
    }
  } catch {
    return { status: "error", message: "注文を受け付けられませんでした。" };
  }

  revalidatePath("/order/history");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
