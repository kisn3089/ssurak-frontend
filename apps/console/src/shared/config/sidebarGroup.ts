import { SidebarGroup } from "./sidebarGroup.type";
import { OrderGroup } from "./sidebar-groups/order-group";
import { StoreGroup } from "./sidebar-groups/menu-group";
import { StoreSettingGroup } from "./sidebar-groups/store-group";
import { AssistantGroup } from "./sidebar-groups/assistant-group";

export const SIDEBAR_GROUP: SidebarGroup[] = [
  OrderGroup,
  StoreGroup,
  StoreSettingGroup,
  // 백엔드 AGENT_ENABLED를 켜는 공개 단계 전까지는 메뉴에서 숨긴다. 화면은 주소로 열 수 있다.
  ...(process.env.NEXT_PUBLIC_AGENT_ENABLED === "true" ? [AssistantGroup] : []),
];
