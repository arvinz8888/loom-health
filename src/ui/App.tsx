import { useLoom } from "./hooks/useLoom.js";
import { CardScreen } from "./screens/CardScreen.js";
import { Gate } from "./screens/Gate.js";

export function App() {
  const loom = useLoom();

  if (loom.status === "loading") {
    return (
      <div className="screen">
        <p className="muted">正在读取…</p>
      </div>
    );
  }

  if (loom.status === "locked") {
    return (
      <Gate hasDoc={loom.hasDoc} error={loom.error} onUnlock={loom.unlock} onCreate={loom.create} />
    );
  }

  if (loom.data === null) return null;

  return <CardScreen data={loom.data} onChange={loom.update} onLock={loom.lock} />;
}
