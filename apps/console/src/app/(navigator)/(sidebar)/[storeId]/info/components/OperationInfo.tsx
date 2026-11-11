"use client";

import { Field, FieldDescription } from "@ssurak/ui/components/forms/field";
import { Input } from "@ssurak/ui/components/forms/input";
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

  const { errors } = useFormState({
    control,
    name: ["orderNumberPrefix", "acceptedMessage"],
  });
  const [orderNumberPrefix, acceptedMessage] = useWatch({
    control,
    name: ["orderNumberPrefix", "acceptedMessage"],
  });

  return (
    <CardLayout title="주문 운영" description="자주 바뀌는 설정">
      {/* 섹션마다 위아래 패딩을 같게 두고 구분선으로 나눠 경계를 분명히 한다. */}
      <div className="flex flex-col divide-y">
        <section className="flex flex-col gap-2 py-6 first:pt-0 last:pb-0">
          <BusinessDayCutoffField control={control} disabled={disabled} />
        </section>

        <section className="flex flex-col gap-2 py-6 first:pt-0 last:pb-0">
          <Field>
            <FormLabel id="orderNumberPrefix" label="주문번호 접두사" required>
              <span className="text-sm text-muted-foreground tabular-nums">
                {`${orderNumberPrefix || "?"}-0001`}
              </span>
            </FormLabel>
            {/* Field는 직계 자식을 w-full로 늘린다. 감싸야 입력창이 접두사 길이(4자)에 맞는다. */}
            <div>
              <Input
                id="orderNumberPrefix"
                className="h-11 w-28 uppercase"
                maxLength={4}
                autoComplete="off"
                aria-invalid={!!errors.orderNumberPrefix}
                disabled={disabled}
                {...register("orderNumberPrefix", {
                  setValueAs: (value: string) => value.toUpperCase(),
                })}
              />
            </div>
            <FieldDescription>
              영문·숫자 최대 4자. 주문번호 앞에 붙어 고객과 주방이 주문을
              구분합니다.
            </FieldDescription>
          </Field>
          {errors.orderNumberPrefix && (
            <ErrorMessage errorMessage={errors.orderNumberPrefix.message} />
          )}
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
