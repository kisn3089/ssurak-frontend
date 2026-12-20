"use client";

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@ssurak/ui/components/animate-ui/components/tabs";
import { ClosureMode } from "../utils/closure-draft";

const OPTIONS: { mode: ClosureMode; label: string }[] = [
  { mode: "allDay", label: "종일 휴무" },
  { mode: "special", label: "특별 영업" },
];

const isClosureMode = (value: string): value is ClosureMode =>
  OPTIONS.some((option) => option.mode === value);

type ClosureModeToggleProps = {
  value: ClosureMode;
  onChange: (mode: ClosureMode) => void;
  disabled?: boolean;
  /** 같은 화면에 여러 개 있을 때 구분할 접근성 이름 */
  label: string;
};

/** 메뉴 관리 필터(FilterTabs)와 같은 animate-ui Tabs로 영업 방식을 고른다. */
export default function ClosureModeToggle({
  value,
  onChange,
  disabled,
  label,
}: ClosureModeToggleProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        if (isClosureMode(next) && next !== value) onChange(next);
      }}
      className="self-start"
    >
      <TabsList aria-label={label}>
        {OPTIONS.map(({ mode, label: optionLabel }) => (
          <TabsTrigger key={mode} value={mode} disabled={disabled}>
            {optionLabel}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
