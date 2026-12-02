import { compareYMD, parseYMD } from "./date.js";
import { type Result, err, ok } from "./result.js";
import type { Medication, MedicationStatus, SourceRef } from "./types.js";

export type MedicationErrorCode =
  | "MISSING_NAME"
  | "INVALID_DATE"
  | "BAD_STATUS_DATES"
  | "UNCONFIRMED_NORMALIZATION"
  | "MISSING_SOURCE";

export interface MedicationError {
  code: MedicationErrorCode;
  message: string;
}

export interface MedicationDraft {
  subjectId: string;
  visitId?: string;
  name: string;
  normalizedName?: string;
  normalizedConfirmedAt?: string;
  dose?: string;
  frequency?: string;
  startedAt: string;
  endedAt?: string;
  status: MedicationStatus;
  sources: readonly SourceRef[];
}

/**
 * 校验一条用药记录。
 *
 * - 药名按原文保存（MED-01）
 * - 归一化名必须已被用户确认（MED-02）
 * - 状态与日期必须一致（MED-03）
 * - **不推断剂量**（MED-05）
 */
export function validateMedication(
  draft: MedicationDraft,
): Result<MedicationDraft, MedicationError> {
  if (draft.name.trim() === "") {
    return err({ code: "MISSING_NAME", message: "药名不能为空" });
  }

  const started = parseYMD(draft.startedAt);
  if (started === null) {
    return err({ code: "INVALID_DATE", message: "开始日期必须是 YYYY-MM-DD" });
  }

  if (draft.status === "active" && draft.endedAt !== undefined) {
    return err({ code: "BAD_STATUS_DATES", message: "在用药物不能有结束日期" });
  }

  if (draft.status === "stopped") {
    if (draft.endedAt === undefined) {
      return err({ code: "BAD_STATUS_DATES", message: "已停用的药物必须有结束日期" });
    }
    const ended = parseYMD(draft.endedAt);
    if (ended === null || compareYMD(ended, started) < 0) {
      return err({ code: "BAD_STATUS_DATES", message: "结束日期不能早于开始日期" });
    }
  }

  if (draft.normalizedName !== undefined && draft.normalizedConfirmedAt === undefined) {
    return err({
      code: "UNCONFIRMED_NORMALIZATION",
      message: "归一化名称必须由用户显式确认",
    });
  }

  if (draft.sources.length === 0) {
    return err({ code: "MISSING_SOURCE", message: "必须至少有一个来源" });
  }

  return ok(draft);
}

/** 在用药物：status=active 且未被撤回（MED-04）。 */
export function currentMedications(medications: readonly Medication[]): Medication[] {
  return medications.filter((m) => m.status === "active" && m.retractedAt === undefined);
}

/**
 * 应用归一化名。**必须显式调用**——没有任何自动路径会把候选名写进去（MED-02）。
 */
export function applyNormalizedName<T extends Medication>(
  medication: T,
  normalizedName: string,
  confirmedAt: string,
): T {
  return { ...medication, normalizedName, normalizedConfirmedAt: confirmedAt };
}
