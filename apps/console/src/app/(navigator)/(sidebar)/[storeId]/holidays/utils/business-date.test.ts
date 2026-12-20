import { describe, expect, it } from "vitest";
import {
  businessDateOf,
  dayOfWeekOf,
  dDayLabel,
  formatDateLabel,
  shiftDate,
} from "./business-date";

describe("businessDateOf", () => {
  // 2026-11-11T19:30:00Z = 서울 2026-11-12 04:30
  const seoul0430 = new Date("2026-11-11T19:30:00Z");

  it("영업일 경계(05:00) 이전이면 전날 영업일이다", () => {
    expect(businessDateOf(seoul0430, "Asia/Seoul", 300)).toBe("2026-11-11");
  });

  it("경계 이후면 달력 날짜 그대로다", () => {
    expect(businessDateOf(seoul0430, "Asia/Seoul", 240)).toBe("2026-11-12");
  });

  it("매장 타임존 기준으로 계산한다", () => {
    // 같은 순간 UTC는 11일 19:30
    expect(businessDateOf(seoul0430, "UTC", 300)).toBe("2026-11-11");
  });
});

describe("shiftDate / dayOfWeekOf", () => {
  it("월·연도를 넘겨 이동한다", () => {
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDate("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("0=일 ~ 6=토", () => {
    expect(dayOfWeekOf("2026-11-11")).toBe(3);
  });
});

describe("labels", () => {
  it("올해 날짜는 연도 없이, 다른 해는 연도를 붙인다", () => {
    expect(formatDateLabel("2026-11-13", "2026-11-11")).toBe("11월 13일 (금)");
    expect(formatDateLabel("2027-01-01", "2026-11-11")).toBe(
      "2027년 1월 1일 (금)"
    );
  });

  it("D-day는 오늘·내일·D-n", () => {
    expect(dDayLabel("2026-11-11", "2026-11-11")).toBe("오늘");
    expect(dDayLabel("2026-11-12", "2026-11-11")).toBe("내일");
    expect(dDayLabel("2026-11-20", "2026-11-11")).toBe("D-9");
  });
});
