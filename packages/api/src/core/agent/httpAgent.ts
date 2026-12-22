import z from "zod";
import { agentStreamEventSchema } from "../../schemas/model/agent.schema";
import {
  AgentApplyResponse,
  AgentMessagePayload,
  AgentStreamEvent,
} from "../../types/agent/agent.interface";
import { http, refreshAuthSession, resolveSsurakBaseURL } from "../axios/http";
import { HTTP_ERROR_FALLBACK_MESSAGE } from "../axios/httpError";

const prefix = (storeId: string) => `/agent/v1/stores/${storeId}`;

/** SSE를 열기 전에 서버가 JSON 오류로 거절했다(한도 초과 429, 기능 꺼짐 503 등). */
export class AgentRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null
  ) {
    super(message);
  }
}

export type StreamAgentMessageParams = {
  storeId: string;
  accessToken: string;
  payload: AgentMessagePayload;
  signal: AbortSignal;
  onEvent: (event: AgentStreamEvent) => void;
};

/**
 * 메시지를 보내고 SSE 이벤트를 차례로 onEvent에 넘긴다. 스트림이 끝나면 resolve한다.
 * axios는 스트림 본문을 읽지 못해 fetch를 쓰므로, axios 인터셉터의 419 갱신을 여기서 한 번 직접 한다.
 */
async function streamMessage({
  storeId,
  accessToken,
  payload,
  signal,
  onEvent,
}: StreamAgentMessageParams): Promise<void> {
  const send = (token: string) =>
    fetch(`${resolveSsurakBaseURL()}${prefix(storeId)}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify(payload),
      signal,
    });

  let response = await send(accessToken);
  if (response.status === 419) {
    const refreshed = await refreshAuthSession();
    if (refreshed.status === "refreshed") {
      response = await send(refreshed.accessToken);
    }
  }
  if (!response.ok || !response.body) {
    throw await requestErrorOf(response);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const flush = (blocks: string[]) =>
    blocks.forEach((block) => {
      const event = parseBlock(block);
      if (event) onEvent(event);
    });
  for (;;) {
    const { done, value } = await reader.read();
    // SSE는 CRLF·CR 줄바꿈도 허용한다. 청크 끝의 \r은 다음 청크의 \n과 짝일 수 있어 남겨 둔다.
    buffer = (
      buffer +
      (done ? decoder.decode() : decoder.decode(value, { stream: true }))
    ).replace(done ? /\r\n?/g : /\r\n|\r(?!$)/g, "\n");
    // 이벤트는 빈 줄로 끝난다. 마지막 조각은 아직 덜 온 것일 수 있어 남겨 둔다.
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    flush(blocks);
    if (done) {
      // 빈 줄 없이 연결이 닫혀도 마지막 이벤트를 버리지 않는다.
      flush([buffer]);
      return;
    }
  }
}

/** `data: <JSON>` 줄만 읽는다. `: ping` 같은 주석과 모르는 모양의 이벤트는 건너뛴다. */
export function parseBlock(block: string): AgentStreamEvent | null {
  const data = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");
  if (!data) return null;
  try {
    const parsed = agentStreamEventSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const errorBodySchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
});

async function requestErrorOf(response: Response): Promise<AgentRequestError> {
  const body = errorBodySchema.safeParse(
    await response.json().catch(() => null)
  );
  return new AgentRequestError(
    (body.success && body.data.message) || HTTP_ERROR_FALLBACK_MESSAGE,
    response.status,
    (body.success && body.data.code) || null
  );
}

export type ApplyAgentRunParams = { storeId: string; runId: string };

/** 점주가 승인한 변경안을 적용한다. 항목별 결과는 results에 담긴다. */
async function applyRun({
  storeId,
  runId,
}: ApplyAgentRunParams): Promise<AgentApplyResponse> {
  const response = await http.post<AgentApplyResponse>(
    `${prefix(storeId)}/runs/${runId}/apply`
  );
  return response.data;
}

export const httpAgent = { streamMessage, applyRun };
