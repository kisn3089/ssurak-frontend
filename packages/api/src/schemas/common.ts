import z from "zod";
import type { ModelName } from "../types/modelName.interface";

/** 백엔드 `@ssurak/schema`의 IDENTIFIER_LABEL과 같은 값이다. 바꿀 때 양쪽을 함께 고친다. */
const IDENTIFIER_LABEL: Record<ModelName | "QRCode" | "CartItem", string> = {
  Admin: "관리자 계정",
  Owner: "점주 계정",
  Store: "매장",
  StoreBusinessHour: "영업시간",
  StoreClosure: "휴무일",
  Category: "카테고리",
  Table: "테이블",
  Menu: "메뉴",
  MenuOptionGroup: "옵션",
  MenuOptionChoice: "선택지",
  Order: "주문",
  OrderItem: "주문 항목",
  TableSession: "테이블 이용 세션",
  QRCode: "QR 코드",
  CartItem: "장바구니 항목",
};

const cuid2 = (modelName: ModelName | "QRCode" | "CartItem") => {
  const invalidMessage = `${IDENTIFIER_LABEL[modelName]} ID 형식이 올바르지 않습니다. 주소를 다시 확인해 주세요.`;
  return z
    .string()
    .min(24, invalidMessage)
    .max(32, invalidMessage)
    .regex(/^[a-z0-9]+$/, invalidMessage);
};

export const PRICE_MAX = 10_000_000;

const PRICE_MAX_LABEL = "1,000만";

const menuPrice = z
  .number({
    required_error: "메뉴 가격은 필수입니다.",
    invalid_type_error: "메뉴 가격은 숫자로 입력해 주세요.",
  })
  .int("메뉴 가격은 1원 단위 정수로 입력해 주세요.")
  .min(0, "메뉴 가격은 0원 이상이어야 합니다.")
  .max(PRICE_MAX, `메뉴 가격은 ${PRICE_MAX_LABEL}원을 넘을 수 없습니다.`);

const priceDelta = z
  .number({
    required_error: "옵션 금액은 필수입니다.",
    invalid_type_error: "옵션 금액은 숫자로 입력해 주세요.",
  })
  .int("옵션 금액은 1원 단위 정수로 입력해 주세요.")
  .min(-PRICE_MAX, `옵션 금액은 -${PRICE_MAX_LABEL}원 이상이어야 합니다.`)
  .max(PRICE_MAX, `옵션 금액은 ${PRICE_MAX_LABEL}원을 넘을 수 없습니다.`);

export const commonSchema = { cuid2, menuPrice, priceDelta };
