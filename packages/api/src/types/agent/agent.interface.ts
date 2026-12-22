/** 운영 도우미 한 번의 실행이 끝난 상태. */
export const AgentRunEndStatus = {
  ANSWERED: "ANSWERED",
  PROPOSED: "PROPOSED",
  FAILED: "FAILED",
} as const;
export type AgentRunEndStatus =
  (typeof AgentRunEndStatus)[keyof typeof AgentRunEndStatus];

/** 서버가 검증·계산한 변경안. 점주가 [적용]을 눌러야 반영된다. */
export interface AgentProposal {
  menus: {
    menuId: string;
    name: string;
    categoryName: string;
    /** 제안 시점의 판매 여부 */
    from: boolean;
    /** 적용 후 판매 여부 */
    to: boolean;
    /** 제안 시점에 이 메뉴가 들어 있던 진행 중 주문 수 */
    activeOrderCount: number;
  }[];
  closures: {
    /** "YYYY-MM-DD" 영업일 */
    date: string;
    reason: string | null;
  }[];
  /** 담지 않은 항목과 이유(이미 원하는 상태 등) */
  skipped: string[];
}

/**
 * `POST /agent/v1/stores/:storeId/messages`의 SSE 이벤트.
 * 순서: run → (tool-call → tool-result | text-delta)* → proposal? → done. 도중 오류는 error 뒤 done.
 */
export type AgentStreamEvent =
  | { type: "run"; runId: string; threadId: string }
  | { type: "tool-call"; callId: string; tool: string; label: string }
  | {
      type: "tool-result";
      callId: string;
      tool: string;
      ok: boolean;
      summary: string;
    }
  | { type: "text-delta"; delta: string }
  | { type: "proposal"; proposal: AgentProposal; expiresAt: string }
  | { type: "error"; code: string; message: string }
  | { type: "done"; status: AgentRunEndStatus };

export interface AgentMessagePayload {
  /** 이어서 대화할 때 직전 run 이벤트의 threadId. 새 대화면 null */
  threadId: string | null;
  message: string;
}

/** 변경안 항목 하나를 기존 API로 반영한 결과. */
export interface AgentApplyItemResult {
  kind: "menu" | "closure";
  /** 메뉴 publicId 또는 휴무 날짜 */
  target: string;
  /** 메뉴 이름 또는 날짜 */
  label: string;
  ok: boolean;
  /** 실패했을 때 기존 API의 오류 코드 */
  code: string | null;
  /** 실패했을 때 기존 API의 오류 문장. 그대로 보여 준다 */
  message: string | null;
}

/**
 * 변경안 적용 결과. 항목마다 기존 API를 호출하므로 일부만 성공할 수 있다.
 * `complete`가 false면 다른 요청이 적용 중이거나 중단된 것이라 메뉴·휴무를 다시 조회해 확인한다.
 */
export interface AgentApplyResponse {
  runId: string;
  status: "APPLIED";
  appliedAt: string;
  results: AgentApplyItemResult[] | null;
  complete: boolean;
}
