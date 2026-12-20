import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UpdateStorePayload } from "../../../schemas/model/store.schema";
import { Store } from "../../../types/store/store.interface";
import { httpStores } from "./httpStores";
import { makeQueryKey } from "../../../utils/makeQueryKey";

export default function useStoreMutation(storeId: string) {
  const queryClient = useQueryClient();

  const invalidQueryKeys = [makeQueryKey(`/stores/v1/${storeId}`)];

  const invalidateQueries = () => {
    invalidQueryKeys.forEach((queryKey) => {
      queryClient.invalidateQueries({ queryKey });
    });
  };

  const partialUpdate = useMutation({
    mutationKey: ["owner", "store", "update"],
    mutationFn: (payload: UpdateStorePayload) =>
      httpStores.partialUpdate({ storeId, updateStorePayload: payload }),
    onSuccess: (updated) => {
      // 정보 폼은 이 값과 비교해 바뀐 필드만 보낸다. 재조회 전까지 옛값이면 되돌려 저장할 때 요청이 빠진다.
      queryClient.setQueryData(makeQueryKey(`/stores/v1/${storeId}`), updated);
      // 사이드바의 매장 선택 목록은 목록 쿼리에서 이름을 읽는다.
      queryClient.setQueryData<Store[]>(makeQueryKey("/stores/v1"), (stores) =>
        stores?.map((store) =>
          store.publicId === updated.publicId ? updated : store
        )
      );
      invalidateQueries();
    },
  });

  return { partialUpdate };
}
