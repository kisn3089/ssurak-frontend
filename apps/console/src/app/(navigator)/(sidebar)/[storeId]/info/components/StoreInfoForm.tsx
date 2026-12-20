"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  getHttpErrorMessage,
  hasHttpErrorCode,
} from "@ssurak/api/core/axios/httpError";
import useStoreMutation from "@ssurak/api/core/store/store/useStoreMutation";
import useSuspenseWithAuth from "@ssurak/api/hooks/useSuspenseWithAuth";
import { Store } from "@ssurak/api/types/store/store.interface";
import { Button } from "@ssurak/ui/components/buttons/button";
import { toast } from "@ssurak/ui/components/sonner";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import FormErrorWithRetry from "../../components/FormErrorWithRetry";
import FormSubmitLabel from "../../components/form/FormSubmitLabel";
import { storeInfoDiffFromDefaults } from "../utils/store-info-diff-from-defaults";
import {
  StoreInfoFormValues,
  storeInfoFormSchema,
  toStoreInfoFormValues,
} from "../utils/store-info-form.schema";
import OperationInfo from "./OperationInfo";
import StoreInfo from "./StoreInfo";

/** 영업일 경계를 옮겼더니 저장된 영업시간이 그 밖으로 밀려난 경우. 재시도로는 해결되지 않는다. */
const CUTOFF_CONFLICT_CODE = "BUSINESS_HOURS_OUT_OF_RANGE";

export default function StoreInfoForm() {
  // React Compiler가 register()·폼 상태 구독 결과를 메모이즈하면, 저장 성공 후 reset()으로
  // 필드가 다시 등록돼도 예전 등록값을 쥔 채 입력이 폼에 반영되지 않는다(TableForm과 같은 이유).
  "use no memo";

  const { storeId } = useParams<{ storeId: string }>();
  const { data: store } = useSuspenseWithAuth<Store>(`/stores/v1/${storeId}`);
  const { partialUpdate } = useStoreMutation(storeId);

  const formDefaultValues = toStoreInfoFormValues(store);

  const { control, register, handleSubmit, formState, setError, reset } =
    useForm<StoreInfoFormValues>({
      resolver: zodResolver(storeInfoFormSchema),
      mode: "all",
      defaultValues: formDefaultValues,
    });

  const { isDirty, isValid, isSubmitting } = formState;
  const isLoading = isSubmitting || partialUpdate.isPending;

  const onSubmit = handleSubmit((form) => {
    const updateStorePayload = storeInfoDiffFromDefaults(
      form,
      formDefaultValues
    );

    // 앞뒤 공백만 바뀐 경우처럼 정규화 후 차이가 없으면 요청 없이 폼만 정리한다.
    if (Object.keys(updateStorePayload).length === 0) {
      reset(formDefaultValues);
      return;
    }

    partialUpdate.mutate(updateStorePayload, {
      onSuccess: (updatedStore) => {
        reset(toStoreInfoFormValues(updatedStore));
        // 기본 위치(하단)는 하단 고정 저장 바의 버튼을 가려 토스트가 떠 있는 동안 저장·되돌리기를 누를 수 없다.
        toast.success("매장 정보를 저장했습니다.", { position: "top-center" });
      },
      onError: (error) => {
        // 경계 충돌은 다시 시도해도 같은 결과라서 재시도 배너 대신 슬라이더 아래에 붙인다.
        if (hasHttpErrorCode(error, CUTOFF_CONFLICT_CODE)) {
          setError(
            "businessDayCutoff",
            { type: "server", message: getHttpErrorMessage(error) },
            { shouldFocus: true }
          );
        }
      },
    });
  });

  const retryableErrorMessage =
    partialUpdate.error &&
    !hasHttpErrorCode(partialUpdate.error, CUTOFF_CONFLICT_CODE)
      ? getHttpErrorMessage(partialUpdate.error)
      : undefined;

  return (
    <form className="flex flex-col gap-y-6" noValidate onSubmit={onSubmit}>
      <OperationInfo
        control={control}
        register={register}
        disabled={isLoading}
      />
      <StoreInfo control={control} register={register} disabled={isLoading} />

      <FormErrorWithRetry
        title="매장 정보를 저장하지 못했습니다."
        errorMessage={retryableErrorMessage}
      />

      <div className="sticky bottom-4 flex items-center gap-x-3 rounded-2xl border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <p
          aria-live="polite"
          className="sr-only pl-1 text-sm text-muted-foreground sm:not-sr-only"
        >
          {isDirty
            ? "저장하지 않은 변경 사항이 있습니다."
            : "모든 변경 사항이 저장되었습니다."}
        </p>
        <Button
          type="button"
          variant="outline"
          className="ml-auto h-11 rounded-3xl font-semibold"
          disabled={!isDirty || isLoading}
          onClick={() => reset(formDefaultValues)}
        >
          되돌리기
        </Button>
        <Button
          type="submit"
          className="h-11 rounded-3xl px-5 font-bold"
          disabled={!isDirty || !isValid || isLoading}
        >
          <FormSubmitLabel isLoading={isLoading} buttonText="정보 저장" />
        </Button>
      </div>
    </form>
  );
}
