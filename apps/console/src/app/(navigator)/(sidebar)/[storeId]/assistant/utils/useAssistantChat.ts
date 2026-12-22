"use client";

import { AgentRequestError, httpAgent } from "@ssurak/api/core/agent/httpAgent";
import { HTTP_ERROR_FALLBACK_MESSAGE } from "@ssurak/api/core/axios/httpError";
import { useAuthInfo } from "@ssurak/auth/providers/AuthenticationProvider";
import { useEffect, useRef, useState } from "react";
import { applyEvent, newTurn, Turn } from "./turn";

const STREAM_CUT_MESSAGE =
  "응답이 중간에 끊겼습니다. 잠시 후 다시 요청해 주세요.";

/**
 * 운영 도우미와의 대화 한 묶음. 같은 threadId로 보내면 서버가 최근 턴을 이어 붙인다.
 * 대화는 화면에만 있고, 새로고침하거나 [새 대화]를 누르면 처음부터 시작한다.
 */
export default function useAssistantChat(storeId: string) {
  const { authInfo } = useAuthInfo();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  // 화면 안에서만 쓰는 id. crypto.randomUUID는 HTTP(LAN 접속 기기)에서 없다
  const nextIdRef = useRef(0);

  // 화면을 떠나면 진행 중인 요청을 끊는다. 서버는 모델 호출까지 취소한다.
  useEffect(() => () => abortRef.current?.abort(), []);

  const updateTurn = (id: string, update: (turn: Turn) => Turn) =>
    setTurns((current) =>
      current.map((turn) => (turn.id === id ? update(turn) : turn))
    );

  const send = async (message: string) => {
    if (isStreaming) return;
    const id = String((nextIdRef.current += 1));
    const controller = new AbortController();
    abortRef.current = controller;
    setTurns((current) => [...current, newTurn(id, message)]);
    setIsStreaming(true);

    try {
      await httpAgent.streamMessage({
        storeId,
        accessToken: authInfo.accessToken,
        payload: { threadId, message },
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "run") setThreadId(event.threadId);
          updateTurn(id, (turn) => applyEvent(turn, event));
        },
      });
      // done 없이 스트림이 닫히면(네트워크 끊김 등) 실패로 표시한다.
      updateTurn(id, (turn) =>
        turn.done ? turn : { ...turn, error: STREAM_CUT_MESSAGE, done: true }
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      const text =
        error instanceof AgentRequestError
          ? error.message
          : HTTP_ERROR_FALLBACK_MESSAGE;
      // done을 받은 뒤 연결이 끊긴 경우는 이미 끝난 턴이라 오류를 붙이지 않는다.
      updateTurn(id, (turn) =>
        turn.done ? turn : { ...turn, error: text, done: true }
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsStreaming(false);
      }
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setTurns([]);
    setThreadId(null);
  };

  return { turns, isStreaming, send, reset };
}
