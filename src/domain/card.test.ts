import { describe, expect, it } from "vitest";
import { buildEmergencyCard, maskPhone } from "./card.js";
import { formatAge, parseYMD } from "./date.js";
import type { Allergy, Condition, Medication, Subject } from "./types.js";

/** 2026-12-02（本地时区） */
const TODAY = new Date(2026, 11, 2);
const T = "2026-11-01T00:00:00.000Z";

function makeSubject(over: Partial<Subject> = {}): Subject {
  return {
    id: "s1",
    name: "王小满",
    birthDate: "2020-01-15",
    emergencyContacts: [],
    createdAt: T,
    updatedAt: T,
    ...over,
  };
}

function makeAllergy(over: Partial<Allergy> = {}): Allergy {
  return {
    id: "a1",
    subjectId: "s1",
    substance: "青霉素",
    severity: "severe",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  };
}

function makeCondition(over: Partial<Condition> = {}): Condition {
  return {
    id: "c1",
    subjectId: "s1",
    name: "哮喘",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  };
}

function makeMedication(over: Partial<Medication> = {}): Medication {
  return {
    id: "m1",
    subjectId: "s1",
    name: "沙丁胺醇吸入剂",
    dose: "0.1mg",
    startedAt: "2026-10-01",
    status: "active",
    sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
    ...over,
  };
}

describe("date", () => {
  it("拒绝非法日历日期", () => {
    expect(parseYMD("2026-02-30")).toBeNull();
    expect(parseYMD("2026-13-01")).toBeNull();
    expect(parseYMD("26-01-01")).toBeNull();
  });

  // CARD-01
  it("2 岁以上只显示岁", () => {
    expect(formatAge("2020-01-15", TODAY)).toBe("6 岁");
  });

  it("1 岁显示岁与月", () => {
    expect(formatAge("2025-06-01", TODAY)).toBe("1 岁 6 个月");
  });

  it("不满 1 岁显示月份", () => {
    expect(formatAge("2026-05-01", TODAY)).toBe("7 个月");
  });

  it("生日晚于今天返回 null", () => {
    expect(formatAge("2027-01-01", TODAY)).toBeNull();
  });
});

describe("emergency card", () => {
  // CARD-02
  it("血型缺失显示未记录，不推断", () => {
    const card = buildEmergencyCard(
      { subject: makeSubject(), allergies: [], conditions: [], medications: [] },
      TODAY,
    );
    expect(card.bloodType).toEqual({ kind: "unknown", reason: "unrecorded" });
    expect(JSON.stringify(card)).not.toMatch(/不详|未知血型/);
  });

  // CARD-03
  it("从未确认过敏时，显示 unknown 而不是 none", () => {
    const card = buildEmergencyCard(
      { subject: makeSubject(), allergies: [], conditions: [], medications: [] },
      TODAY,
    );
    expect(card.allergies.kind).toBe("unknown");
  });

  it("已确认无过敏时显示 none", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject({ allergiesReviewedAt: "2026-11-20" }),
        allergies: [],
        conditions: [],
        medications: [],
      },
      TODAY,
    );
    expect(card.allergies).toEqual({ kind: "none" });
  });

  it("有 active 过敏时显示列表", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject({ allergiesReviewedAt: "2026-11-20" }),
        allergies: [makeAllergy()],
        conditions: [],
        medications: [],
      },
      TODAY,
    );
    expect(card.allergies.kind).toBe("value");
  });

  it("已撤回的过敏不出现在卡片上", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject({ allergiesReviewedAt: "2026-11-20" }),
        allergies: [makeAllergy({ id: "a9", substance: "鸡蛋", severity: "mild", retractedAt: T })],
        conditions: [],
        medications: [],
      },
      TODAY,
    );
    expect(card.allergies).toEqual({ kind: "none" });
  });

  // CARD-04
  it("过敏按严重度降序排列", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject(),
        allergies: [
          makeAllergy({ id: "a1", substance: "花粉", severity: "unknown" }),
          makeAllergy({ id: "a2", substance: "鸡蛋", severity: "mild" }),
          makeAllergy({ id: "a3", substance: "青霉素", severity: "severe" }),
        ],
        conditions: [],
        medications: [],
      },
      TODAY,
    );
    expect(card.allergies).toEqual({
      kind: "value",
      value: [
        { substance: "青霉素", severity: "severe" },
        { substance: "鸡蛋", severity: "mild" },
        { substance: "花粉", severity: "unknown" },
      ],
    });
  });

  // CARD-05
  it("慢病只显示 active", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject(),
        allergies: [],
        conditions: [
          makeCondition(),
          makeCondition({ id: "c2", name: "中耳炎", status: "resolved" }),
        ],
        medications: [],
      },
      TODAY,
    );
    expect(card.conditions).toEqual({ kind: "value", value: [{ name: "哮喘" }] });
  });

  // CARD-06
  it("药物只显示 active", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject(),
        allergies: [],
        conditions: [],
        medications: [
          makeMedication(),
          makeMedication({ id: "m2", name: "布洛芬", status: "stopped", endedAt: "2026-10-05" }),
        ],
      },
      TODAY,
    );
    expect(card.medications).toEqual({
      kind: "value",
      value: [{ name: "沙丁胺醇吸入剂", dose: "0.1mg" }],
    });
  });

  // CARD-07
  it("只有姓名生日也能生成卡片，不抛错", () => {
    const card = buildEmergencyCard(
      { subject: makeSubject(), allergies: [], conditions: [], medications: [] },
      TODAY,
    );
    expect(card.name).toBe("王小满");
    expect(card.age).toEqual({ kind: "value", value: "6 岁" });
    expect(card.complete).toBe(false);
  });

  // CARD-08
  it("卡片不含评价性内容", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject(),
        allergies: [makeAllergy()],
        conditions: [makeCondition()],
        medications: [makeMedication()],
      },
      TODAY,
    );
    expect(JSON.stringify(card)).not.toMatch(/排名|同龄|评分|落后/);
  });

  // CARD-09
  it("联系人号码脱敏", () => {
    expect(maskPhone("13812345678")).toBe("138****5678");
    // 位数不足的不是手机号，原样返回
    expect(maskPhone("12345")).toBe("12345");
  });

  // CARD-10
  it("关键信息齐全时 complete 为 true", () => {
    const card = buildEmergencyCard(
      {
        subject: makeSubject({
          allergiesReviewedAt: "2026-11-20",
          emergencyContacts: [{ id: "p1", name: "王女士", relation: "母亲", phone: "13812345678" }],
        }),
        allergies: [],
        conditions: [],
        medications: [],
      },
      TODAY,
    );
    expect(card.complete).toBe(true);
    expect(card.contacts[0]?.phoneMasked).toBe("138****5678");
  });
});
