import NoticeScheduledOpen from "../tables/[tableId]/components/NoticeScheduledOpen";

export default function HolidaysPage() {
  return (
    <div>
      <NoticeScheduledOpen
        content="추후 임시 휴무 및 영업 시간 변경 내역을 설정할 수 있습니다."
        title="임시 휴무 및 영업 시간 변경"
      />
    </div>
  );
}
