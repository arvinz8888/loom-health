import { describe, expect, it } from "vitest";
import {
  type MedicationDraft,
  applyNormalizedName,
  currentMedications,
  validateMedication,
} from "./medication.js";
import type { Medication } from "./types.js";

const T = "2026-11-01T00:00:00.000Z";

function draft(over: Partial<MedicationDraft> = {}): MedicationDraft {
  return {
    subjectId: "s1",
    name: "阿莫西林干混悬剂",
    startedAt: "2026-11-20",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  };
}

describe("medication validation", () => {
  // MED-01
  it("药名按原文保留", () => {
    const r = validateMedication(draft({ name: "阿莫西林干混悬剂（再林）" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.name).toBe("阿莫西林干混悬剂（再林）");
  });

  // MED-02
  it("归一化名未经确认时拒绝", () => {
    const r = validateMedication(draft({ normalizedName: "阿莫西林" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("UNCONFIRMED_NORMALIZATION");
  });

  it("归一化名经确认后通过", () => {
    const r = validateMedication(
      draft({ normalizedName: "阿莫西林", normalizedConfirmedAt: "2026-11-21T00:00:00.000Z" }),
    );
    expect(r.ok).toBe(true);
  });

  // MED-03
  it("在用药物不能有结束日期", () => {
    const r = validateMedication(draft({ status: "active", endedAt: "2026-11-25" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("BAD_STATUS_DATES");
  });

  it("已停用必须有结束日期", () => {
    const r = validateMedication(draft({ status: "stopped" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("BAD_STATUS_DATES");
  });

  it("结束日期不能早于开始日期", () => {
    const r = validateMedication(draft({ status: "stopped", endedAt: "2026-11-01" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("BAD_STATUS_DATES");
  });

  // MED-05
  it("缺失剂量时保持缺失，不推断", () => {
    const r = validateMedication(draft({ dose: undefined }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.dose).toBeUndefined();
  });
});

describe("medication lifecycle", () => {
  const med = (over: Partial<Medication> = {}): Medication => ({
    id: "m1",
    subjectId: "s1",
    name: "布洛芬",
    startedAt: "2026-11-20",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  });

  // MED-04
  it("在用药物只包含 active 且未撤回", () => {
    const list = [
      med({ id: "a" }),
      med({ id: "b", status: "stopped", endedAt: "2026-11-25" }),
      med({ id: "c", status: "unknown" }),
      med({ id: "d", retractedAt: T }),
    ];
    expect(currentMedications(list).map((m) => m.id)).toEqual(["a"]);
  });

  it("应用归一化名必须显式调用", () => {
    const m = applyNormalizedName(med(), "布洛芬混悬液", "2026-11-21T00:00:00.000Z");
    expect(m.normalizedName).toBe("布洛芬混悬液");
    expect(m.normalizedConfirmedAt).toBe("2026-11-21T00:00:00.000Z");
  });
});
