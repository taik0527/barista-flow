"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { beanSchema } from "@/domain/bean/bean";
import { isRoastDateValid } from "@/domain/bean/roast-date";
import { requireBarista } from "@/lib/auth/require-barista";
import { saveBean as saveBeanUsecase } from "@/usecase/bean/save-bean";
import { removeBeanImage, uploadBeanImage } from "./bean-images";

/**
 * 豆の保存結果を定義する。
 */
export type SaveBeanResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 豆の情報を検証して保存する。
 */
export async function saveBean(form: FormData): Promise<SaveBeanResult> {
  await requireBarista();

  const beanIdParsed = z
    .union([idSchema, z.literal("")])
    .safeParse(form.get("id"));

  const isSoldOutParsed = z
    .union([z.literal("true"), z.null()])
    .transform((value) => value === "true")
    .safeParse(form.get("isSoldOut"));

  const beanParsed = beanSchema.safeParse({
    name: form.get("name"),
    shopName: form.get("shopName"),
    roastLevel: form.get("roastLevel"),
    roastDate: form.get("roastDate"),
    description: form.get("description"),
    originCode: form.get("origin"),
    varietyCodes: form.getAll("varieties"),
    farmName: form.get("farm"),
    processingMethodCode: form.get("processingMethod"),
  });

  const imageSchema = z
    .union([z.instanceof(File), z.null()])
    .refine(
      (value) =>
        value === null ||
        value.size === 0 ||
        (value.type === "image/jpeg" && value.size <= 700_000),
    );

  const imageParsed = imageSchema.safeParse(form.get("image"));

  const removeImageSchema = z
    .enum(["true", "false"])
    .transform((value) => value === "true");

  const removeImageParsed = removeImageSchema.safeParse(
    form.get("removeImage"),
  );

  if (
    !beanIdParsed.success ||
    !beanParsed.success ||
    !isSoldOutParsed.success ||
    !imageParsed.success ||
    !removeImageParsed.success
  ) {
    return {
      status: "error",
      message: "豆の名前・店舗名・焙煎度などを確認してください。",
    };
  }

  const validRoastDate = isRoastDateValid(
    beanParsed.data.roastDate,
    new Date(),
  );

  if (!validRoastDate) {
    return {
      status: "error",
      message: "焙煎日は今日以前の日付を選んでください。",
    };
  }

  const image =
    imageParsed.data && imageParsed.data.size > 0 ? imageParsed.data : null;

  if (image && removeImageParsed.data) {
    return { status: "error", message: "画像を選び直してください。" };
  }

  try {
    await saveBeanUsecase(
      prisma,
      {
        id: beanIdParsed.data === "" ? null : beanIdParsed.data,
        bean: beanParsed.data,
        isSoldOut: isSoldOutParsed.data,
        imageChange: image
          ? { type: "replace", image }
          : removeImageParsed.data
            ? { type: "remove" }
            : { type: "keep" },
      },
      {
        uploadImage: uploadBeanImage,
        removeImage: removeBeanImage,
        reportCleanupFailure: (kind) => {
          const message =
            kind === "uploaded"
              ? "保存に失敗した豆画像を削除できませんでした。\n"
              : "不要になった豆画像を削除できませんでした。\n";

          process.stderr.write(message);
        },
      },
    );
  } catch {
    return {
      status: "error",
      message: "保存できませんでした。入力内容や画像を確認してください。",
    };
  }

  revalidatePath("/barista/beans");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
