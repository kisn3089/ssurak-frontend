import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UpdateStorePayload } from "../../../schemas/model/store.schema";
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
    onSuccess: invalidateQueries,
  });

  return { partialUpdate };
}
