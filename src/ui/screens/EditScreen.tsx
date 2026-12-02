import { type FormEvent, useState } from "react";
import type { BloodType, Severity, Subject } from "../../domain/types.js";
import type { LoomDocument } from "../../storage/document.js";

interface Props {
  data: LoomDocument;
  onChange: (mutator: (doc: LoomDocument) => LoomDocument) => void;
}

const nowIso = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const today = () => nowIso().slice(0, 10);
const source = () => ({ speaker: "parent" as const, recordedAt: nowIso(), evidenceIds: [] });

const SEVERITIES: readonly Severity[] = ["severe", "moderate", "mild", "unknown"];
const SEVERITY_TEXT: Record<Severity, string> = {
  severe: "严重",
  moderate: "中度",
  mild: "轻度",
  unknown: "程度未知",
};

export function EditScreen({ data, onChange }: Props) {
  const subject = data.subject;

  const [allergyText, setAllergyText] = useState("");
  const [allergySeverity, setAllergySeverity] = useState<Severity>("unknown");

  const [conditionText, setConditionText] = useState("");

  const [medName, setMedName] = useState("");
  const [medDose, setMedDose] = useState("");

  const [visitDate, setVisitDate] = useState(today());
  const [visitOrg, setVisitOrg] = useState("");
  const [visitDept, setVisitDept] = useState("");
  const [visitDiagnosis, setVisitDiagnosis] = useState("");

  const [contactName, setContactName] = useState("");
  const [contactRelation, setContactRelation] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  if (subject === null) return null;

  function setSubject(patch: (s: Subject) => Subject) {
    onChange((doc) =>
      doc.subject === null
        ? doc
        : { ...doc, subject: { ...patch(doc.subject), updatedAt: nowIso() } },
    );
  }

  function changeBloodType(value: string) {
    setSubject((s) => ({
      id: s.id,
      name: s.name,
      birthDate: s.birthDate,
      emergencyContacts: s.emergencyContacts,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      ...(s.allergiesReviewedAt === undefined
        ? {}
        : { allergiesReviewedAt: s.allergiesReviewedAt }),
      ...(value === "" ? {} : { bloodType: value as BloodType }),
    }));
  }

  function addAllergy(event: FormEvent) {
    event.preventDefault();
    const substance = allergyText.trim();
    if (substance === "") return;
    const id = subject?.id ?? "";
    onChange((doc) => ({
      ...doc,
      allergies: [
        ...doc.allergies,
        {
          id: newId(),
          subjectId: id,
          substance,
          severity: allergySeverity,
          status: "active",
          sources: [source()],
        },
      ],
    }));
    setAllergyText("");
    setAllergySeverity("unknown");
  }

  function addCondition(event: FormEvent) {
    event.preventDefault();
    const name = conditionText.trim();
    if (name === "") return;
    const id = subject?.id ?? "";
    onChange((doc) => ({
      ...doc,
      conditions: [
        ...doc.conditions,
        { id: newId(), subjectId: id, name, status: "active", sources: [source()] },
      ],
    }));
    setConditionText("");
  }

  function addMedication(event: FormEvent) {
    event.preventDefault();
    const name = medName.trim();
    if (name === "") return;
    const id = subject?.id ?? "";
    const dose = medDose.trim();
    onChange((doc) => ({
      ...doc,
      medications: [
        ...doc.medications,
        {
          id: newId(),
          subjectId: id,
          name,
          ...(dose === "" ? {} : { dose }),
          startedAt: today(),
          status: "active",
          sources: [source()],
        },
      ],
    }));
    setMedName("");
    setMedDose("");
  }

  function addVisit(event: FormEvent) {
    event.preventDefault();
    if (visitOrg.trim() === "") return;
    const id = subject?.id ?? "";
    const dept = visitDept.trim();
    const diagnosis = visitDiagnosis.trim();
    onChange((doc) => ({
      ...doc,
      visits: [
        ...doc.visits,
        {
          id: newId(),
          subjectId: id,
          occurredAt: visitDate,
          organization: visitOrg.trim(),
          ...(dept === "" ? {} : { department: dept }),
          ...(diagnosis === "" ? {} : { diagnosis }),
          sources: [source()],
        },
      ],
    }));
    setVisitOrg("");
    setVisitDept("");
    setVisitDiagnosis("");
  }

  function addContact(event: FormEvent) {
    event.preventDefault();
    const name = contactName.trim();
    const phone = contactPhone.trim();
    if (name === "" || phone === "") return;
    const relation = contactRelation.trim();
    setSubject((s) => ({
      ...s,
      emergencyContacts: [
        ...s.emergencyContacts,
        { id: newId(), name, phone, ...(relation === "" ? {} : { relation }) },
      ],
    }));
    setContactName("");
    setContactRelation("");
    setContactPhone("");
  }

  const activeAllergies = data.allergies.filter((a) => a.retractedAt === undefined);
  const activeConditions = data.conditions.filter((c) => c.retractedAt === undefined);
  const activeMeds = data.medications.filter((m) => m.retractedAt === undefined);
  const activeVisits = data.visits.filter((v) => v.retractedAt === undefined);

  return (
    <div className="edit">
      <section className="panel">
        <h3>基本信息</h3>
        <label className="field">
          <span>名字</span>
          <input
            value={subject.name}
            onChange={(e) => {
              const name = e.target.value;
              setSubject((s) => ({ ...s, name }));
            }}
          />
        </label>
        <label className="field">
          <span>生日</span>
          <input
            type="date"
            value={subject.birthDate}
            onChange={(e) => {
              const birthDate = e.target.value;
              setSubject((s) => ({ ...s, birthDate }));
            }}
          />
        </label>
        <label className="field">
          <span>血型</span>
          <select
            aria-label="血型"
            value={subject.bloodType ?? ""}
            onChange={(e) => changeBloodType(e.target.value)}
          >
            <option value="">未记录</option>
            {(["A", "B", "AB", "O"] as const).map((b) => (
              <option key={b} value={b}>
                {b} 型
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="panel">
        <h3>过敏</h3>
        {activeAllergies.length === 0 ? (
          <p className="muted">
            {subject.allergiesReviewedAt === undefined ? "未记录 —— 不代表无过敏" : "无已知过敏"}
          </p>
        ) : (
          <ul className="list">
            {activeAllergies.map((a) => (
              <li key={a.id}>
                <span>
                  {a.substance}
                  <span className="muted"> · {SEVERITY_TEXT[a.severity]}</span>
                </span>
                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    onChange((doc) => ({
                      ...doc,
                      allergies: doc.allergies.map((x) =>
                        x.id === a.id ? { ...x, retractedAt: nowIso() } : x,
                      ),
                    }))
                  }
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}

        <form className="inline-form" onSubmit={addAllergy}>
          <input
            placeholder="过敏原，如 青霉素"
            value={allergyText}
            onChange={(e) => setAllergyText(e.target.value)}
          />
          <select
            aria-label="严重程度"
            value={allergySeverity}
            onChange={(e) => setAllergySeverity(e.target.value as Severity)}
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {SEVERITY_TEXT[s]}
              </option>
            ))}
          </select>
          <button type="submit" className="secondary">
            添加
          </button>
        </form>

        {subject.allergiesReviewedAt === undefined && (
          <button
            type="button"
            className="link"
            onClick={() => setSubject((s) => ({ ...s, allergiesReviewedAt: nowIso() }))}
          >
            我确认过：目前没有已知过敏
          </button>
        )}
      </section>

      <section className="panel">
        <h3>慢病与长期状况</h3>
        {activeConditions.length === 0 ? (
          <p className="muted">未记录</p>
        ) : (
          <ul className="list">
            {activeConditions.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    onChange((doc) => ({
                      ...doc,
                      conditions: doc.conditions.map((x) =>
                        x.id === c.id ? { ...x, retractedAt: nowIso() } : x,
                      ),
                    }))
                  }
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-form" onSubmit={addCondition}>
          <input
            placeholder="如 哮喘"
            value={conditionText}
            onChange={(e) => setConditionText(e.target.value)}
          />
          <button type="submit" className="secondary">
            添加
          </button>
        </form>
      </section>

      <section className="panel">
        <h3>在用药物</h3>
        {activeMeds.length === 0 ? (
          <p className="muted">未记录</p>
        ) : (
          <ul className="list">
            {activeMeds.map((m) => (
              <li key={m.id}>
                <span>
                  {m.name}
                  {m.dose === undefined ? "" : ` · ${m.dose}`}
                </span>
                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    onChange((doc) => ({
                      ...doc,
                      medications: doc.medications.map((x) =>
                        x.id === m.id ? { ...x, retractedAt: nowIso() } : x,
                      ),
                    }))
                  }
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-form" onSubmit={addMedication}>
          <input placeholder="药名" value={medName} onChange={(e) => setMedName(e.target.value)} />
          <input
            placeholder="剂量（可空）"
            value={medDose}
            onChange={(e) => setMedDose(e.target.value)}
          />
          <button type="submit" className="secondary">
            添加
          </button>
        </form>
      </section>

      <section className="panel">
        <h3>就医记录</h3>
        {activeVisits.length === 0 ? (
          <p className="muted">未记录</p>
        ) : (
          <ul className="list">
            {activeVisits.map((v) => (
              <li key={v.id}>
                <span>
                  {v.occurredAt} · {v.organization}
                  {v.diagnosis === undefined ? "" : ` · ${v.diagnosis}`}
                </span>
                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    onChange((doc) => ({
                      ...doc,
                      visits: doc.visits.map((x) =>
                        x.id === v.id ? { ...x, retractedAt: nowIso() } : x,
                      ),
                    }))
                  }
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-form" onSubmit={addVisit}>
          <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
          <input
            placeholder="机构"
            value={visitOrg}
            onChange={(e) => setVisitOrg(e.target.value)}
          />
          <input
            placeholder="科室（可空）"
            value={visitDept}
            onChange={(e) => setVisitDept(e.target.value)}
          />
          <input
            placeholder="诊断（可空，原文）"
            value={visitDiagnosis}
            onChange={(e) => setVisitDiagnosis(e.target.value)}
          />
          <button type="submit" className="secondary">
            添加
          </button>
        </form>
      </section>

      <section className="panel">
        <h3>紧急联系人</h3>
        {subject.emergencyContacts.length === 0 ? (
          <p className="muted">未记录</p>
        ) : (
          <ul className="list">
            {subject.emergencyContacts.map((c) => (
              <li key={c.id}>
                <span>
                  {c.name}
                  {c.relation === undefined ? "" : `（${c.relation}）`} · {c.phone}
                </span>
                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    setSubject((s) => ({
                      ...s,
                      emergencyContacts: s.emergencyContacts.filter((x) => x.id !== c.id),
                    }))
                  }
                >
                  删除
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-form" onSubmit={addContact}>
          <input
            placeholder="姓名"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />
          <input
            placeholder="关系（可空）"
            value={contactRelation}
            onChange={(e) => setContactRelation(e.target.value)}
          />
          <input
            placeholder="电话"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
          <button type="submit" className="secondary">
            添加
          </button>
        </form>
      </section>
    </div>
  );
}
