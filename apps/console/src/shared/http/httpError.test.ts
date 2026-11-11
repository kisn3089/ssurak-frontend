import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import {
  getHttpErrorMessage,
  hasHttpErrorCode,
  HTTP_ERROR_FALLBACK_MESSAGE,
} from "@ssurak/api/core/axios/httpError";

/** 백엔드 전역 예외 필터 형태의 응답을 가진 AxiosError */
function serverError(data: Record<string, unknown>, status = 400) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, null, {
    data,
    status,
    statusText: "",
    headers: {},
    config,
  });
}

function networkError(code: string) {
  return new AxiosError("Network Error", code, {
    headers: new AxiosHeaders(),
  });
}

describe("getHttpErrorMessage", () => {
  it("서버가 보낸 한국어 message를 그대로 쓴다", () => {
    const error = serverError({
      code: "FOREIGN_KEY_CONSTRAINT_VIOLATION",
      message: "주문 내역이 남아 있는 테이블은 삭제할 수 없습니다.",
    });

    expect(getHttpErrorMessage(error)).toBe(
      "주문 내역이 남아 있는 테이블은 삭제할 수 없습니다."
    );
  });

  it("응답에 message가 없거나 비어 있으면 넘긴 fallback을 쓴다", () => {
    expect(getHttpErrorMessage(serverError({}), "저장하지 못했습니다.")).toBe(
      "저장하지 못했습니다."
    );
    expect(getHttpErrorMessage(serverError({ message: "  " }))).toBe(
      HTTP_ERROR_FALLBACK_MESSAGE
    );
  });

  it("응답 없이 끊긴 요청은 네트워크·타임아웃 안내를 프론트가 만든다", () => {
    expect(getHttpErrorMessage(networkError("ERR_NETWORK"))).toBe(
      "서버에 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요."
    );
    expect(getHttpErrorMessage(networkError("ECONNABORTED"))).toBe(
      "서버 응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요."
    );
  });

  it("Axios 오류가 아니면 fallback을 쓴다", () => {
    expect(getHttpErrorMessage(new Error("boom"))).toBe(
      HTTP_ERROR_FALLBACK_MESSAGE
    );
  });
});

describe("hasHttpErrorCode", () => {
  const mismatch = serverError(
    { code: "CATEGORY_ORDER_MISMATCH", message: "..." },
    409
  );

  it("code 하나 또는 여러 개 중 일치 여부를 판단한다", () => {
    expect(hasHttpErrorCode(mismatch, "CATEGORY_ORDER_MISMATCH")).toBe(true);
    expect(
      hasHttpErrorCode(mismatch, [
        "MENU_ORDER_MISMATCH",
        "CATEGORY_ORDER_MISMATCH",
      ])
    ).toBe(true);
    expect(hasHttpErrorCode(mismatch, "MENU_ORDER_MISMATCH")).toBe(false);
  });

  it("응답이 없거나 Axios 오류가 아니면 false", () => {
    expect(hasHttpErrorCode(networkError("ERR_NETWORK"), "X")).toBe(false);
    expect(hasHttpErrorCode(new Error("boom"), "X")).toBe(false);
  });
});
