"use server";

import { isAxiosError } from "axios";
import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import { AccessToken, SignInPayload } from "@ssurak/api/core/auth/auth.type";
import { httpAuth } from "@ssurak/api/core/auth/httpAuth";
import parseCookieFromResponse, {
  setCookieFromResponseHeader,
} from "@ssurak/api/utils/parseCookieFromResponse";
import { setServerCookie } from "@/app/common/servers/cookies";

type ActionResponse =
  | {
      success: true;
      data: AccessToken;
    }
  | {
      success: false;
      error: {
        message: string;
        statusCode?: number;
      };
    };

export default async function signInAction({
  email,
  password,
}: SignInPayload): Promise<ActionResponse> {
  try {
    if (typeof email !== "string" || typeof password !== "string") {
      return {
        success: false,
        error: { message: "이메일과 비밀번호를 모두 입력해주세요." },
      };
    }

    const createdAccessToken = await httpAuth.createAccessToken(
      {
        email,
        password,
      },
      "owner"
    );

    const cookieFromResponseHeader = createdAccessToken.headers["set-cookie"];
    if (cookieFromResponseHeader) {
      const responseCookies = parseCookieFromResponse(cookieFromResponseHeader);
      await setCookieFromResponseHeader(
        responseCookies,
        async ({ name, value, expires, maxAge, path }) => {
          await setServerCookie(name, value, { expires, maxAge, path });
        }
      );
    }

    return {
      success: true,
      data: createdAccessToken.data,
    };
  } catch (error) {
    // 비밀번호 불일치(401 SIGNIN_FAILED) 등 실패 사유는 서버 메시지가 설명한다.
    return {
      success: false,
      error: {
        message: getHttpErrorMessage(
          error,
          "로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
        ),
        statusCode: isAxiosError(error) ? error.response?.status : undefined,
      },
    };
  }
}
