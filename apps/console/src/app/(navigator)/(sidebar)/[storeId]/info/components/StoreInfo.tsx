import InputFormField from "../../components/form/InputFormField";
import CardLayout from "./CardLayout";

export default function StoreInfo() {
  return (
    <CardLayout title="매장 정보">
      <div className="flex flex-col lg:flex-row gap-x-4">
        <div className="w-full">
          <InputFormField
            id="name"
            label="매장 이름"
            placeholder="매장 이름을 입력해주세요."
            required
            type="text"
            //   registration={}
          />
        </div>
        <div className="w-full">
          <InputFormField
            id="phone"
            label="전화번호"
            placeholder="매장 전화번호를 입력해주세요."
            required
            type="text"
            //   registration={}
          />
        </div>
      </div>
    </CardLayout>
  );
}
