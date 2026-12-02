/**
 * 存储后端的最小接口。
 *
 * 只做"按 key 存取字符串"，不关心内容是明文还是密文。
 * 这样 OPFS / IndexedDB / 内存 / 文件都能作为实现。
 */
export interface KeyValueBackend {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  list(): Promise<string[]>;
}

/** 内存后端：用于测试与演示。刷新页面即丢失。 */
export class MemoryBackend implements KeyValueBackend {
  private readonly map = new Map<string, string>();

  async read(key: string): Promise<string | null> {
    return this.map.get(key) ?? null;
  }

  async write(key: string, value: string): Promise<void> {
    this.map.set(key, value);
  }

  async remove(key: string): Promise<void> {
    this.map.delete(key);
  }

  async list(): Promise<string[]> {
    return [...this.map.keys()].sort();
  }
}
