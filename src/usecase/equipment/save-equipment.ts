import type { PrismaClient } from "@/generated/prisma/client";

import { resolveDefaultEquipmentChange } from "@/domain/equipment/default";

export type EquipmentKind = "grinder" | "dripper";

export type SaveEquipmentInput = {
  kind: EquipmentKind;
  name: string;
  isActive: boolean;
  isDefault: boolean;
} & (
  { mode: "create" } | { mode: "update"; id: bigint; previousIsActive: boolean }
);

/**
 * 器具と普段使いの設定を同一トランザクションで保存する。
 */
export async function saveEquipment(
  prisma: PrismaClient,
  input: SaveEquipmentInput,
) {
  const change = resolveDefaultEquipmentChange(
    input.mode,
    input.isActive,
    input.isDefault,
  );

  return prisma.$transaction(async (tx) => {
    const { kind, name, isActive } = input;

    let id: bigint;

    if (input.mode === "update") {
      const where = { id: input.id, isActive: input.previousIsActive };

      const data = { name, isActive };

      const changed =
        kind === "grinder"
          ? await tx.grinder.updateMany({ where, data })
          : await tx.dripper.updateMany({ where, data });

      if (changed.count !== 1) {
        throw new Error("器具の状態が変更されました。");
      }

      id = input.id;
    } else {
      const equipment =
        kind === "grinder"
          ? await tx.grinder.create({
              data: { name, isActive },
              select: { id: true },
            })
          : await tx.dripper.create({
              data: { name, isActive },
              select: { id: true },
            });

      id = equipment.id;
    }

    if (change === "set") {
      const data = kind === "grinder" ? { grinderId: id } : { dripperId: id };

      await tx.equipmentSettings.upsert({
        where: { singleton: true },
        create: data,
        update: data,
        select: { id: true },
      });
    }

    if (change === "clearIfCurrent") {
      const where = kind === "grinder" ? { grinderId: id } : { dripperId: id };

      const data =
        kind === "grinder" ? { grinderId: null } : { dripperId: null };

      await tx.equipmentSettings.updateMany({ where, data });
    }

    return { id };
  });
}
