import { Metadata } from "next";
import SectionLayout from "../components/SectionLayout";
import StoreInfoForm from "./components/StoreInfoForm";

export const metadata: Metadata = {
  title: "매장 정보 - ssurak",
  description: "매장 기본 정보를 확인하고 수정할 수 있는 페이지입니다.",
};

const description =
  "매장 기본 정보와 주문 운영 설정을 확인하고 수정할 수 있습니다. 영업일 경계, 주문번호 접두사, 주문 접수 안내 문구, 매장 이름과 전화번호를 포함합니다.";

/** 매장 데이터(`/stores/v1/{storeId}`)는 상위 `[storeId]/layout.tsx`에서 이미 prefetch한다. */
export default function StoreInfoPage() {
  return (
    <SectionLayout title="매장 정보" description={description}>
      <StoreInfoForm />
    </SectionLayout>
  );
}
