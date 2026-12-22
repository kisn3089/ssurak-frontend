"use client";

import { AGENT_MESSAGE_MAX } from "@ssurak/api/schemas/model/agent.schema";
import { Button } from "@ssurak/ui/components/buttons/button";
import { Textarea } from "@ssurak/ui/components/forms/textarea";
import { SendHorizontal } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import useAssistantChat from "../utils/useAssistantChat";
import TurnView from "./TurnView";

const EXAMPLES = [
  "크로플 반죽이 떨어졌어. 크로플 다 품절해 줘",
  "지금 품절인 메뉴 뭐야?",
  "내일 임시 휴무로 해 줘",
];

export default function AssistantView() {
  const { storeId } = useParams<{ storeId: string }>();
  const { turns, isStreaming, send, reset } = useAssistantChat(storeId);
  const [draft, setDraft] = useState("");
  const message = draft.trim();

  const submit = (text: string) => {
    if (!text || isStreaming) return;
    setDraft("");
    void send(text);
  };

  return (
    <div className="flex flex-col gap-6 pb-6">
      {turns.length === 0 ? (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <Button
              key={example}
              type="button"
              variant="outline"
              className="h-11 rounded-full px-4 text-muted-foreground"
              onClick={() => submit(example)}
            >
              {example}
            </Button>
          ))}
        </div>
      ) : (
        <ol className="flex flex-col gap-8">
          {turns.map((turn) => (
            <TurnView key={turn.id} storeId={storeId} turn={turn} />
          ))}
        </ol>
      )}

      {/* 답변 조각마다 읽히지 않도록, 실행이 끝났을 때만 바뀌는 문구로 알린다. 실패는 TurnView의 alert가 알린다. */}
      <p role="status" className="sr-only">
        {!isStreaming && turns.length > 0 && !turns[turns.length - 1]?.error
          ? "도우미가 답변을 마쳤습니다."
          : ""}
      </p>

      <form
        className="sticky bottom-3 flex flex-col gap-2 rounded-xl border bg-background p-3 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          submit(message);
        }}
      >
        <Textarea
          aria-label="도우미에게 보낼 메시지"
          placeholder="예: 티라미수 품절, 다음 주 월요일 휴무"
          maxLength={AGENT_MESSAGE_MAX}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // 한글 조합 중 Enter는 글자 확정이므로 보내지 않는다.
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit(message);
            }
          }}
          className="max-h-40 min-h-11 resize-none border-0 shadow-none focus-visible:ring-0"
        />
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            className="h-11 px-3 text-muted-foreground"
            disabled={turns.length === 0}
            onClick={reset}
          >
            새 대화
          </Button>
          <Button
            type="submit"
            className="h-11 px-5"
            isLoading={isStreaming}
            disabled={!message || isStreaming}
          >
            <SendHorizontal />
            보내기
          </Button>
        </div>
      </form>
    </div>
  );
}
