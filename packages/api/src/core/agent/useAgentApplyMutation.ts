import { useMutation, useQueryClient } from "@tanstack/react-query";
import { makeQueryKey } from "../../utils/makeQueryKey";
import { closuresPath } from "../store/businessHour/httpClosures";
import { httpAgent } from "./httpAgent";

/**
 * 운영 도우미 변경안을 적용한다. 일부만 반영됐거나 실패해도 무엇이 바뀌었는지 알 수 없으므로
 * 끝나면 항상 메뉴·휴무·영업 상태 캐시를 무효화한다.
 */
export default function useAgentApplyMutation(storeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["owner", "agent", "apply"],
    mutationFn: (runId: string) => httpAgent.applyRun({ storeId, runId }),
    onSettled: () => {
      [
        `/stores/v1/${storeId}/menus`,
        // 주문 추가 화면이 카테고리별 메뉴(판매 여부 포함)를 이 키로 들고 있다.
        `/stores/v1/${storeId}/categories`,
        closuresPath(storeId),
        `/stores/v1/${storeId}/business-status`,
      ].forEach((path) => {
        void queryClient.invalidateQueries({
          queryKey: makeQueryKey(path),
          // 전역 refetchOnMount가 false라, 다른 화면의 캐시도 지금 다시 불러와야 돌아갔을 때 최신이다.
          refetchType: "all",
        });
      });
    },
  });
}
