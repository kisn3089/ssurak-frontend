import { Grid2X2Plus, Utensils } from "lucide-react";
import { SidebarGroup } from "../sidebarGroup.type";

export const sideMenuItem = {
  title: "메뉴 관리",
  segment: "menus",
  icon: Utensils,
};

export const sideTableItem = {
  title: "테이블 관리",
  segment: "tables",
  icon: Grid2X2Plus,
};

export const StoreGroup: SidebarGroup = {
  groupTitle: "매장",
  groupItems: [sideMenuItem, sideTableItem],
};
