import { type Field, buildEmergencyCard } from "./card.js";
import { SCHEMA_VERSION } from "./schema.js";
import type {
  Allergy,
  Condition,
  Evidence,
  Medication,
  Severity,
  Subject,
  Visit,
} from "./types.js";

/** 导出用的证据摘要：**不含 `storedPath`**（spec EXP-03）。 */
export interface EvidenceSummary {
  id: string;
  kind: "image" | "pdf" | "text";
  sha256: string;
  byteSize: number;
  mimeType: string;
  capturedAt?: string;
}

export interface ExportInput {
  subject: Subject;
  allergies: readonly Allergy[];
  conditions: readonly Condition[];
  visits: readonly Visit[];
  medications: readonly Medication[];
  evidence: readonly Evidence[];
}

export interface ExportBundle {
  schemaVersion: number;
  exportedAt: string;
  subject: Subject;
  allergies: readonly Allergy[];
  conditions: readonly Condition[];
  visits: readonly Visit[];
  medications: readonly Medication[];
  evidence: readonly EvidenceSummary[];
}

const SEVERITY_LABEL: Record<Severity, string> = {
  severe: "严重",
  moderate: "中度",
  mild: "轻度",
  unknown: "程度未知",
};

function toEvidenceSummary(e: Evidence): EvidenceSummary {
  return {
    id: e.id,
    kind: e.kind,
    sha256: e.sha256,
    byteSize: e.byteSize,
    mimeType: e.mimeType,
    ...(e.capturedAt === undefined ? {} : { capturedAt: e.capturedAt }),
  };
}

function byId<T extends { id: string }>(items: readonly T[]): T[] {
  return items.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/**
 * 构建导出包：按 id 排序（保证可复现，EXP-04），剔除内部路径（EXP-03）。
 */
export function buildExportBundle(input: ExportInput, exportedAt: string): ExportBundle {
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt,
    subject: input.subject,
    allergies: byId(input.allergies),
    conditions: byId(input.conditions),
    visits: byId(input.visits),
    medications: byId(input.medications),
    evidence: byId(input.evidence.map(toEvidenceSummary)),
  };
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(obj)
        .sort()
        .map((k) => [k, sortKeysDeep(obj[k])]),
    );
  }
  return value;
}

/** 键排序后的 JSON。同样的数据 → 同样的字节（EXP-04）。 */
export function toExportJSON(bundle: ExportBundle): string {
  return `${JSON.stringify(sortKeysDeep(bundle), null, 2)}\n`;
}

function textField(field: Field<string>): string {
  return field.kind === "value" ? field.value : "未记录";
}

function allergyLine(bundle: ExportBundle): string {
  const card = buildEmergencyCard(
    {
      subject: bundle.subject,
      allergies: bundle.allergies,
      conditions: bundle.conditions,
      medications: bundle.medications,
    },
    new Date(bundle.exportedAt),
  );

  if (card.allergies.kind === "value") {
    return card.allergies.value
      .map((a) => `${a.substance}（${SEVERITY_LABEL[a.severity]}）`)
      .join("、");
  }
  // 与 CARD-03 完全一致（EXP-06）
  return card.allergies.kind === "none" ? "无已知过敏（已确认）" : "未记录 —— 不代表无过敏";
}

function conditionLine(bundle: ExportBundle): string {
  const active = bundle.conditions.filter(
    (c) => c.status === "active" && c.retractedAt === undefined,
  );
  return active.length === 0 ? "未记录" : active.map((c) => c.name).join("、");
}

function medicationLine(bundle: ExportBundle): string {
  const active = bundle.medications.filter(
    (m) => m.status === "active" && m.retractedAt === undefined,
  );
  if (active.length === 0) return "未记录";
  return active.map((m) => (m.dose === undefined ? m.name : `${m.name} ${m.dose}`)).join("、");
}

/**
 * 人类可读的 Markdown 导出（EXP-05：前 15 行内必须包含六项关键信息）。
 */
export function toExportMarkdown(bundle: ExportBundle): string {
  const card = buildEmergencyCard(
    {
      subject: bundle.subject,
      allergies: bundle.allergies,
      conditions: bundle.conditions,
      medications: bundle.medications,
    },
    new Date(bundle.exportedAt),
  );

  const lines: string[] = [];
  lines.push(`# ${bundle.subject.name} · 健康档案`);
  lines.push("");
  lines.push(`- 年龄：${textField(card.age)}`);
  lines.push(`- 血型：${textField(card.bloodType)}`);
  lines.push(`- 过敏：${allergyLine(bundle)}`);
  lines.push(`- 慢病：${conditionLine(bundle)}`);
  lines.push(`- 在用药物：${medicationLine(bundle)}`);
  lines.push("");
  lines.push(`> 由 Loom 导出（schema v${bundle.schemaVersion}，${bundle.exportedAt}）。`);
  lines.push("");

  const visits = bundle.visits.filter((v) => v.retractedAt === undefined);
  lines.push(`## 就医记录（${visits.length} 条）`);
  lines.push("");
  if (visits.length === 0) {
    lines.push("未记录。");
  } else {
    for (const v of visits) {
      const dept = v.department === undefined ? "" : ` ${v.department}`;
      lines.push(`### ${v.occurredAt} · ${v.organization}${dept}`);
      if (v.reason !== undefined) lines.push(`- 主诉：${v.reason}`);
      if (v.diagnosis !== undefined) lines.push(`- 诊断：${v.diagnosis}`);
      if (v.notes !== undefined) lines.push(`- 备注：${v.notes}`);
      const evidenceCount = v.sources.reduce((n, s) => n + s.evidenceIds.length, 0);
      lines.push(`- 证据：${evidenceCount} 件`);
      lines.push("");
    }
  }

  const allergies = bundle.allergies.filter((a) => a.retractedAt === undefined);
  lines.push("## 过敏");
  lines.push("");
  if (allergies.length === 0) {
    lines.push("未记录 —— 不代表无过敏。");
  } else {
    for (const a of allergies) {
      const reaction = a.reaction === undefined ? "" : ` — ${a.reaction}`;
      lines.push(`- ${a.substance}（${SEVERITY_LABEL[a.severity]}）${reaction}`);
    }
  }
  lines.push("");

  const conditions = bundle.conditions.filter((c) => c.retractedAt === undefined);
  lines.push("## 慢病与长期状况");
  lines.push("");
  if (conditions.length === 0) {
    lines.push("未记录。");
  } else {
    for (const c of conditions) {
      lines.push(`- ${c.name}${c.status === "resolved" ? "（已好转）" : ""}`);
    }
  }
  lines.push("");

  const meds = bundle.medications.filter((m) => m.retractedAt === undefined);
  lines.push("## 用药");
  lines.push("");
  if (meds.length === 0) {
    lines.push("未记录。");
  } else {
    lines.push("| 药名 | 剂量 | 开始 | 结束 | 状态 |");
    lines.push("|---|---|---|---|---|");
    for (const m of meds) {
      lines.push(
        `| ${m.name} | ${m.dose ?? "—"} | ${m.startedAt} | ${m.endedAt ?? "—"} | ${m.status} |`,
      );
    }
  }
  lines.push("");

  lines.push("## 紧急联系人");
  lines.push("");
  if (card.contacts.length === 0) {
    lines.push("未记录。");
  } else {
    for (const c of card.contacts) {
      lines.push(
        `- ${c.name}${c.relation === undefined ? "" : `（${c.relation}）`} ${c.phoneMasked}`,
      );
    }
  }
  lines.push("");

  lines.push(`## 证据清单（${bundle.evidence.length} 件）`);
  lines.push("");
  if (bundle.evidence.length === 0) {
    lines.push("无。");
  } else {
    for (const e of bundle.evidence) {
      lines.push(`- ${e.kind} · sha256:${e.sha256.slice(0, 12)} · ${formatBytes(e.byteSize)}`);
    }
  }
  lines.push("");

  return lines.join("\n");
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
