import { SidebarGroup } from "./sidebarGroup.type";
import { OrderGroup } from "./sidebar-groups/order-group";
import { StoreGroup } from "./sidebar-groups/menu-group";
import { StoreSettingGroup } from "./sidebar-groups/store-group";

export const SIDEBAR_GROUP: SidebarGroup[] = [
  OrderGroup,
  StoreGroup,
  StoreSettingGroup,
];
