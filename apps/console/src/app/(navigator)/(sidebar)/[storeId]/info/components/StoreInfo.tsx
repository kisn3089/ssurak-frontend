"use client";

import { Control, UseFormRegister, useFormState } from "react-hook-form";
import InputFormField from "../../components/form/InputFormField";
import { StoreInfoFormValues } from "../utils/store-info-form.schema";
import CardLayout from "./CardLayout";

type StoreInfoProps = {
  control: Control<StoreInfoFormValues>;
  register: UseFormRegister<StoreInfoFormValues>;
  disabled?: boolean;
};

export default function StoreInfo({
  control,
  register,
  disabled,
}: StoreInfoProps) {
  "use no memo";

  const { errors } = useFormState({ control, name: ["name", "phone"] });

  return (
    <CardLayout title="매장 정보" description="거의 바뀌지 않는 설정">
      <div className="flex flex-col lg:flex-row gap-x-4">
        <div className="w-full">
          <InputFormField<StoreInfoFormValues>
            id="name"
            label="매장 이름"
            placeholder="매장 이름을 입력해주세요."
            required
            type="text"
            registration={register("name")}
            errorMessage={errors.name?.message}
            disabled={disabled}
          />
        </div>
        <div className="w-full">
          <InputFormField<StoreInfoFormValues>
            id="phone"
            label="전화번호"
            placeholder="02-000-0000"
            type="text"
            registration={register("phone")}
            errorMessage={errors.phone?.message}
            disabled={disabled}
          />
        </div>
      </div>
    </CardLayout>
  );
}
