/** 领域类型。纯数据，不含 IO，不含 UI。 */

export type BloodType = "A" | "B" | "AB" | "O";

/** 谁说的。`clinician` 只表示"家长转述医生的说法"，不是直接采集。 */
export type Speaker = "parent" | "child" | "clinician";

export type Severity = "mild" | "moderate" | "severe" | "unknown";

export type RecordStatus = "active" | "resolved";

export type MedicationStatus = "active" | "stopped" | "unknown";

export interface SourceRef {
  speaker: Speaker;
  /** ISO 8601 */
  recordedAt: string;
  /** 可为空数组，表示"无证据"，但必须显式存在。 */
  evidenceIds: readonly string[];
  note?: string;
}

export interface Contact {
  id: string;
  name: string;
  relation?: string;
  phone: string;
}

export interface Subject {
  id: string;
  name: string;
  /** `YYYY-MM-DD` */
  birthDate: string;
  bloodType?: BloodType;
  /**
   * 用户确认过过敏情况的时间。
   * 缺失 = 从未确认，急救卡必须显示"未记录"而不是"无过敏"。
   */
  allergiesReviewedAt?: string;
  emergencyContacts: readonly Contact[];
  createdAt: string;
  updatedAt: string;
}

export interface Allergy {
  id: string;
  subjectId: string;
  /** 原文，不做归一化 */
  substance: string;
  reaction?: string;
  severity: Severity;
  status: RecordStatus;
  sources: readonly SourceRef[];
  retractedAt?: string;
}

export interface Condition {
  id: string;
  subjectId: string;
  /** 原文 */
  name: string;
  note?: string;
  status: RecordStatus;
  sources: readonly SourceRef[];
  /** 软删除时间。存在则不出现在急救卡与导出正文中。 */
  retractedAt?: string;
}

export interface Medication {
  id: string;
  subjectId: string;
  visitId?: string;
  /** 原文，不做归一化 */
  name: string;
  /** 归一化候选名。只有用户确认后才允许存在。 */
  normalizedName?: string;
  /** 用户确认归一化候选的时间；存在才允许 normalizedName 有值 */
  normalizedConfirmedAt?: string;
  /** 原文，如"0.5 袋"。禁止推断。 */
  dose?: string;
  frequency?: string;
  /** `YYYY-MM-DD` */
  startedAt: string;
  endedAt?: string;
  status: MedicationStatus;
  sources: readonly SourceRef[];
  /** 软删除时间。 */
  retractedAt?: string;
}

export interface Visit {
  id: string;
  subjectId: string;
  /** `YYYY-MM-DD` */
  occurredAt: string;
  organization: string;
  department?: string;
  /** 主诉，原文 */
  reason?: string;
  /** 诊断，原文，禁止归一化 */
  diagnosis?: string;
  notes?: string;
  sources: readonly SourceRef[];
  /** 软删除时间。删除就诊不删除其用药。 */
  retractedAt?: string;
}

/** 原始证据。`storedPath` 是内部路径，导出时必须剔除。 */
export interface Evidence {
  id: string;
  kind: "image" | "pdf" | "text";
  sha256: string;
  byteSize: number;
  mimeType: string;
  capturedAt?: string;
  storedPath: string;
}
