import type { PrismaClient } from "@/generated/prisma/client";

/**
 * ブラウザのお客さんのニックネームを変更する。
 */
export async function updateCustomerNickname(
  prisma: PrismaClient,
  tokenHash: string,
  nickname: string,
) {
  return prisma.customer.updateMany({
    where: { tokenHash },
    data: { nickname },
  });
}
