import { isAxiosError } from "axios";

/**
 * 백엔드 오류 응답을 화면에 보여줄 문장으로 꺼낸다.
 *
 * 문구의 주인은 백엔드다. 백엔드는 모든 오류 응답의 `message`에 사용자가 그대로 읽을 수 있는
 * 한국어 문장을 담아 보내므로(전역 예외 필터가 보장한다), 프론트는 상태 코드별로 문구를 다시 쓰지 않는다.
 * 같은 사유를 두 곳에서 관리하면 규칙이 바뀔 때 한쪽만 고쳐져 안내가 어긋나기 때문이다.
 *
 * 프론트가 문구를 만드는 경우는 서버 응답 자체가 없을 때(네트워크 단절·타임아웃)뿐이다.
 * 오류 종류에 따라 **동작**을 바꿔야 할 때(재조회 후 재시도, 특정 입력란에 에러 표시)는
 * `hasHttpErrorCode`로 `code`를 확인한다.
 */
export const HTTP_ERROR_FALLBACK_MESSAGE =
  "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";

const NETWORK_ERROR_MESSAGE =
  "서버에 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.";

const TIMEOUT_ERROR_MESSAGE =
  "서버 응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.";

const TIMEOUT_CODES = new Set(["ECONNABORTED", "ETIMEDOUT"]);

/**
 * @param fallback 서버 응답에 쓸 만한 메시지가 없을 때 보여줄 문구.
 *                 "메뉴를 저장하지 못했습니다."처럼 화면 맥락을 담고 싶을 때 넘긴다.
 */
export function getHttpErrorMessage(
  error: unknown,
  fallback: string = HTTP_ERROR_FALLBACK_MESSAGE
): string {
  if (!isAxiosError(error)) return fallback;

  if (!error.response) {
    if (error.code && TIMEOUT_CODES.has(error.code)) {
      return TIMEOUT_ERROR_MESSAGE;
    }
    if (error.code === "ERR_NETWORK") return NETWORK_ERROR_MESSAGE;
    return fallback;
  }

  const message: unknown = error.response.data?.message;
  return typeof message === "string" && message.trim() !== ""
    ? message
    : fallback;
}

/** 오류 응답의 `code`가 주어진 코드 중 하나인지. 오류 종류에 따라 동작을 바꿀 때만 쓴다. */
export function hasHttpErrorCode(
  error: unknown,
  code: string | readonly string[]
): boolean {
  if (!isAxiosError(error)) return false;

  const actual: unknown = error.response?.data?.code;
  if (typeof actual !== "string") return false;

  return typeof code === "string" ? actual === code : code.includes(actual);
}
