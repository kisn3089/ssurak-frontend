import { describe, expect, it } from "vitest";
import { parseBlock } from "@ssurak/api/core/agent/httpAgent";
import { AgentStreamEvent } from "@ssurak/api/types/agent/agent.interface";
import { applyEvent, newTurn } from "./turn";

describe("applyEvent", () => {
  it("도구 호출과 결과를 callId로 짝짓고, 답변 조각을 이어 붙인다", () => {
    const events: AgentStreamEvent[] = [
      { type: "run", runId: "run-1", threadId: "thread-1" },
      {
        type: "tool-call",
        callId: "c1",
        tool: "search_menus",
        label: "메뉴를 찾는 중",
      },
      {
        type: "tool-result",
        callId: "c1",
        tool: "search_menus",
        ok: true,
        summary: "메뉴 2개 확인",
      },
      { type: "text-delta", delta: "확인" },
      { type: "text-delta", delta: "했어요." },
      { type: "done", status: "ANSWERED" },
    ];
    const turn = events.reduce(applyEvent, newTurn("t1", "크로플 뭐 있어?"));

    expect(turn).toMatchObject({
      runId: "run-1",
      steps: [{ callId: "c1", summary: "메뉴 2개 확인", ok: true }],
      reply: "확인했어요.",
      done: true,
    });
  });

  it("오류 이벤트의 문장을 남긴다", () => {
    const turn = applyEvent(newTurn("t1", "품절"), {
      type: "error",
      code: "AGENT_UPSTREAM_FAILED",
      message: "잠시 후 다시 시도해 주세요.",
    });

    expect(turn.error).toBe("잠시 후 다시 시도해 주세요.");
  });
});

describe("parseBlock", () => {
  it("data 줄의 JSON을 이벤트로 읽는다", () => {
    expect(parseBlock('data: {"type":"done","status":"PROPOSED"}')).toEqual({
      type: "done",
      status: "PROPOSED",
    });
  });

  it("ping 주석, 깨진 JSON, 모르는 이벤트는 건너뛴다", () => {
    expect(parseBlock(": ping")).toBeNull();
    expect(parseBlock("data: {broken")).toBeNull();
    expect(parseBlock('data: {"type":"unknown"}')).toBeNull();
  });
});
