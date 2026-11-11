"use client";

import { Field, FieldDescription } from "@ssurak/ui/components/forms/field";
import { Input } from "@ssurak/ui/components/forms/input";
import { Separator } from "@ssurak/ui/components/forms/separator";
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
      <div className="flex flex-col gap-y-5">
        <BusinessDayCutoffField control={control} disabled={disabled} />

        <Separator />

        <div className="grid gap-2">
          <Field>
            <FormLabel id="orderNumberPrefix" label="주문번호 접두사" required>
              <span className="text-sm text-muted-foreground tabular-nums">
                {`${orderNumberPrefix || "?"}-0001`}
              </span>
            </FormLabel>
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
            <FieldDescription>
              영문·숫자 최대 4자. 주문번호 앞에 붙어 고객과 주방이 주문을
              구분합니다.
            </FieldDescription>
          </Field>
          <ErrorMessage errorMessage={errors.orderNumberPrefix?.message} />
        </div>

        <Separator />

        <div className="grid gap-2">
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
          <ErrorMessage errorMessage={errors.acceptedMessage?.message} />
        </div>
      </div>
    </CardLayout>
  );
}
