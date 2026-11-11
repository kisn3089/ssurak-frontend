"use client";

import { Slider } from "@ssurak/ui/components/forms/slider";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { MINUTE_STEP } from "./minute-step";

type TimeRangeSliderProps = {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  /** 드래그를 놓았을 때(키보드는 매 입력) 한 번 호출된다. 서버에 바로 저장하는 곳에서 쓴다. */
  onCommit?: (value: [number, number]) => void;
  /** 두 thumb의 접근성 이름. 예: ["오픈 시각", "마감 시각"] */
  thumbLabels: [string, string];
  /** 슬라이더 아래 눈금. 생략하면 표시하지 않는다. */
  ticks?: number[];
  disabled?: boolean;
};

/** 시작·끝 두 thumb로 시간 구간을 고르는 슬라이더. 10분 단위로 움직이고 두 thumb는 겹치지 않는다. */
export default function TimeRangeSlider({
  min,
  max,
  value,
  onChange,
  onCommit,
  thumbLabels,
  ticks,
  disabled,
}: TimeRangeSliderProps) {
  return (
    <div className="grid gap-2">
      <Slider
        min={min}
        max={max}
        step={MINUTE_STEP}
        minStepsBetweenThumbs={1}
        value={value}
        onValueChange={([start, end]) => {
          if (start !== undefined && end !== undefined) onChange([start, end]);
        }}
        onValueCommit={([start, end]) => {
          if (start !== undefined && end !== undefined)
            onCommit?.([start, end]);
        }}
        disabled={disabled}
        thumbProps={(index) => ({
          "aria-label": thumbLabels[index === 0 ? 0 : 1],
          "aria-valuetext": formatBusinessMinute(value[index === 0 ? 0 : 1]),
        })}
      />
      {ticks && (
        <div
          aria-hidden="true"
          className="flex justify-between text-xs text-muted-foreground tabular-nums"
        >
          {ticks.map((minute, index) => (
            <span
              key={minute}
              // 좁은 화면에서는 눈금이 겹치므로 홀수 번째(사이 눈금)를 숨긴다.
              className={
                ticks.length > 3 && index % 2 === 1 ? "hidden sm:inline" : ""
              }
            >
              {formatBusinessMinute(minute)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
