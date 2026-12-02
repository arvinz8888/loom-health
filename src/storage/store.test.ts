import { describe, expect, it } from "vitest";
import type { Subject } from "../domain/types.js";
import { MemoryBackend } from "./backend.js";
import { type LoomDocument, emptyDocument, migrateDocument } from "./document.js";
import { LoomStorageError } from "./errors.js";
import { STORAGE_KEY, changePassphrase, destroyAll, loadDocument, saveDocument } from "./store.js";

const T = "2026-12-02T00:00:00.000Z";

const subject: Subject = {
  id: "s1",
  name: "王小满",
  birthDate: "2020-01-15",
  emergencyContacts: [],
  createdAt: T,
  updatedAt: T,
};

function fixture(): LoomDocument {
  const doc = emptyDocument(T);
  return {
    ...doc,
    subject,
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

describe("encrypted store", () => {
  it("写入后能原样读回", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "正确的口令是一个长句子");
    const loaded = await loadDocument(backend, "正确的口令是一个长句子");
    expect(loaded?.subject?.name).toBe("王小满");
    expect(loaded?.allergies[0]?.substance).toBe("青霉素");
  });

  it("没有档案时返回 null", async () => {
    const backend = new MemoryBackend();
    expect(await loadDocument(backend, "x")).toBeNull();
  });

  // EXP-08：落盘必须是密文
  it("落盘内容不含任何明文", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "passphrase-123456");
    const stored = await backend.read(STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(stored).not.toContain("王小满");
    expect(stored).not.toContain("青霉素");
    expect(stored).not.toContain("birthDate");
  });

  it("口令错误时解密失败", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "correct-horse");
    await expect(loadDocument(backend, "wrong-horse")).rejects.toMatchObject({
      code: "DECRYPT_FAILED",
    });
  });

  it("密文被篡改时解密失败（GCM 完整性校验）", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "correct-horse");

    const raw = await backend.read(STORAGE_KEY);
    const blob = JSON.parse(raw as string) as { ciphertext: string };
    const chars = [...blob.ciphertext];
    chars[0] = chars[0] === "A" ? "B" : "A";
    blob.ciphertext = chars.join("");
    await backend.write(STORAGE_KEY, JSON.stringify(blob));

    await expect(loadDocument(backend, "correct-horse")).rejects.toMatchObject({
      code: "DECRYPT_FAILED",
    });
  });

  it("改口令后：旧口令失效，新口令可用", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "old-passphrase");
    await changePassphrase(backend, "old-passphrase", "new-passphrase");

    await expect(loadDocument(backend, "old-passphrase")).rejects.toMatchObject({
      code: "DECRYPT_FAILED",
    });
    const loaded = await loadDocument(backend, "new-passphrase");
    expect(loaded?.subject?.name).toBe("王小满");
  });

  it("清空后读不到档案", async () => {
    const backend = new MemoryBackend();
    await saveDocument(backend, fixture(), "p");
    await destroyAll(backend);
    expect(await loadDocument(backend, "p")).toBeNull();
  });
});

describe("document migration", () => {
  it("缺失的数组字段补成空数组", () => {
    const doc = migrateDocument({ schemaVersion: 1, updatedAt: T, subject: null });
    expect(doc.allergies).toEqual([]);
    expect(doc.medications).toEqual([]);
    expect(doc.schemaVersion).toBe(1);
  });

  it("来自更高版本时拒绝打开", () => {
    expect(() => migrateDocument({ schemaVersion: 99 })).toThrow(LoomStorageError);
    expect(() => migrateDocument({ schemaVersion: 99 })).toThrow(/更新的版本/);
  });

  it("缺少 schemaVersion 时拒绝", () => {
    expect(() => migrateDocument({ subject: null })).toThrow(/schemaVersion/);
  });

  it("字段类型不对时拒绝", () => {
    expect(() => migrateDocument({ schemaVersion: 1, allergies: "nope" })).toThrow(/不是数组/);
  });
});
