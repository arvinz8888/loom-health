import { describe, expect, it } from "vitest";
import { type ExportInput, buildExportBundle, toExportJSON, toExportMarkdown } from "./export.js";
import type { Allergy, Condition, Evidence, Medication, Subject, Visit } from "./types.js";

const T = "2026-11-01T00:00:00.000Z";
const EXPORTED_AT = "2026-12-02T00:00:00.000Z";

const subject: Subject = {
  id: "s1",
  name: "王小满",
  birthDate: "2020-01-15",
  emergencyContacts: [{ id: "p1", name: "王女士", relation: "母亲", phone: "13812345678" }],
  createdAt: T,
  updatedAt: T,
};

const source = { speaker: "parent" as const, recordedAt: T, evidenceIds: ["e1"] };

function input(over: Partial<ExportInput> = {}): ExportInput {
  const allergy: Allergy = {
    id: "a1",
    subjectId: "s1",
    substance: "青霉素",
    reaction: "皮疹",
    severity: "severe",
    status: "active",
    sources: [source],
  };
  const condition: Condition = {
    id: "c1",
    subjectId: "s1",
    name: "哮喘",
    status: "active",
    sources: [source],
  };
  const visit: Visit = {
    id: "v1",
    subjectId: "s1",
    occurredAt: "2026-11-20",
    organization: "市儿童医院",
    department: "儿科",
    reason: "发热",
    diagnosis: "上呼吸道感染",
    sources: [source],
  };
  const medication: Medication = {
    id: "m1",
    subjectId: "s1",
    visitId: "v1",
    name: "阿莫西林干混悬剂",
    dose: "0.5 袋",
    startedAt: "2026-11-20",
    status: "active",
    sources: [source],
  };
  const evidence: Evidence = {
    id: "e1",
    kind: "image",
    sha256: "ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12",
    byteSize: 1_234_567,
    mimeType: "image/jpeg",
    capturedAt: "2026-11-20T09:12:00.000Z",
    storedPath: "/home/x/.loom/ev/ab12",
  };

  return {
    subject,
    allergies: [allergy],
    conditions: [condition],
    visits: [visit],
    medications: [medication],
    evidence: [evidence],
    ...over,
  };
}

describe("export bundle", () => {
  // EXP-01
  it("包含版本与导出时间", () => {
    const b = buildExportBundle(input(), EXPORTED_AT);
    expect(b.schemaVersion).toBe(1);
    expect(b.exportedAt).toBe(EXPORTED_AT);
  });

  // EXP-02
  it("六类实体全部存在（含空数组）", () => {
    const b = buildExportBundle(
      input({ allergies: [], conditions: [], medications: [], evidence: [] }),
      EXPORTED_AT,
    );
    const json = JSON.parse(toExportJSON(b)) as Record<string, unknown>;
    for (const key of ["subject", "allergies", "conditions", "visits", "medications", "evidence"]) {
      expect(json).toHaveProperty(key);
    }
  });

  // EXP-03
  it("剔除内部路径与 storedPath", () => {
    const json = toExportJSON(buildExportBundle(input(), EXPORTED_AT));
    expect(json).not.toContain("storedPath");
    expect(json).not.toContain("/home/x");
  });

  // EXP-04
  it("同一份数据导出两次字节一致", () => {
    const a = toExportJSON(buildExportBundle(input(), EXPORTED_AT));
    const b = toExportJSON(buildExportBundle(input(), EXPORTED_AT));
    expect(a).toBe(b);
  });
});

describe("markdown export", () => {
  // EXP-05
  it("前 15 行包含六项关键信息", () => {
    const md = toExportMarkdown(buildExportBundle(input(), EXPORTED_AT));
    const head = md.split("\n").slice(0, 15).join("\n");
    expect(head).toContain("王小满");
    expect(head).toContain("年龄");
    expect(head).toContain("血型");
    expect(head).toContain("过敏");
    expect(head).toContain("慢病");
    expect(head).toContain("在用药物");
  });

  // EXP-06
  it("从未确认过敏时与急救卡口径一致", () => {
    const md = toExportMarkdown(buildExportBundle(input({ allergies: [] }), EXPORTED_AT));
    expect(md).toContain("未记录 —— 不代表无过敏");
  });

  it("确认无过敏时显示已确认", () => {
    const md = toExportMarkdown(
      buildExportBundle(
        input({ allergies: [], subject: { ...subject, allergiesReviewedAt: "2026-11-20" } }),
        EXPORTED_AT,
      ),
    );
    expect(md).toContain("无已知过敏（已确认）");
  });

  // EXP-07
  it("不含评价性内容", () => {
    const md = toExportMarkdown(buildExportBundle(input(), EXPORTED_AT));
    expect(md).not.toMatch(/排名|同龄|评分|落后/);
  });

  it("墓碑记录不出现在正文", () => {
    const b = buildExportBundle(
      input({ visits: [{ ...(input().visits[0] as Visit), retractedAt: T }] }),
      EXPORTED_AT,
    );
    const md = toExportMarkdown(b);
    expect(md).toContain("就医记录（0 条）");
  });
});
