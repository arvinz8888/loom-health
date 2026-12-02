/**
 * Loom —— 本地优先的儿童健康账本。
 */

export const VERSION = "0.0.0";

/** 数据格式版本与 App 版本解耦：App 可以换，数据不能碎。 */
export const SCHEMA_VERSION = 1;

export type { Field, EmergencyCard, CardInput, AllergyView, ContactView } from "./domain/card.js";
export { buildEmergencyCard, maskPhone } from "./domain/card.js";
export { formatAge, parseYMD } from "./domain/date.js";
export type {
  Allergy,
  BloodType,
  Condition,
  Contact,
  Medication,
  MedicationStatus,
  RecordStatus,
  Severity,
  SourceRef,
  Speaker,
  Subject,
  Visit,
} from "./domain/types.js";
