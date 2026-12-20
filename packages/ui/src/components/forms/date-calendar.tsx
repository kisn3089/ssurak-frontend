"use client";

import * as React from "react";
import type { Matcher } from "react-day-picker";
import { ko } from "react-day-picker/locale";

import { Calendar, toDateKey } from "@ssurak/ui/components/forms/calendar";

/** 한국 달력처럼 일요일은 빨강, 토요일은 파랑. 선택된 날은 primary 색이 우선한다. */
const WEEKEND_MODIFIERS = {
  sunday: { dayOfWeek: [0] },
  saturday: { dayOfWeek: [6] },
};
const WEEKEND_CLASS_NAMES = {
  sunday: "text-red-600 dark:text-red-400",
  saturday: "text-blue-600 dark:text-blue-400",
};

/** "YYYY-MM-DD" → 로컬 자정 Date. 시간대를 거치지 않아 날짜가 하루 밀리지 않는다. */
function fromDateKey(dateKey: string): Date | undefined {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

type DateCalendarProps = {
  /** "YYYY-MM-DD", 비어 있으면 "" */
  value: string;
  onChange: (value: string) => void;
  /** 고를 수 없는 날짜 (react-day-picker Matcher) */
  disabledDays?: Matcher | Matcher[];
  /** 날짜별 표시(예: 이미 등록된 날) */
  modifiers?: Record<string, Matcher | Matcher[]>;
  modifiersClassNames?: Record<string, string>;
  /** 달력 아래에 붙일 안내(표시 범례 등) */
  footer?: React.ReactNode;
};

/**
 * 한국어·주말 색을 입힌 단일 날짜 달력.
 * 값은 API와 같은 "YYYY-MM-DD" 문자열로 주고받는다.
 */
function DateCalendar({
  value,
  onChange,
  disabledDays,
  modifiers,
  modifiersClassNames,
  footer,
}: DateCalendarProps) {
  const selected = value ? fromDateKey(value) : undefined;

  return (
    <Calendar
      mode="single"
      locale={ko}
      selected={selected}
      defaultMonth={selected}
      onSelect={(date) => {
        if (date) onChange(toDateKey(date));
      }}
      disabled={disabledDays}
      modifiers={{ ...WEEKEND_MODIFIERS, ...modifiers }}
      modifiersClassNames={{
        ...WEEKEND_CLASS_NAMES,
        ...modifiersClassNames,
      }}
      footer={footer}
    />
  );
}

export { DateCalendar };
