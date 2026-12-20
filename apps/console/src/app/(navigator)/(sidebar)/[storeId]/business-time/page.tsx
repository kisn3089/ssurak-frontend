import ServerPrefetch from "@/app/(navigator)/components/ServerPrefetch";
import { Metadata } from "next";
import { use } from "react";
import SectionLayout from "../components/SectionLayout";
import BusinessHoursForm from "./components/BusinessHoursForm";

export const metadata: Metadata = {
  title: "영업 시간 - ssurak",
  description: "요일별 정기 영업시간과 브레이크타임을 설정하는 페이지입니다.",
};

const description =
  "같은 시간으로 영업하는 요일을 묶어 설정합니다. 요일을 눌러 그룹에 넣거나 빼고, 어느 그룹에도 없는 요일은 정기 휴무로 저장됩니다.";

/** 매장(영업일 경계)은 상위 `[storeId]/layout.tsx`에서 이미 prefetch한다. */
export default function BusinessTimePage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = use(params);

  return (
    <SectionLayout title="영업 시간" description={description}>
      <ServerPrefetch url={`/stores/v1/${storeId}/business-hours`}>
        <BusinessHoursForm />
      </ServerPrefetch>
    </SectionLayout>
  );
}
