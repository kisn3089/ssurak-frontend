"use client";

import { cn } from "@ssurak/ui/lib/utils";
import { ClosureMode } from "../utils/closure-draft";

const OPTIONS: { mode: ClosureMode; label: string }[] = [
  { mode: "allDay", label: "종일 휴무" },
  { mode: "special", label: "특별 영업" },
];

type ClosureModeToggleProps = {
  value: ClosureMode;
  onChange: (mode: ClosureMode) => void;
  disabled?: boolean;
  /** 같은 화면에 여러 개 있을 때 구분할 접근성 이름 */
  label: string;
};

export default function ClosureModeToggle({
  value,
  onChange,
  disabled,
  label,
}: ClosureModeToggleProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex self-start rounded-full bg-muted p-1"
    >
      {OPTIONS.map(({ mode, label: optionLabel }) => (
        <button
          key={mode}
          type="button"
          aria-pressed={value === mode}
          disabled={disabled}
          onClick={() => value !== mode && onChange(mode)}
          className={cn(
            "h-10 rounded-full px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
            // 다크 모드는 shadcn Tabs의 활성 탭처럼 테두리를 둬 트랙과 구분한다.
            value === mode
              ? "bg-background text-foreground shadow-sm dark:border dark:border-input dark:bg-input/30"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {optionLabel}
        </button>
      ))}
    </div>
  );
}
