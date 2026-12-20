import { describe, expect, it } from "vitest";
import {
  StoreBusinessHour,
  StoreClosure,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import {
  ClosureDraft,
  defaultSpecialHours,
  draftFromClosure,
  draftError,
  draftToPayload,
  draftWithDate,
  emptyDraft,
} from "./closure-draft";

const draft = (overrides: Partial<ClosureDraft> = {}): ClosureDraft => ({
  date: "2026-11-20",
  reason: "",
  reasonFromPreset: false,
  mode: "allDay",
  openMinute: 660,
  closeMinute: 1260,
  ...overrides,
});

const context = {
  today: "2026-11-11",
  registeredDates: new Set(["2026-11-15"]),
};

describe("draftToPayload", () => {
  it("종일 휴무는 시간을 null로, 빈 사유는 null로 보낸다", () => {
    expect(draftToPayload(draft({ reason: "  " }))).toEqual({
      date: "2026-11-20",
      reason: null,
      openMinute: null,
      closeMinute: null,
    });
  });

  it("특별 영업은 시간을 함께 보낸다", () => {
    expect(
      draftToPayload(draft({ mode: "special", reason: " 단축 영업 " }))
    ).toMatchObject({
      reason: "단축 영업",
      openMinute: 660,
      closeMinute: 1260,
    });
  });
});

describe("draftError", () => {
  it("날짜를 고르기 전에는 오류로 보지 않는다", () => {
    expect(draftError(draft({ date: "" }), context)).toBeNull();
  });

  it("지난 날짜를 막는다", () => {
    expect(draftError(draft({ date: "2026-11-10" }), context)).toBe(
      "지난 날짜에는 임시 휴무를 등록할 수 없습니다."
    );
  });

  it("이미 등록된 날짜를 막는다", () => {
    expect(draftError(draft({ date: "2026-11-15" }), context)).toBe(
      "이미 등록된 날짜입니다. 아래 예정된 일정에서 수정해 주세요."
    );
  });

  it("사유 길이는 서버와 같은 스키마로 검사한다", () => {
    expect(draftError(draft({ reason: "가".repeat(101) }), context)).toBe(
      "휴무 사유는 최대 100자까지 가능합니다."
    );
  });

  it("오늘 날짜는 등록할 수 있다", () => {
    expect(draftError(draft({ date: "2026-11-11" }), context)).toBeNull();
  });
});

describe("defaultSpecialHours", () => {
  const regular: StoreBusinessHour[] = [
    {
      dayOfWeek: 5,
      isClosed: false,
      openMinute: 690,
      closeMinute: 1560,
      breakStartMinute: null,
      breakEndMinute: null,
    },
  ];

  it("그 요일의 정기 영업시간을 기본값으로 쓴다", () => {
    // 2026-11-20은 금요일
    expect(defaultSpecialHours("2026-11-20", regular, 300)).toEqual({
      openMinute: 690,
      closeMinute: 1560,
    });
  });

  it("정기 영업시간이 없으면 11:00~21:00", () => {
    expect(defaultSpecialHours("2026-11-19", regular, 300)).toEqual({
      openMinute: 660,
      closeMinute: 1260,
    });
  });
});

describe("draftFromClosure", () => {
  const closure = (overrides: Partial<StoreClosure> = {}): StoreClosure => ({
    publicId: "c1",
    date: "2026-10-01",
    reason: null,
    openMinute: null,
    closeMinute: null,
    ...overrides,
  });

  it("종일 휴무를 불러와도 사유를 지우지 않고 날짜만 비운다", () => {
    expect(draftFromClosure(closure({ reason: "명절 휴무" }), 360)).toEqual({
      ...emptyDraft(360),
      reason: "명절 휴무",
      reasonFromPreset: true,
    });
  });

  it("특별 영업은 시간까지 가져오고, 태그에 없는 사유는 직접 입력으로 본다", () => {
    expect(
      draftFromClosure(
        closure({ reason: "단축 영업", openMinute: 720, closeMinute: 1080 }),
        360
      )
    ).toMatchObject({
      date: "",
      reason: "단축 영업",
      reasonFromPreset: false,
      mode: "special",
      openMinute: 720,
      closeMinute: 1080,
    });
  });
});

describe("draftWithDate", () => {
  // 월요일(2026-11-23)만 17:00~26:00 정기 영업, 나머지는 기본값 11:00~21:00
  const specialHoursFor = (date: string) =>
    date === "2026-11-23"
      ? { openMinute: 1020, closeMinute: 1560 }
      : { openMinute: 660, closeMinute: 1260 };

  it("특별 영업을 먼저 고른 뒤 날짜를 고르면 그 요일 정기 시간으로 채운다", () => {
    const before = draft({ date: "", mode: "special" });
    expect(draftWithDate(before, "2026-11-23", specialHoursFor)).toMatchObject({
      date: "2026-11-23",
      openMinute: 1020,
      closeMinute: 1560,
    });
  });

  it("사용자가 시간을 바꿨으면 날짜를 바꿔도 시간을 유지한다", () => {
    const edited = draft({ date: "", mode: "special", openMinute: 700 });
    expect(draftWithDate(edited, "2026-11-23", specialHoursFor)).toMatchObject({
      date: "2026-11-23",
      openMinute: 700,
      closeMinute: 1260,
    });
  });

  it("종일 휴무면 날짜만 바꾼다", () => {
    expect(
      draftWithDate(draft({ date: "" }), "2026-11-23", specialHoursFor)
    ).toEqual(draft({ date: "2026-11-23" }));
  });
});
