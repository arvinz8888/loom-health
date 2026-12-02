/** 存储错误。typed error，不抛裸字符串。 */
export type StorageErrorCode =
  | "DECRYPT_FAILED"
  | "MALFORMED_DATA"
  | "UNSUPPORTED_SCHEMA"
  | "NOT_FOUND"
  | "BACKEND_FAILED";

export class LoomStorageError extends Error {
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "LoomStorageError";
    this.code = code;
  }
}
