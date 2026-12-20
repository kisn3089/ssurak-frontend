import { ConciergeBell, LayoutDashboard } from "lucide-react";
import { SidebarGroup } from "../sidebarGroup.type";

const sideDashboardItem = {
  title: "대시보드",
  segment: "dashboard",
  icon: LayoutDashboard,
};

const sideOrderBoardItem = {
  title: "주문 현황",
  segment: "orders",
  icon: ConciergeBell,
};

export const OrderGroup: SidebarGroup = {
  groupTitle: "주문",
  groupItems: [sideDashboardItem, sideOrderBoardItem],
};
