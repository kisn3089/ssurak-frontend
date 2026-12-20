"use client";

import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import { businessHoursPath } from "@ssurak/api/core/store/businessHour/httpBusinessHours";
import useBusinessHoursMutation from "@ssurak/api/core/store/businessHour/useBusinessHoursMutation";
import useSuspenseWithAuth from "@ssurak/api/hooks/useSuspenseWithAuth";
import {
  MINUTES_PER_DAY,
  StoreBusinessHour,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import { Store } from "@ssurak/api/types/store/store.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import { toast } from "@ssurak/ui/components/sonner";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useReducer } from "react";
import FormErrorWithRetry from "../../components/FormErrorWithRetry";
import FormSubmitLabel from "../../components/form/FormSubmitLabel";
import {
  ALL_DAYS,
  businessHoursFromGroups,
  closedDays,
  DAY_NAMES,
  groupError,
  groupsFromBusinessHours,
  hourGroupsReducer,
} from "../utils/hour-groups";
import HourGroupCard from "./HourGroupCard";

export default function BusinessHoursForm() {
  const { storeId } = useParams<{ storeId: string }>();
  const { data: store } = useSuspenseWithAuth<Store>(`/stores/v1/${storeId}`);
  const { data: savedRows } = useSuspenseWithAuth<StoreBusinessHour[]>(
    businessHoursPath(storeId)
  );
  const { replaceBusinessHours } = useBusinessHoursMutation(storeId);

  const [groups, dispatch] = useReducer(
    hourGroupsReducer,
    savedRows,
    groupsFromBusinessHours
  );

  const cutoff = store.businessDayCutoff;
  /** 서버에 행이 하나도 없으면 "영업시간 미설정 = 항상 영업" 상태다. */
  const isUnset = savedRows.length === 0;

  // 요일이 없는 그룹은 저장에서 뺀다.
  const savableGroups = groups.filter((group) => group.days.length > 0);
  const payload = businessHoursFromGroups(savableGroups, savedRows);
  const savedPayload = businessHoursFromGroups(
    groupsFromBusinessHours(savedRows),
    savedRows
  );
  const isDirty = isUnset
    ? groups.length > 0
    : JSON.stringify(payload) !== JSON.stringify(savedPayload);

  const errorByGroupId = new Map(
    groups.map((group) => [group.id, groupError(group, cutoff)])
  );
  const isInvalid = [...errorByGroupId.values()].some(Boolean);

  const ownerByDay = new Map<number, number>();
  groups.forEach((group) =>
    group.days.forEach((day) => ownerByDay.set(day, group.id))
  );
  const offDays = closedDays(groups);
  /** 저장하면 영업시간이 설정된 상태가 된다(미설정 상태에서 아직 아무것도 안 했으면 false). */
  const willHaveSchedule = !isUnset || groups.length > 0;

  const isLoading = replaceBusinessHours.isPending;

  const resetToSaved = () =>
    dispatch({ type: "reset", groups: groupsFromBusinessHours(savedRows) });

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isDirty || isInvalid) return;

    replaceBusinessHours.mutate(payload, {
      onSuccess: (saved) => {
        dispatch({ type: "reset", groups: groupsFromBusinessHours(saved) });
        // 기본 위치(하단)는 하단 고정 저장 바의 버튼을 가려 토스트가 떠 있는 동안 저장·되돌리기를 누를 수 없다.
        toast.success("영업시간을 저장했습니다.", { position: "top-center" });
      },
    });
  };

  const saveErrorMessage = replaceBusinessHours.error
    ? getHttpErrorMessage(replaceBusinessHours.error)
    : undefined;

  return (
    <form className="flex flex-col gap-y-4" noValidate onSubmit={save}>
      <p className="text-sm text-muted-foreground">
        {`영업일 경계 ${formatBusinessMinute(cutoff)} 기준으로 ${formatBusinessMinute(cutoff)}부터 ${formatBusinessMinute(cutoff + MINUTES_PER_DAY)} 사이에서 설정합니다. `}
        <Link
          href={`/${storeId}/info`}
          // 글줄 높이(17px)는 두고 터치 영역만 44px로 넓힌다.
          className="relative font-medium text-foreground underline underline-offset-4 after:absolute after:-inset-y-3.5 after:inset-x-0 after:content-['']"
        >
          영업일 경계 변경
        </Link>
      </p>

      {isUnset && groups.length === 0 ? (
        <Card className="py-0">
          <CardContent className="flex flex-col items-start gap-3 p-6">
            <p className="font-semibold">
              아직 영업시간을 설정하지 않았습니다.
            </p>
            <p className="text-sm text-muted-foreground">
              지금은 시간과 관계없이 항상 주문을 받습니다. 영업시간을 설정하면
              그 외 시간과 그룹에 넣지 않은 요일에는 주문을 받지 않습니다.
            </p>
            <Button
              type="button"
              className="rounded-3xl font-semibold"
              onClick={() =>
                dispatch({ type: "addGroup", cutoff, days: [...ALL_DAYS] })
              }
            >
              영업시간 설정 시작
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {groups.map((group, index) => (
            <HourGroupCard
              key={group.id}
              group={group}
              order={index + 1}
              cutoff={cutoff}
              ownerByDay={ownerByDay}
              error={errorByGroupId.get(group.id) ?? null}
              dispatch={dispatch}
              disabled={isLoading}
            />
          ))}

          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-2xl border-dashed font-semibold"
            onClick={() => dispatch({ type: "addGroup", cutoff })}
            disabled={isLoading}
          >
            <Plus aria-hidden="true" />
            시간 그룹 추가
          </Button>

          <p className="text-sm text-muted-foreground" aria-live="polite">
            {offDays.length === 0
              ? "정기 휴무 요일이 없습니다."
              : `정기 휴무: ${offDays.map((day) => DAY_NAMES[day]).join(", ")}`}
          </p>
          {willHaveSchedule && offDays.length === ALL_DAYS.length && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              모든 요일이 휴무로 저장됩니다. 저장하면 주문을 받지 않습니다.
            </p>
          )}
        </>
      )}

      <FormErrorWithRetry
        title="영업시간을 저장하지 못했습니다."
        errorMessage={saveErrorMessage}
      />

      <div className="sticky bottom-4 flex items-center gap-x-3 rounded-2xl border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <p
          aria-live="polite"
          className="sr-only pl-1 text-sm text-muted-foreground sm:not-sr-only"
        >
          {isInvalid
            ? "확인이 필요한 시간 그룹이 있습니다."
            : isDirty
              ? "저장하지 않은 변경 사항이 있습니다."
              : "모든 변경 사항이 저장되었습니다."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="ml-auto h-11 rounded-3xl font-semibold"
          disabled={!isDirty || isLoading}
          onClick={resetToSaved}
        >
          되돌리기
        </Button>
        <Button
          type="submit"
          className="h-11 rounded-3xl px-5 font-bold"
          disabled={!isDirty || isInvalid || isLoading}
        >
          <FormSubmitLabel isLoading={isLoading} buttonText="영업시간 저장" />
        </Button>
      </div>
    </form>
  );
}
