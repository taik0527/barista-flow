import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCustomer } from "@/usecase/customer/get-customer";
import { getCustomerToken, hashCustomerToken } from "./_lib/customer-identity";

/**
 * 登録済みのお客さんを注文履歴へ案内する。
 */
export default async function OrderPage() {
  const token = await getCustomerToken();

  const customer = token
    ? await getCustomer(prisma, hashCustomerToken(token))
    : null;

  if (customer) {
    redirect("/order/history");
  }

  redirect("/order/new");
}
