import { Metadata } from "next";
import SectionLayout from "../components/SectionLayout";
import StoreInfo from "./components/StoreInfo";
import OperationInfo from "./components/OperationInfo";

export const metadata: Metadata = {
  title: "매장 정보 - ssurak",
  description: "매장 기본 정보를 확인하고 수정할 수 있는 페이지입니다.",
};

const description =
  "매장 기본 정보를 확인하고 수정할 수 있습니다. 매장 기본 정보는 매장 이름, 전화번호, 영업 마감 시간 등 매장 운영에 필요한 정보를 포함합니다.";

export default function StoreInfoPage() {
  return (
    <SectionLayout title="매장 정보" description={description}>
      <div className="flex flex-col gap-y-6">
        <OperationInfo />
        <StoreInfo />
      </div>
    </SectionLayout>
  );
}
