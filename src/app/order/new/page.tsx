import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { originOptions, roastLevels } from "@/domain/bean/choices";
import { prisma } from "@/lib/prisma";
import { getCustomer } from "@/usecase/customer/get-customer";
import { expireCustomerOrders } from "@/usecase/order/expire-customer-orders";
import { getCustomerOrderOptions } from "@/usecase/order/get-customer-order-options";
import { getCustomerToken, hashCustomerToken } from "../_lib/customer-identity";
import { CustomerOrderForm } from "./_components/customer-order-form";

export const metadata: Metadata = { title: "コーヒーを注文" };

/**
 * 注文可能な抽出の回と豆を表示する。
 */
export default async function NewOrderPage() {
  await io();

  const now = new Date();

  await expireCustomerOrders(prisma, now);

  const token = await getCustomerToken();

  const customer = token
    ? await getCustomer(prisma, hashCustomerToken(token))
    : null;

  const active = Boolean(customer?.orders.length);

  if (active) {
    redirect("/order/history");
  }

  const options = await getCustomerOrderOptions(prisma, now);

  const timeFormat = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tokyo",
  });

  return (
    <CustomerOrderForm
      nickname={customer?.nickname ?? null}
      sessions={options.sessions.map((session) => ({
        id: session.id.toString(),
        time: timeFormat.format(session.scheduledAt),
      }))}
      beans={options.beans.map(({ bean }) => ({
        id: bean.id.toString(),
        name: bean.name,
        shopName: bean.shopName,
        description: bean.description,
        hasImage: Boolean(bean.imagePath),
        origin:
          originOptions.find((option) => option.value === bean.originCode)
            ?.label ?? bean.originCode,
        roast:
          roastLevels.find((level) => level.value === bean.roastLevel)?.label ??
          bean.roastLevel,
      }))}
    />
  );
}
