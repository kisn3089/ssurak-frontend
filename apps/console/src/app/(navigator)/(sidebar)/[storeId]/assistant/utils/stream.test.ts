import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentRequestError, httpAgent } from "@ssurak/api/core/agent/httpAgent";
import { setupAuthInterceptor } from "@ssurak/api/core/axios/http";
import { RefreshAccessTokenResult } from "@ssurak/api/core/auth/auth.type";
import { AgentStreamEvent } from "@ssurak/api/types/agent/agent.interface";

/** 바이트 조각을 그대로 흘려보내는 SSE 응답. 조각 경계가 이벤트·한글 중간에 걸리게 만든다. */
const sseResponse = (chunks: Uint8Array[]) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(chunk));
        controller.close();
      },
    }),
    { status: 200, headers: { "Content-Type": "text/event-stream" } }
  );

const splitBytes = (text: string, at: number[]) => {
  const bytes = new TextEncoder().encode(text);
  const points = [0, ...at, bytes.length];
  return points.slice(1).map((end, i) => bytes.slice(points[i], end));
};

const stream = async () => {
  const events: AgentStreamEvent[] = [];
  await httpAgent.streamMessage({
    storeId: "store",
    accessToken: "token",
    payload: { threadId: null, message: "품절" },
    signal: new AbortController().signal,
    onEvent: (event) => events.push(event),
  });
  return events;
};

afterEach(() => vi.unstubAllGlobals());

describe("httpAgent.streamMessage", () => {
  it("조각난 바이트, CRLF, 마지막 빈 줄 없는 이벤트까지 읽는다", async () => {
    const body =
      ': ping\r\n\r\ndata: {"type":"text-delta","delta":"크로플"}\r\n\r\n' +
      'data: {"type":"done","status":"ANSWERED"}';
    // 한글 바이트 중간과 \r·\n 사이에서 자른다.
    const cuts = [9, 47, 58];
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => sseResponse(splitBytes(body, cuts)))
    );

    expect(await stream()).toEqual([
      { type: "text-delta", delta: "크로플" },
      { type: "done", status: "ANSWERED" },
    ]);
  });

  it("스트림을 열기 전의 오류는 서버 문장을 담은 AgentRequestError로 던진다", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              code: "AGENT_RATE_LIMITED",
              message: "잠시 후 다시 시도해 주세요.",
            }),
            { status: 429 }
          )
      )
    );

    const error = await stream().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(AgentRequestError);
    expect(error).toMatchObject({
      status: 429,
      code: "AGENT_RATE_LIMITED",
      message: "잠시 후 다시 시도해 주세요.",
    });
  });

  describe("로그인 만료(419)", () => {
    const expired = () =>
      new Response(JSON.stringify({ message: "만료" }), { status: 419 });
    const authorizationOf = ([, init]: Parameters<typeof fetch>) =>
      new Headers(init?.headers).get("Authorization");
    const withRefresh = (result: RefreshAccessTokenResult) =>
      setupAuthInterceptor({
        refreshAccessToken: async () => result,
        setAuthInfo: vi.fn(),
        signOut: vi.fn(),
        forbiddenNotice: vi.fn(),
      });

    it("토큰을 갱신하면 새 토큰으로 한 번만 다시 보낸다", async () => {
      withRefresh({ status: "refreshed", accessToken: "fresh" });
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(expired())
        .mockResolvedValueOnce(
          sseResponse([
            new TextEncoder().encode(
              'data: {"type":"done","status":"ANSWERED"}\n\n'
            ),
          ])
        );
      vi.stubGlobal("fetch", fetchMock);

      expect(await stream()).toEqual([{ type: "done", status: "ANSWERED" }]);
      expect(fetchMock.mock.calls.map(authorizationOf)).toEqual([
        "Bearer token",
        "Bearer fresh",
      ]);
    });

    it("갱신에 실패하면 다시 보내지 않고 오류를 던진다", async () => {
      withRefresh({ status: "unauthorized" });
      const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(expired());
      vi.stubGlobal("fetch", fetchMock);

      const error = await stream().catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(AgentRequestError);
      expect(error).toMatchObject({ status: 419 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
