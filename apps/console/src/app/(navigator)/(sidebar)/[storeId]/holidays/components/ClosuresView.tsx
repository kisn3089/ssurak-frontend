"use client";

import { businessHoursPath } from "@ssurak/api/core/store/businessHour/httpBusinessHours";
import { closuresUrl } from "@ssurak/api/core/store/businessHour/httpClosures";
import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import useQueryWithAuth from "@ssurak/api/hooks/useQueryWithAuth";
import useSuspenseWithAuth from "@ssurak/api/hooks/useSuspenseWithAuth";
import {
  StoreBusinessHour,
  StoreClosure,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import { Store } from "@ssurak/api/types/store/store.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import { Skeleton } from "@ssurak/ui/components/skeleton";
import useMinuteTick from "@ssurak/ui/hooks/useMinuteTick";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { businessDateOf, shiftDate } from "../utils/business-date";
import {
  ClosureDraft,
  draftFromClosure,
  defaultSpecialHours,
  emptyDraft,
} from "../utils/closure-draft";
import AddClosureCard from "./AddClosureCard";
import PastClosureList from "./PastClosureList";
import UpcomingClosureItem from "./UpcomingClosureItem";

/** 조회 구간. 서버 기본값(오늘부터 90일)으로는 내년 명절처럼 먼 일정이 빠진다. */
const PAST_DAYS = 90;
const UPCOMING_DAYS = 365;
/** 지난 기록은 최근 것만 보여준다 — 다시 쓰려는 일정은 대개 최근 것이다. */
const PAST_LIMIT = 10;

export default function ClosuresView() {
  const { storeId } = useParams<{ storeId: string }>();
  const { data: store } = useSuspenseWithAuth<Store>(`/stores/v1/${storeId}`);
  const { data: regularHours } = useSuspenseWithAuth<StoreBusinessHour[]>(
    businessHoursPath(storeId)
  );

  const cutoff = store.businessDayCutoff;
  // 화면을 켜 둔 채 영업일이 바뀌어도 "오늘"이 따라가게 한다. 영업일은 매장 타임존·경계 기준이다.
  // tick은 서버에서 null이고 구독 전에는 오래된 값일 수 있어 첫 렌더 시각보다 이르면 쓰지 않는다.
  const tick = useMinuteTick();
  const [mountedAt] = useState(() => Date.now());
  const now = new Date(Math.max(tick ?? 0, mountedAt));
  const today = businessDateOf(now, store.timezone, cutoff);

  // URL이 "오늘"에 따라 달라 서버 prefetch 없이 클라이언트에서 불러온다.
  const closuresQuery = useQueryWithAuth<StoreClosure[]>(
    closuresUrl(storeId, {
      from: shiftDate(today, -PAST_DAYS),
      to: shiftDate(today, UPCOMING_DAYS),
    })
  );

  const [draft, setDraft] = useState<ClosureDraft>(() => emptyDraft(cutoff));
  const dateInputRef = useRef<HTMLDivElement>(null);

  const closures = closuresQuery.data ?? [];
  const upcoming = closures
    .filter((closure) => closure.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = closures
    .filter((closure) => closure.date < today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, PAST_LIMIT);
  const registeredDates = new Set(upcoming.map((closure) => closure.date));

  const specialHoursFor = (date: string) =>
    defaultSpecialHours(date, regularHours, cutoff);

  /** 지난 일정의 사유·영업 방식·시간을 가져오고 날짜만 새로 고르게 한다. */
  const reuse = (closure: StoreClosure) => {
    setDraft(draftFromClosure(closure, cutoff));
    // 기본 focus()는 즉시 스크롤해 아래 smooth 스크롤 전에 한 번 튄다.
    dateInputRef.current?.focus({ preventScroll: true });
    dateInputRef.current?.scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
  };

  return (
    <div className="flex flex-col gap-y-6 pb-10">
      <AddClosureCard
        storeId={storeId}
        cutoff={cutoff}
        today={today}
        registeredDates={registeredDates}
        draft={draft}
        onDraftChange={setDraft}
        specialHoursFor={specialHoursFor}
        dateInputRef={dateInputRef}
      />

      <Card className="py-0">
        <CardContent className="flex flex-col gap-5 p-6">
          <div className="flex items-baseline gap-x-2">
            <h2 className="text-lg font-semibold">예정된 일정</h2>
            {closuresQuery.isSuccess && (
              <span className="text-sm text-muted-foreground">
                {`${upcoming.length}건`}
              </span>
            )}
          </div>

          {closuresQuery.isPending ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : closuresQuery.isError ? (
            <div className="flex items-center gap-3">
              <p role="alert" className="text-sm text-destructive">
                {getHttpErrorMessage(closuresQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                // 보이는 높이(32px)는 두고 터치 영역만 44px로 넓힌다. ::after는 테두리(1px) 안쪽 기준이다.
                className="relative ml-auto rounded-full after:absolute after:-inset-y-[7px] after:inset-x-0 after:content-['']"
                onClick={() => void closuresQuery.refetch()}
              >
                다시 시도
              </Button>
            </div>
          ) : upcoming.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              예정된 임시 휴무가 없습니다.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {upcoming.map((closure) => (
                <UpcomingClosureItem
                  // 저장 후에도 다시 마운트하지 않는다 — 다시 마운트되면 슬라이더의 키보드 포커스가 빠진다.
                  key={closure.publicId}
                  storeId={storeId}
                  closure={closure}
                  today={today}
                  cutoff={cutoff}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {closuresQuery.isSuccess && (
        <Card className="py-0">
          <CardContent className="flex flex-col gap-5 p-6">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h2 className="text-lg font-semibold">지난 기록</h2>
              <span className="text-sm text-muted-foreground">
                같은 일정을 다시 쓰려면 불러오세요.
              </span>
            </div>
            <PastClosureList closures={past} today={today} onReuse={reuse} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
