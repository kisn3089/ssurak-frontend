import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ReplaceBusinessHoursPayload } from "../../../schemas/model/businessHour.schema";
import { makeQueryKey } from "../../../utils/makeQueryKey";
import { businessHoursPath, httpBusinessHours } from "./httpBusinessHours";

export default function useBusinessHoursMutation(storeId: string) {
  const queryClient = useQueryClient();

  const replaceBusinessHours = useMutation({
    mutationKey: ["owner", "business-hours", "replace"],
    mutationFn: (payload: ReplaceBusinessHoursPayload) =>
      httpBusinessHours.replace({
        storeId,
        replaceBusinessHoursPayload: payload,
      }),
    onSuccess: (replaced) => {
      // 응답이 저장된 전체 목록이라 재조회 없이 캐시를 바꾼다.
      queryClient.setQueryData(
        makeQueryKey(businessHoursPath(storeId)),
        replaced
      );
      // 지금 영업 중인지(business-status)는 영업시간에 따라 바뀐다.
      void queryClient.invalidateQueries({
        queryKey: makeQueryKey(`/stores/v1/${storeId}/business-status`),
      });
    },
  });

  return { replaceBusinessHours };
}
