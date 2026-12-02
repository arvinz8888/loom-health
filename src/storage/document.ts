import { SCHEMA_VERSION } from "../domain/schema.js";
import type { Allergy, Condition, Evidence, Medication, Subject, Visit } from "../domain/types.js";
import { LoomStorageError } from "./errors.js";

/** 落盘的完整文档。结构与导出结构高度一致，便于"导出即存储"。 */
export interface LoomDocument {
  schemaVersion: number;
  updatedAt: string;
  subject: Subject | null;
  allergies: Allergy[];
  conditions: Condition[];
  visits: Visit[];
  medications: Medication[];
  evidence: Evidence[];
}

export function emptyDocument(updatedAt: string): LoomDocument {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt,
    subject: null,
    allergies: [],
    conditions: [],
    visits: [],
    medications: [],
    evidence: [],
  };
}

/**
 * 逐版本迁移。当前只有 v1，表为空。
 * 新增破坏性变更时：`schemaVersion + 1`，并在这里补一个迁移函数。
 */
const MIGRATIONS: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> = {};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asArray<T>(value: unknown, field: string): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new LoomStorageError("MALFORMED_DATA", `字段 ${field} 不是数组`);
  }
  return value as T[];
}

/**
 * 把任意来源的数据迁移并校验成当前版本的文档。
 *
 * - 低版本：逐级迁移
 * - 高版本：拒绝（不允许降级打开，防止损坏）
 * - 结构非法：抛 `MALFORMED_DATA`
 */
export function migrateDocument(raw: unknown): LoomDocument {
  if (!isRecord(raw)) {
    throw new LoomStorageError("MALFORMED_DATA", "档案格式非法：顶层不是对象");
  }

  const version = raw.schemaVersion;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new LoomStorageError("MALFORMED_DATA", "缺少合法的 schemaVersion");
  }

  if (version > SCHEMA_VERSION) {
    throw new LoomStorageError(
      "UNSUPPORTED_SCHEMA",
      `这份档案来自更新的版本（v${version}），请升级后再打开`,
    );
  }

  let current: Record<string, unknown> = raw;
  let v = version;
  while (v < SCHEMA_VERSION) {
    const migrate = MIGRATIONS[v];
    if (migrate === undefined) {
      throw new LoomStorageError("UNSUPPORTED_SCHEMA", `缺少 v${v} → v${v + 1} 的迁移`);
    }
    current = migrate(current);
    v += 1;
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: typeof current.updatedAt === "string" ? current.updatedAt : "",
    subject: (current.subject as Subject | null | undefined) ?? null,
    allergies: asArray<Allergy>(current.allergies, "allergies"),
    conditions: asArray<Condition>(current.conditions, "conditions"),
    visits: asArray<Visit>(current.visits, "visits"),
    medications: asArray<Medication>(current.medications, "medications"),
    evidence: asArray<Evidence>(current.evidence, "evidence"),
  };
}
