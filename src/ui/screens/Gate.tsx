import { type FormEvent, useState } from "react";

interface Props {
  hasDoc: boolean;
  error: string | null;
  onUnlock: (passphrase: string) => Promise<void>;
  onCreate: (passphrase: string) => Promise<void>;
}

/**
 * 口令门。
 *
 * 只有一件事：用口令打开本机加密档案。
 * 没有档案时，同一个口令就是新建。
 */
export function Gate({ hasDoc, error, onUnlock, onCreate }: Props) {
  const creating = !hasDoc;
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
    if (creating && passphrase !== confirm) {
      setLocalError("两次输入不一致");
      return;
    }

    setBusy(true);
    try {
      if (creating) {
        await onCreate(passphrase);
      } else {
        await onUnlock(passphrase);
      }
    } finally {
      setBusy(false);
    }
  }

  const shownError = localError ?? error;

  return (
    <div className="screen">
      <h1 className="brand">Loom</h1>
      <p className="tagline">{creating ? "设一个口令，开始记录" : "输入口令打开"}</p>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>口令</span>
          <input
            type="password"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            autoComplete={creating ? "new-password" : "current-password"}
            placeholder="至少 8 位"
          />
        </label>

        {creating && (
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
          {busy ? "处理中…" : creating ? "开始" : "打开"}
        </button>

        {shownError !== null && (
          <p className="error" role="alert">
            {shownError}
          </p>
        )}
      </form>

      <p className="hint">
        {creating
          ? "口令只在你脑子里。忘了就打不开，也没有人能帮你找回。"
          : "数据只在本机，加密保存。"}
      </p>
    </div>
  );
}
