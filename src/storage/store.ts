import type { KeyValueBackend } from "./backend.js";
import {
  type EncryptedBlob,
  type StoreKey,
  decryptJSON,
  decryptWithKey,
  deriveStoreKey,
  encryptJSON,
  encryptWithKey,
  fromBase64,
} from "./crypto.js";
import { type LoomDocument, migrateDocument } from "./document.js";
import { LoomStorageError } from "./errors.js";

/** 单用户 v1 只有一个档案，用固定 key。 */
export const STORAGE_KEY = "loom.v1";

/**
 * 会话密钥。
 *
 * 一次派生、多次保存。避免每敲一个字都跑一次 PBKDF2。
 */
export interface StoreSession {
  key: StoreKey;
}

function parseBlob(stored: string): EncryptedBlob {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch (cause) {
    throw new LoomStorageError("MALFORMED_DATA", "存储内容不是合法 JSON", { cause });
  }
  const blob = parsed as Partial<EncryptedBlob>;
  if (blob.v !== 1 || blob.kdf !== "PBKDF2-SHA256") {
    throw new LoomStorageError("UNSUPPORTED_SCHEMA", "不支持的加密容器版本");
  }
  return blob as EncryptedBlob;
}

/** 新建会话（新档案用）。生成新的 salt。 */
export async function createSession(passphrase: string): Promise<StoreSession> {
  return { key: await deriveStoreKey(passphrase) };
}

/** 打开已有会话：用存储里的 salt 派生同一把钥匙。没有档案返回 null。 */
export async function openSession(
  backend: KeyValueBackend,
  passphrase: string,
): Promise<{ session: StoreSession; document: LoomDocument } | null> {
  const stored = await backend.read(STORAGE_KEY);
  if (stored === null) return null;

  const blob = parseBlob(stored);
  const key = await deriveStoreKey(passphrase, fromBase64(blob.salt), blob.iterations);
  const data = await decryptWithKey<unknown>(blob, key);

  return { session: { key }, document: migrateDocument(data) };
}

/** 用会话密钥保存。**任何落盘内容都是密文**（EXP-08）。 */
export async function saveWithSession(
  backend: KeyValueBackend,
  document: LoomDocument,
  session: StoreSession,
): Promise<void> {
  const blob = await encryptWithKey(document, session.key);
  await backend.write(STORAGE_KEY, JSON.stringify(blob));
}

/** 便捷封装：一次性保存（会重新派生密钥，测试与工具用）。 */
export async function saveDocument(
  backend: KeyValueBackend,
  document: LoomDocument,
  passphrase: string,
): Promise<void> {
  const blob = await encryptJSON(document, passphrase);
  await backend.write(STORAGE_KEY, JSON.stringify(blob));
}

/** 便捷封装：一次性读取（会重新派生密钥，测试与工具用）。 */
export async function loadDocument(
  backend: KeyValueBackend,
  passphrase: string,
): Promise<LoomDocument | null> {
  const stored = await backend.read(STORAGE_KEY);
  if (stored === null) return null;
  const blob = parseBlob(stored);
  const data = await decryptJSON<unknown>(blob, passphrase);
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
