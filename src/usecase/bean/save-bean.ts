import type { PrismaClient } from "@/generated/prisma/client";

import { saveBeanRecord } from "./save-bean-record";

import type { z } from "zod";

import type { beanSchema } from "@/domain/bean/bean";

export type SaveBeanInput<Image> = {
  id: bigint | null;
  bean: z.output<typeof beanSchema>;
  isSoldOut: boolean;
  imageChange:
    { type: "keep" } | { type: "remove" } | { type: "replace"; image: Image };
};

export type SaveBeanOperations<Image> = {
  uploadImage: (image: Image) => Promise<string>;
  removeImage: (path: string) => Promise<void>;
  reportCleanupFailure: (image: "uploaded" | "previous") => void;
};

/**
 * 豆と画像を保存し、不要になった画像を削除する。
 */
export async function saveBean<Image>(
  prisma: PrismaClient,
  input: SaveBeanInput<Image>,
  operations: SaveBeanOperations<Image>,
) {
  let uploadedPath: string | undefined;

  let previousImagePath: string | null;

  try {
    if (input.imageChange.type === "replace") {
      uploadedPath = await operations.uploadImage(input.imageChange.image);
    }

    const imagePath =
      uploadedPath ?? (input.imageChange.type === "remove" ? null : undefined);

    const result = await saveBeanRecord(
      prisma,
      input.id,
      input.bean,
      input.isSoldOut,
      imagePath,
    );

    previousImagePath = result.previousImagePath;
  } catch (error) {
    if (uploadedPath) {
      try {
        await operations.removeImage(uploadedPath);
      } catch {
        operations.reportCleanupFailure("uploaded");
      }
    }

    throw error;
  }

  if (previousImagePath) {
    try {
      await operations.removeImage(previousImagePath);
    } catch {
      operations.reportCleanupFailure("previous");
    }
  }
}
