import {
  CreateClosurePayload,
  createClosurePayloadSchema,
} from "@ssurak/api/schemas/model/businessHour.schema";
import {
  StoreBusinessHour,
  StoreClosure,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import { defaultHours } from "../../business-time/utils/hour-groups";
import { dayOfWeekOf } from "./business-date";

/** 종일 휴무 / 그날만 다른 시간으로 영업(단축·특별 영업) */
export type ClosureMode = "allDay" | "special";

export type SpecialHours = { openMinute: number; closeMinute: number };

/**
 * 사유 태그. 소규모 매장이 임시 휴무에 흔히 쓰는 사유 7개를 고정으로 둔다.
 * 여기 없는 사유는 "기타" 입력란에 직접 쓴다.
 */
export const CLOSURE_REASON_PRESETS = [
  "개인 사정",
  "명절 휴무",
  "설비 점검",
  "내부 공사",
  "재료 소진",
  "직원 교육",
  "가족 행사",
] as const;

const isPresetReason = (reason: string): boolean =>
  (CLOSURE_REASON_PRESETS as readonly string[]).includes(reason);

export type ClosureDraft = {
  date: string;
  reason: string;
  /** 사유를 태그로 골랐는지. 값 비교로 추론하면 "재료 소진으로…"를 입력하는 도중 태그로 바뀌어 입력란이 비워진다. */
  reasonFromPreset: boolean;
  mode: ClosureMode;
} & SpecialHours;

export const closureModeOf = (closure: StoreClosure): ClosureMode =>
  closure.openMinute === null || closure.closeMinute === null
    ? "allDay"
    : "special";

/**
 * 특별 영업으로 바꿀 때의 기본 시간: 그 요일의 정기 영업시간이 있으면 그 값,
 * 없으면 새 그룹 기본값(11:00~21:00을 영업일 경계 안으로 맞춘 값). 대개 정기 시간에서 조금만 바꾼다.
 */
export function defaultSpecialHours(
  date: string,
  regularHours: StoreBusinessHour[],
  cutoff: number
): SpecialHours {
  const regular = date
    ? regularHours.find(
        (row) => row.dayOfWeek === dayOfWeekOf(date) && !row.isClosed
      )
    : undefined;
  const { openMinute, closeMinute } = regular ?? defaultHours(cutoff);
  return { openMinute, closeMinute };
}

export function emptyDraft(cutoff: number): ClosureDraft {
  return {
    date: "",
    reason: "",
    reasonFromPreset: false,
    mode: "allDay",
    ...defaultHours(cutoff),
  };
}

/** 지난 일정의 사유·영업 방식·시간을 가져오고 날짜만 비워 다시 고르게 한다. */
export function draftFromClosure(
  closure: StoreClosure,
  cutoff: number
): ClosureDraft {
  const reason = closure.reason ?? "";
  const { openMinute, closeMinute } = closure;
  return {
    ...emptyDraft(cutoff),
    reason,
    reasonFromPreset: isPresetReason(reason),
    ...(openMinute !== null && closeMinute !== null
      ? { mode: "special", openMinute, closeMinute }
      : {}),
  };
}

/**
 * 날짜를 바꾼다. 특별 영업 시간이 이전 날짜의 기본값 그대로면(사용자가 안 건드렸으면) 새 날짜 요일의 기본값으로 다시 채운다.
 * 날짜보다 특별 영업을 먼저 고르면 요일을 몰라 새 그룹 기본값이 들어가기 때문이다.
 */
export function draftWithDate(
  draft: ClosureDraft,
  date: string,
  specialHoursFor: (date: string) => SpecialHours
): ClosureDraft {
  const previous = specialHoursFor(draft.date);
  const untouched =
    draft.openMinute === previous.openMinute &&
    draft.closeMinute === previous.closeMinute;
  return draft.mode === "special" && untouched
    ? { ...draft, date, ...specialHoursFor(date) }
    : { ...draft, date };
}

export function draftToPayload(draft: ClosureDraft): CreateClosurePayload {
  const reason = draft.reason.trim();
  return {
    date: draft.date,
    reason: reason === "" ? null : reason,
    openMinute: draft.mode === "special" ? draft.openMinute : null,
    closeMinute: draft.mode === "special" ? draft.closeMinute : null,
  };
}

/**
 * 등록 전에 알려줄 문제. 날짜를 아직 고르지 않은 상태는 오류로 보지 않는다(버튼만 비활성).
 * 같은 날짜 중복은 서버도 막지만(409) 목록에 이미 있으니 누르기 전에 알려준다.
 */
export function draftError(
  draft: ClosureDraft,
  { today, registeredDates }: { today: string; registeredDates: Set<string> }
): string | null {
  if (!draft.date) return null;
  if (draft.date < today) {
    return "지난 날짜에는 임시 휴무를 등록할 수 없습니다.";
  }
  if (registeredDates.has(draft.date)) {
    return "이미 등록된 날짜입니다. 아래 예정된 일정에서 수정해 주세요.";
  }

  const parsed = createClosurePayloadSchema.safeParse(draftToPayload(draft));
  return parsed.success ? null : (parsed.error.issues[0]?.message ?? null);
}
