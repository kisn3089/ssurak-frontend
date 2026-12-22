"use client";

import { Spinner } from "@ssurak/ui/components/spinner";
import { ChevronRight, CircleAlert, CircleCheck } from "lucide-react";
import { Turn } from "../utils/turn";
import ProposalCard from "./ProposalCard";

type TurnViewProps = {
  storeId: string;
  turn: Turn;
};

/** 점주 메시지, 실행 과정(접을 수 있음), 답변, 변경안 카드 순서로 보여 준다. */
export default function TurnView({ storeId, turn }: TurnViewProps) {
  const { message, steps, reply, proposal, error, done, runId } = turn;

  return (
    <li className="flex flex-col gap-3">
      <p className="max-w-[85%] self-end whitespace-pre-wrap rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">
        {message}
      </p>

      <div className="flex max-w-[92%] flex-col gap-3 self-start">
        {steps.length > 0 && (
          <details open={!done} className="group text-sm text-muted-foreground">
            {/* 실행 중에는 펼쳐 두고, 끝나면 접힌 채로 다시 열어 볼 수 있다. */}
            <summary className="flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden gap-1 select-none">
              <ChevronRight className="size-4 transition-transform group-open:rotate-90" />
              실행 과정 {steps.length}단계
            </summary>
            <ol className="flex flex-col gap-1.5 pl-1">
              {steps.map((step) => (
                <li key={step.callId} className="flex items-center gap-2">
                  {/* 결과 없이 끝난 단계(서버 오류·연결 끊김)는 실패로 보인다 */}
                  {step.ok === null && !done ? (
                    <Spinner className="size-4" />
                  ) : step.ok === true ? (
                    <CircleCheck className="size-4 text-emerald-600" />
                  ) : (
                    <CircleAlert className="size-4 text-amber-600" />
                  )}
                  {step.summary ?? step.label}
                </li>
              ))}
            </ol>
          </details>
        )}

        {/* 모델 답변은 일반 텍스트로만 보여 준다(마크다운·HTML을 해석하지 않는다). */}
        {reply && (
          <p className="whitespace-pre-wrap leading-relaxed">{reply}</p>
        )}

        {!done && !reply && steps.length === 0 && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-4" />
            요청을 확인하고 있습니다.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {proposal && runId && (
          <ProposalCard
            storeId={storeId}
            runId={runId}
            proposal={proposal.proposal}
            expiresAt={proposal.expiresAt}
          />
        )}
      </div>
    </li>
  );
}
