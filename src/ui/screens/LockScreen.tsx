import { type FormEvent, useState } from "react";

interface Props {
  hasDoc: boolean;
  error: string | null;
  onUnlock: (passphrase: string) => Promise<void>;
  onCreate: (passphrase: string) => Promise<void>;
}

export function LockScreen({ hasDoc, error, onUnlock, onCreate }: Props) {
  const [mode, setMode] = useState<"unlock" | "create">(hasDoc ? "unlock" : "create");
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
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

    setBusy(true);
    try {
      if (mode === "create") {
        await onCreate(passphrase);
      } else {
        await onUnlock(passphrase);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="screen lock">
      <h1 className="brand">Loom</h1>
      <p className="tagline">本地优先的儿童健康账本</p>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>口令</span>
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
          {busy ? "处理中…" : mode === "create" ? "新建档案" : "打开"}
        </button>

        {(localError ?? error) !== null && (
          <p className="error" role="alert">
            {localError ?? error}
          </p>
        )}
      </form>

      {mode === "create" ? (
        <p className="hint warn">
          口令不保存在任何地方。忘记口令 = 数据无法恢复。请自己记牢，或写在纸上。
        </p>
      ) : (
        <p className="hint">数据在本机加密保存，不会上传。</p>
      )}

      <button
        className="link"
        type="button"
        onClick={() => {
          setMode(mode === "create" ? "unlock" : "create");
          setLocalError(null);
        }}
      >
        {mode === "create" ? "已有档案，用口令打开" : "新建一份档案"}
      </button>
    </div>
  );
}
