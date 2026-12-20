"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { ko } from "react-day-picker/locale";

import { cn } from "@ssurak/ui/lib/utils";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Calendar, toDateKey } from "@ssurak/ui/components/forms/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ssurak/ui/components/layouts/popover";

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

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

/** "2026년 11월 14일 (토)" */
function formatDateLabel(date: Date): string {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${DAY_NAMES[date.getDay()]})`;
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
  autoFocus?: boolean;
  className?: string;
};

/**
 * 한국어·주말 색을 입힌 단일 날짜 달력. 팝오버 없이 화면에 바로 펼쳐 둘 때 쓴다.
 * 값은 API와 같은 "YYYY-MM-DD" 문자열로 주고받는다.
 */
function DateCalendar({
  value,
  onChange,
  disabledDays,
  modifiers,
  modifiersClassNames,
  footer,
  autoFocus,
  className,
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
      autoFocus={autoFocus}
      className={className}
    />
  );
}

type DatePickerProps = Omit<DateCalendarProps, "autoFocus" | "className"> & {
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
  className?: string;
  "aria-invalid"?: boolean;
};

/**
 * shadcn/ui의 Date Picker 패턴(Popover + Calendar).
 * 값은 API와 같은 "YYYY-MM-DD" 문자열로 주고받는다.
 */
function DatePicker({
  value,
  onChange,
  id,
  placeholder = "날짜를 선택해 주세요",
  disabled,
  ref,
  className,
  "aria-invalid": ariaInvalid,
  ...calendarProps
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const selected = value ? fromDateKey(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          data-empty={!selected}
          className={cn(
            "h-11 w-full justify-start gap-2 px-3 text-left font-normal data-[empty=true]:text-muted-foreground pressable:scale-none",
            className
          )}
        >
          <CalendarIcon aria-hidden="true" />
          {selected ? formatDateLabel(selected) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <DateCalendar
          {...calendarProps}
          value={value}
          onChange={(next) => {
            onChange(next);
            setOpen(false);
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export { DateCalendar, DatePicker };
