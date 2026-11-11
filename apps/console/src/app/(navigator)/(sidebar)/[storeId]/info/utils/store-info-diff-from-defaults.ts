import { UpdateStorePayload } from "@ssurak/api/schemas/model/store.schema";
import { StoreInfoFormValues } from "./store-info-form.schema";

/**
 * 폼 값 중 바뀐 필드만 골라 PATCH 페이로드로 만든다.
 * 전화번호·주문 접수 안내 문구를 비우면 값 해제 의미의 `null`을 보낸다.
 */
export function storeInfoDiffFromDefaults(
  form: StoreInfoFormValues,
  defaults: StoreInfoFormValues
): UpdateStorePayload {
  const changed: UpdateStorePayload = {};

  if (form.name !== defaults.name) {
    changed.name = form.name;
  }
  if (form.phone !== defaults.phone) {
    changed.phone = form.phone || null;
  }
  if (form.acceptedMessage !== defaults.acceptedMessage) {
    changed.acceptedMessage = form.acceptedMessage || null;
  }
  if (form.businessDayCutoff !== defaults.businessDayCutoff) {
    changed.businessDayCutoff = form.businessDayCutoff;
  }
  if (form.orderNumberPrefix !== defaults.orderNumberPrefix) {
    changed.orderNumberPrefix = form.orderNumberPrefix;
  }

  return changed;
}
