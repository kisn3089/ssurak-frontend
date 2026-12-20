/**
 * 자정 기준 분(minute)을 `HH:mm`으로 바꾼다.
 * 영업시간은 다음 날 새벽까지 이어질 수 있어(예: 1560 = 다음 날 02:00) 24시간으로 접는다.
 */
export function formatClockFromMinutes(minutes: number): string {
  const minutesInDay = ((minutes % 1440) + 1440) % 1440;
  const hour = Math.floor(minutesInDay / 60);
  const minute = minutesInDay % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/**
 * 영업시간 표시용. 자정을 넘기는 마감(1560)은 "다음 날 02:00"처럼 날짜가 바뀐 걸 드러낸다.
 * 백엔드 오류 메시지의 표기와 같다.
 */
export function formatBusinessMinute(minutes: number): string {
  const clock = formatClockFromMinutes(minutes);
  return minutes >= 1440 ? `다음 날 ${clock}` : clock;
}
