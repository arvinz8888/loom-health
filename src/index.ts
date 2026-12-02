/**
 * Loom —— 本地优先的儿童健康账本。
 */

export { VERSION } from "./version.js";

export { SCHEMA_VERSION } from "./domain/schema.js";

export type {
  AllergyView,
  CardInput,
  ContactView,
  EmergencyCard,
  Field,
} from "./domain/card.js";
export { buildEmergencyCard, maskPhone } from "./domain/card.js";
export { compareYMD, formatAge, isFuture, parseYMD, toYMD, type YMD } from "./domain/date.js";
export {
  buildExportBundle,
  toExportJSON,
  toExportMarkdown,
  type EvidenceSummary,
  type ExportBundle,
  type ExportInput,
} from "./domain/export.js";
export {
  applyNormalizedName,
  currentMedications,
  validateMedication,
  type MedicationDraft,
  type MedicationError,
  type MedicationErrorCode,
} from "./domain/medication.js";
export { err, ok, type Result } from "./domain/result.js";
export type {
  Allergy,
  BloodType,
  Condition,
  Contact,
  Evidence,
  Medication,
  MedicationStatus,
  RecordStatus,
  Severity,
  SourceRef,
  Speaker,
  Subject,
  Visit,
} from "./domain/types.js";
export {
  activeVisits,
  removeVisit,
  validateVisit,
  type RemoveVisitInput,
  type RemoveVisitResult,
  type VisitDraft,
  type VisitError,
  type VisitErrorCode,
} from "./domain/visit.js";
export { MemoryBackend, type KeyValueBackend } from "./storage/backend.js";
export {
  emptyDocument,
  migrateDocument,
  type LoomDocument,
} from "./storage/document.js";
export { LoomStorageError, type StorageErrorCode } from "./storage/errors.js";
export {
  changePassphrase,
  destroyAll,
  loadDocument,
  saveDocument,
  STORAGE_KEY,
} from "./storage/store.js";
