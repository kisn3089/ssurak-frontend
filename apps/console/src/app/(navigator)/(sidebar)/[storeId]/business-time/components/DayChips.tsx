"use client";

import { cn } from "@ssurak/ui/lib/utils";
import { ALL_DAYS, DAY_NAMES } from "../utils/hour-groups";

/** 요일이 어디에 속했는지. 칩의 모양과 누를 때의 결과가 달라진다. */
type DayOwnership = "mine" | "other" | "closed";

const OWNERSHIP_TAG: Record<DayOwnership, string> = {
  mine: "포함",
  other: "다른 그룹",
  closed: "휴무",
};

const OWNERSHIP_HINT: Record<DayOwnership, string> = {
  mine: "이 그룹에 포함되어 있습니다. 누르면 빠지고 휴무가 됩니다.",
  other: "다른 그룹에 있습니다. 누르면 이 그룹으로 옮겨집니다.",
  closed: "휴무입니다. 누르면 이 그룹에 추가됩니다.",
};

type DayChipsProps = {
  groupDays: number[];
  /** 요일 → 속한 그룹 id */
  ownerByDay: Map<number, number>;
  groupId: number;
  onToggle: (day: number) => void;
  disabled?: boolean;
};

export default function DayChips({
  groupDays,
  ownerByDay,
  groupId,
  onToggle,
  disabled,
}: DayChipsProps) {
  return (
    <div
      role="group"
      aria-label="영업 요일"
      className="grid w-full grid-cols-7 gap-1.5 sm:flex sm:w-auto sm:flex-wrap"
    >
      {ALL_DAYS.map((day) => {
        const owner = ownerByDay.get(day);
        const ownership: DayOwnership = groupDays.includes(day)
          ? "mine"
          : owner !== undefined && owner !== groupId
            ? "other"
            : "closed";

        return (
          <button
            key={day}
            type="button"
            aria-pressed={ownership === "mine"}
            aria-label={`${DAY_NAMES[day]}요일, ${OWNERSHIP_TAG[ownership]}`}
            title={OWNERSHIP_HINT[ownership]}
            disabled={disabled}
            onClick={() => onToggle(day)}
            className={cn(
              "flex w-full min-w-0 flex-col items-center sm:w-12 gap-0.5 rounded-lg border py-1.5 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
              ownership === "mine" &&
                "border-primary bg-primary text-primary-foreground",
              ownership === "other" &&
                "border-border bg-muted text-muted-foreground hover:bg-accent",
              ownership === "closed" &&
                "border-dashed border-destructive/40 bg-background hover:bg-destructive/5"
            )}
          >
            <span
              className={cn(
                "text-sm",
                ownership === "mine" ? "font-bold" : "font-medium",
                ownership === "closed" && day === 0 && "text-red-600",
                ownership === "closed" && day === 6 && "text-blue-600"
              )}
            >
              {DAY_NAMES[day]}
            </span>
            <span
              className={cn(
                "text-[10px] font-semibold",
                ownership === "mine" && "text-primary-foreground/80",
                ownership === "closed" && "text-destructive"
              )}
            >
              {OWNERSHIP_TAG[ownership]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
