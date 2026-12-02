import { type ChangeEvent, type FormEvent, useState } from "react";

interface Props {
  hasDoc: boolean;
  error: string | null;
  onUnlock: (passphrase: string) => Promise<void>;
  onCreate: (passphrase: string) => Promise<void>;
  onRecover: (raw: string, passphrase: string) => Promise<void>;
}

type Mode = "unlock" | "create" | "recover";

export function LockScreen({ hasDoc, error, onUnlock, onCreate, onRecover }: Props) {
  const [mode, setMode] = useState<Mode>(hasDoc ? "unlock" : "create");
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [backupRaw, setBackupRaw] = useState<string | null>(null);
  const [backupName, setBackupName] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLocalError(null);

    if (passphrase.length < 8) {
      setLocalError("口令至少 8 位");
      return;
    }
    if (mode === "create" && passphrase !== confirm) {
      setLocalError("两次输入不一致");
      return;
    }
    if (mode === "recover" && backupRaw === null) {
      setLocalError("请先选择备份文件");
      return;
    }

    setBusy(true);
    try {
      if (mode === "create") {
        await onCreate(passphrase);
      } else if (mode === "unlock") {
        await onUnlock(passphrase);
      } else if (backupRaw !== null) {
        await onRecover(backupRaw, passphrase);
      }
    } finally {
      setBusy(false);
    }
  }

  async function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file === undefined) return;
    setBackupName(file.name);
    setBackupRaw(await file.text());
  }

  const shownError = localError ?? error;

  return (
    <div className="screen lock">
      <h1 className="brand">Loom</h1>
      <p className="tagline">本地优先的儿童健康账本</p>

      <form className="form" onSubmit={submit}>
        {mode === "recover" && (
          <label className="field">
            <span>备份文件</span>
            <input type="file" accept=".json,application/json" onChange={pickFile} />
          </label>
        )}

        {backupName !== "" && mode === "recover" && (
          <p className="muted small">已选择：{backupName}</p>
        )}

        <label className="field">
          <span>{mode === "recover" ? "备份口令" : "口令"}</span>
          <input
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            autoComplete={mode === "create" ? "new-password" : "current-password"}
            placeholder="至少 8 位"
          />
        </label>

        {mode === "create" && (
          <label className="field">
            <span>再输一次</span>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </label>
        )}

        <button className="primary" type="submit" disabled={busy}>
          {busy
            ? "处理中…"
            : mode === "create"
              ? "新建档案"
              : mode === "recover"
                ? "恢复并打开"
                : "打开"}
        </button>

        {shownError !== null && (
          <p className="error" role="alert">
            {shownError}
          </p>
        )}
      </form>

      {mode === "create" && (
        <p className="hint warn">
          口令不保存在任何地方。忘记口令 = 数据无法恢复。请自己记牢，或写在纸上。
        </p>
      )}
      {mode === "unlock" && <p className="hint">数据在本机加密保存，不会上传。</p>}
      {mode === "recover" && (
        <p className="hint">
          如果你换了设备或清空了数据，用备份文件 + 当时的口令恢复。恢复后用这份口令继续打开。
        </p>
      )}

      <div className="lock-links">
        {mode !== "create" && (
          <button
            className="link"
            type="button"
            onClick={() => {
              setMode("create");
              setLocalError(null);
            }}
          >
            新建一份档案
          </button>
        )}
        {mode !== "unlock" && hasDoc && (
          <button
            className="link"
            type="button"
            onClick={() => {
              setMode("unlock");
              setLocalError(null);
            }}
          >
            已有档案，用口令打开
          </button>
        )}
        {mode !== "recover" && (
          <button
            className="link"
            type="button"
            onClick={() => {
              setMode("recover");
              setLocalError(null);
            }}
          >
            从备份恢复
          </button>
        )}
      </div>
    </div>
  );
}
