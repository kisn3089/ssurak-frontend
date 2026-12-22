import { Metadata } from "next";
import SectionLayout from "../components/SectionLayout";
import AssistantView from "./components/AssistantView";

export const metadata: Metadata = {
  title: "운영 도우미 - ssurak",
  description:
    "말로 요청하면 메뉴 품절과 임시 휴무 변경안을 만들어 주는 페이지입니다.",
};

const description =
  "메뉴 품절·판매 재개와 종일 임시 휴무를 말로 요청할 수 있습니다. 도우미는 변경안만 만들고, [적용]을 눌러야 반영됩니다. 요청 내용은 문제 확인을 위해 30일 동안 보관한 뒤 삭제합니다.";

export default function AssistantPage() {
  return (
    <SectionLayout title="운영 도우미" description={description}>
      <AssistantView />
    </SectionLayout>
  );
}
