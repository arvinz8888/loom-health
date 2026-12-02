import type { Severity } from "./types.js";

export const SEVERITY_LABEL: Record<Severity, string> = {
  severe: "严重",
  moderate: "中度",
  mild: "轻度",
  unknown: "程度未知",
};

export function severityLabel(severity: Severity): string {
  return SEVERITY_LABEL[severity];
}
