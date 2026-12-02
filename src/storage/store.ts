import type { KeyValueBackend } from "./backend.js";
import { type EncryptedBlob, decryptJSON, encryptJSON } from "./crypto.js";
import { type LoomDocument, migrateDocument } from "./document.js";
import { LoomStorageError } from "./errors.js";

/** 单用户 v1 只有一个档案，用固定 key。 */
export const STORAGE_KEY = "loom.v1";

/** 加密写入。**任何落盘内容都是密文**（AGENTS 硬约束 3 / EXP-08）。 */
export async function saveDocument(
  backend: KeyValueBackend,
  document: LoomDocument,
  passphrase: string,
): Promise<void> {
  const blob = await encryptJSON(document, passphrase);
  await backend.write(STORAGE_KEY, JSON.stringify(blob));
}

/** 读取并解密。没有档案时返回 null。 */
export async function loadDocument(
  backend: KeyValueBackend,
  passphrase: string,
): Promise<LoomDocument | null> {
  const stored = await backend.read(STORAGE_KEY);
  if (stored === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch (cause) {
    throw new LoomStorageError("MALFORMED_DATA", "存储内容不是合法 JSON", { cause });
  }

  const data = await decryptJSON<unknown>(parsed as EncryptedBlob, passphrase);
  return migrateDocument(data);
}

/** 改口令：先解密再加密，全程不落明文。 */
export async function changePassphrase(
  backend: KeyValueBackend,
  oldPassphrase: string,
  newPassphrase: string,
): Promise<void> {
  const document = await loadDocument(backend, oldPassphrase);
  if (document === null) {
    throw new LoomStorageError("NOT_FOUND", "没有可改口令的档案");
  }
  await saveDocument(backend, document, newPassphrase);
}

/** 清空全部数据（用户行使删除权）。 */
export async function destroyAll(backend: KeyValueBackend): Promise<void> {
  await backend.remove(STORAGE_KEY);
}
