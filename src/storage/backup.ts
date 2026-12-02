import { type EncryptedBlob, decryptJSON, encryptJSON } from "./crypto.js";
import { type LoomDocument, migrateDocument } from "./document.js";
import { LoomStorageError } from "./errors.js";

/** 备份文件的外层信封。里面再套一层加密容器。 */
export const BACKUP_FORMAT = "loom-backup";

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  createdAt: string;
  payload: EncryptedBlob;
}

/**
 * 生成加密备份。
 *
 * 与"导出"的区别：
 * - 导出 = 明文，给人看、给别的工具读
 * - 备份 = 密文，用来**原样恢复**
 */
export async function createBackup(
  document: LoomDocument,
  passphrase: string,
  createdAt: string = new Date().toISOString(),
): Promise<string> {
  const payload = await encryptJSON(document, passphrase);
  const envelope: BackupEnvelope = { format: BACKUP_FORMAT, createdAt, payload };
  return `${JSON.stringify(envelope, null, 2)}\n`;
}

/** 从备份文件恢复。口令错误或文件被篡改都会失败。 */
export async function restoreBackup(raw: string, passphrase: string): Promise<LoomDocument> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (cause) {
    throw new LoomStorageError("MALFORMED_DATA", "备份文件不是合法 JSON", { cause });
  }

  const envelope = parsed as Partial<BackupEnvelope>;
  if (envelope.format !== BACKUP_FORMAT || envelope.payload === undefined) {
    throw new LoomStorageError("MALFORMED_DATA", "这不是 Loom 备份文件");
  }

  const data = await decryptJSON<unknown>(envelope.payload, passphrase);
  return migrateDocument(data);
}
