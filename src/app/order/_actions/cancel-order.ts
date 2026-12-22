"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { idSchema } from "@/schema/id";
import { cancelCustomerOrder } from "@/usecase/order/cancel-customer-order";
import { getCustomerToken, hashCustomerToken } from "../_lib/customer-identity";

export type CancelOrderResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 本人の受付済み注文を取り消す。
 */
export async function cancelOrder(input: string): Promise<CancelOrderResult> {
  const token = await getCustomerToken();

  const orderIdParsed = idSchema.safeParse(input);

  if (!token || !orderIdParsed.success) {
    return { status: "error", message: "注文を確認できませんでした。" };
  }

  const result = await cancelCustomerOrder(
    prisma,
    hashCustomerToken(token),
    orderIdParsed.data,
  );

  if (result.count !== 1) {
    revalidatePath("/order/history");

    return { status: "error", message: "この注文はキャンセルできません。" };
  }

  revalidatePath("/order/history");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
