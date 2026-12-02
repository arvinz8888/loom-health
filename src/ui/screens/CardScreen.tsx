import { type EmergencyCard, type Field, buildEmergencyCard } from "../../domain/card.js";
import { buildExportBundle, toExportJSON, toExportMarkdown } from "../../domain/export.js";
import { severityLabel } from "../../domain/labels.js";
import type { LoomDocument } from "../../storage/document.js";
import { downloadText, todayStamp } from "../download.js";

interface Props {
  data: LoomDocument;
}

function plain(field: Field<string>): string {
  return field.kind === "value" ? field.value : "未记录";
}

function AllergyRow({ card }: { card: EmergencyCard }) {
  if (card.allergies.kind === "value") {
    return (
      <ul className="chips">
        {card.allergies.value.map((a) => (
          <li key={a.substance} className={`chip ${a.severity}`}>
            {a.substance}
            <span className="chip-sub">{severityLabel(a.severity)}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (card.allergies.kind === "none") {
    return <span className="value">无已知过敏（已确认）</span>;
  }
  return <span className="value danger">未记录 —— 不代表无过敏</span>;
}

export function CardScreen({ data }: Props) {
  if (data.subject === null) return null;
  const child = data.subject;

  const card = buildEmergencyCard(
    {
      subject: child,
      allergies: data.allergies,
      conditions: data.conditions,
      medications: data.medications,
    },
    new Date(),
  );

  function exportAs(format: "json" | "md") {
    const bundle = buildExportBundle(
      {
        subject: child,
        allergies: data.allergies,
        conditions: data.conditions,
        visits: data.visits,
        medications: data.medications,
        evidence: data.evidence,
      },
      new Date().toISOString(),
    );
    if (format === "json") {
      downloadText(`loom-${todayStamp()}.json`, toExportJSON(bundle), "application/json");
    } else {
      downloadText(`loom-${todayStamp()}.md`, toExportMarkdown(bundle), "text/markdown");
    }
  }

  return (
    <article className="card" data-testid="emergency-card">
      <header className="card-head">
        <h2>{card.name}</h2>
        <span className="age">{plain(card.age)}</span>
      </header>

      <div className="row">
        <span className="label">血型</span>
        <span className="value">{plain(card.bloodType)}</span>
      </div>

      <div className="row">
        <span className="label">过敏</span>
        <AllergyRow card={card} />
      </div>

      <div className="row">
        <span className="label">慢病</span>
        {card.conditions.kind === "value" ? (
          <ul className="chips">
            {card.conditions.value.map((c) => (
              <li key={c.name} className="chip">
                {c.name}
              </li>
            ))}
          </ul>
        ) : (
          <span className="value muted">未记录</span>
        )}
      </div>

      <div className="row">
        <span className="label">在用药物</span>
        {card.medications.kind === "value" ? (
          <ul className="chips">
            {card.medications.value.map((m) => (
              <li key={m.name} className="chip">
                {m.name}
                {m.dose === undefined ? "" : ` ${m.dose}`}
              </li>
            ))}
          </ul>
        ) : (
          <span className="value muted">未记录</span>
        )}
      </div>

      <div className="row">
        <span className="label">紧急联系人</span>
        {card.contacts.length === 0 ? (
          <span className="value muted">未记录</span>
        ) : (
          <ul className="chips">
            {card.contacts.map((c) => (
              <li key={c.name} className="chip">
                {c.name}
                {c.relation === undefined ? "" : `（${c.relation}）`}
                <span className="chip-sub">{c.phoneMasked}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!card.complete && <p className="card-note">还有信息没填。不着急，现在这张卡已经能用了。</p>}

      <div className="actions">
        <button type="button" className="secondary" onClick={() => exportAs("md")}>
          导出 Markdown
        </button>
        <button type="button" className="secondary" onClick={() => exportAs("json")}>
          导出 JSON
        </button>
      </div>
    </article>
  );
}
