import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createBackup, restoreBackup } from "../../storage/backup.js";
import { type LoomDocument, emptyDocument } from "../../storage/document.js";
import { LoomStorageError } from "../../storage/errors.js";
import { LocalStorageBackend } from "../../storage/local-storage-backend.js";
import {
  STORAGE_KEY,
  type StoreSession,
  createSession,
  destroyAll,
  openSession,
  saveWithSession,
} from "../../storage/store.js";

export type LoomStatus = "loading" | "locked" | "unlocked";

export interface UseLoomResult {
  status: LoomStatus;
  hasDoc: boolean;
  data: LoomDocument | null;
  error: string | null;
  unlock: (passphrase: string) => Promise<void>;
  create: (passphrase: string) => Promise<void>;
  update: (mutator: (doc: LoomDocument) => LoomDocument) => void;
  lock: () => void;
  /** 生成加密备份文本（使用当前口令） */
  backup: () => Promise<string>;
  /** 从备份文本恢复（备份自己的口令可能与当前不同） */
  restore: (raw: string, passphrase: string) => Promise<void>;
  /** 清空本机全部数据 */
  destroy: () => Promise<void>;
  /** 锁定状态下的灾难恢复：用备份口令建立新会话并写入 */
  recover: (raw: string, passphrase: string) => Promise<void>;
}

export function useLoom(): UseLoomResult {
  const backend = useMemo(() => new LocalStorageBackend("loom"), []);
  const [status, setStatus] = useState<LoomStatus>("loading");
  const [hasDoc, setHasDoc] = useState(false);
  const [data, setData] = useState<LoomDocument | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dataRef = useRef<LoomDocument | null>(null);
  const sessionRef = useRef<StoreSession | null>(null);
  const passphraseRef = useRef<string | null>(null);
  /**
   * 串行化写入队列。
   *
   * 两个作用：
   * 1. 保证"界面显示的状态"一定已经落盘（否则刷新即丢数据）
   * 2. 保证连续编辑不会互相覆盖（后一次基于前一次的最新结果）
   */
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let alive = true;
    backend
      .read(STORAGE_KEY)
      .then((raw) => {
        if (!alive) return;
        setHasDoc(raw !== null);
        setStatus("locked");
      })
      .catch(() => {
        if (!alive) return;
        setError("无法读取本地存储");
        setStatus("locked");
      });
    return () => {
      alive = false;
    };
  }, [backend]);

  const unlock = useCallback(
    async (passphrase: string) => {
      setError(null);
      try {
        const opened = await openSession(backend, passphrase);
        if (opened === null) {
          setError("没有找到档案，请先新建");
          return;
        }
        sessionRef.current = opened.session;
        passphraseRef.current = passphrase;
        dataRef.current = opened.document;
        setData(opened.document);
        setStatus("unlocked");
      } catch (cause) {
        setError(cause instanceof LoomStorageError ? cause.message : "打开失败：未知错误");
      }
    },
    [backend],
  );

  const create = useCallback(
    async (passphrase: string) => {
      setError(null);
      try {
        const session = await createSession(passphrase);
        const document = emptyDocument(new Date().toISOString());
        await saveWithSession(backend, document, session);
        sessionRef.current = session;
        passphraseRef.current = passphrase;
        dataRef.current = document;
        setData(document);
        setHasDoc(true);
        setStatus("unlocked");
      } catch {
        setError("创建失败：无法写入本地存储");
      }
    },
    [backend],
  );

  const update = useCallback(
    (mutator: (doc: LoomDocument) => LoomDocument) => {
      queueRef.current = queueRef.current
        .then(async () => {
          const previous = dataRef.current;
          const session = sessionRef.current;
          if (previous === null || session === null) return;

          const next = { ...mutator(previous), updatedAt: new Date().toISOString() };
          await saveWithSession(backend, next, session);
          dataRef.current = next;
          setData(next);
        })
        .catch(() => {
          setError("保存失败：改动没有写入磁盘");
        });
    },
    [backend],
  );

  const lock = useCallback(() => {
    dataRef.current = null;
    sessionRef.current = null;
    passphraseRef.current = null;
    setData(null);
    setStatus("locked");
  }, []);

  const backup = useCallback(async () => {
    const current = dataRef.current;
    const pass = passphraseRef.current;
    if (current === null || pass === null) {
      throw new Error("请先解锁");
    }
    return createBackup(current, pass);
  }, []);

  const restore = useCallback(
    async (raw: string, passphrase: string) => {
      setError(null);
      const restored = await restoreBackup(raw, passphrase);
      const session = sessionRef.current;
      if (session === null) {
        throw new Error("请先解锁再恢复");
      }
      await saveWithSession(backend, restored, session);
      dataRef.current = restored;
      setData(restored);
    },
    [backend],
  );

  const destroy = useCallback(async () => {
    await destroyAll(backend);
    dataRef.current = null;
    sessionRef.current = null;
    passphraseRef.current = null;
    setData(null);
    setHasDoc(false);
    setStatus("locked");
  }, [backend]);

  const recover = useCallback(
    async (raw: string, passphrase: string) => {
      setError(null);
      try {
        const document = await restoreBackup(raw, passphrase);
        const session = await createSession(passphrase);
        await saveWithSession(backend, document, session);
        sessionRef.current = session;
        passphraseRef.current = passphrase;
        dataRef.current = document;
        setData(document);
        setHasDoc(true);
        setStatus("unlocked");
      } catch (cause) {
        setError(cause instanceof LoomStorageError ? cause.message : "恢复失败");
        throw cause;
      }
    },
    [backend],
  );

  return {
    status,
    hasDoc,
    data,
    error,
    unlock,
    create,
    update,
    lock,
    backup,
    restore,
    destroy,
    recover,
  };
}
