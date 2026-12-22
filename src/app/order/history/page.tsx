import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCustomerOrder } from "@/usecase/customer/get-customer-order";
import { expireCustomerOrders } from "@/usecase/order/expire-customer-orders";
import { getCustomerToken, hashCustomerToken } from "../_lib/customer-identity";
import { CustomerOrderHistory } from "./_components/customer-order-history";

export const metadata: Metadata = { title: "注文履歴" };

/**
 * このブラウザから注文した履歴を表示する。
 */
export default async function CustomerOrderHistoryPage() {
  await io();

  await expireCustomerOrders(prisma, new Date());

  const token = await getCustomerToken();

  const customer = token
    ? await getCustomerOrder(prisma, hashCustomerToken(token))
    : null;

  if (!customer) {
    redirect("/order/new");
  }

  const dateFormat = new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tokyo",
  });

  const timeFormat = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Tokyo",
  });

  return (
    <CustomerOrderHistory
      nickname={customer.nickname}
      orders={customer.orders.map((order) => ({
        id: order.id.toString(),
        orderNumber: order.orderNumber,
        status: order.status,
        cancelReason: order.cancelReason,
        beanName: order.bean.name,
        createdAt: dateFormat.format(order.createdAt),
        sessionTime: order.brewSession
          ? timeFormat.format(order.brewSession.scheduledAt)
          : null,
      }))}
    />
  );
}
