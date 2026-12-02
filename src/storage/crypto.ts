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
const SALT_BYTES = 16;
const IV_BYTES = 12;

type Bytes = Uint8Array<ArrayBuffer>;

/**
 * 已派生的会话密钥。
 *
 * 一次派生、多次加密：PBKDF2 很贵（~50ms），
 * 如果每次保存都重新派生，用户每打一个字都会卡一下。
 */
export interface StoreKey {
  key: CryptoKey;
  salt: Bytes;
  iterations: number;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function fromBase64(value: string): Bytes {
  const binary = atob(value);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(
  passphrase: string,
  salt: Bytes,
  iterations: number,
): Promise<CryptoKey> {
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

/** 派生会话密钥。不传 salt 时生成新的（用于新建档案）。 */
export async function deriveStoreKey(
  passphrase: string,
  salt?: Uint8Array<ArrayBuffer>,
  iterations: number = KDF_ITERATIONS,
): Promise<StoreKey> {
  const actualSalt = salt ?? crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await deriveAesKey(passphrase, actualSalt, iterations);
  return { key, salt: actualSalt, iterations };
}

/** 用已派生密钥加密。每次写入都用新的 IV。 */
export async function encryptWithKey(data: unknown, storeKey: StoreKey): Promise<EncryptedBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, storeKey.key, plaintext);

  return {
    v: 1,
    kdf: "PBKDF2-SHA256",
    iterations: storeKey.iterations,
    salt: toBase64(storeKey.salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
}

/** 用已派生密钥解密。口令错误或数据被篡改都会抛 `DECRYPT_FAILED`。 */
export async function decryptWithKey<T>(blob: EncryptedBlob, storeKey: StoreKey): Promise<T> {
  if (blob.v !== 1 || blob.kdf !== "PBKDF2-SHA256") {
    throw new LoomStorageError("UNSUPPORTED_SCHEMA", "不支持的加密容器版本");
  }

  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(blob.iv) },
      storeKey.key,
      fromBase64(blob.ciphertext),
    );
    return JSON.parse(new TextDecoder().decode(plaintext)) as T;
  } catch (cause) {
    throw new LoomStorageError("DECRYPT_FAILED", "解密失败：口令错误或数据已被篡改", { cause });
  }
}

/** 便捷封装：用口令直接加密（每次都会重新派生密钥，适合一次性场景）。 */
export async function encryptJSON(
  data: unknown,
  passphrase: string,
  options: { iterations?: number; salt?: Uint8Array<ArrayBuffer> } = {},
): Promise<EncryptedBlob> {
  const storeKey = await deriveStoreKey(passphrase, options.salt, options.iterations);
  return encryptWithKey(data, storeKey);
}

/** 便捷封装：用口令直接解密。 */
export async function decryptJSON<T>(blob: EncryptedBlob, passphrase: string): Promise<T> {
  if (blob.v !== 1 || blob.kdf !== "PBKDF2-SHA256") {
    throw new LoomStorageError("UNSUPPORTED_SCHEMA", "不支持的加密容器版本");
  }
  const storeKey = await deriveStoreKey(passphrase, fromBase64(blob.salt), blob.iterations);
  return decryptWithKey<T>(blob, storeKey);
}
