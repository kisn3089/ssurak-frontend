import { CalendarOff, Clock, Info } from "lucide-react";
import { SidebarGroup } from "../sidebarGroup.type";

export const sideStoreInfoItem = {
  title: "정보",
  segment: "info",
  icon: Info,
};

export const sideBusinessTimeItem = {
  title: "영업 시간",
  segment: "business-time",
  icon: Clock,
};

export const sideHolidayItem = {
  title: "임시 휴무",
  segment: "holidays",
  icon: CalendarOff,
};

export const StoreSettingGroup: SidebarGroup = {
  groupTitle: "설정",
  groupItems: [sideStoreInfoItem, sideBusinessTimeItem, sideHolidayItem],
};
