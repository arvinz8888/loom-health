import { compareYMD, isFuture, parseYMD } from "./date.js";
import { type Result, err, ok } from "./result.js";
import type { Medication, SourceRef, Visit } from "./types.js";

export type VisitErrorCode =
  | "MISSING_ORGANIZATION"
  | "INVALID_DATE"
  | "FUTURE_DATE"
  | "MISSING_SOURCE";

export interface VisitError {
  code: VisitErrorCode;
  message: string;
}

export interface VisitDraft {
  subjectId: string;
  occurredAt: string;
  organization: string;
  department?: string;
  reason?: string;
  diagnosis?: string;
  notes?: string;
  sources: readonly SourceRef[];
}

/**
 * 校验一次就诊。**不做任何归一化**：诊断、科室、机构都按原文保留（spec VISIT-03）。
 */
export function validateVisit(draft: VisitDraft, today: Date): Result<VisitDraft, VisitError> {
  if (draft.organization.trim() === "") {
    return err({ code: "MISSING_ORGANIZATION", message: "机构不能为空" });
  }
  if (parseYMD(draft.occurredAt) === null) {
    return err({ code: "INVALID_DATE", message: "日期必须是 YYYY-MM-DD" });
  }
  if (isFuture(draft.occurredAt, today) === true) {
    return err({ code: "FUTURE_DATE", message: "就诊日期不能晚于今天" });
  }
  if (draft.sources.length === 0) {
    return err({ code: "MISSING_SOURCE", message: "必须至少有一个来源" });
  }
  return ok(draft);
}

export interface RemoveVisitInput {
  visits: readonly Visit[];
  medications: readonly Medication[];
  visitId: string;
  /** 墓碑时间，ISO 8601 */
  at: string;
}

export interface RemoveVisitResult {
  visits: Visit[];
  medications: Medication[];
}

/**
 * 删除就诊：标记墓碑，**保留其下的用药**，只解除关联（spec VISIT-04）。
 * 用药是独立的生命攸关信息，不能因为删一条就诊而丢失。
 */
export function removeVisit(input: RemoveVisitInput): RemoveVisitResult {
  const visits = input.visits.map((v) =>
    v.id === input.visitId && v.retractedAt === undefined ? { ...v, retractedAt: input.at } : v,
  );

  const medications = input.medications.map((m) => {
    if (m.visitId !== input.visitId) return m;
    const next = { ...m };
    // 必须真正删除这个键：赋 undefined 会违反 exactOptionalPropertyTypes，
    // 且会让导出的 JSON 多出一条语义不同的字段。
    // biome-ignore lint/performance/noDelete: 见上
    delete next.visitId;
    return next;
  });

  return { visits, medications };
}

/** 按时间倒序的有效就诊（不含墓碑）。 */
export function activeVisits(visits: readonly Visit[]): Visit[] {
  return visits
    .filter((v) => v.retractedAt === undefined)
    .slice()
    .sort((a, b) => {
      const da = parseYMD(a.occurredAt);
      const db = parseYMD(b.occurredAt);
      if (da === null || db === null) return 0;
      return compareYMD(db, da);
    });
}
