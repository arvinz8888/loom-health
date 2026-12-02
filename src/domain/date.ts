/** 日期工具。只处理日历日期（`YYYY-MM-DD`），不处理时区。 */

export interface YMD {
  year: number;
  month: number;
  day: number;
}

const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** 严格解析 `YYYY-MM-DD`；非法日期（如 2026-02-30）返回 null。 */
export function parseYMD(value: string): YMD | null {
  const m = YMD_RE.exec(value);
  if (!m) return null;

  const year = Number(m[1] ?? "");
  const month = Number(m[2] ?? "");
  const day = Number(m[3] ?? "");
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/**
 * 把生日格式化成"多大"。
 *
 * - 不满 1 个月：`X 天`
 * - 不满 1 岁：`X 个月`
 * - 1 岁：`1 岁` / `1 岁 6 个月`
 * - 2 岁及以上：`X 岁`（不再显示月份，卡片上要一眼读完）
 *
 * @param today 用户所在时区的"今天"。测试中固定传入。
 * @returns 生日非法或晚于今天时返回 null。
 */
export function formatAge(birthDate: string, today: Date): string | null {
  const birth = parseYMD(birthDate);
  if (!birth) return null;

  const t: YMD = {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  };

  let months = (t.year - birth.year) * 12 + (t.month - birth.month);
  if (t.day < birth.day) months -= 1;
  if (months < 0) return null;

  if (months === 0) {
    const days = Math.round(
      (Date.UTC(t.year, t.month - 1, t.day) - Date.UTC(birth.year, birth.month - 1, birth.day)) /
        DAY_MS,
    );
    return `${Math.max(0, days)} 天`;
  }

  if (months < 12) return `${months} 个月`;

  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years >= 2) return `${years} 岁`;
  return rest === 0 ? `${years} 岁` : `${years} 岁 ${rest} 个月`;
}

/** 取 Date 的日历部分（本地时区）。 */
export function toYMD(d: Date): YMD {
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

/** 负数表示 a 早于 b。 */
export function compareYMD(a: YMD, b: YMD): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/** 日期晚于 today 返回 true；日期非法返回 null。 */
export function isFuture(dateStr: string, today: Date): boolean | null {
  const d = parseYMD(dateStr);
  if (d === null) return null;
  return compareYMD(d, toYMD(today)) > 0;
}
