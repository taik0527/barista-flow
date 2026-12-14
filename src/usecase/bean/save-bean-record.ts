import type { z } from "zod";

import { beanSchema } from "@/domain/bean/bean";
import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 豆の情報を登録または更新する。
 */
export async function saveBeanRecord(
  prisma: PrismaClient,
  id: bigint | null,
  input: z.output<typeof beanSchema>,
  isSoldOut: boolean,
  imagePath?: string | null,
) {
  if (id !== null) {
    return prisma.$transaction(async (tx) => {
      const beans = await tx.$queryRaw<{ imagePath: string | null }[]>`
        SELECT image_path AS "imagePath" FROM beans WHERE id = ${id}::bigint FOR UPDATE
      `;

      const current = beans[0];

      if (!current) {
        throw new Error("豆が見つかりません。");
      }

      const bean = await tx.bean.update({
        where: { id },
        data: { ...input, isSoldOut, imagePath },
        select: { id: true },
      });

      return {
        ...bean,
        previousImagePath: imagePath === undefined ? null : current.imagePath,
      };
    });
  }

  const bean = await prisma.bean.create({
    data: { ...input, isSoldOut, imagePath },
    select: { id: true },
  });

  return { ...bean, previousImagePath: null };
}
