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

export type ClosureDraft = {
  date: string;
  reason: string;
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
  return { date: "", reason: "", mode: "allDay", ...defaultHours(cutoff) };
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
