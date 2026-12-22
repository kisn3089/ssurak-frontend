import {
  AgentProposal,
  AgentStreamEvent,
} from "@ssurak/api/types/agent/agent.interface";

/** 도구 한 번의 실행. 화면에는 label(진행 중)과 summary(결과)만 보인다. */
export type TurnStep = {
  callId: string;
  label: string;
  /** 결과가 오기 전이면 null */
  summary: string | null;
  ok: boolean | null;
};

/** 점주 메시지 하나와 그에 대한 도우미의 실행 하나. */
export type Turn = {
  id: string;
  message: string;
  runId: string | null;
  steps: TurnStep[];
  reply: string;
  proposal: { proposal: AgentProposal; expiresAt: string } | null;
  error: string | null;
  done: boolean;
};

export const newTurn = (id: string, message: string): Turn => ({
  id,
  message,
  runId: null,
  steps: [],
  reply: "",
  proposal: null,
  error: null,
  done: false,
});

/** SSE 이벤트 하나를 턴에 반영한다. */
export function applyEvent(turn: Turn, event: AgentStreamEvent): Turn {
  switch (event.type) {
    case "run":
      return { ...turn, runId: event.runId };
    case "tool-call":
      return {
        ...turn,
        steps: [
          ...turn.steps,
          { callId: event.callId, label: event.label, summary: null, ok: null },
        ],
      };
    case "tool-result":
      return {
        ...turn,
        steps: turn.steps.map((step) =>
          step.callId === event.callId
            ? { ...step, summary: event.summary, ok: event.ok }
            : step
        ),
      };
    case "text-delta":
      return { ...turn, reply: turn.reply + event.delta };
    case "proposal":
      return {
        ...turn,
        proposal: { proposal: event.proposal, expiresAt: event.expiresAt },
      };
    case "error":
      return { ...turn, error: event.message };
    case "done":
      return { ...turn, done: true };
  }
}
