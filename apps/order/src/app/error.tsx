"use client";

import { Exception } from "@ssurak/api/types/exception.interface";
import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import { AxiosError } from "axios";
import ErrorFallbackView from "./stores/[storeId]/(navigator)/common/ErrorFallbackView";

export default function MenuErrorPage({
  error,
  reset,
}: {
  error: Error | AxiosError<Exception>;
  reset: () => void;
}) {
  return (
    <ErrorFallbackView
      error={error}
      errorTitle={getHttpErrorMessage(
        error,
        "메뉴를 불러오는 중 오류가 발생했습니다."
      )}
      reset={reset}
    />
  );
}
