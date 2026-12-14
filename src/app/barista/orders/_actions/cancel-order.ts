"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";
import { cancelPendingOrder } from "@/usecase/order/cancel-pending-order";

/**
 * 注文キャンセルの結果を定義する。
 */
export type CancelOrderResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 受付済みの注文をキャンセルし、その日時を記録する。
 */
export async function cancelOrder(form: FormData): Promise<CancelOrderResult> {
  await requireBarista();

  const orderIdParsed = idSchema.safeParse(form.get("orderId"));

  if (!orderIdParsed.success) {
    return { status: "error", message: "注文を確認してください。" };
  }

  try {
    const updated = await cancelPendingOrder(prisma, orderIdParsed.data);

    if (updated.count !== 1) {
      return { status: "error", message: "この注文はキャンセルできません。" };
    }
  } catch {
    return { status: "error", message: "キャンセルできませんでした。" };
  }

  revalidatePath("/barista/orders");

  return { status: "success" };
}
