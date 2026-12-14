export type DefaultEquipmentChange = "set" | "clearIfCurrent" | "none";

/**
 * 使用終了した器具を普段使いに指定したときのエラーを表す。
 */
export class InvalidDefaultEquipmentError extends Error {
  constructor() {
    super("使用終了した器具は普段使いに設定できません。");

    this.name = "InvalidDefaultEquipmentError";
  }
}

/**
 * 器具の使用状態と操作から普段使いの変更方法を決める。
 */
export function resolveDefaultEquipmentChange(
  mode: "create" | "update",
  isActive: boolean,
  isDefault: boolean,
): DefaultEquipmentChange {
  if (!isActive && isDefault) {
    throw new InvalidDefaultEquipmentError();
  }

  if (isDefault) {
    return "set";
  }

  return mode === "update" ? "clearIfCurrent" : "none";
}
