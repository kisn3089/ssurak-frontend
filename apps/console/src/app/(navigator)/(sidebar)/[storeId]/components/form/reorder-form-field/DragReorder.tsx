import { cn } from "@ssurak/ui/lib/utils";
import { GripVertical } from "lucide-react";
import { ComponentProps } from "react";
import { DragHandleProps } from "../../../hooks/useDragSort";

export default function DragReorder({
  dragHandleProps,
  ...props
}: { dragHandleProps: DragHandleProps } & ComponentProps<"button">) {
  const { className, ...rest } = props;
  return (
    <button
      type="button"
      className={cn(
        // 터치 영역 44px. 바로 옆이 입력란이라 ::after로 넓히면 겹치므로 실제 크기를 키운다.
        "flex size-11 shrink-0 items-center justify-center -ml-3 touch-none text-zinc-300 hover:text-gray-500 cursor-grab active:cursor-grabbing",
        "disabled:cursor-progress disabled:opacity-40 disabled:hover:text-zinc-300",
        className
      )}
      {...dragHandleProps}
      {...rest}
    >
      <GripVertical size={12} />
    </button>
  );
}
