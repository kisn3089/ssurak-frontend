"use client";

import { MINUTES_PER_DAY } from "@ssurak/api/types/businessHour/businessHour.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Separator } from "@ssurak/ui/components/forms/separator";
import { Switch } from "@ssurak/ui/components/forms/switch";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { Trash2 } from "lucide-react";
import { HourGroup, HourGroupsAction } from "../utils/hour-groups";
import DayChips from "./DayChips";
import TimeRangeSlider from "../../components/time/TimeRangeSlider";

type HourGroupCardProps = {
  group: HourGroup;
  /** 화면 표시용 순번(1부터) */
  order: number;
  cutoff: number;
  ownerByDay: Map<number, number>;
  error: string | null;
  dispatch: (action: HourGroupsAction) => void;
  disabled?: boolean;
};

const formatRange = (start: number, end: number) =>
  `${formatBusinessMinute(start)} – ${formatBusinessMinute(end)}`;

export default function HourGroupCard({
  group,
  order,
  cutoff,
  ownerByDay,
  error,
  dispatch,
  disabled,
}: HourGroupCardProps) {
  const {
    id,
    days,
    openMinute,
    closeMinute,
    breakStartMinute,
    breakEndMinute,
  } = group;
  const hasBreak = breakStartMinute !== null && breakEndMinute !== null;
  const titleId = `hour-group-${id}-title`;
  const breakSwitchId = `hour-group-${id}-break`;

  // 영업일 경계부터 24시간을 6시간 간격으로 나눈 눈금
  const ticks = [0, 360, 720, 1080, MINUTES_PER_DAY].map(
    (offset) => cutoff + offset
  );

  return (
    <Card aria-labelledby={titleId} className="gap-0 py-0">
      <CardContent className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center">
            <h2 id={titleId} className="text-sm font-bold">
              {`시간 그룹 ${order}`}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              // 보이는 크기(32px)는 두고 터치 영역만 44px로 넓힌다.
              className="relative ml-auto text-muted-foreground after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:text-destructive"
              onClick={() => dispatch({ type: "removeGroup", groupId: id })}
              disabled={disabled}
              aria-label={`시간 그룹 ${order} 삭제`}
            >
              <Trash2 aria-hidden="true" />
              삭제
            </Button>
          </div>
          <DayChips
            groupId={id}
            groupDays={days}
            ownerByDay={ownerByDay}
            onToggle={(day) =>
              dispatch({ type: "toggleDay", groupId: id, day })
            }
            disabled={disabled}
          />
        </div>

        <div className="grid gap-3">
          <div className="flex items-baseline gap-x-2">
            <span className="text-sm font-bold">영업</span>
            <span className="ml-auto text-lg font-semibold tabular-nums">
              {formatRange(openMinute, closeMinute)}
            </span>
          </div>
          <TimeRangeSlider
            min={cutoff}
            max={cutoff + MINUTES_PER_DAY}
            value={[openMinute, closeMinute]}
            onChange={([open, close]) =>
              dispatch({
                type: "setHours",
                groupId: id,
                openMinute: open,
                closeMinute: close,
              })
            }
            thumbLabels={["오픈 시각", "마감 시각"]}
            ticks={ticks}
            disabled={disabled}
          />
        </div>

        <Separator />

        <div className="grid gap-3">
          <div className="flex items-center gap-x-3">
            <label htmlFor={breakSwitchId} className="text-sm font-bold">
              브레이크타임
            </label>
            <span className="text-sm text-muted-foreground tabular-nums">
              {hasBreak
                ? formatRange(breakStartMinute, breakEndMinute)
                : "없음"}
            </span>
            <Switch
              id={breakSwitchId}
              // 보이는 높이(24px)는 두고 터치 영역만 44px로 넓힌다. ::after는 테두리(2px) 안쪽 20px 기준이라 위아래 12px씩.
              className="relative ml-auto after:absolute after:-inset-y-3 after:inset-x-0 after:content-['']"
              checked={hasBreak}
              onCheckedChange={(enabled) =>
                dispatch({ type: "toggleBreak", groupId: id, enabled })
              }
              disabled={disabled}
            />
          </div>
          {hasBreak && (
            <TimeRangeSlider
              min={openMinute}
              max={closeMinute}
              value={[breakStartMinute, breakEndMinute]}
              onChange={([start, end]) =>
                dispatch({
                  type: "setBreak",
                  groupId: id,
                  breakStartMinute: start,
                  breakEndMinute: end,
                })
              }
              thumbLabels={["브레이크타임 시작", "브레이크타임 종료"]}
              ticks={[openMinute, closeMinute]}
              disabled={disabled}
            />
          )}
        </div>

        {days.length === 0 && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            요일이 없는 그룹입니다. 요일을 고르지 않으면 저장할 때 제외됩니다.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
