"use client";

import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import useClosureMutation from "@ssurak/api/core/store/businessHour/useClosureMutation";
import { MINUTES_PER_DAY } from "@ssurak/api/types/businessHour/businessHour.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { DateCalendar } from "@ssurak/ui/components/forms/date-calendar";
import { Input } from "@ssurak/ui/components/forms/input";
import { Label } from "@ssurak/ui/components/forms/label";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import { toast } from "@ssurak/ui/components/sonner";
import { cn } from "@ssurak/ui/lib/utils";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import FormSubmitLabel from "../../components/form/FormSubmitLabel";
import TimeRangeSlider from "../../components/time/TimeRangeSlider";
import { toLocalDate } from "../utils/business-date";
import {
  CLOSURE_REASON_PRESETS,
  ClosureDraft,
  draftError,
  draftToPayload,
  draftWithDate,
  emptyDraft,
} from "../utils/closure-draft";
import ClosureModeToggle from "./ClosureModeToggle";

type AddClosureCardProps = {
  storeId: string;
  cutoff: number;
  today: string;
  registeredDates: Set<string>;
  draft: ClosureDraft;
  onDraftChange: (draft: ClosureDraft) => void;
  /** 특별 영업으로 바꿀 때 그 날짜의 기본 시간 */
  specialHoursFor: (
    date: string
  ) => Pick<ClosureDraft, "openMinute" | "closeMinute">;
  /** 지난 기록을 불러올 때 달력으로 스크롤·포커스하기 위한 ref */
  dateInputRef: React.Ref<HTMLDivElement>;
};

const REASON_MAX_LENGTH = 100;

export default function AddClosureCard({
  storeId,
  cutoff,
  today,
  registeredDates,
  draft,
  onDraftChange,
  specialHoursFor,
  dateInputRef,
}: AddClosureCardProps) {
  const { createClosure } = useClosureMutation(storeId);
  const error = draftError(draft, { today, registeredDates });
  const isPending = createClosure.isPending;
  const canSubmit = draft.date !== "" && !error && !isPending;

  const registeredDays = [...registeredDates].map(toLocalDate);
  // 태그로 고른 사유는 기타 입력란에 띄우지 않는다.
  const customReason = draft.reasonFromPreset ? "" : draft.reason;

  const update = (patch: Partial<ClosureDraft>) =>
    onDraftChange({ ...draft, ...patch });

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    createClosure.mutate(draftToPayload(draft), {
      onSuccess: () => {
        onDraftChange(emptyDraft(cutoff));
        createClosure.reset();
        toast.success("임시 휴무를 등록했습니다.", { position: "top-center" });
      },
    });
  };

  const serverError = createClosure.error
    ? getHttpErrorMessage(createClosure.error)
    : null;

  return (
    <Card className="py-0">
      <CardContent className="p-6">
        <form className="flex flex-col gap-5" noValidate onSubmit={submit}>
          <div className="flex items-baseline gap-x-2">
            <h2 className="text-lg font-semibold">날짜 추가</h2>
            <span className="text-sm text-muted-foreground">
              정기 영업시간보다 우선합니다.
            </span>
          </div>

          {/* md(768~1023px)는 사이드바를 빼면 달력 옆 칸이 120px대로 좁아져 lg부터 나란히 둔다. */}
          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <div
              ref={dateInputRef}
              tabIndex={-1}
              role="group"
              aria-labelledby="closure-date-label"
              // 지난 기록을 불러오면 이 묶음으로 포커스가 온다. 키보드 사용자가 위치를 알 수 있게 표시한다.
              className="flex flex-col gap-2 self-start rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span id="closure-date-label" className="text-sm font-bold">
                날짜
                <span className="ml-0.5 text-red-500">*</span>
              </span>
              {/* 카드 위에 떠 있는 느낌을 주고, 둥근 모서리 밖으로 달력이 삐져나오지 않게 자른다. */}
              <div className="w-fit overflow-hidden rounded-xl bg-background shadow-md ring-1 ring-foreground/5 dark:bg-input/30">
                <DateCalendar
                  value={draft.date}
                  onChange={(date) =>
                    onDraftChange(draftWithDate(draft, date, specialHoursFor))
                  }
                  // 지난 날짜와 이미 등록된 날은 고를 수 없게 막는다(등록된 날은 취소선으로 구분).
                  // 저장 중에는 모든 날짜를 막는다.
                  disabledDays={
                    isPending
                      ? true
                      : [{ before: toLocalDate(today) }, ...registeredDays]
                  }
                  modifiers={{ registered: registeredDays }}
                  modifiersClassNames={{ registered: "line-through" }}
                  footer={
                    registeredDays.length > 0 && (
                      <p className="px-1 pt-2 text-xs text-muted-foreground">
                        취소선 날짜는 이미 임시 휴무가 등록된 날입니다.
                      </p>
                    )
                  }
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <div className="grid gap-3">
                <span id="closure-reason-label" className="text-sm font-bold">
                  사유
                </span>
                <div
                  role="group"
                  aria-labelledby="closure-reason-label"
                  className="flex flex-wrap gap-2"
                >
                  {CLOSURE_REASON_PRESETS.map((preset) => {
                    const active =
                      draft.reasonFromPreset && draft.reason === preset;
                    return (
                      <Button
                        key={preset}
                        type="button"
                        variant={active ? "default" : "outline"}
                        aria-pressed={active}
                        disabled={isPending}
                        // 다시 누르면 선택을 해제한다.
                        onClick={() =>
                          update(
                            active
                              ? { reason: "", reasonFromPreset: false }
                              : { reason: preset, reasonFromPreset: true }
                          )
                        }
                        className={cn(
                          // 선택 여부와 관계없이 테두리를 둬 크기가 변하지 않게 한다(default variant엔 테두리가 없다).
                          "h-11 rounded-full border px-4 font-semibold",
                          active ? "border-primary" : "text-muted-foreground"
                        )}
                      >
                        {preset}
                      </Button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="closure-reason"
                    className="shrink-0 text-sm text-muted-foreground"
                  >
                    기타
                  </Label>
                  <Input
                    id="closure-reason"
                    placeholder="직접 입력"
                    maxLength={REASON_MAX_LENGTH}
                    value={customReason}
                    // 직접 입력하면 고른 태그는 풀린다(사유는 하나만 저장된다).
                    onChange={(event) =>
                      update({
                        reason: event.target.value,
                        reasonFromPreset: false,
                      })
                    }
                    disabled={isPending}
                    className="h-11 w-full max-w-60"
                  />
                </div>
              </div>

              <ClosureModeToggle
                label="새 휴무일의 영업 방식"
                value={draft.mode}
                disabled={isPending}
                onChange={(mode) =>
                  update(
                    mode === "special"
                      ? { mode, ...specialHoursFor(draft.date) }
                      : { mode }
                  )
                }
              />

              {draft.mode === "special" && (
                <div className="grid gap-3">
                  <div className="flex items-baseline">
                    <span className="text-sm font-bold">그날의 영업시간</span>
                    <span className="ml-auto text-lg font-semibold tabular-nums">
                      {`${formatBusinessMinute(draft.openMinute)} – ${formatBusinessMinute(draft.closeMinute)}`}
                    </span>
                  </div>
                  <TimeRangeSlider
                    min={cutoff}
                    max={cutoff + MINUTES_PER_DAY}
                    value={[draft.openMinute, draft.closeMinute]}
                    onChange={([openMinute, closeMinute]) =>
                      update({ openMinute, closeMinute })
                    }
                    thumbLabels={["특별 영업 오픈 시각", "특별 영업 마감 시각"]}
                    ticks={[0, 360, 720, 1080, MINUTES_PER_DAY].map(
                      (offset) => cutoff + offset
                    )}
                    disabled={isPending}
                  />
                </div>
              )}
            </div>
          </div>

          {(error ?? serverError) && (
            <p role="alert" className="text-sm text-destructive">
              {error ?? serverError}
            </p>
          )}

          <Button
            type="submit"
            className="h-11 self-end rounded-3xl px-5 font-bold"
            disabled={!canSubmit}
          >
            <FormSubmitLabel isLoading={isPending} buttonText="휴무 등록" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
