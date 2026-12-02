import { describe, expect, it } from "vitest";
import type { Medication, Visit } from "./types.js";
import { type VisitDraft, activeVisits, removeVisit, validateVisit } from "./visit.js";

const TODAY = new Date(2026, 11, 2);
const T = "2026-11-01T00:00:00.000Z";

function draft(over: Partial<VisitDraft> = {}): VisitDraft {
  return {
    subjectId: "s1",
    occurredAt: "2026-11-20",
    organization: "市儿童医院",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  };
}

describe("visit validation", () => {
  // VISIT-01
  it("机构为空时拒绝", () => {
    const r = validateVisit(draft({ organization: "  " }), TODAY);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("MISSING_ORGANIZATION");
  });

  // VISIT-02
  it("日期晚于今天时拒绝", () => {
    const r = validateVisit(draft({ occurredAt: "2026-12-03" }), TODAY);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("FUTURE_DATE");
  });

  it("日期格式非法时拒绝", () => {
    const r = validateVisit(draft({ occurredAt: "2026/11/20" }), TODAY);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("INVALID_DATE");
  });

  it("必须有来源", () => {
    const r = validateVisit(draft({ sources: [] }), TODAY);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe("MISSING_SOURCE");
  });

  // VISIT-03
  it("诊断按原文保留，不做归一化", () => {
    const diagnosis = "急性上呼吸道感染（病毒性）";
    const r = validateVisit(draft({ diagnosis }), TODAY);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.diagnosis).toBe(diagnosis);
  });
});

describe("visit lifecycle", () => {
  const visit = (over: Partial<Visit> = {}): Visit => ({
    id: "v1",
    subjectId: "s1",
    occurredAt: "2026-11-20",
    organization: "市儿童医院",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: ["e1", "e2"] }],
    ...over,
  });

  const med = (over: Partial<Medication> = {}): Medication => ({
    id: "m1",
    subjectId: "s1",
    visitId: "v1",
    name: "阿莫西林",
    startedAt: "2026-11-20",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  });

  // VISIT-04
  it("删除就诊：标记墓碑，保留用药并解除关联", () => {
    const r = removeVisit({
      visits: [visit()],
      medications: [med()],
      visitId: "v1",
      at: "2026-12-02T00:00:00.000Z",
    });
    expect(r.visits[0]?.retractedAt).toBe("2026-12-02T00:00:00.000Z");
    expect(r.medications).toHaveLength(1);
    expect(r.medications[0]?.visitId).toBeUndefined();
    expect(r.medications[0]?.name).toBe("阿莫西林");
  });

  it("墓碑就诊不出现在有效列表里", () => {
    const list = [
      visit({ id: "v1", occurredAt: "2026-11-01" }),
      visit({ id: "v2", occurredAt: "2026-11-20", retractedAt: T }),
    ];
    expect(activeVisits(list).map((v) => v.id)).toEqual(["v1"]);
  });

  // VISIT-05
  it("证据 id 完整保留", () => {
    const v = visit();
    expect(v.sources[0]?.evidenceIds).toEqual(["e1", "e2"]);
  });
});
