import { type FormEvent, useState } from "react";
import { parseYMD } from "../../domain/date.js";
import type { BloodType, Subject } from "../../domain/types.js";

interface Props {
  onDone: (subject: Subject) => void;
}

const BLOOD_TYPES: readonly BloodType[] = ["A", "B", "AB", "O"];

export function OnboardingScreen({ onDone }: Props) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [bloodType, setBloodType] = useState<"" | BloodType>("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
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

    const now = new Date().toISOString();
    onDone({
      id: crypto.randomUUID(),
      name: name.trim(),
      birthDate,
      ...(bloodType === "" ? {} : { bloodType }),
      emergencyContacts: [],
      createdAt: now,
      updatedAt: now,
    });
  }

  return (
    <div className="screen onboarding">
      <p className="step">第 1 步，共 2 步</p>
      <h1>这是谁的健康档案？</h1>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>名字</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="field">
          <span>生日</span>
          <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
        </label>

        <label className="field">
          <span>血型（可跳过）</span>
          <select
            aria-label="血型"
            value={bloodType}
            onChange={(e) => setBloodType(e.target.value as "" | BloodType)}
          >
            <option value="">未记录</option>
            {BLOOD_TYPES.map((b) => (
              <option key={b} value={b}>
                {b} 型
              </option>
            ))}
          </select>
        </label>

        <button className="primary" type="submit">
          生成急救卡
        </button>

        {error !== null && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>

      <p className="hint">下一步再填过敏与慢病。现在这张卡已经可以用了。</p>
    </div>
  );
}
