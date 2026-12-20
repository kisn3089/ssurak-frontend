import { describe, expect, it } from "vitest";
import { formatClockFromMinutes } from "@utils/formatClockFromMinutes";

describe("formatClockFromMinutes", () => {
  it("자정은 00:00이다", () => {
    expect(formatClockFromMinutes(0)).toBe("00:00");
  });

  it("영업일 경계 기본값 300분은 05:00이다", () => {
    expect(formatClockFromMinutes(300)).toBe("05:00");
  });

  it("분 단위를 두 자리로 채운다", () => {
    expect(formatClockFromMinutes(725)).toBe("12:05");
  });

  it("하루를 넘긴 분은 다음 날 시각으로 접는다", () => {
    expect(formatClockFromMinutes(1560)).toBe("02:00");
  });
});
