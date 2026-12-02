import { describe, expect, it } from "vitest";
import { buildExportBundle, toExportJSON } from "../domain/export.js";
import { BACKUP_FORMAT, createBackup, restoreBackup } from "./backup.js";
import { type LoomDocument, emptyDocument } from "./document.js";
import { LoomStorageError } from "./errors.js";

const T = "2026-12-02T00:00:00.000Z";

function fixture(): LoomDocument {
  const doc = emptyDocument(T);
  return {
    ...doc,
    subject: {
      id: "s1",
      name: "王小满",
      birthDate: "2020-01-15",
      emergencyContacts: [],
      createdAt: T,
      updatedAt: T,
    },
    allergies: [
      {
        id: "a1",
        subjectId: "s1",
        substance: "青霉素",
        severity: "severe",
        status: "active",
        sources: [{ speaker: "parent", recordedAt: T, evidenceIds: [] }],
      },
    ],
  };
}

describe("encrypted backup", () => {
  it("备份后能原样恢复", async () => {
    const raw = await createBackup(fixture(), "backup-passphrase", T);
    const restored = await restoreBackup(raw, "backup-passphrase");
    expect(restored.subject?.name).toBe("王小满");
    expect(restored.allergies[0]?.substance).toBe("青霉素");
    expect(restored.schemaVersion).toBe(1);
  });

  it("备份文件里没有明文", async () => {
    const raw = await createBackup(fixture(), "backup-passphrase", T);
    expect(raw).not.toContain("王小满");
    expect(raw).not.toContain("青霉素");
  });

  it("备份文件带格式标识与时间", async () => {
    const raw = await createBackup(fixture(), "p", T);
    const parsed = JSON.parse(raw) as { format: string; createdAt: string };
    expect(parsed.format).toBe(BACKUP_FORMAT);
    expect(parsed.createdAt).toBe(T);
  });

  it("口令错误时恢复失败", async () => {
    const raw = await createBackup(fixture(), "right-passphrase", T);
    await expect(restoreBackup(raw, "wrong-passphrase")).rejects.toMatchObject({
      code: "DECRYPT_FAILED",
    });
  });

  it("不是备份文件时拒绝", async () => {
    await expect(restoreBackup('{"hello":1}', "p")).rejects.toBeInstanceOf(LoomStorageError);
    await expect(restoreBackup("not json", "p")).rejects.toThrow(/不是合法 JSON/);
  });

  it("备份与明文导出是两条路：导出不含加密容器", async () => {
    const doc = fixture();
    const exported = toExportJSON(
      buildExportBundle(
        {
          subject: doc.subject as NonNullable<LoomDocument["subject"]>,
          allergies: doc.allergies,
          conditions: doc.conditions,
          visits: doc.visits,
          medications: doc.medications,
          evidence: doc.evidence,
        },
        T,
      ),
    );
    expect(exported).not.toContain("ciphertext");
    expect(exported).toContain("王小满");
  });
});
