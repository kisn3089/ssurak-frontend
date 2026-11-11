"use client";

import { StoreClosure } from "@ssurak/api/types/businessHour/businessHour.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { formatDateLabel } from "../utils/business-date";
import { closureModeOf } from "../utils/closure-draft";

type PastClosureListProps = {
  closures: StoreClosure[];
  today: string;
  onReuse: (closure: StoreClosure) => void;
};

function modeLabel(closure: StoreClosure): string {
  if (closureModeOf(closure) === "allDay") return "종일 휴무";
  return `특별 영업 ${formatBusinessMinute(closure.openMinute ?? 0)} – ${formatBusinessMinute(closure.closeMinute ?? 0)}`;
}

export default function PastClosureList({
  closures,
  today,
  onReuse,
}: PastClosureListProps) {
  if (closures.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        지난 기록이 없습니다.
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y">
      {closures.map((closure) => {
        const dateLabel = formatDateLabel(closure.date, today);
        return (
          <li
            key={closure.publicId}
            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <span className="text-sm font-medium tabular-nums">
                {dateLabel}
              </span>
              <span className="text-xs text-muted-foreground">
                {modeLabel(closure)}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {closure.reason ?? "사유 없음"}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="ml-auto shrink-0 rounded-full"
              onClick={() => onReuse(closure)}
              aria-label={`${dateLabel} 일정 불러오기`}
            >
              불러오기
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
