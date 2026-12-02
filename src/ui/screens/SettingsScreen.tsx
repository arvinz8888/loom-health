import { type ChangeEvent, useState } from "react";
import { downloadText, todayStamp } from "../download.js";

interface Props {
  version: string;
  onBackup: () => Promise<string>;
  onRestore: (raw: string, passphrase: string) => Promise<void>;
  onDestroy: () => Promise<void>;
}

export function SettingsScreen({ version, onBackup, onRestore, onDestroy }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [backupText, setBackupText] = useState<string | null>(null);
  const [backupName, setBackupName] = useState<string>("");
  const [restorePassphrase, setRestorePassphrase] = useState("");

  async function downloadBackup() {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const raw = await onBackup();
      downloadText(`loom-backup-${todayStamp()}.json`, raw, "application/json");
      setMessage("备份已下载。它用当前口令加密，请和口令一起保管。");
    } catch {
      setError("备份失败");
    } finally {
      setBusy(false);
    }
  }

  async function pickFile(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setMessage(null);
    const file = event.target.files?.[0];
    if (file === undefined) return;
    setBackupName(file.name);
    setBackupText(await file.text());
  }

  async function doRestore() {
    if (backupText === null) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      await onRestore(backupText, restorePassphrase);
      setMessage("已恢复。当前档案已被备份内容替换。");
      setBackupText(null);
      setBackupName("");
      setRestorePassphrase("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "恢复失败");
    } finally {
      setBusy(false);
    }
  }

  async function doDestroy() {
    const confirmed = window.confirm(
      "这会清空本机上的全部数据，且无法撤销。\n\n如果还没备份，请先取消并下载备份。\n\n确定要清空吗？",
    );
    if (!confirmed) return;
    setBusy(true);
    try {
      await onDestroy();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="edit">
      <section className="panel">
        <h3>备份</h3>
        <p className="muted small">
          备份是加密文件，用来原样恢复。它和「导出」不同：导出是明文，给人看。
        </p>
        <button type="button" className="secondary" onClick={downloadBackup} disabled={busy}>
          下载加密备份
        </button>
      </section>

      <section className="panel">
        <h3>从备份恢复</h3>
        <p className="muted small">恢复会覆盖当前档案。备份的口令可能和现在不同。</p>

        <label className="field">
          <span>备份文件</span>
          <input type="file" accept=".json,application/json" onChange={pickFile} />
        </label>

        {backupName !== "" && <p className="muted small">已选择：{backupName}</p>}

        <label className="field">
          <span>备份口令</span>
          <input
            type="password"
            value={restorePassphrase}
            onChange={(e) => setRestorePassphrase(e.target.value)}
          />
        </label>

        <button
          type="button"
          className="secondary"
          onClick={doRestore}
          disabled={busy || backupText === null || restorePassphrase === ""}
        >
          恢复
        </button>
      </section>

      <section className="panel danger-zone">
        <h3>清空本机数据</h3>
        <p className="muted small">删除后无法恢复。请先下载备份。</p>
        <button type="button" className="secondary danger" onClick={doDestroy} disabled={busy}>
          清空全部数据
        </button>
      </section>

      {(message ?? error) !== null && (
        <p
          className={error === null ? "notice" : "error"}
          role={error === null ? "status" : "alert"}
        >
          {error ?? message}
        </p>
      )}

      <section className="panel">
        <h3>关于</h3>
        <p className="muted small">Loom v{version} · 本地优先 · 数据不出本机</p>
      </section>
    </div>
  );
}
