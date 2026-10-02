import CardLayout from "./CardLayout";

export default function OperationInfo() {
  return (
    <CardLayout title="주문 운영">
      <div className="flex justify-between items-center">
        <p className="font-bold text-sm">영업 마감 시간</p>
        <div className="flex items-center gap-x-4">
          <p className="text-lg font-semibold">05:00</p>
          <p className="text-muted-foreground text-sm">300분</p>
        </div>
      </div>
    </CardLayout>
  );
}
