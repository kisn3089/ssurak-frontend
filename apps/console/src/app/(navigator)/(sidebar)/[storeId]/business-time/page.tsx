import NoticeScheduledOpen from "../tables/[tableId]/components/NoticeScheduledOpen";

export default function BusinessTimePage() {
  return (
    <div>
      <NoticeScheduledOpen
        content="추후 정기 영업 시간과 휴무일을 설정할 수 있습니다."
        title="정기 영업 시간 설정"
      />
    </div>
  );
}
