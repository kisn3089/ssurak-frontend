import ServerPrefetch from "@/app/(navigator)/components/ServerPrefetch";
import { Metadata } from "next";
import { use } from "react";
import SectionLayout from "../components/SectionLayout";
import ClosuresView from "./components/ClosuresView";

export const metadata: Metadata = {
  title: "임시 휴무 - ssurak",
  description: "특정 날짜의 휴무와 특별 영업시간을 관리하는 페이지입니다.",
};

const description =
  "특정 날짜를 쉬거나 그날만 다른 시간으로 영업하도록 설정합니다. 임시 휴무는 정기 영업시간보다 우선합니다.";

/**
 * 매장(타임존·영업일 경계)은 상위 layout이, 특별 영업 기본값에 쓰는 정기 영업시간은 여기서 prefetch한다.
 * 휴무일 목록은 "오늘" 기준 구간이라 클라이언트에서 불러온다.
 */
export default function HolidaysPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = use(params);

  return (
    <SectionLayout title="임시 휴무" description={description}>
      <ServerPrefetch url={`/stores/v1/${storeId}/business-hours`}>
        <ClosuresView />
      </ServerPrefetch>
    </SectionLayout>
  );
}
