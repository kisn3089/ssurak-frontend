import * as React from "react";

import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsTrigger as TabsTriggerPrimitive,
  TabsContent as TabsContentPrimitive,
  TabsContents as TabsContentsPrimitive,
  TabsHighlight as TabsHighlightPrimitive,
  TabsHighlightItem as TabsHighlightItemPrimitive,
  type TabsProps as TabsPrimitiveProps,
  type TabsListProps as TabsListPrimitiveProps,
  type TabsTriggerProps as TabsTriggerPrimitiveProps,
  type TabsContentProps as TabsContentPrimitiveProps,
  type TabsContentsProps as TabsContentsPrimitiveProps,
} from "@ssurak/ui/components/animate-ui/primitives/animate/tabs";
import { cn } from "@ssurak/ui/lib/utils";

type TabsProps = TabsPrimitiveProps;

function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

type TabsListProps = TabsListPrimitiveProps;

/**
 * 높이는 터치 기준(44px, h-11)에 맞춘다.
 * 탭(과 하이라이트)은 items-stretch로 배경 높이에서 안쪽 여백(p-1, 위아래 4px)만큼 뺀 높이를 따라간다.
 * 배경 높이만 바꾸면 선택 요소 높이도 같은 비율로 따라온다(44px → 36px, shadcn의 36px → 30px와 같은 약 82%).
 */
function TabsList({ className, ...props }: TabsListProps) {
  return (
    <TabsHighlightPrimitive
      mode="parent"
      className="rounded-md bg-background shadow-sm"
    >
      <TabsListPrimitive
        className={cn(
          "bg-muted text-muted-foreground inline-flex h-11 w-fit items-stretch justify-center rounded-lg p-1 inset-shadow-sm dark:inset-shadow-background dark:inset-shadow-xs",
          className
        )}
        {...props}
      />
    </TabsHighlightPrimitive>
  );
}

type TabsTriggerProps = TabsTriggerPrimitiveProps;

function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsHighlightItemPrimitive value={props.value} className="flex flex-1">
      <TabsTriggerPrimitive
        className={cn(
          // 탭은 36px이라 TabsList 안쪽 여백(위아래 4px)까지 터치 영역을 넓혀 44px로 맞춘다.
          "relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
          "data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-muted-foreground inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md w-full px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors duration-500 ease-in-out focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer data-[state=active]:font-semibold",
          className
        )}
        type="button"
        {...props}
      />
    </TabsHighlightItemPrimitive>
  );
}

type TabsContentsProps = TabsContentsPrimitiveProps;

function TabsContents(props: TabsContentsProps) {
  return <TabsContentsPrimitive {...props} />;
}

type TabsContentProps = TabsContentPrimitiveProps;

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsContentPrimitive
      className={cn("outline-none", className)}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContents,
  TabsContent,
  type TabsProps,
  type TabsListProps,
  type TabsTriggerProps,
  type TabsContentsProps,
  type TabsContentProps,
};
