"use client";

import { Field } from "@ssurak/ui/components/forms/field";
import { Textarea } from "@ssurak/ui/components/forms/textarea";
import {
  Control,
  UseFormRegister,
  useFormState,
  useWatch,
} from "react-hook-form";
import ErrorMessage from "../../components/form/ErrorMessage";
import FormLabel from "../../components/form/FormLabel";
import {
  ACCEPTED_MESSAGE_MAX_LENGTH,
  StoreInfoFormValues,
} from "../utils/store-info-form.schema";
import BusinessDayCutoffField from "./BusinessDayCutoffField";
import CardLayout from "./CardLayout";

type OperationInfoProps = {
  control: Control<StoreInfoFormValues>;
  register: UseFormRegister<StoreInfoFormValues>;
  disabled?: boolean;
};

export default function OperationInfo({
  control,
  register,
  disabled,
}: OperationInfoProps) {
  "use no memo";

  const { errors } = useFormState({ control, name: "acceptedMessage" });
  const acceptedMessage = useWatch({ control, name: "acceptedMessage" });

  return (
    <CardLayout title="주문 운영" description="자주 바뀌는 설정">
      {/* 섹션마다 위아래 패딩을 같게 두고 구분선으로 나눠 경계를 분명히 한다. */}
      <div className="flex flex-col divide-y">
        <section className="flex flex-col gap-2 py-6 first:pt-0 last:pb-0">
          <BusinessDayCutoffField control={control} disabled={disabled} />
        </section>

        <section className="flex flex-col gap-2 py-6 first:pt-0 last:pb-0">
          <Field>
            <FormLabel id="acceptedMessage" label="주문 접수 안내 문구">
              <span className="text-xs text-muted-foreground tabular-nums">
                {`${acceptedMessage.length} / ${ACCEPTED_MESSAGE_MAX_LENGTH}`}
              </span>
            </FormLabel>
            <Textarea
              id="acceptedMessage"
              rows={3}
              maxLength={ACCEPTED_MESSAGE_MAX_LENGTH}
              placeholder="주문을 접수하면 고객에게 보여줄 안내 문구를 입력해주세요."
              aria-invalid={!!errors.acceptedMessage}
              disabled={disabled}
              {...register("acceptedMessage")}
            />
          </Field>
          {errors.acceptedMessage && (
            <ErrorMessage errorMessage={errors.acceptedMessage.message} />
          )}
        </section>
      </div>
    </CardLayout>
  );
}
