"use client";

import { Button } from "@ssurak/ui/components/buttons/button";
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
          <Button
            key={day}
            type="button"
            variant="ghost"
            aria-pressed={ownership === "mine"}
            aria-label={`${DAY_NAMES[day]}요일, ${OWNERSHIP_TAG[ownership]}`}
            title={OWNERSHIP_HINT[ownership]}
            disabled={disabled}
            onClick={() => onToggle(day)}
            className={cn(
              // Button 기본 크기(h-9·px-4)를 풀고 두 줄(요일·상태) 칩 모양으로 덮어쓴다.
              "flex h-auto w-full min-w-0 flex-col gap-0.5 rounded-lg border px-0 py-1.5 sm:w-12",
              ownership === "mine" &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90",
              ownership === "other" &&
                "border-border bg-muted text-muted-foreground hover:bg-accent dark:hover:bg-accent",
              ownership === "closed" &&
                "border-dashed border-destructive/40 bg-background hover:bg-destructive/5 dark:hover:bg-destructive/5"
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
          </Button>
        );
      })}
    </div>
  );
}
