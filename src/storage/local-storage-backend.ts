import type { KeyValueBackend } from "./backend.js";

/**
 * 浏览器本地存储后端。
 *
 * 存的仍然是**密文**（见 store.ts），localStorage 只是搬运工。
 * 注意：localStorage 有 5MB 上限，v0.1 的数据量远低于此。
 */
export class LocalStorageBackend implements KeyValueBackend {
  private readonly prefix: string;

  constructor(prefix = "loom") {
    this.prefix = prefix;
  }

  private keyOf(key: string): string {
    return `${this.prefix}:${key}`;
  }

  async read(key: string): Promise<string | null> {
    return globalThis.localStorage.getItem(this.keyOf(key));
  }

  async write(key: string, value: string): Promise<void> {
    globalThis.localStorage.setItem(this.keyOf(key), value);
  }

  async remove(key: string): Promise<void> {
    globalThis.localStorage.removeItem(this.keyOf(key));
  }

  async list(): Promise<string[]> {
    const out: string[] = [];
    for (let i = 0; i < globalThis.localStorage.length; i += 1) {
      const k = globalThis.localStorage.key(i);
      if (k?.startsWith(`${this.prefix}:`)) {
        out.push(k.slice(this.prefix.length + 1));
      }
    }
    return out.sort();
  }
}

export function hasStoredDocument(backend: KeyValueBackend, key: string): Promise<boolean> {
  return backend.read(key).then((v) => v !== null);
}
