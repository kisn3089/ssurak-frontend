import z from "zod";
import {
  AgentProposal,
  AgentRunEndStatus,
  AgentStreamEvent,
} from "../../types/agent/agent.interface";

/** 백엔드 agentMessagePayloadSchema의 message 상한과 같다. 바꿀 때 양쪽을 함께 고친다. */
export const AGENT_MESSAGE_MAX = 500;

const agentProposalSchema: z.ZodType<AgentProposal> = z.object({
  menus: z.array(
    z.object({
      menuId: z.string(),
      name: z.string(),
      categoryName: z.string(),
      from: z.boolean(),
      to: z.boolean(),
      activeOrderCount: z.number(),
    })
  ),
  closures: z.array(
    z.object({ date: z.string(), reason: z.string().nullable() })
  ),
  skipped: z.array(z.string()),
});

/**
 * SSE `data:` 한 줄을 읽을 때 쓴다. fetch로 받은 본문은 타입이 없으므로 여기서 좁힌다.
 * 백엔드 `@ssurak/schema`의 agentStreamEventSchema와 같은 모양이다.
 */
export const agentStreamEventSchema: z.ZodType<AgentStreamEvent> =
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("run"),
      runId: z.string(),
      threadId: z.string(),
    }),
    z.object({
      type: z.literal("tool-call"),
      callId: z.string(),
      tool: z.string(),
      label: z.string(),
    }),
    z.object({
      type: z.literal("tool-result"),
      callId: z.string(),
      tool: z.string(),
      ok: z.boolean(),
      summary: z.string(),
    }),
    z.object({ type: z.literal("text-delta"), delta: z.string() }),
    z.object({
      type: z.literal("proposal"),
      proposal: agentProposalSchema,
      expiresAt: z.string(),
    }),
    z.object({
      type: z.literal("error"),
      code: z.string(),
      message: z.string(),
    }),
    z.object({
      type: z.literal("done"),
      status: z.nativeEnum(AgentRunEndStatus),
    }),
  ]);
