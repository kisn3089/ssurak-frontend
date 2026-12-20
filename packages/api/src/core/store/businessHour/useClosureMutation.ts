import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CreateClosurePayload,
  UpdateClosurePayload,
} from "../../../schemas/model/businessHour.schema";
import { StoreClosure } from "../../../types/businessHour/businessHour.interface";
import { makeQueryKey } from "../../../utils/makeQueryKey";
import { closuresPath, httpClosures } from "./httpClosures";

export type UpdateClosureParams = {
  closureId: string;
  updateClosurePayload: UpdateClosurePayload;
};

export default function useClosureMutation(storeId: string) {
  const queryClient = useQueryClient();

  /** 조회 구간(?from&to)이 달라도 휴무일 목록 쿼리는 모두 이 접두사를 공유한다. */
  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: makeQueryKey(closuresPath(storeId)),
      // 전역 refetchOnMount가 false라, 화면을 떠난 뒤 끝난 저장은 여기서 재조회하지 않으면 돌아와도 옛값이 보인다.
      refetchType: "all",
    });
    // 오늘이 휴무일로 바뀌면 지금 영업 중인지(business-status)도 바뀐다.
    void queryClient.invalidateQueries({
      queryKey: makeQueryKey(`/stores/v1/${storeId}/business-status`),
    });
  };

  const createClosure = useMutation({
    mutationKey: ["owner", "closure", "create"],
    mutationFn: (payload: CreateClosurePayload) =>
      httpClosures.create(storeId, payload),
    onSuccess: invalidate,
  });

  const updateClosure = useMutation({
    mutationKey: ["owner", "closure", "update"],
    mutationFn: ({ closureId, updateClosurePayload }: UpdateClosureParams) =>
      httpClosures.update(storeId, closureId, updateClosurePayload),
    onSuccess: (updated) => {
      // 재조회가 끝날 때까지 옛값이 보이면, 그 사이의 다음 저장이 방금 저장한 시각을 되돌린다.
      queryClient.setQueriesData<StoreClosure[]>(
        { queryKey: makeQueryKey(closuresPath(storeId)) },
        (closures) =>
          closures?.map((closure) =>
            closure.publicId === updated.publicId ? updated : closure
          )
      );
      invalidate();
    },
  });

  const deleteClosure = useMutation({
    mutationKey: ["owner", "closure", "delete"],
    mutationFn: (closureId: string) => httpClosures.remove(storeId, closureId),
    onSuccess: invalidate,
  });

  return { createClosure, updateClosure, deleteClosure };
}
