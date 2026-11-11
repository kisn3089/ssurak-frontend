"use client";

import { Slider } from "@ssurak/ui/components/forms/slider";
import { FieldDescription } from "@ssurak/ui/components/forms/field";
import { Control, Controller } from "react-hook-form";
import { formatClockFromMinutes } from "@utils/formatClockFromMinutes";
import ErrorMessage from "../../components/form/ErrorMessage";
import {
  BUSINESS_DAY_CUTOFF_RANGE,
  StoreInfoFormValues,
} from "../utils/store-info-form.schema";

const LABEL_ID = "businessDayCutoff-label";

/** 슬라이더 아래 눈금. 범위(0~720분)를 3시간 간격으로 나눈다. */
const TICK_MINUTES = [0, 180, 360, 540, 720];

type BusinessDayCutoffFieldProps = {
  control: Control<StoreInfoFormValues>;
  disabled?: boolean;
};

export default function BusinessDayCutoffField({
  control,
  disabled,
}: BusinessDayCutoffFieldProps) {
  "use no memo";

  return (
    <Controller
      control={control}
      name="businessDayCutoff"
      render={({ field, fieldState }) => {
        // RHF 7.67부터 field.value가 `| undefined`로 타입된다. defaultValues에서 항상 채워지므로 범위 하한은 타입 좁히기용이다.
        const cutoffMinute = field.value ?? BUSINESS_DAY_CUTOFF_RANGE.min;
        const clock = formatClockFromMinutes(cutoffMinute);

        return (
          <div className="grid gap-3">
            <div className="flex items-baseline gap-x-3">
              <span id={LABEL_ID} className="text-sm font-bold">
                영업일 경계
              </span>
              <span className="ml-auto text-xl font-semibold tabular-nums">
                {clock}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {cutoffMinute}분
              </span>
            </div>

            <Slider
              name={field.name}
              min={BUSINESS_DAY_CUTOFF_RANGE.min}
              max={BUSINESS_DAY_CUTOFF_RANGE.max}
              step={BUSINESS_DAY_CUTOFF_RANGE.step}
              value={[cutoffMinute]}
              onValueChange={([minute]) => {
                if (minute !== undefined) field.onChange(minute);
              }}
              disabled={disabled}
              aria-invalid={!!fieldState.error}
              thumbProps={{
                ref: field.ref,
                onBlur: field.onBlur,
                "aria-labelledby": LABEL_ID,
                "aria-valuetext": clock,
              }}
            />

            <div
              aria-hidden="true"
              className="flex justify-between text-xs text-muted-foreground tabular-nums"
            >
              {TICK_MINUTES.map((minute) => (
                <span key={minute}>{formatClockFromMinutes(minute)}</span>
              ))}
            </div>

            <FieldDescription>
              이 시각 이전에 들어온 주문은 전날 영업일로 묶이고, 주문번호도 이
              시각에 다시 1번부터 시작합니다. 영업시간은 이 시각부터 24시간 안에
              있어야 합니다.
            </FieldDescription>
            {fieldState.error && (
              <ErrorMessage errorMessage={fieldState.error.message} />
            )}
          </div>
        );
      }}
    />
  );
}
