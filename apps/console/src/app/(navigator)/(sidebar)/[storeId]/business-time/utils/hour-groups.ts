import { ReplaceBusinessHoursPayload } from "@ssurak/api/schemas/model/businessHour.schema";
import {
  MINUTES_PER_DAY,
  StoreBusinessHour,
} from "@ssurak/api/types/businessHour/businessHour.interface";
import { formatBusinessMinute } from "@utils/formatClockFromMinutes";
import { MINUTE_STEP } from "../../components/time/minute-step";

/**
 * 같은 시간으로 영업하는 요일 묶음. 화면은 그룹 단위로 편집하고, 서버에는 요일별 행으로 저장한다.
 * 어느 그룹에도 없는 요일은 정기 휴무다.
 */
export type HourGroup = {
  /** 화면에서만 쓰는 키 */
  id: number;
  /** 0=일 ~ 6=토, 오름차순 */
  days: number[];
  openMinute: number;
  closeMinute: number;
  breakStartMinute: number | null;
  breakEndMinute: number | null;
};

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6] as const;
export const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;

export { MINUTE_STEP };

const DEFAULT_OPEN_MINUTE = 11 * 60;
const DEFAULT_CLOSE_MINUTE = 21 * 60;

type GroupHours = Omit<HourGroup, "id" | "days">;

function hoursKey(hours: GroupHours): string {
  return [
    hours.openMinute,
    hours.closeMinute,
    hours.breakStartMinute,
    hours.breakEndMinute,
  ].join("/");
}

/** 서버 행 → 그룹. 시간이 완전히 같은 요일끼리 묶고, 휴무 행은 어느 그룹에도 넣지 않는다. */
export function groupsFromBusinessHours(
  rows: StoreBusinessHour[]
): HourGroup[] {
  const groupByKey = new Map<string, HourGroup>();

  [...rows]
    .filter((row) => !row.isClosed)
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
    .forEach((row) => {
      const key = hoursKey(row);
      const existing = groupByKey.get(key);
      if (existing) {
        existing.days.push(row.dayOfWeek);
        return;
      }
      groupByKey.set(key, {
        id: groupByKey.size + 1,
        days: [row.dayOfWeek],
        openMinute: row.openMinute,
        closeMinute: row.closeMinute,
        breakStartMinute: row.breakStartMinute,
        breakEndMinute: row.breakEndMinute,
      });
    });

  return [...groupByKey.values()];
}

/**
 * 그룹 → 서버 페이로드. 항상 7개 요일을 모두 보낸다.
 *
 * 서버는 빈 배열을 "영업시간 미설정 = 항상 영업"으로 본다. 그룹을 모두 지웠을 때 그 의미로
 * 바뀌지 않도록, 그룹에 없는 요일은 행을 빼지 않고 `isClosed: true`로 보낸다.
 * 휴무 요일의 시간 값은 서버가 검사하지 않으므로 이전에 저장된 값을 그대로 둔다(휴무를 풀 때 되살릴 값).
 */
export function businessHoursFromGroups(
  groups: HourGroup[],
  previousRows: StoreBusinessHour[]
): ReplaceBusinessHoursPayload {
  const groupByDay = new Map<number, HourGroup>();
  groups.forEach((group) =>
    group.days.forEach((day) => groupByDay.set(day, group))
  );
  const previousByDay = new Map(
    previousRows.map((row) => [row.dayOfWeek, row])
  );

  return {
    days: ALL_DAYS.map((dayOfWeek) => {
      const group = groupByDay.get(dayOfWeek);
      if (group) {
        return {
          dayOfWeek,
          isClosed: false,
          openMinute: group.openMinute,
          closeMinute: group.closeMinute,
          breakStartMinute: group.breakStartMinute,
          breakEndMinute: group.breakEndMinute,
        };
      }

      const previous = previousByDay.get(dayOfWeek);
      return {
        dayOfWeek,
        isClosed: true,
        openMinute: previous?.openMinute ?? DEFAULT_OPEN_MINUTE,
        closeMinute: previous?.closeMinute ?? DEFAULT_CLOSE_MINUTE,
        breakStartMinute: previous?.breakStartMinute ?? null,
        breakEndMinute: previous?.breakEndMinute ?? null,
      };
    }),
  };
}

/** 그룹에 넣은 요일. 정기 휴무 요일 = 나머지 */
export function closedDays(groups: HourGroup[]): number[] {
  const open = new Set(groups.flatMap((group) => group.days));
  return ALL_DAYS.filter((day) => !open.has(day));
}

/**
 * 저장 전에 확인할 그룹 오류. 요일이 없는 그룹은 저장에서 빠지므로 검사하지 않는다.
 * 슬라이더가 범위를 막지만, 영업일 경계를 바꾼 뒤 예전 영업시간을 열면 범위 밖일 수 있다.
 */
export function groupError(group: HourGroup, cutoff: number): string | null {
  if (group.days.length === 0) return null;

  const { openMinute, closeMinute, breakStartMinute, breakEndMinute } = group;

  if (openMinute < cutoff) {
    return `오픈 시각은 영업일 경계(${formatBusinessMinute(cutoff)}) 이후여야 합니다.`;
  }
  if (closeMinute > cutoff + MINUTES_PER_DAY) {
    return `마감 시각은 ${formatBusinessMinute(cutoff + MINUTES_PER_DAY)} 이전이어야 합니다.`;
  }
  if (closeMinute <= openMinute) {
    return "마감 시각은 오픈 시각보다 뒤여야 합니다.";
  }
  if (breakStartMinute !== null && breakEndMinute !== null) {
    if (breakEndMinute <= breakStartMinute) {
      return "브레이크타임 종료는 시작보다 뒤여야 합니다.";
    }
    if (breakStartMinute < openMinute || breakEndMinute > closeMinute) {
      return "브레이크타임은 영업 시간 안에 있어야 합니다.";
    }
  }
  return null;
}

const roundToStep = (minute: number) =>
  Math.round(minute / MINUTE_STEP) * MINUTE_STEP;

/** 영업 구간이 바뀌면 브레이크타임을 그 안으로 당긴다. 들어갈 자리가 없으면 브레이크타임을 끈다. */
function fitBreak(
  hours: Pick<HourGroup, "openMinute" | "closeMinute">,
  breakStartMinute: number | null,
  breakEndMinute: number | null
): Pick<HourGroup, "breakStartMinute" | "breakEndMinute"> {
  if (breakStartMinute === null || breakEndMinute === null) {
    return { breakStartMinute: null, breakEndMinute: null };
  }
  const start = Math.max(breakStartMinute, hours.openMinute);
  const end = Math.min(breakEndMinute, hours.closeMinute);
  return end - start >= MINUTE_STEP
    ? { breakStartMinute: start, breakEndMinute: end }
    : { breakStartMinute: null, breakEndMinute: null };
}

/** 브레이크타임을 켤 때의 기본값: 영업 구간 가운데 1시간(구간이 짧으면 그 절반) */
export function defaultBreak(
  hours: Pick<HourGroup, "openMinute" | "closeMinute">
): Pick<HourGroup, "breakStartMinute" | "breakEndMinute"> {
  const span = hours.closeMinute - hours.openMinute;
  const length = Math.max(MINUTE_STEP, Math.min(60, roundToStep(span / 2)));
  const start = roundToStep(hours.openMinute + (span - length) / 2);
  return fitBreak(hours, start, start + length);
}

/** 새 그룹의 기본 영업 구간: 11:00~21:00을 영업일 경계 안으로 맞춘 값 */
export function defaultHours(cutoff: number): GroupHours {
  const openMinute = Math.max(cutoff, DEFAULT_OPEN_MINUTE);
  const closeMinute = Math.min(
    cutoff + MINUTES_PER_DAY,
    Math.max(DEFAULT_CLOSE_MINUTE, openMinute + 60)
  );
  return {
    openMinute,
    closeMinute,
    breakStartMinute: null,
    breakEndMinute: null,
  };
}

export type HourGroupsAction =
  | { type: "toggleDay"; groupId: number; day: number }
  | {
      type: "setHours";
      groupId: number;
      openMinute: number;
      closeMinute: number;
    }
  | {
      type: "setBreak";
      groupId: number;
      breakStartMinute: number;
      breakEndMinute: number;
    }
  | { type: "toggleBreak"; groupId: number; enabled: boolean }
  /** days를 주면 그 요일을 담은 채로 만든다(첫 설정 시 7일 전체). */
  | { type: "addGroup"; cutoff: number; days?: number[] }
  | { type: "removeGroup"; groupId: number }
  | { type: "reset"; groups: HourGroup[] };

function updateGroup(
  groups: HourGroup[],
  groupId: number,
  update: (group: HourGroup) => HourGroup
): HourGroup[] {
  return groups.map((group) => (group.id === groupId ? update(group) : group));
}

export function hourGroupsReducer(
  groups: HourGroup[],
  action: HourGroupsAction
): HourGroup[] {
  switch (action.type) {
    case "toggleDay": {
      const target = groups.find((group) => group.id === action.groupId);
      if (!target) return groups;

      // 이 그룹에 있던 요일이면 빼서 휴무로 만들고, 아니면 다른 그룹에서 옮겨 온다.
      if (target.days.includes(action.day)) {
        return updateGroup(groups, action.groupId, (group) => ({
          ...group,
          days: group.days.filter((day) => day !== action.day),
        }));
      }
      return groups.map((group) =>
        group.id === action.groupId
          ? {
              ...group,
              days: [...group.days, action.day].sort((a, b) => a - b),
            }
          : { ...group, days: group.days.filter((day) => day !== action.day) }
      );
    }
    case "setHours":
      return updateGroup(groups, action.groupId, (group) => {
        const hours = {
          openMinute: action.openMinute,
          closeMinute: action.closeMinute,
        };
        return {
          ...group,
          ...hours,
          ...fitBreak(hours, group.breakStartMinute, group.breakEndMinute),
        };
      });
    case "setBreak":
      return updateGroup(groups, action.groupId, (group) => ({
        ...group,
        ...fitBreak(group, action.breakStartMinute, action.breakEndMinute),
      }));
    case "toggleBreak":
      return updateGroup(groups, action.groupId, (group) => ({
        ...group,
        ...(action.enabled
          ? defaultBreak(group)
          : { breakStartMinute: null, breakEndMinute: null }),
      }));
    case "addGroup": {
      // 직전 그룹의 시간을 이어받으면 "평일/주말"처럼 비슷한 그룹을 만들 때 덜 움직여도 된다.
      const last = groups.at(-1);
      const hours = last
        ? {
            openMinute: last.openMinute,
            closeMinute: last.closeMinute,
            breakStartMinute: last.breakStartMinute,
            breakEndMinute: last.breakEndMinute,
          }
        : defaultHours(action.cutoff);
      const nextId = Math.max(0, ...groups.map((group) => group.id)) + 1;
      const days = action.days ?? [];
      const others = groups.map((group) => ({
        ...group,
        days: group.days.filter((day) => !days.includes(day)),
      }));
      return [
        ...others,
        { id: nextId, days: [...days].sort((a, b) => a - b), ...hours },
      ];
    }
    case "removeGroup":
      return groups.filter((group) => group.id !== action.groupId);
    case "reset":
      return action.groups;
  }
}
