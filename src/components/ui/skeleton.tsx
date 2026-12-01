import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * 骨架屏：数据没回来时，先画出「将要出现的形状」。
 * 比转圈圈好，因为用户能预判内容的布局，不会跳来跳去（CLS 更小）。
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-zinc-200 dark:bg-zinc-800", className)}
      {...props}
    />
  );
}
