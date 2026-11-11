"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@ssurak/ui/lib/utils";

type ThumbProps = React.ComponentProps<typeof SliderPrimitive.Thumb>;

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * thumb에 붙일 속성. 접근성 이름(`aria-label`)·값 텍스트(`aria-valuetext`)를 넘길 때 쓴다.
   * 범위 슬라이더처럼 thumb마다 이름이 달라야 하면 index를 받는 함수로 넘긴다.
   */
  thumbProps?: ThumbProps | ((index: number) => ThumbProps);
};

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbProps,
  ...props
}: SliderProps) {
  const values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max];

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {values.map((_, index) => {
        const props =
          typeof thumbProps === "function" ? thumbProps(index) : thumbProps;
        return (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            {...props}
            className={cn(
              // 보이는 크기는 20px로 두고, ::after로 터치 영역을 44px까지 넓힌다(태블릿 터치 기준).
              "relative block size-5 shrink-0 cursor-grab rounded-full border border-primary bg-background shadow-sm ring-ring/50 transition-[color,box-shadow] after:absolute after:-inset-3 after:content-[''] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50",
              props?.className
            )}
          />
        );
      })}
    </SliderPrimitive.Root>
  );
}

export { Slider };
