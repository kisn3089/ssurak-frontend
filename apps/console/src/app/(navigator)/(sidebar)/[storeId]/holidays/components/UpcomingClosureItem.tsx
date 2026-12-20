"use client";

import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import useClosureMutation from "@ssurak/api/core/store/businessHour/useClosureMutation";
import {
  MINUTES_PER_DAY,
  StoreClosure,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import {
  AlertDialogAction,
  AlertDialogCancel,
} from "@ssurak/ui/components/alert-dialog/alert-dialog";
import { AlertDialogWrapper } from "@ssurak/ui/components/alert-dialog/AlertDialogWrapper";
import { Button } from "@ssurak/ui/components/buttons/button";
import { toast } from "@ssurak/ui/components/sonner";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import TimeRangeSlider from "../../components/time/TimeRangeSlider";
import { dDayLabel, formatDateLabel } from "../utils/business-date";
import { closureModeOf } from "../utils/closure-draft";

type UpcomingClosureItemProps = {
  storeId: string;
  closure: StoreClosure;
  today: string;
  cutoff: number;
};

/** 슬라이더 저장을 미루는 시간. 키보드로 여러 칸 움직이면 매 입력마다 커밋되므로 묶어서 한 번 저장한다. */
const COMMIT_DELAY_MS = 500;

/**
 * 예정된 휴무일 한 건. 하루에 휴무는 하나뿐이라 등록된 영업 방식(종일 휴무/특별 영업)만 보여준다.
 * 특별 영업의 시간 조정은 그 자리에서 바로 저장한다(PATCH).
 * 슬라이더는 움직이는 동안 화면에만 반영하고, 놓은 뒤(키보드는 입력이 멈춘 뒤) 한 번 저장한다.
 * 저장 중에도 슬라이더를 비활성화하지 않는다 — 비활성화하면 키보드 포커스가 빠져 이어서 조정할 수 없다.
 */
export default function UpcomingClosureItem({
  storeId,
  closure,
  today,
  cutoff,
}: UpcomingClosureItemProps) {
  const { updateClosure, deleteClosure } = useClosureMutation(storeId);
  const mode = closureModeOf(closure);
  const [draftHours, setDraftHours] = useState<[number, number] | null>(null);
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 타이머가 아직 보내지 않은 저장. 그 사이 다른 페이지로 나가도 버리지 않고 바로 보낸다. */
  const pendingCommit = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      if (commitTimer.current) clearTimeout(commitTimer.current);
      pendingCommit.current?.();
    },
    []
  );

  const hours: [number, number] | null =
    draftHours ??
    (closure.openMinute !== null && closure.closeMinute !== null
      ? [closure.openMinute, closure.closeMinute]
      : null);

  const dateLabel = formatDateLabel(closure.date, today);
  const isBusy = updateClosure.isPending || deleteClosure.isPending;

  const save = (payload: Pick<StoreClosure, "openMinute" | "closeMinute">) =>
    updateClosure.mutate(
      { closureId: closure.publicId, updateClosurePayload: payload },
      {
        // 저장한 값과 화면 값이 같을 때만 비운다. 저장 중에 더 움직였다면 그 값을 지킨다.
        onSuccess: (saved) =>
          setDraftHours((current) =>
            current &&
            current[0] === saved.openMinute &&
            current[1] === saved.closeMinute
              ? null
              : current
          ),
        // 실패하면 저장된 값으로 되돌린다.
        onError: () => setDraftHours(null),
      }
    );

  const scheduleSave = ([openMinute, closeMinute]: [number, number]) => {
    if (commitTimer.current) clearTimeout(commitTimer.current);
    pendingCommit.current = () => {
      pendingCommit.current = null;
      save({ openMinute, closeMinute });
    };
    commitTimer.current = setTimeout(
      () => pendingCommit.current?.(),
      COMMIT_DELAY_MS
    );
  };

  const remove = () =>
    deleteClosure.mutate(closure.publicId, {
      onSuccess: () =>
        toast.success(`${dateLabel} 임시 휴무를 삭제했습니다.`, {
          position: "top-center",
        }),
    });

  const error = updateClosure.error ?? deleteClosure.error;

  return (
    <li className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">{dateLabel}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
              {dDayLabel(closure.date, today)}
            </span>
            <span
              className={
                mode === "allDay"
                  ? "rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive"
                  : "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
              }
            >
              {mode === "allDay" ? "종일 휴무" : "특별 영업"}
            </span>
          </div>
          <span className="truncate text-sm text-muted-foreground">
            {closure.reason ?? "사유 없음"}
          </span>
        </div>
        <AlertDialogWrapper
          title={`${dateLabel} 임시 휴무를 삭제하시겠습니까?`}
          description="삭제하면 그날은 정기 영업시간대로 주문을 받습니다."
          renderFooter={() => (
            <>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={remove}>삭제</AlertDialogAction>
            </>
          )}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            // 보이는 높이(32px)는 두고 터치 영역만 44px로 넓힌다.
            className="relative ml-auto text-muted-foreground after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:text-destructive"
            disabled={isBusy}
            aria-label={`${dateLabel} 임시 휴무 삭제`}
          >
            <Trash2 aria-hidden="true" />
            삭제
          </Button>
        </AlertDialogWrapper>
      </div>

      {mode === "special" && hours && (
        <div className="grid gap-3">
          <div className="flex items-baseline">
            <span className="text-sm font-bold">영업</span>
            <span className="ml-auto font-semibold tabular-nums">
              {`${formatBusinessMinute(hours[0])} – ${formatBusinessMinute(hours[1])}`}
            </span>
          </div>
          <TimeRangeSlider
            min={cutoff}
            max={cutoff + MINUTES_PER_DAY}
            value={hours}
            onChange={setDraftHours}
            onCommit={scheduleSave}
            thumbLabels={[`${dateLabel} 오픈 시각`, `${dateLabel} 마감 시각`]}
            disabled={deleteClosure.isPending}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {getHttpErrorMessage(error)}
        </p>
      )}
    </li>
  );
}
