"use client";

import useAgentApplyMutation from "@ssurak/api/core/agent/useAgentApplyMutation";
import {
  getHttpErrorMessage,
  hasHttpErrorCode,
} from "@ssurak/api/core/axios/httpError";
import { AgentProposal } from "@ssurak/api/types/agent/agent.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Card, CardContent } from "@ssurak/ui/components/layouts/card";
import useMinuteTick from "@ssurak/ui/hooks/useMinuteTick";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useState } from "react";

type ProposalCardProps = {
  storeId: string;
  runId: string;
  proposal: AgentProposal;
  expiresAt: string;
};

const availabilityLabel = (isAvailable: boolean) =>
  isAvailable ? "판매 중" : "품절";

/**
 * 변경안 카드. 저장되는 것은 이 카드의 값뿐이다(모델 문장은 참고용).
 * [닫기]는 화면에서만 닫고 서버의 변경안은 유효 시간이 지나 만료되게 둔다.
 */
export default function ProposalCard({
  storeId,
  runId,
  proposal,
  expiresAt,
}: ProposalCardProps) {
  const apply = useAgentApplyMutation(storeId);
  const [isClosed, setIsClosed] = useState(false);
  const now = useMinuteTick();
  const minutesLeft =
    now === null
      ? null
      : Math.ceil((new Date(expiresAt).getTime() - now) / 60_000);
  // 서버가 만료·없음으로 거절하면 기기 시계와 상관없이 다시 적용할 수 없다.
  const isExpired =
    (minutesLeft !== null && minutesLeft <= 0) ||
    hasHttpErrorCode(apply.error, [
      "AGENT_PROPOSAL_EXPIRED",
      "AGENT_PROPOSAL_NOT_FOUND",
    ]);

  if (isClosed) return null;

  const result = apply.data;
  const failed = result?.results?.filter((item) => !item.ok) ?? [];

  return (
    <Card className="py-0">
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-semibold">변경안</h3>
          {!result && minutesLeft !== null && (
            <span className="text-sm text-muted-foreground">
              {isExpired ? "만료됨" : `${minutesLeft}분 뒤 만료`}
            </span>
          )}
        </div>

        <ul className="flex flex-col gap-2 text-sm">
          {proposal.menus.map((menu) => (
            <li key={menu.menuId} className="flex flex-wrap gap-x-2">
              <span className="font-medium">{menu.name}</span>
              <span className="text-muted-foreground">{menu.categoryName}</span>
              <span>
                {availabilityLabel(menu.from)} → {availabilityLabel(menu.to)}
              </span>
              {menu.activeOrderCount > 0 && (
                <span className="text-amber-600 dark:text-amber-400">
                  진행 중 주문 {menu.activeOrderCount}건
                </span>
              )}
            </li>
          ))}
          {proposal.closures.map((closure) => (
            <li key={closure.date} className="flex flex-wrap gap-x-2">
              <span className="font-medium">{closure.date}</span>
              <span>종일 휴무</span>
              {closure.reason && (
                <span className="text-muted-foreground">{closure.reason}</span>
              )}
            </li>
          ))}
        </ul>

        {proposal.skipped.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {proposal.skipped.map((reason, index) => (
              <li key={`${index}-${reason}`}>담지 않음: {reason}</li>
            ))}
          </ul>
        )}

        {result ? (
          <div role="status" className="flex flex-col gap-1 text-sm">
            {failed.length === 0 && result.complete ? (
              <p className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CircleCheck className="size-4" />
                모두 반영했습니다.
              </p>
            ) : (
              <>
                {failed.map((item) => (
                  <p
                    key={`${item.kind}-${item.target}`}
                    className="flex items-start gap-1.5 text-red-600 dark:text-red-400"
                  >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" />
                    {item.label}: {item.message ?? "반영하지 못했습니다."}
                  </p>
                ))}
                {!result.complete && (
                  <p className="text-muted-foreground">
                    일부 항목만 처리됐습니다. 메뉴·휴무 화면에서 현재 상태를
                    확인해 주세요.
                  </p>
                )}
              </>
            )}
          </div>
        ) : (
          <>
            {apply.error && (
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {getHttpErrorMessage(apply.error)}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 px-5"
                disabled={apply.isPending}
                onClick={() => setIsClosed(true)}
              >
                닫기
              </Button>
              <Button
                type="button"
                className="h-11 px-5"
                isLoading={apply.isPending}
                disabled={isExpired || apply.isPending}
                onClick={() => apply.mutate(runId)}
              >
                적용
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
