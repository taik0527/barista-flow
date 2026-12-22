import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

export type CreateCustomerOrderInput = {
  tokenHash: string;
  nickname: string | null;
  sessionId: bigint;
  beanId: bigint;
};

export type CreateCustomerOrderResult =
  | { status: "success"; orderNumber: number }
  | { status: "session-unavailable" }
  | { status: "bean-unavailable" }
  | { status: "nickname-required" }
  | { status: "already-ordered" };

/**
 * お客さんの回・豆・未完了注文を確認し、ホットドリップを受け付ける。
 */
export async function createCustomerOrder(
  prisma: PrismaClient,
  input: CreateCustomerOrderInput,
  currentTime?: Date,
): Promise<CreateCustomerOrderResult> {
  return prisma.$transaction(async (tx) => {
    const sessions = await tx.$queryRaw<
      { id: bigint; scheduledAt: Date; cancelledAt: Date | null }[]
    >`
      SELECT id, scheduled_at AS "scheduledAt", cancelled_at AS "cancelledAt"
      FROM brew_sessions WHERE id = ${input.sessionId}::bigint FOR UPDATE
    `;

    const session = sessions[0];

    const now = currentTime ?? new Date();

    const { start, end } = getJapanDayRange(now);

    if (
      !session ||
      session.cancelledAt ||
      session.scheduledAt <= now ||
      session.scheduledAt < start ||
      session.scheduledAt >= end
    ) {
      return { status: "session-unavailable" };
    }

    const menus = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM menus WHERE type = 'DRIP' AND is_sold_out = false FOR UPDATE
    `;

    const menu = menus[0];

    if (!menu) {
      return { status: "bean-unavailable" };
    }

    const beans = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT b.id FROM beans b
      JOIN menu_beans mb ON mb.bean_id = b.id
      WHERE b.id = ${input.beanId}::bigint AND mb.menu_id = ${menu.id}::bigint
        AND b.is_sold_out = false
      FOR UPDATE OF b, mb
    `;

    if (beans.length !== 1) {
      return { status: "bean-unavailable" };
    }

    const existing = await tx.customer.findUnique({
      where: { tokenHash: input.tokenHash },
      select: { id: true },
    });

    if (!existing && !input.nickname) {
      return { status: "nickname-required" };
    }

    if (!existing) {
      await tx.$executeRaw`
        INSERT INTO customers (nickname, token_hash, updated_at)
        VALUES (${input.nickname}, ${input.tokenHash}, ${now})
        ON CONFLICT (token_hash) DO NOTHING
      `;
    }

    const customers = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM customers WHERE token_hash = ${input.tokenHash} FOR UPDATE
    `;

    const customer = customers[0];

    await tx.order.updateMany({
      where: {
        customerId: customer.id,
        status: "PENDING",
        brewSession: { scheduledAt: { lt: start } },
      },
      data: { status: "CANCELLED", cancelReason: "EXPIRED", cancelledAt: now },
    });

    const active = await tx.order.findFirst({
      where: {
        customerId: customer.id,
        status: { in: ["PENDING", "PREPARING", "BREWING"] },
      },
      select: { id: true },
    });

    if (active) {
      return { status: "already-ordered" };
    }

    const order = await tx.order.create({
      data: {
        beanId: input.beanId,
        brewSessionId: session.id,
        customerId: customer.id,
        menuId: menu.id,
        type: "DRIP",
        temperature: "HOT",
      },
      select: { orderNumber: true },
    });

    return { status: "success", orderNumber: order.orderNumber };
  });
}
