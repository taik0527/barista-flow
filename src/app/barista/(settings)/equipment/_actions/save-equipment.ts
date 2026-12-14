"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { InvalidDefaultEquipmentError } from "@/domain/equipment/default";
import { requireBarista } from "@/lib/auth/require-barista";
import { saveEquipment as saveEquipmentUsecase } from "@/usecase/equipment/save-equipment";

/**
 * 器具の保存結果を定義する。
 */
export type SaveEquipmentResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 器具の名前・使用状態・普段使いを検証して保存する。
 */
export async function saveEquipment(
  form: FormData,
): Promise<SaveEquipmentResult> {
  await requireBarista();

  const equipmentParsed = z
    .object({
      kind: z.enum(["grinder", "dripper"]),
      id: z.union([idSchema, z.literal("")]),
      name: z.string().trim().min(1).max(120),
      isDefault: z
        .union([z.literal("true"), z.null()])
        .transform((value) => value === "true"),
      isEnded: z
        .union([z.literal("true"), z.null()])
        .transform((value) => value === "true"),
      previousIsActive: z.enum(["true", "false"]).nullable(),
    })
    .safeParse({
      kind: form.get("kind"),
      id: form.get("id"),
      name: form.get("name"),
      isDefault: form.get("isDefault"),
      isEnded: form.get("isEnded"),
      previousIsActive: form.get("previousIsActive"),
    });

  if (!equipmentParsed.success) {
    return { status: "error", message: "器具の入力内容を確認してください。" };
  }

  const { id, previousIsActive, isEnded, ...fields } = equipmentParsed.data;

  if ((id && previousIsActive === null) || (!id && previousIsActive !== null)) {
    return { status: "error", message: "器具の状態を確認してください。" };
  }

  try {
    if (id) {
      await saveEquipmentUsecase(prisma, {
        ...fields,
        mode: "update",
        id,
        isActive: !isEnded,
        previousIsActive: previousIsActive === "true",
      });
    } else {
      await saveEquipmentUsecase(prisma, {
        ...fields,
        mode: "create",
        isActive: !isEnded,
      });
    }
  } catch (error) {
    if (error instanceof InvalidDefaultEquipmentError) {
      return { status: "error", message: error.message };
    }

    return {
      status: "error",
      message: "保存できませんでした。画面を更新して状態を確認してください。",
    };
  }

  revalidatePath("/barista/equipment");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
