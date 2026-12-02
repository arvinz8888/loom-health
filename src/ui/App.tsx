import { useEffect, useState } from "react";
import { VERSION } from "../version.js";
import { useLoom } from "./hooks/useLoom.js";
import { CardScreen } from "./screens/CardScreen.js";
import { EditScreen } from "./screens/EditScreen.js";
import { LockScreen } from "./screens/LockScreen.js";
import { OnboardingScreen } from "./screens/OnboardingScreen.js";
import { SettingsScreen } from "./screens/SettingsScreen.js";

type Tab = "card" | "edit" | "settings";

export function App() {
  const loom = useLoom();
  const [tab, setTab] = useState<Tab>("card");

  // 解锁 / 恢复之后，总是先看到急救卡
  useEffect(() => {
    if (loom.status === "unlocked") setTab("card");
  }, [loom.status]);

  if (loom.status === "loading") {
    return (
      <div className="screen">
        <p className="muted">正在读取本地数据…</p>
      </div>
    );
  }

  if (loom.status === "locked") {
    return (
      <LockScreen
        hasDoc={loom.hasDoc}
        error={loom.error}
        onUnlock={loom.unlock}
        onCreate={loom.create}
        onRecover={loom.recover}
      />
    );
  }

  const data = loom.data;
  if (data === null) return null;

  if (data.subject === null) {
    return (
      <OnboardingScreen
        onDone={(subject) => {
          loom.update((doc) => ({ ...doc, subject }));
        }}
      />
    );
  }

  return (
    <div className="app">
      <nav className="tabs">
        <button
          type="button"
          className={tab === "card" ? "tab active" : "tab"}
          onClick={() => setTab("card")}
        >
          急救卡
        </button>
        <button
          type="button"
          className={tab === "edit" ? "tab active" : "tab"}
          onClick={() => setTab("edit")}
        >
          记录
        </button>
        <button
          type="button"
          className={tab === "settings" ? "tab active" : "tab"}
          onClick={() => setTab("settings")}
        >
          更多
        </button>
        <button type="button" className="tab lock" onClick={loom.lock}>
          锁定
        </button>
      </nav>

      <main className="content">
        {loom.error !== null && (
          <p className="error" role="alert">
            {loom.error}
          </p>
        )}
        {tab === "card" && <CardScreen data={data} />}
        {tab === "edit" && <EditScreen data={data} onChange={loom.update} />}
        {tab === "settings" && (
          <SettingsScreen
            version={VERSION}
            onBackup={loom.backup}
            onRestore={loom.restore}
            onDestroy={loom.destroy}
          />
        )}
      </main>
    </div>
  );
}
