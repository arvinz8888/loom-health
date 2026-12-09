import { type FormEvent, useState } from "react";
import { buildEmergencyCard } from "../../domain/card.js";
import { parseYMD } from "../../domain/date.js";
import { severityLabel } from "../../domain/labels.js";
import type { BloodType, Severity } from "../../domain/types.js";
import type { LoomDocument } from "../../storage/document.js";
import { copyText } from "../copy.js";

interface Props {
  data: LoomDocument;
  onChange: (mutator: (doc: LoomDocument) => LoomDocument) => void;
  onLock: () => void;
}

const nowIso = () => new Date().toISOString();
const source = () => ({ speaker: "parent" as const, recordedAt: nowIso(), evidenceIds: [] });

const SEVERITIES: readonly Severity[] = ["severe", "moderate", "mild", "unknown"];

/**
 * 一屏。就一张卡。
 *
 * 没有标签页、没有设置、没有向导。
 * 没填过信息时，直接就是编辑状态。
 */
export function CardScreen({ data, onChange, onLock }: Props) {
  const subject = data.subject;

  const [editing, setEditing] = useState(subject === null);
  const [name, setName] = useState(subject?.name ?? "");
  const [birthDate, setBirthDate] = useState(subject?.birthDate ?? "");
  const [bloodType, setBloodType] = useState<"" | BloodType>(subject?.bloodType ?? "");
  const [allergyText, setAllergyText] = useState("");
  const [allergySeverity, setAllergySeverity] = useState<Severity>("severe");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeAllergies = data.allergies.filter((a) => a.retractedAt === undefined);

  function saveIdentity(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (name.trim() === "") {
      setError("请填写名字");
      return;
    }
    if (parseYMD(birthDate) === null) {
      setError("请填写正确的生日");
      return;
    }

    const now = nowIso();
    onChange((doc) => ({
      ...doc,
      subject: {
        id: doc.subject?.id ?? crypto.randomUUID(),
        name: name.trim(),
        birthDate,
        emergencyContacts: doc.subject?.emergencyContacts ?? [],
        createdAt: doc.subject?.createdAt ?? now,
        updatedAt: now,
        ...(doc.subject?.allergiesReviewedAt === undefined
          ? {}
          : { allergiesReviewedAt: doc.subject.allergiesReviewedAt }),
        ...(bloodType === "" ? {} : { bloodType }),
      },
    }));
    setEditing(false);
  }

  function addAllergy(event: FormEvent) {
    event.preventDefault();
    const substance = allergyText.trim();
    if (substance === "" || subject === null) return;

    onChange((doc) => ({
      ...doc,
      allergies: [
        ...doc.allergies,
        {
          id: crypto.randomUUID(),
          subjectId: subject.id,
          substance,
          severity: allergySeverity,
          status: "active",
          sources: [source()],
        },
      ],
    }));
    setAllergyText("");
  }

  function addContact(event: FormEvent) {
    event.preventDefault();
    const person = contactName.trim();
    const phone = contactPhone.trim();
    if (person === "" || phone === "" || subject === null) return;

    onChange((doc) =>
      doc.subject === null
        ? doc
        : {
            ...doc,
            subject: {
              ...doc.subject,
              emergencyContacts: [
                ...doc.subject.emergencyContacts,
                { id: crypto.randomUUID(), name: person, phone },
              ],
              updatedAt: nowIso(),
            },
          },
    );
    setContactName("");
    setContactPhone("");
  }

  async function share() {
    if (card === null) return;
    const ok = await copyText(cardText);
    setMessage(ok ? "已复制，可以粘贴发出去" : "复制失败，请手动选择文字");
    setTimeout(() => setMessage(null), 3000);
  }

  if (subject === null || editing) {
    return (
      <div className="screen">
        <h1 className="brand">{subject === null ? "填三个格子" : "编辑"}</h1>

        <form className="form" onSubmit={saveIdentity}>
          <label className="field">
            <span>名字</span>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <label className="field">
            <span>生日</span>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </label>

          <label className="field">
            <span>血型（可空）</span>
            <select
              aria-label="血型"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value as "" | BloodType)}
            >
              <option value="">未记录</option>
              {(["A", "B", "AB", "O"] as const).map((b) => (
                <option key={b} value={b}>
                  {b} 型
                </option>
              ))}
            </select>
          </label>

          <button className="primary" type="submit">
            {subject === null ? "生成卡" : "保存"}
          </button>

          {error !== null && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </form>

        {subject !== null && (
          <>
            <section className="section">
              <h2>过敏</h2>
              {activeAllergies.length === 0 ? (
                <p className="muted">
                  {subject.allergiesReviewedAt === undefined
                    ? "未记录 —— 不代表无过敏"
                    : "无已知过敏"}
                </p>
              ) : (
                <ul className="list">
                  {activeAllergies.map((a) => (
                    <li key={a.id}>
                      <span>
                        {a.substance}
                        <span className="muted"> · {severityLabel(a.severity)}</span>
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

              <form className="row-form" onSubmit={addAllergy}>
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
                      {severityLabel(s)}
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
                  onClick={() =>
                    onChange((doc) =>
                      doc.subject === null
                        ? doc
                        : {
                            ...doc,
                            subject: {
                              ...doc.subject,
                              allergiesReviewedAt: nowIso(),
                              updatedAt: nowIso(),
                            },
                          },
                    )
                  }
                >
                  确认：目前没有已知过敏
                </button>
              )}
            </section>

            <section className="section">
              <h2>紧急联系人</h2>
              {subject.emergencyContacts.length > 0 && (
                <ul className="list">
                  {subject.emergencyContacts.map((c) => (
                    <li key={c.id}>
                      <span>
                        {c.name} · {c.phone}
                      </span>
                      <button
                        type="button"
                        className="link danger"
                        onClick={() =>
                          onChange((doc) =>
                            doc.subject === null
                              ? doc
                              : {
                                  ...doc,
                                  subject: {
                                    ...doc.subject,
                                    emergencyContacts: doc.subject.emergencyContacts.filter(
                                      (x) => x.id !== c.id,
                                    ),
                                    updatedAt: nowIso(),
                                  },
                                },
                          )
                        }
                      >
                        删除
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form className="row-form" onSubmit={addContact}>
                <input
                  placeholder="姓名"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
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

            <button type="button" className="link" onClick={() => setEditing(false)}>
              完成
            </button>
          </>
        )}
      </div>
    );
  }

  const card = buildEmergencyCard(
    {
      subject,
      allergies: data.allergies,
      conditions: [],
      medications: [],
    },
    new Date(),
  );

  const age = card.age.kind === "value" ? card.age.value : "年龄未记录";

  const cardText = [
    `${subject.name} · ${age}`,
    card.bloodType.kind === "value" ? `血型：${card.bloodType.value}` : null,
    card.allergies.kind === "value"
      ? `过敏：${card.allergies.value.map((a) => `${a.substance}（${severityLabel(a.severity)}）`).join("、")}`
      : card.allergies.kind === "none"
        ? "过敏：无已知过敏"
        : "过敏：未记录",
    card.contacts.length > 0
      ? `紧急联系人：${card.contacts.map((c) => `${c.name} ${c.phoneMasked}`).join("；")}`
      : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return (
    <div className="screen">
      <div className="card" data-testid="emergency-card">
        <header className="card-head">
          <h1>{card.name}</h1>
          <span className="age">{age}</span>
        </header>

        <div className="row">
          <span className="label">血型</span>
          <span className="value">
            {card.bloodType.kind === "value" ? card.bloodType.value : "未记录"}
          </span>
        </div>

        <div className="row">
          <span className="label">过敏</span>
          {card.allergies.kind === "value" ? (
            <ul className="chips">
              {card.allergies.value.map((a) => (
                <li key={a.substance} className={`chip ${a.severity}`}>
                  {a.substance}
                  <span className="chip-sub">{severityLabel(a.severity)}</span>
                </li>
              ))}
            </ul>
          ) : card.allergies.kind === "none" ? (
            <span className="value">无已知过敏</span>
          ) : (
            <span className="value danger">未记录 —— 不代表无过敏</span>
          )}
        </div>

        <div className="row">
          <span className="label">联系人</span>
          {card.contacts.length === 0 ? (
            <span className="value muted">未记录</span>
          ) : (
            <ul className="chips">
              {card.contacts.map((c) => (
                <li key={c.name} className="chip">
                  {c.name}
                  <span className="chip-sub">{c.phoneMasked}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card-actions">
        <button type="button" className="primary" onClick={share}>
          复制给医生
        </button>
        <button type="button" className="secondary" onClick={() => setEditing(true)}>
          编辑
        </button>
        <button type="button" className="secondary" onClick={onLock}>
          锁定
        </button>
      </div>

      {message !== null && <output className="notice">{message}</output>}
    </div>
  );
}
