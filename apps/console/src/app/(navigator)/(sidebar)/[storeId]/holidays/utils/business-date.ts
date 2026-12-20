/**
 * 영업일 키("YYYY-MM-DD") 계산. 백엔드 common/business-hours/business-day.ts와 같은 규칙이다.
 * 매장 타임존 시각이 영업일 경계(cutoff) 이전이면 전날 영업일로 본다 — 새벽 2시는 아직 "어제" 장사다.
 */

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

const toDateKey = (year: number, month: number, day: number) =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

function parseDateKey(dateKey: string) {
  const [year = 0, month = 1, day = 1] = dateKey.split("-").map(Number);
  return { year, month, day };
}

export function businessDateOf(
  now: Date,
  timezone: string,
  businessDayCutoff: number
): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  const calendarDate = toDateKey(read("year"), read("month"), read("day"));
  return read("hour") * 60 + read("minute") >= businessDayCutoff
    ? calendarDate
    : shiftDate(calendarDate, -1);
}

/** 달력 연산(Date.UTC)이라 타임존·DST와 무관하다. */
export function shiftDate(dateKey: string, days: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return toDateKey(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth() + 1,
    shifted.getUTCDate()
  );
}

/** "YYYY-MM-DD" → 로컬 자정 Date. 달력 컴포넌트에 넘길 때 쓴다(시간대를 거치지 않아 날짜가 밀리지 않는다). */
export function toLocalDate(dateKey: string): Date {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(year, month - 1, day);
}

/** 0=일 ~ 6=토 */
export function dayOfWeekOf(dateKey: string): number {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function daysBetween(from: string, to: string): number {
  const a = parseDateKey(from);
  const b = parseDateKey(to);
  return Math.round(
    (Date.UTC(b.year, b.month - 1, b.day) -
      Date.UTC(a.year, a.month - 1, a.day)) /
      86_400_000
  );
}

/** "10월 3일 (금)". 올해가 아니면 연도를 붙인다. */
export function formatDateLabel(dateKey: string, today: string): string {
  const { year, month, day } = parseDateKey(dateKey);
  const sameYear = year === parseDateKey(today).year;
  const label = `${month}월 ${day}일 (${DAY_NAMES[dayOfWeekOf(dateKey)]})`;
  return sameYear ? label : `${year}년 ${label}`;
}

/** 오늘·내일·D-n */
export function dDayLabel(dateKey: string, today: string): string {
  const diff = daysBetween(today, dateKey);
  if (diff === 0) return "오늘";
  if (diff === 1) return "내일";
  return `D-${diff}`;
}
