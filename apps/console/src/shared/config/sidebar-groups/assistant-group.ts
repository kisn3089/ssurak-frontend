import { Sparkles } from "lucide-react";
import { SidebarGroup } from "../sidebarGroup.type";

const sideAssistantItem = {
  title: "운영 도우미",
  segment: "assistant",
  icon: Sparkles,
};

export const AssistantGroup: SidebarGroup = {
  groupTitle: "도우미",
  groupItems: [sideAssistantItem],
};
