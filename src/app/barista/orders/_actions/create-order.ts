"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";
import { createPendingOrder } from "@/usecase/order/create-pending-order";

/**
 * 注文受付の結果を定義する。
 */
export type CreateOrderResult =
  | { status: "success"; orderNumber: number }
  | { status: "error"; message: string };

/**
 * 注文可能な豆を確認し、1杯分の注文を受け付ける。
 */
export async function createOrder(form: FormData): Promise<CreateOrderResult> {
  await requireBarista();

  const beanIdParsed = idSchema.safeParse(form.get("beanId"));

  if (!beanIdParsed.success) {
    return { status: "error", message: "豆を選択してください。" };
  }

  let orderNumber: number;

  try {
    const order = await createPendingOrder(prisma, beanIdParsed.data);

    if (!order) {
      return { status: "error", message: "この豆は注文できません。" };
    }

    orderNumber = order.orderNumber;
  } catch {
    return { status: "error", message: "注文を受け付けられませんでした。" };
  }

  revalidatePath("/barista/orders");

  return { status: "success", orderNumber };
}
