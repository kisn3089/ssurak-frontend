import { describe, expect, it } from "vitest";
import { storeInfoDiffFromDefaults } from "./store-info-diff-from-defaults";
import { StoreInfoFormValues } from "./store-info-form.schema";

const defaults: StoreInfoFormValues = {
  name: "연남 소금집",
  phone: "02-334-1188",
  acceptedMessage: "주문 확인 후 조리를 시작합니다.",
  businessDayCutoff: 300,
  orderNumberPrefix: "A",
};

describe("storeInfoDiffFromDefaults", () => {
  it("변경이 없으면 빈 객체를 반환한다", () => {
    expect(storeInfoDiffFromDefaults({ ...defaults }, defaults)).toEqual({});
  });

  it("영업일 경계 변경을 감지한다", () => {
    expect(
      storeInfoDiffFromDefaults(
        { ...defaults, businessDayCutoff: 240 },
        defaults
      )
    ).toEqual({ businessDayCutoff: 240 });
  });

  it("영업일 경계를 0(자정)으로 바꾸면 0을 보낸다", () => {
    expect(
      storeInfoDiffFromDefaults({ ...defaults, businessDayCutoff: 0 }, defaults)
    ).toEqual({ businessDayCutoff: 0 });
  });

  it("전화번호를 비우면 값 해제 의미의 null을 보낸다", () => {
    expect(
      storeInfoDiffFromDefaults({ ...defaults, phone: "" }, defaults)
    ).toEqual({ phone: null });
  });

  it("주문 접수 안내 문구를 비우면 null을 보낸다", () => {
    expect(
      storeInfoDiffFromDefaults({ ...defaults, acceptedMessage: "" }, defaults)
    ).toEqual({ acceptedMessage: null });
  });

  it("비어 있던 전화번호를 채우면 그 값을 보낸다", () => {
    const emptyPhone: StoreInfoFormValues = { ...defaults, phone: "" };

    expect(
      storeInfoDiffFromDefaults(
        { ...emptyPhone, phone: "0507-1234-5678" },
        emptyPhone
      )
    ).toEqual({ phone: "0507-1234-5678" });
  });

  it("여러 필드를 바꾸면 바뀐 필드만 모은다", () => {
    expect(
      storeInfoDiffFromDefaults(
        { ...defaults, name: "연남 소금집 2호점", orderNumberPrefix: "B" },
        defaults
      )
    ).toEqual({ name: "연남 소금집 2호점", orderNumberPrefix: "B" });
  });
});
