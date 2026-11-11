"use client";

import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import useClosureMutation from "@ssurak/api/core/store/businessHour/useClosureMutation";
import { MINUTES_PER_DAY } from "@ssurak/api/types/businessHour/businessHour.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { DatePicker } from "@ssurak/ui/components/forms/date-picker";
import { Input } from "@ssurak/ui/components/forms/input";
import { Label } from "@ssurak/ui/components/forms/label";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import { toast } from "@ssurak/ui/components/sonner";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import FormSubmitLabel from "../../components/form/FormSubmitLabel";
import TimeRangeSlider from "../../components/time/TimeRangeSlider";
import { toLocalDate } from "../utils/business-date";
import {
  ClosureDraft,
  draftError,
  draftToPayload,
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
  dateInputRef: React.Ref<HTMLButtonElement>;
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

          <div className="grid gap-4 sm:grid-cols-[15rem_1fr]">
            <div className="grid gap-2">
              <Label htmlFor="closure-date" className="font-bold">
                날짜
                <span className="ml-0.5 text-red-500">*</span>
              </Label>
              <DatePicker
                ref={dateInputRef}
                id="closure-date"
                value={draft.date}
                onChange={(date) => update({ date })}
                // 지난 날짜와 이미 등록된 날은 고를 수 없게 막는다(등록된 날은 취소선으로 구분).
                disabledDays={[
                  { before: toLocalDate(today) },
                  ...registeredDays,
                ]}
                modifiers={{ registered: registeredDays }}
                modifiersClassNames={{ registered: "line-through" }}
                footer={
                  registeredDays.length > 0 && (
                    <p className="px-1 pt-2 text-xs text-muted-foreground">
                      취소선 날짜는 이미 임시 휴무가 등록된 날입니다.
                    </p>
                  )
                }
                aria-invalid={!!error}
                disabled={isPending}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="closure-reason" className="font-bold">
                사유
              </Label>
              <Input
                id="closure-reason"
                placeholder="예: 설비 점검"
                maxLength={REASON_MAX_LENGTH}
                value={draft.reason}
                onChange={(event) => update({ reason: event.target.value })}
                disabled={isPending}
                className="h-11"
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
