import { LoomStorageError } from "./errors.js";

/**
 * 加密容器格式。
 *
 * 只包含解密所需的全部参数，**不包含任何明文元数据**
 * （连"这是谁的档案"都不写，避免泄露）。
 */
export interface EncryptedBlob {
  v: 1;
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export const KDF_ITERATIONS = 210_000;

type Bytes = Uint8Array<ArrayBuffer>;
const SALT_BYTES = 16;
const IV_BYTES = 12;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function fromBase64(value: string): Bytes {
  const binary = atob(value);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveKey(passphrase: string, salt: Bytes, iterations: number): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/** 用口令加密任意 JSON 可序列化数据。 */
export async function encryptJSON(
  data: unknown,
  passphrase: string,
  options: { iterations?: number; salt?: Bytes; iv?: Bytes } = {},
): Promise<EncryptedBlob> {
  const iterations = options.iterations ?? KDF_ITERATIONS;
  const salt = options.salt ?? crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = options.iv ?? crypto.getRandomValues(new Uint8Array(IV_BYTES));

  const key = await deriveKey(passphrase, salt, iterations);
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);

  return {
    v: 1,
    kdf: "PBKDF2-SHA256",
    iterations,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
}

/** 解密。口令错误或数据被篡改都会抛 `DECRYPT_FAILED`（GCM 自带完整性校验）。 */
export async function decryptJSON<T>(blob: EncryptedBlob, passphrase: string): Promise<T> {
  if (blob.v !== 1 || blob.kdf !== "PBKDF2-SHA256") {
    throw new LoomStorageError("UNSUPPORTED_SCHEMA", "不支持的加密容器版本");
  }

  try {
    const key = await deriveKey(passphrase, fromBase64(blob.salt), blob.iterations);
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(blob.iv) },
      key,
      fromBase64(blob.ciphertext),
    );
    return JSON.parse(new TextDecoder().decode(plaintext)) as T;
  } catch (cause) {
    throw new LoomStorageError("DECRYPT_FAILED", "解密失败：口令错误或数据已被篡改", { cause });
  }
}
