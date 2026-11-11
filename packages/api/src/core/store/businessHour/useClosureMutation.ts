import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CreateClosurePayload,
  UpdateClosurePayload,
} from "../../../schemas/model/businessHour.schema";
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
    onSuccess: invalidate,
  });

  const deleteClosure = useMutation({
    mutationKey: ["owner", "closure", "delete"],
    mutationFn: (closureId: string) => httpClosures.remove(storeId, closureId),
    onSuccess: invalidate,
  });

  return { createClosure, updateClosure, deleteClosure };
}
