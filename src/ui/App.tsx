import { useState } from "react";
import { useLoom } from "./hooks/useLoom.js";
import { CardScreen } from "./screens/CardScreen.js";
import { EditScreen } from "./screens/EditScreen.js";
import { LockScreen } from "./screens/LockScreen.js";
import { OnboardingScreen } from "./screens/OnboardingScreen.js";

export function App() {
  const loom = useLoom();
  const [tab, setTab] = useState<"card" | "edit">("card");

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
        {tab === "card" ? (
          <CardScreen data={data} />
        ) : (
          <EditScreen data={data} onChange={loom.update} />
        )}
      </main>
    </div>
  );
}
