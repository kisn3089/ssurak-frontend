import { describe, expect, it } from "vitest";
import { StoreBusinessHour } from "@ssurak/api/types/businessHour/businessHour.interface";
import {
  businessHoursFromGroups,
  closedDays,
  defaultBreak,
  groupError,
  groupsFromBusinessHours,
  HourGroup,
  hourGroupsReducer,
} from "./hour-groups";

const row = (
  dayOfWeek: number,
  overrides: Partial<StoreBusinessHour> = {}
): StoreBusinessHour => ({
  dayOfWeek,
  isClosed: false,
  openMinute: 690,
  closeMinute: 1380,
  breakStartMinute: null,
  breakEndMinute: null,
  ...overrides,
});

const group = (overrides: Partial<HourGroup> = {}): HourGroup => ({
  id: 1,
  days: [1, 2, 3],
  openMinute: 690,
  closeMinute: 1380,
  breakStartMinute: null,
  breakEndMinute: null,
  ...overrides,
});

describe("groupsFromBusinessHours", () => {
  it("시간이 같은 요일끼리 묶고 휴무 행은 빼낸다", () => {
    const groups = groupsFromBusinessHours([
      row(1),
      row(2),
      row(5, { closeMinute: 1560 }),
      row(6, { closeMinute: 1560 }),
      row(0, { isClosed: true }),
    ]);

    expect(groups.map((g) => g.days)).toEqual([
      [1, 2],
      [5, 6],
    ]);
    expect(groups[1]?.closeMinute).toBe(1560);
  });

  it("브레이크타임이 다르면 다른 그룹이다", () => {
    const groups = groupsFromBusinessHours([
      row(1),
      row(2, { breakStartMinute: 900, breakEndMinute: 1020 }),
    ]);
    expect(groups).toHaveLength(2);
  });

  it("행이 없으면(영업시간 미설정) 그룹도 없다", () => {
    expect(groupsFromBusinessHours([])).toEqual([]);
  });
});

describe("businessHoursFromGroups", () => {
  it("항상 7개 요일을 보내고 그룹에 없는 요일은 휴무로 보낸다", () => {
    const { days } = businessHoursFromGroups([group({ days: [1, 2] })], []);

    expect(days).toHaveLength(7);
    expect(days.filter((day) => !day.isClosed).map((d) => d.dayOfWeek)).toEqual(
      [1, 2]
    );
  });

  it("그룹을 모두 지워도 빈 배열(= 항상 영업)이 아니라 7일 휴무로 보낸다", () => {
    const { days } = businessHoursFromGroups([], []);
    expect(days).toHaveLength(7);
    expect(days.every((day) => day.isClosed)).toBe(true);
  });

  it("휴무로 바뀐 요일은 이전에 저장된 시간을 남긴다", () => {
    const previous = [row(3, { openMinute: 600, closeMinute: 1200 })];
    const { days } = businessHoursFromGroups([], previous);

    expect(days[3]).toMatchObject({
      isClosed: true,
      openMinute: 600,
      closeMinute: 1200,
    });
  });

  it("그룹 → 행 → 그룹 왕복 시 같은 그룹이 나온다", () => {
    const groups = [
      group({ id: 1, days: [1, 2, 3, 4] }),
      group({ id: 2, days: [5, 6], closeMinute: 1560 }),
    ];
    const { days } = businessHoursFromGroups(groups, []);
    const roundTrip = groupsFromBusinessHours(
      days.map((day) => ({
        ...day,
        breakStartMinute: day.breakStartMinute ?? null,
        breakEndMinute: day.breakEndMinute ?? null,
      }))
    );

    expect(roundTrip.map((g) => g.days)).toEqual([
      [1, 2, 3, 4],
      [5, 6],
    ]);
  });
});

describe("closedDays", () => {
  it("어느 그룹에도 없는 요일을 돌려준다", () => {
    expect(closedDays([group({ days: [1, 2, 3, 4, 5] })])).toEqual([0, 6]);
  });
});

describe("groupError", () => {
  it("요일이 없는 그룹은 저장에서 빠지므로 검사하지 않는다", () => {
    expect(groupError(group({ days: [], openMinute: 0 }), 300)).toBeNull();
  });

  it("영업일 경계보다 이른 오픈을 알려준다", () => {
    expect(groupError(group({ openMinute: 240 }), 300)).toBe(
      "오픈 시각은 영업일 경계(05:00) 이후여야 합니다."
    );
  });

  it("경계 + 24시간을 넘는 마감을 알려준다", () => {
    expect(groupError(group({ closeMinute: 1800 }), 300)).toBe(
      "마감 시각은 다음 날 05:00 이전이어야 합니다."
    );
  });

  it("영업 구간 밖의 브레이크타임을 알려준다", () => {
    expect(
      groupError(group({ breakStartMinute: 600, breakEndMinute: 700 }), 300)
    ).toBe("브레이크타임은 영업 시간 안에 있어야 합니다.");
  });
});

describe("hourGroupsReducer", () => {
  it("다른 그룹의 요일을 누르면 이 그룹으로 옮겨 온다", () => {
    const next = hourGroupsReducer(
      [group({ id: 1, days: [1, 2] }), group({ id: 2, days: [5, 6] })],
      { type: "toggleDay", groupId: 1, day: 5 }
    );
    expect(next.map((g) => g.days)).toEqual([[1, 2, 5], [6]]);
  });

  it("이 그룹의 요일을 누르면 빠져서 휴무가 된다", () => {
    const next = hourGroupsReducer([group({ days: [1, 2] })], {
      type: "toggleDay",
      groupId: 1,
      day: 2,
    });
    expect(next[0]?.days).toEqual([1]);
  });

  it("영업 구간을 줄이면 브레이크타임을 그 안으로 당기고, 자리가 없으면 끈다", () => {
    const withBreak = group({ breakStartMinute: 900, breakEndMinute: 1020 });

    const shrunk = hourGroupsReducer([withBreak], {
      type: "setHours",
      groupId: 1,
      openMinute: 690,
      closeMinute: 960,
    });
    expect(shrunk[0]).toMatchObject({
      breakStartMinute: 900,
      breakEndMinute: 960,
    });

    const noRoom = hourGroupsReducer([withBreak], {
      type: "setHours",
      groupId: 1,
      openMinute: 690,
      closeMinute: 900,
    });
    expect(noRoom[0]).toMatchObject({
      breakStartMinute: null,
      breakEndMinute: null,
    });
  });

  it("새 그룹은 직전 그룹의 시간을 이어받고 요일은 비어 있다", () => {
    const next = hourGroupsReducer([group({ id: 3, closeMinute: 1560 })], {
      type: "addGroup",
      cutoff: 300,
    });
    expect(next[1]).toMatchObject({ id: 4, days: [], closeMinute: 1560 });
  });

  it("첫 설정은 7일 전체를 담은 기본 그룹으로 시작한다", () => {
    const next = hourGroupsReducer([], {
      type: "addGroup",
      cutoff: 300,
      days: [0, 1, 2, 3, 4, 5, 6],
    });
    expect(next[0]).toMatchObject({
      days: [0, 1, 2, 3, 4, 5, 6],
      openMinute: 660,
      closeMinute: 1260,
    });
  });
});

describe("defaultBreak", () => {
  it("영업 구간 가운데 1시간을 잡는다", () => {
    expect(defaultBreak({ openMinute: 660, closeMinute: 1260 })).toEqual({
      breakStartMinute: 930,
      breakEndMinute: 990,
    });
  });
});
