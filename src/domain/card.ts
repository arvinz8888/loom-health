import { formatAge } from "./date.js";
import type {
  Allergy,
  BloodType,
  Condition,
  Contact,
  Medication,
  Severity,
  Subject,
} from "./types.js";

/**
 * 字段的三态。
 *
 * `unknown` 与 `none` 必须分开：
 * 把"不知道"显示成"没有"会直接导致用药错误（见 spec CARD-03）。
 */
export type Field<T> =
  | { readonly kind: "value"; readonly value: T }
  | { readonly kind: "none" }
  | { readonly kind: "unknown"; readonly reason: "unrecorded" };

export interface AllergyView {
  substance: string;
  severity: Severity;
  reaction?: string;
}

export interface ConditionView {
  name: string;
}

export interface MedicationView {
  name: string;
  dose?: string;
}

export interface ContactView {
  name: string;
  relation?: string;
  /** 脱敏后的号码；完整号码只在交互式展开时提供 */
  phoneMasked: string;
}

export interface EmergencyCard {
  name: string;
  age: Field<string>;
  bloodType: Field<BloodType>;
  allergies: Field<readonly AllergyView[]>;
  conditions: Field<readonly ConditionView[]>;
  medications: Field<readonly MedicationView[]>;
  contacts: readonly ContactView[];
  /** 关键信息是否齐全（不代表卡片不可用） */
  complete: boolean;
}

export interface CardInput {
  subject: Subject;
  allergies: readonly Allergy[];
  conditions: readonly Condition[];
  medications: readonly Medication[];
}

const SEVERITY_RANK: Record<Severity, number> = {
  severe: 0,
  moderate: 1,
  mild: 2,
  unknown: 3,
};

/** 13812345678 → 138****5678 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
}

function activeAllergies(allergies: readonly Allergy[]): Allergy[] {
  return allergies.filter((a) => a.status === "active" && a.retractedAt === undefined);
}

/**
 * 生成急救卡。
 *
 * 永不抛错、永不阻塞：数据缺失时返回 `unknown` 字段，而不是失败（spec CARD-07）。
 */
export function buildEmergencyCard(input: CardInput, today: Date): EmergencyCard {
  const { subject, conditions, medications } = input;

  const allergies = activeAllergies(input.allergies)
    .slice()
    .sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);

  const allergyField: Field<readonly AllergyView[]> =
    allergies.length > 0
      ? {
          kind: "value",
          value: allergies.map((a) => ({
            substance: a.substance,
            severity: a.severity,
            ...(a.reaction === undefined ? {} : { reaction: a.reaction }),
          })),
        }
      : subject.allergiesReviewedAt === undefined
        ? { kind: "unknown", reason: "unrecorded" }
        : { kind: "none" };

  const activeConditions = conditions.filter(
    (c) => c.status === "active" && c.retractedAt === undefined,
  );
  const activeMeds = medications.filter(
    (m) => m.status === "active" && m.retractedAt === undefined,
  );

  const age = formatAge(subject.birthDate, today);

  return {
    name: subject.name,
    age: age === null ? { kind: "unknown", reason: "unrecorded" } : { kind: "value", value: age },
    bloodType:
      subject.bloodType === undefined
        ? { kind: "unknown", reason: "unrecorded" }
        : { kind: "value", value: subject.bloodType },
    allergies: allergyField,
    conditions:
      activeConditions.length > 0
        ? { kind: "value", value: activeConditions.map((c) => ({ name: c.name })) }
        : { kind: "unknown", reason: "unrecorded" },
    medications:
      activeMeds.length > 0
        ? {
            kind: "value",
            value: activeMeds.map((m) => ({
              name: m.name,
              ...(m.dose === undefined ? {} : { dose: m.dose }),
            })),
          }
        : { kind: "unknown", reason: "unrecorded" },
    contacts: subject.emergencyContacts.map((c: Contact) => ({
      name: c.name,
      ...(c.relation === undefined ? {} : { relation: c.relation }),
      phoneMasked: maskPhone(c.phone),
    })),
    complete:
      subject.name.trim().length > 0 &&
      age !== null &&
      subject.allergiesReviewedAt !== undefined &&
      subject.emergencyContacts.length > 0,
  };
}
