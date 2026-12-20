import z from "zod";
import { createStorePayloadSchema } from "@ssurak/api/schemas/model/store.schema";
import { Store } from "@ssurak/api/types/store/store.interface";

const { name, phone, acceptedMessage, businessDayCutoff } =
  createStorePayloadSchema.shape;

/** 서버 스키마의 `nullable().optional()`을 벗긴 문자열 규칙(정규식·길이 제한)만 재사용한다. */
const phoneRule = phone.unwrap().unwrap();

/**
 * 매장 정보 폼 스키마.
 *
 * 입력창은 빈 값을 `""`로 다루므로 nullable 필드(전화번호·주문 접수 안내 문구)도 폼에서는 문자열로 받는다.
 * `""` → `null` 변환은 서버로 보내기 직전 `storeInfoDiffFromDefaults`에서 한다.
 *
 * 주문번호 접두사(`orderNumberPrefix`)는 매장 단위 값 하나라 홀·포장 같은 주문 종류를 구분하지 못하고,
 * 영업 중에 바꾸면 순번은 이어진 채 글자만 바뀐다(A-0012 → B-0013). 테이블 주문에서는 바꿀 이유가 없어
 * 폼에서 뺐다 — 서버 기본값 "A"를 그대로 쓴다. 포장 주문을 도입할 때 주문 종류별 설정으로 다시 설계한다.
 */
export const storeInfoFormSchema = z.object({
  name,
  phone: z
    .string()
    .trim()
    .superRefine((value, context) => {
      if (value === "") return;
      const result = phoneRule.safeParse(value);
      if (!result.success) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: result.error.issues[0]?.message,
        });
      }
    }),
  acceptedMessage: acceptedMessage.unwrap().unwrap(),
  businessDayCutoff: businessDayCutoff.unwrap(),
});

export type StoreInfoFormValues = z.infer<typeof storeInfoFormSchema>;

export function toStoreInfoFormValues(store: Store): StoreInfoFormValues {
  return {
    name: store.name,
    phone: store.phone ?? "",
    acceptedMessage: store.acceptedMessage ?? "",
    businessDayCutoff: store.businessDayCutoff,
  };
}

/** 슬라이더 범위. 상한은 서버 스키마(정오 720분)와 맞춘다. */
export const BUSINESS_DAY_CUTOFF_RANGE = {
  min: 0,
  max: 720,
  step: 10,
} as const;

export const ACCEPTED_MESSAGE_MAX_LENGTH = 500;
